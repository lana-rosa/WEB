// Prueba funciones/pagos.ts con llaves inventadas y respuestas simuladas: node --experimental-strip-types pruebas/probar_funcion.mjs
import { createHash } from 'node:crypto';
const env = {}; let atiende, llamadas = [], tarifas, respuesta;
globalThis.Deno = { env: { get: (n) => env[n] }, serve: (f) => { atiende = f; } };
globalThis.fetch = async (u, o) => { u = String(u); if (u.includes('/tarifas.json')) return Response.json(tarifas); llamadas.push({ u, h: o.headers, b: JSON.parse(o.body) }); if (u.includes('resend.com')) return new Response('{}', { status: correo }); if (u.endsWith('/tomar_aviso')) return Response.json(venta); if (u.endsWith('/aviso_enviado')) return new Response(null, { status: 204 }); return Response.json(respuesta); };
let correo = 200, venta = null;
console.log = ((v) => (...a) => { if (a[0] !== 'Wompi') v(...a); })(console.log); console.error = () => {};
await import('../funciones/pagos.ts');
let malas = 0; const ok = (t, b) => { console.log((b ? 'ok ' : 'FALLA ') + t); if (!b) malas++; };
const sha = (t) => createHash('sha256').update(t).digest('hex');
const llaves = (x, y = x) => Object.assign(env, { SITIO: 'https://ejemplo.com', SUPABASE_URL: 'https://x.supabase.co', SUPABASE_SECRET_KEYS: '{"default":"secreta"}', WOMPI_PUBLIC_KEY: `pub_${x}_a`, WOMPI_INTEGRITY_SECRET: `${y}_integrity_b`, WOMPI_EVENTS_SECRET: `${x}_events_c` });
const pide = async (b) => { llamadas = []; const r = await atiende(new Request('https://f/', { method: 'POST', body: typeof b === 'string' ? b : JSON.stringify(b) })); const t = await r.text(); let j; try { j = JSON.parse(t); } catch {} return { s: r.status, t, j }; };
const compra = (c = {}) => ({ accion: 'crear', nombre: 'Ana', correo: 'Ana@Ejemplo.com', celular: '+57 300 000 0000', zona: 'Bogotá', ciudad: 'Bogotá', direccion: 'Calle 1 # 2-3', acepta: true, total: 28000, envio: 1, precio: 1, productos: [{ slug: 'uno', cantidad: 1, precio: 1 }], ...c });
tarifas = { pago: true, abierta: true, recoger: false, envios: [{ zona: 'Bogotá', precio: 8000 }], politicas: 'v1' };
respuesta = { referencia: 'P1-abc', total: 28000 };

ok('sin llaves queda apagado', (await pide({ accion: 'estado' })).j.modo === 'apagado');
llaves('prod', 'test'); ok('llaves mezcladas: apagado', (await pide({ accion: 'estado' })).j.modo === 'apagado' && (await pide(compra())).s === 503);
llaves('test'); ok('llaves de prueba', (await pide({ accion: 'estado' })).j.modo === 'pruebas');
llaves('prod'); ok('llaves reales', (await pide({ accion: 'estado' })).j.modo === 'produccion');
let r = await pide(compra()), q = new URL(r.j.url).searchParams, p = llamadas[0].b.p;
ok('abre Wompi con el valor de la base', r.j.url.startsWith('https://checkout.wompi.co/p/?') && q.get('amount-in-cents') === '2800000' && q.get('customer-data:phone-number') === '3000000000' && q.get('customer-data:phone-number-prefix') === '+57');
ok('firma como pide Wompi', q.get('signature:integrity') === sha('P1-abc2800000COP' + q.get('expiration-time') + 'prod_integrity_b'));
ok('el envío sale de tarifas.json y no del navegador', p.envio === 8000 && !JSON.stringify(p.productos).includes('precio'));
ok('usa la llave nueva solo en apikey', llamadas[0].h.apikey === 'secreta' && !llamadas[0].h.Authorization);
ok('ningún secreto sale en la respuesta', !/integrity_b|events_c|secreta/.test(r.t));
for (const [t, c] of [['zona inventada', { zona: 'Gratis' }], ['recoger si no se ofrece', { recoge: true }], ['correo malo', { correo: 'ana' }], ['celular malo', { celular: '123' }], ['sin dirección', { direccion: '' }], ['sin aceptar', { acepta: 'true' }], ['sin productos', { productos: [] }], ['cantidad con decimales', { productos: [{ slug: 'uno', cantidad: 1.5 }] }], ['producto repetido', { productos: [{ slug: 'uno', cantidad: 9 }, { slug: 'uno', cantidad: 9 }] }]]) { const x = await pide(compra(c)); ok('rechaza ' + t, x.s === 400 && !llamadas.length); }
tarifas.abierta = false; ok('tienda cerrada: no cobra de verdad', (await pide(compra())).s === 409);
llaves('test'); ok('tienda cerrada: sí deja probar', (await pide(compra())).s === 200 && llamadas[0].b.p.es_prueba === true);
llaves('prod'); tarifas.abierta = true; tarifas.pago = false; ok('pago apagado en la configuración', (await pide(compra())).s === 409); tarifas.pago = true;
respuesta = { error: 'Ya no hay' }; ok('pasa el mensaje de la base', (await pide(compra())).j.error === 'Ya no hay');
respuesta = null; ok('consulta de un pedido que no existe', (await pide({ accion: 'consultar', referencia: 'x' })).j.error);
ok('texto que no es JSON', (await pide('hola')).s === 400 && (await pide('null')).s === 400);

const evento = (cambio = {}, props = ['transaction.id', 'transaction.status', 'transaction.amount_in_cents'], secreto = 'prod_events_c') => {
  const t = { id: 'w1', status: 'APPROVED', amount_in_cents: 2800000, reference: 'P1-abc', currency: 'COP', payment_method_type: 'NEQUI' };
  const e = { event: 'transaction.updated', data: { transaction: t }, timestamp: 1530291411, signature: { properties: props } };
  e.signature.checksum = sha(props.map((x) => t[x.split('.')[1]]).join('') + e.timestamp + secreto).toUpperCase(); Object.assign(t, cambio); return e;
};
respuesta = 'pagado'; r = await pide(evento());
ok('aviso firmado: registra', r.s === 200 && llamadas[0].u.endsWith('/registrar_pago') && llamadas[0].b.p_centavos === 2800000 && llamadas[0].b.p_prueba === false);
for (const [t, e] of [['estado cambiado', evento({ status: 'DECLINED' })], ['valor cambiado', evento({ amount_in_cents: 1 })], ['otro secreto', evento({}, undefined, 'x')], ['firma sin el valor', evento({}, ['transaction.id'])], ['sin firma', { event: 'transaction.updated', data: {} }], ['firma vacía', evento({}, [])]]) ok('aviso con ' + t + ': rechazado', (await pide(e)).s === 401 && !llamadas.length);
ok('sin claves de correo no intenta avisar', (await pide(evento())).s === 200 && llamadas.length === 1);
Object.assign(env, { RESEND_API_KEY: 're_x', AVISO_CORREO: 'duena@ejemplo.com' });
venta = { numero: 7, total: 1238000, recoge: false, zona: 'Bogotá', es_regalo: true, alerta: null, prueba: false, productos: ['2 × Jabón', '1 × Kit'] };
r = await pide(evento()); let m = llamadas.find((x) => x.u.includes('resend.com'));
ok('correo a la dueña con la venta', r.s === 200 && m.b.to[0] === 'duena@ejemplo.com' && m.b.subject === 'Venta nueva, pedido n.º 7 por $1.238.000' && ['2 × Jabón', 'envío a Bogotá', 'Es para regalo', 'por_preparar'].every((x) => m.b.text.includes(x)) && !m.b.text.includes('PRUEBA'));
console.log(m.b.text.replace(/^/gm, 'ok   | '));
ok('marca el aviso solo después de enviarlo', llamadas.at(-1).u.endsWith('/aviso_enviado'));
correo = 500; r = await pide(evento()); ok('si el correo falla, Wompi repite y no queda como enviado', r.s === 500 && llamadas[0].u.endsWith('/registrar_pago') && !llamadas.some((x) => x.u.endsWith('/aviso_enviado'))); correo = 200;
respuesta = 'ya estaba'; await pide(evento()); ok('en la repetición intenta otra vez', llamadas.some((x) => x.u.includes('resend.com')));
venta = null; await pide(evento()); ok('si ya salió, no manda otro', !llamadas.some((x) => x.u.includes('resend.com')));
respuesta = 'rechazado'; await pide(evento()); ok('un pago rechazado no avisa', llamadas.length === 1);
respuesta = 'pagado'; venta = { numero: 8, total: 5000, recoge: true, prueba: true, alerta: 'No alcanzaron', productos: [] }; await pide(evento()); m = llamadas.find((x) => x.u.includes('resend.com')); ok('dice si es prueba, si lo recogen y si hay alerta', m.b.subject.startsWith('PRUEBA') && m.b.text.includes('lo recogen') && m.b.text.includes('REVISA ANTES DE DESPACHAR: No alcanzaron'));
// El ejemplo de la documentación de Wompi: https://docs.wompi.co/docs/colombia/widget-checkout-web/
ok('ejemplo oficial de la firma', sha('sk8-438k4-xmxm392-sn2m2490000COPprod_integrity_Z5mMke9x0k8gpErbDqwrJXMqsI6SFli6') === '37c8407747e595535433ef8f6a811d853cd943046624a0ec04662b17bbf33bf5');
console.log(malas ? malas + ' FALLAS' : 'TODO BIEN'); process.exit(malas ? 1 : 0);
