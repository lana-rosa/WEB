// Sirve el sitio estático con las mismas direcciones que GitHub Pages (plan: herramientas/PLAN-MUDANZA-CLOUDFLARE.md).
// Imágenes, estilos y programas los entrega Cloudflare sin pasar por aquí. Las páginas pasan primero por agentes.js y luego por servirArchivo():
//   /carpeta/ → /carpeta/index.html · /carpeta → 301 a /carpeta/ · /tienda → contenido de /tienda.html · lo que no existe → 404.html con estado 404
import agentes from './agentes.js';

async function servirArchivo(request, env) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Método no permitido', { status: 405, headers: { Allow: 'GET, HEAD' } });
    }
    const url = new URL(request.url);
    const raro = url.pathname.includes('//') || url.pathname.includes('\\');   // «//otro.sitio» se leería como otro dominio: va directo al 404
    const pedir = (ruta) => env.ASSETS.fetch(new Request(new URL(ruta, url.origin), request));
    const existe = (r) => r.status === 200 || r.status === 206 || r.status === 304;

    // Sonidos por partes (206): iPhone y iPad lo piden para reproducir audio, y los archivos estáticos responden siempre el archivo entero.
    const rango = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
    if (!raro && url.pathname.endsWith('.mp3')) {
      const r = await env.ASSETS.fetch(new Request(url));
      if (r.status === 200) {
        const cab = new Headers(r.headers);
        cab.set('Accept-Ranges', 'bytes');
        if (!rango || (!rango[1] && !rango[2])) return new Response(request.method === 'HEAD' ? null : r.body, { headers: cab });
        const datos = await r.arrayBuffer(); const total = datos.byteLength;
        const ini = rango[1] ? Number(rango[1]) : Math.max(0, total - Number(rango[2]));
        const fin = rango[1] && rango[2] ? Math.min(Number(rango[2]), total - 1) : total - 1;
        if (ini > fin) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${total}` } });
        cab.set('Content-Range', `bytes ${ini}-${fin}/${total}`); cab.set('Content-Length', String(fin - ini + 1)); cab.delete('ETag');
        return new Response(request.method === 'HEAD' ? null : datos.slice(ini, fin + 1), { status: 206, headers: cab });
      }
    }

    if (raro) {
      // sigue al 404
    } else if (url.pathname.endsWith('/')) {
      const r = await pedir(url.pathname + 'index.html');
      if (existe(r)) return r;
    } else {
      const exacto = await pedir(url.pathname);   // por si la ruta pasa primero por aquí (run_worker_first)
      if (existe(exacto)) return exacto;
      const html = await pedir(url.pathname + '.html');
      if (existe(html)) return html;
      const carpeta = await env.ASSETS.fetch(new Request(new URL(url.pathname + '/index.html', url.origin)));
      if (existe(carpeta)) {
        return new Response(null, { status: 301, headers: { Location: url.pathname + '/' + url.search } });
      }
    }
    const no = await env.ASSETS.fetch(new Request(new URL('/404.html', url.origin)));
    return new Response(request.method === 'HEAD' ? null : no.body, { status: 404, headers: no.headers });
}

export default {
  async fetch(request, env, ctx) {
    const ORIGEN = async (que, opciones) => {
      const pedido = new Request(que, opciones);
      const r = await servirArchivo(pedido, env);
      if (r.status === 301 && typeof que === 'string') return servirArchivo(new Request(new URL(r.headers.get('Location'), pedido.url), opciones), env);   // como fetch(): sigue la redirección
      return r;
    };
    const r = await agentes.fetch(request, { ASSETS: env.ASSETS, SUPABASE_URL: env.SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY: env.SUPABASE_PUBLISHABLE_KEY, CANONICAL_ORIGIN: env.CANONICAL_ORIGIN, ORIGEN }, ctx);
    // Cloudflare no dice que el texto está en UTF-8 (GitHub Pages sí): sin esto, un .txt puede verse con las tildes dañadas
    const tipo = r.headers.get('Content-Type') || '';
    const faltaUtf8 = /^(text\/|application\/xml|application\/json)/i.test(tipo) && !/charset/i.test(tipo);
    // En cualquier dirección que no sea la oficial (ensayo, prueba) se pide a Google que no la muestre
    const ensayo = new URL(request.url).hostname !== new URL(env.CANONICAL_ORIGIN).hostname;
    if (!faltaUtf8 && !ensayo) return r;
    const con = new Response(r.body, r);
    if (faltaUtf8) con.headers.set('Content-Type', tipo + '; charset=utf-8');
    if (ensayo) con.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return con;
  },
};
