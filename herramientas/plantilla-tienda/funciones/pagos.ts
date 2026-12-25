// Función «pagos» de Supabase (Edge Functions). Crea el pedido, arma el pago de Wompi y recibe sus avisos.
// Se pega completa en Supabase → Edge Functions, con el nombre  pagos  y con «Verify JWT» APAGADO:
// la llama la página (sin sesión) y también Wompi, cuya firma se revisa abajo.
//
// Datos que se guardan en Edge Functions → Secrets (nunca en los archivos de la página):
//   SITIO                    https://tudominio.com  (sin / al final)
//   WOMPI_PUBLIC_KEY         pub_test_…       o  pub_prod_…
//   WOMPI_INTEGRITY_SECRET   test_integrity_… o  prod_integrity_…
//   WOMPI_EVENTS_SECRET      test_events_…    o  prod_events_…
// Opcional, para que la dueña reciba un correo con cada venta (antes se corre 04-aviso-correo.sql):
//   RESEND_API_KEY           re_…
//   AVISO_CORREO             el correo con el que se abrió la cuenta de Resend
// La misma dirección de esta función se pone en Wompi como «URL de eventos».
//
// Los precios salen de la base y los envíos de SITIO/tarifas.json (lo arma preparar.py). El navegador no decide ningún valor.

const env = (n: string) => (Deno.env.get(n) || '').trim();
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const MINUTOS_PARA_PAGAR = 60;

async function sha256(t: string) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('');
}

/** 'produccion', 'pruebas' o 'apagado'. Si las llaves están mezcladas (una de prueba y otra real), queda apagado. */
function modo() {
  const llaves: [string, string][] = [['WOMPI_PUBLIC_KEY', 'pub_X_'], ['WOMPI_INTEGRITY_SECRET', 'X_integrity_'], ['WOMPI_EVENTS_SECRET', 'X_events_']];
  const todas = (x: string) => llaves.every(([n, forma]) => env(n).startsWith(forma.replace('X', x)));
  if (!/^https:\/\/[^/]+$/.test(env('SITIO'))) return 'apagado';
  return todas('prod') ? 'produccion' : todas('test') ? 'pruebas' : 'apagado';
}

async function base(funcion: string, datos: unknown) {
  let llave = '';
  try { llave = JSON.parse(env('SUPABASE_SECRET_KEYS')).default || ''; } catch { /* proyecto con las llaves antiguas */ }
  const antigua = env('SUPABASE_SERVICE_ROLE_KEY');
  const headers: Record<string, string> = { 'Content-Type': 'application/json', apikey: llave || antigua };
  if (!llave) headers.Authorization = 'Bearer ' + antigua;
  const r = await fetch(`${env('SUPABASE_URL')}/rest/v1/rpc/${funcion}`, { method: 'POST', headers, body: JSON.stringify(datos) });
  if (!r.ok) throw new Error(`${funcion}: ${r.status} ${(await r.json().catch(() => ({})))?.code || ''}`);
  return r.status === 204 ? null : await r.json();
}

const texto = (v: unknown, max: number) => String(typeof v === 'string' ? v : '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max);

async function crear(c: any) {
  const m = modo();
  if (m === 'apagado') return json({ error: 'El pago en línea no está disponible. Envía tu pedido por WhatsApp.' }, 503);
  const sitio = env('SITIO');
  const r = await fetch(`${sitio}/tarifas.json?t=${Date.now()}`, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('tarifas.json: ' + r.status);
  const t = await r.json();
  if (!t.pago || (!t.abierta && m === 'produccion')) return json({ error: 'La tienda todavía no recibe pagos.' }, 409);

  const recoge = c.recoge === true;
  const zona = recoge ? null : (t.envios || []).find((e: any) => e.zona === c.zona);
  if (recoge ? !t.recoger : !zona) return json({ error: 'Elige cómo quieres recibir tu pedido. Si ya lo hiciste, recarga la página.' }, 400);
  const d = {
    nombre: texto(c.nombre, 80), correo: texto(c.correo, 120).toLowerCase(), celular: String(c.celular || '').replace(/\D/g, '').replace(/^57(?=\d{10}$)/, ''),
    ciudad: recoge ? '' : texto(c.ciudad, 80), direccion: recoge ? '' : texto(c.direccion, 160), indicaciones: recoge ? '' : texto(c.indicaciones, 160),
    es_regalo: c.es_regalo === true, mensaje_regalo: c.es_regalo === true ? texto(c.mensaje_regalo, 240) : '',
  };
  if (d.nombre.length < 2) return json({ error: 'Escribe el nombre de quien recibe.' }, 400);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(d.correo)) return json({ error: 'Revisa el correo.' }, 400);
  if (!/^3\d{9}$/.test(d.celular)) return json({ error: 'Revisa el celular: son 10 números y empieza por 3.' }, 400);
  if (!recoge && (d.ciudad.length < 2 || d.direccion.length < 5)) return json({ error: 'Escribe la ciudad y la dirección.' }, 400);
  if (c.acepta !== true) return json({ error: 'Para pagar, acepta las políticas.' }, 400);
  const productos = Array.isArray(c.productos) ? c.productos.map((p: any) => ({ slug: texto(p?.slug, 120), cantidad: Number.isInteger(p?.cantidad) ? p.cantidad : 0 })) : [];
  if (!productos.length || productos.length > 40 || new Set(productos.map((p: any) => p.slug)).size !== productos.length || productos.some((p: any) => p.cantidad < 1 || p.cantidad > 10))
    return json({ error: 'Revisa tu carrito y recarga la página.' }, 400);

  const pedido = await base('crear_pedido', { p: {
    ...d, productos, recoge, zona: recoge ? 'Recoger' : zona.zona, envio: recoge ? 0 : zona.precio,
    total_visto: Number.isInteger(c.total) ? c.total : -1, es_prueba: m === 'pruebas', politicas_version: texto(t.politicas, 40),
  } });
  if (pedido.error) return json({ error: pedido.error }, 409);

  const centavos = String(pedido.total * 100), vence = new Date(Date.now() + MINUTOS_PARA_PAGAR * 60000).toISOString();
  const q = new URLSearchParams({
    'public-key': env('WOMPI_PUBLIC_KEY'), currency: 'COP', 'amount-in-cents': centavos, reference: pedido.referencia,
    'signature:integrity': await sha256(pedido.referencia + centavos + 'COP' + vence + env('WOMPI_INTEGRITY_SECRET')),
    'expiration-time': vence, 'redirect-url': `${sitio}/gracias/?pedido=${pedido.referencia}`,
    'customer-data:email': d.correo, 'customer-data:full-name': d.nombre, 'customer-data:phone-number': d.celular, 'customer-data:phone-number-prefix': '+57',
  });
  return json({ url: 'https://checkout.wompi.co/p/?' + q, referencia: pedido.referencia });
}

/** Correo de texto a la dueña, sin datos personales de quien compró. Sin las dos claves de Resend no hace nada. */
async function avisarVenta(referencia: string) {
  if (!env('RESEND_API_KEY') || !env('AVISO_CORREO')) return;
  const v = await base('tomar_aviso', { p_referencia: referencia });
  if (!v) return; // ya salió o está saliendo
  const total = '$' + String(v.total).replace(/\B(?=(\d{3})+$)/g, '.');
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST', signal: AbortSignal.timeout(10000),
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + env('RESEND_API_KEY') },
    body: JSON.stringify({
      from: env('AVISO_DESDE') || 'Tu tienda <onboarding@resend.dev>', to: [env('AVISO_CORREO')],
      subject: `${v.prueba ? 'PRUEBA: ' : ''}Venta nueva, pedido n.º ${v.numero} por ${total}`,
      text: [v.prueba ? 'Esto es una prueba. No se cobró nada.\n' : '', `Pedido n.º ${v.numero}`, `Total pagado: ${total}`, '', ...(v.productos || []).map((x: string) => '- ' + x), '',
        v.recoge ? 'Entrega: lo recogen' : 'Entrega: envío a ' + v.zona, v.es_regalo ? 'Es para regalo' : '', v.alerta ? '\nREVISA ANTES DE DESPACHAR: ' + v.alerta : '',
        '\nEl nombre, la dirección y el celular están en Supabase: Table Editor, ' + (v.prueba ? 'pedidos.' : 'por_preparar.')].filter((x, i, a) => x || a[i - 1]).join('\n'),
    }),
  });
  if (!r.ok) throw new Error('correo: ' + r.status);
  await base('aviso_enviado', { p_referencia: referencia });
}

/** Aviso de Wompi. Solo vale si la firma es correcta. Responde 200 a lo que no es de la página (por ejemplo, un enlace de pago hecho a mano). */
async function aviso(ev: any) {
  const m = modo();
  if (m === 'apagado') return new Response('sin configurar', { status: 503 });
  const campos = ev?.signature?.properties;
  if (!Array.isArray(campos) || !campos.length) return new Response('sin firma', { status: 401 });
  const valor = (ruta: string) => String(ruta).split('.').reduce((o: any, k) => (o == null ? o : o[k]), ev.data);
  const firma = await sha256(campos.map((x: string) => String(valor(x))).join('') + ev.timestamp + env('WOMPI_EVENTS_SECRET'));
  if (firma !== String(ev.signature.checksum || '').toLowerCase()) return new Response('firma inválida', { status: 401 });
  // Lo que decide si hay plata tiene que venir dentro de la firma
  if (!['transaction.id', 'transaction.status', 'transaction.amount_in_cents'].every((x) => campos.includes(x))) return new Response('firma incompleta', { status: 401 });
  if (ev.event !== 'transaction.updated') return new Response('ignorado');
  const t = ev.data.transaction;
  const resultado = await base('registrar_pago', {
    p_referencia: String(t.reference || ''), p_wompi_id: String(t.id), p_estado: String(t.status), p_centavos: Number(t.amount_in_cents),
    p_moneda: String(t.currency || ''), p_medio: t.payment_method_type ? String(t.payment_method_type) : null, p_prueba: m === 'pruebas',
  });
  console.log('Wompi', t.id, t.status, '→', resultado);
  // El pago ya quedó registrado. Si el correo falla se responde error a propósito: Wompi repite el aviso más tarde y se intenta otra vez.
  if (resultado === 'pagado' || resultado === 'ya estaba') await avisarVenta(String(t.reference));
  return new Response('ok');
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ modo: modo() });
  const crudo = await req.text();
  if (crudo.length > 30000) return json({ error: 'Demasiados datos.' }, 413);
  let c: any;
  try { c = JSON.parse(crudo); } catch { c = null; }
  if (!c || typeof c !== 'object') return json({ error: 'No entendimos el pedido.' }, 400);
  try {
    if (typeof c.event === 'string') return await aviso(c);
    if (c.accion === 'estado') return json({ modo: modo() });
    if (c.accion === 'consultar') return json((await base('consultar_pedido', { p_referencia: texto(c.referencia, 60) })) || { error: 'No encontramos ese pedido.' });
    if (c.accion === 'crear') return await crear(c);
    return json({ error: 'No entendimos el pedido.' }, 400);
  } catch (e) {
    console.error(e instanceof Error ? e.message : 'error');
    return json({ error: 'No pudimos abrir el pago. Intenta otra vez o envía tu pedido por WhatsApp.' }, 500);
  }
});
