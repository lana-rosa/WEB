// BORRADOR, no desplegada. Una vez al día (pg_cron). {"dry":true} solo cuenta. Sin datos de entrada: solo borra lo que ya venció.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { borrar } from './nucleo.js';
Deno.serve(async (req: Request) => {
  let dry = false; try { dry = (await req.json())?.dry === true; } catch { /* sin cuerpo */ }
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const ok = <T>(r: { data?: T; error: unknown }) => { if (r.error) throw r.error; return r.data as T; };
  try {
    const r = await borrar({ estado: async () => ok(await sb.rpc('fn_fotos_estado')), quitar: async (x: string) => { ok(await sb.storage.from('fotos-clientes').remove([x])); }, anotar: async (p_radicado: string, p_motivo: string) => { ok(await sb.rpc('fn_foto_borrada', { p_radicado, p_motivo })); } }, dry);
    return new Response(JSON.stringify({ dry, ...r }), { status: r.fallas ? 500 : 200, headers: { 'Content-Type': 'application/json' } });
  } catch (e) { console.error('borrar-fotos', (e as Error)?.message); return new Response('{"error":"no se pudo"}', { status: 500 }); }
});
