// BORRADOR, no desplegada. Recibe la foto (multipart: foto, permisos) y devuelve el número de solicitud.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { MAXIMO, recibir } from './nucleo.js';
const SITIOS = ['https://lanarosacrochet.com', 'https://www.lanarosacrochet.com'], POR_HORA = 6, POR_HORA_TOTAL = 60;
Deno.serve(async (req: Request) => {
  const o = req.headers.get('origin') || '', h = { 'Access-Control-Allow-Origin': SITIOS.includes(o) ? o : SITIOS[0], 'Access-Control-Allow-Headers': 'apikey, authorization, x-client-info', 'Vary': 'Origin', 'Content-Type': 'application/json' };
  const da = (c: unknown, status: number) => new Response(JSON.stringify(c), { status, headers: h });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  if (req.method !== 'POST' || !SITIOS.includes(o)) return da({ error: 'No permitido' }, 403);
  if (Number(req.headers.get('content-length') || Infinity) > MAXIMO + 20000) return da({ error: 'La foto es muy pesada.' }, 413);
  try {
    const f = await req.formData(), a = f.get('foto'); if (!(a instanceof File)) return da({ error: 'Falta la foto.' }, 400);
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!), cubo = sb.storage.from('fotos-clientes');
    const ok = (r: { error: unknown }) => { if (r.error) throw r.error; };
    const sal = Deno.env.get('FOTOS_SAL'); if (!sal) throw new Error('falta FOTOS_SAL');
    const ip = req.headers.get('cf-connecting-ip') || (req.headers.get('x-forwarded-for') || '').split(',')[0].trim();
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip + sal)))).map((x) => x.toString(16).padStart(2, '0')).join('');
    const r = await recibir(new Uint8Array(await a.arrayBuffer()), JSON.parse(String(f.get('permisos'))), {
      permitido: async () => {
        const hora = new Date(Date.now() - 3600000).toISOString(), uso = () => sb.from('fotos_cliente_uso').select('*', { count: 'exact', head: true }).gte('creado', hora);
        const [mio, todos] = await Promise.all([uso().eq('ip_hash', hash), uso()]); ok(mio); ok(todos);
        if (mio.count! >= POR_HORA || todos.count! >= POR_HORA_TOTAL) return false;
        ok(await sb.from('fotos_cliente_uso').insert({ ip_hash: hash })); await sb.from('fotos_cliente_uso').delete().lt('creado', new Date(Date.now() - 86400000).toISOString()); return true;
      },
      guardar: async (ruta: string, b: Uint8Array) => ok(await cubo.upload(ruta, b, { contentType: 'image/jpeg' })),
      quitar: async (ruta: string) => ok(await cubo.remove([ruta])),
      registrar: async (p_radicado: string, p_ruta: string, p_version: string, p_menor: boolean, p_permisos: unknown) => ok(await sb.rpc('fn_foto_registrar', { p_radicado, p_ruta, p_version, p_menor, p_permisos })),
    });
    return da(r.error ? { error: r.error } : { radicado: r.radicado }, r.estado);
  } catch (e) { console.error('recibir-foto', (e as Error)?.message); return da({ error: 'No pudimos guardar tu foto. Inténtalo otra vez.' }, 500); }
});
