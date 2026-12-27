// Edge Function «avisar-pedido-sin-crm» (27-dic-2026): la llama la base cada 30 min (migración 53) cuando hay pedidos web PAGADOS que llevan
// más de 2 horas sin llegar al CRM. Manda UN correo a contacto@ con los pedidos nuevos (cada pedido se avisa una sola vez).
// Seguridad: solo atiende con el secreto del puente (x-puente-clave = fn_secreto_crm()) o la llave de servicio. No hay claves nuevas.
// Body: {} normal · { seco: true } solo cuenta, sin mandar · { prueba: true } manda un correo de prueba.
// El correo no lleva datos de la clienta: solo número del pedido, total, fecha del pago y el último error.
import { createClient } from 'npm:@supabase/supabase-js@2';

const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
const escapar = (t: string) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const igual = (a: string, b: string) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') return json({ error: 'no autorizado' }, 401);
  const llave = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, llave, { auth: { persistSession: false } });
  let autorizado = (req.headers.get('authorization') || '') === `Bearer ${llave}`;
  if (!autorizado) {
    const clave = req.headers.get('x-puente-clave') || '';
    if (clave) { const { data: s } = await sb.rpc('fn_secreto_crm'); autorizado = !!s && igual(String(s), clave); }
  }
  if (!autorizado) return json({ error: 'no autorizado' }, 401);

  let body: any = {};
  try { body = await req.json(); } catch { /* sin cuerpo */ }
  const prueba = body?.prueba === true;

  let nuevos: any[] = [];
  if (!prueba) {
    const antes = new Date(Date.now() - 2 * 3600 * 1000).toISOString();
    const desde = new Date(Date.now() - 30 * 86400 * 1000).toISOString();
    const { data, error } = await sb.from('pedidos_web').select('referencia, total, pagado_at, crm_error, es_prueba, es_digital')
      .eq('estado', 'pagado').is('crm_enviado_at', null).lt('pagado_at', antes).gt('pagado_at', desde).order('pagado_at');
    if (error) return json({ error: 'no se pudieron leer los pedidos' }, 500);
    const reales = (data || []).filter((p: any) => p.es_prueba !== true && p.es_digital !== true);
    if (reales.length) {
      const { data: ya, error: e2 } = await sb.from('correos_enviados').select('referencia').eq('estado', 'enviado')
        .in('referencia', reales.map((p: any) => 'sin-crm:' + p.referencia));
      if (e2) return json({ error: 'no se pudieron leer los avisos' }, 500);
      const avisados = new Set((ya || []).map((x: any) => x.referencia));
      nuevos = reales.filter((p: any) => !avisados.has('sin-crm:' + p.referencia)).slice(0, 10);
    }
    if (body?.seco === true) return json({ ok: true, seco: true, por_avisar: nuevos.length });
    if (!nuevos.length) return json({ ok: true, por_avisar: 0 });
  }

  const { data: cfg } = await sb.from('configuracion_correo').select('remitente_email, remitente_nombre').eq('id', 1).maybeSingle();
  const clave = Deno.env.get('RESEND_API_KEY');
  if (!cfg?.remitente_email || !clave) return json({ error: 'Correo sin configurar' }, 500);

  const asunto = prueba ? 'PRUEBA · Lana Rosa: aviso de pedidos que no llegan al CRM' : '⚠️ Lana Rosa: hay pedidos pagados que no llegaron al CRM';
  const fecha = (t: string) => new Date(t).toLocaleString('es-CO', { timeZone: 'America/Bogota' });
  const lista = nuevos.map((p: any) => `<li><strong>${escapar(String(p.referencia))}</strong> · $${Number(p.total || 0).toLocaleString('es-CO')} · pagado ${fecha(p.pagado_at)}${p.crm_error ? ' · ' + escapar(String(p.crm_error).slice(0, 160)) : ''}</li>`).join('');
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#333;">${prueba
    ? 'Este es un correo de <strong>prueba</strong>: todo está bien.'
    : `Estos pedidos ya están pagados y llevan más de 2 horas sin llegar al CRM:<ul>${lista}</ul>El sistema sigue reintentando cada 15 minutos. Cada pedido se avisa una sola vez.`}</div>`;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${clave}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: `${cfg.remitente_nombre || 'Lana Rosa Crochet'} <${cfg.remitente_email}>`, to: [cfg.remitente_email], subject: asunto, html }),
  });
  const d = await r.json().catch(() => ({}));
  const refs = prueba ? ['sin-crm-prueba'] : nuevos.map((p: any) => 'sin-crm:' + p.referencia);
  await sb.from('correos_enviados').insert(refs.map((referencia) => ({ enviado_por: null, destinatario: cfg.remitente_email, asunto, tipo: 'otro', referencia, estado: r.ok ? 'enviado' : 'error', error: r.ok ? null : String(d?.message || r.status).slice(0, 300), message_id: d?.id || null })));
  return r.ok ? json({ ok: true, avisados: nuevos.length }) : json({ error: 'No se pudo enviar el aviso' }, 502);
});
