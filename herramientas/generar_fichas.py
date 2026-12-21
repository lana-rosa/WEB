#!/usr/bin/env python3
"""Genera una página propia por producto de la tienda: /productos/<nombre>/index.html (SEO, plan aprobado por Jennifer, 21-dic-2026).

- Lee los productos con la llave pública de la web (la misma de js/cuenta.js): funciones obtener_tienda_web y obtener_productos_personaje.
- NO crea páginas para las piezas de personajes ni de figuras públicas (revisión jurídica del 21-dic-2026) ni para los
  amigurumis personalizados por tamaño (se piden en Personaliza).
- El botón «Comprar» lleva a la ficha de siempre (/tienda.html?producto=ID): carrito y pago no cambian.
- Solo escribe dentro de productos/<nombre>/ (no «tienda/», para no chocar con tienda.html). Después correr sincronizar_encabezado.py (menú y pie) y actualizar_lastmod.py.

Uso:
  python3 herramientas/generar_fichas.py --solo "Peluche Oso 21cm"   # una sola página (ejemplo)
  python3 herramientas/generar_fichas.py                            # todas
  python3 herramientas/generar_fichas.py --simular                  # muestra qué haría, sin escribir
"""
import json, os, re, sys, unicodedata, urllib.request, html

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITIO = 'https://lanarosacrochet.com'
SUPABASE = 'https://ngjoognzvehwjtpqwrqe.supabase.co'
LLAVE = 'sb_publishable_2TQ_piaHlSMHa79zjmOOXg_6bEwgkKD'   # pública (ya está en js/cuenta.js)
MODELO = os.path.join(RAIZ, 'revista', 'rellenar-amigurumi', 'index.html')   # cascarón: consentimiento, GTM, fuentes, pie
ANCLA = {'Amigurumis': 'amigurumis', 'Peluches': 'peluches', 'Llaveros': 'llaveros', 'Macetas': 'macetas', 'Flores': 'flores',
         'Separadores de libros': 'separadores-de-libros', 'Bolsos': 'bolsos', 'Complementos': 'complementos'}
ENTREGA_DISPONIBLE = 'Se despacha el siguiente día hábil'
ENTREGA_PEDIDO = '8 días hábiles de elaboración; se despacha el siguiente día hábil'

CSS = '''<style>
.migas { font-size: 0.9rem; margin: 18px 0 10px; color: var(--tinta-suave); }
.migas a { color: var(--rosa-texto); }
.ficha-grid { display: grid; grid-template-columns: 1fr; gap: 24px; margin: 8px 0 40px; }
@media (min-width: 860px) { .ficha-grid { grid-template-columns: 1fr 1fr; gap: 40px; align-items: start; } }
.ficha-foto { margin: 0; border-radius: 22px; overflow: hidden; background: #fff; box-shadow: var(--sombra-suave); aspect-ratio: 4 / 5; }
.ficha-foto img { width: 100%; height: 100%; object-fit: cover; display: block; }
.ficha-precio { font-size: 1.6rem; font-weight: 700; color: var(--rosa-texto); margin: 6px 0 14px; }
.ficha-precio small { font-size: 0.9rem; font-weight: 600; color: var(--tinta-suave); }
.ficha-datos { padding-left: 1.1em; margin: 0 0 14px; }
.ficha-entrega { background: var(--rosa-suave); border-radius: 12px; padding: 10px 14px; margin: 0 0 18px; }
.ficha-acciones { display: flex; flex-wrap: wrap; gap: 14px; align-items: center; }
.ficha-acciones .boton-primario { display: inline-block; background: var(--rosa-boton); color: var(--sobre-principal); padding: 12px 28px; border-radius: 999px; font-weight: 700; text-decoration: none; }
.ficha-acciones .boton-primario:hover { background: var(--rosa-boton-hover); }
.ficha-acciones .ed-enlace { color: var(--rosa-texto); font-weight: 600; }
.ficha-grid h2 { margin-top: 28px; }
</style>'''


def slug(t):
    t = unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode().lower()
    t = re.sub(r'(\d)\s*cm', r'\1-cm', t)
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-')


def rpc(nombre):
    req = urllib.request.Request(f'{SUPABASE}/rest/v1/rpc/{nombre}', data=b'{}', method='POST',
                                 headers={'apikey': LLAVE, 'Authorization': f'Bearer {LLAVE}', 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode())


def precio(v):
    return '$' + f'{int(round(float(v))):,}'.replace(',', '.')


def esc(t):
    return html.escape(str(t or ''), quote=True)


def pagina(p, cascaron):
    nombre = p['nombre'].strip()
    s = slug(nombre)
    url = f'{SITIO}/productos/{s}/'
    cat = p.get('categoria_web') or 'Tienda'
    ancla = ANCLA.get(cat, '')
    url_cat = '/tienda.html' + ('#' + ancla if ancla else '')
    foto = f'{SITIO}/img/productos/{p["foto_url"]}' if p.get('foto_url') else f'{SITIO}/img/og-lana-rosa-2.jpg'
    desc_larga = re.sub(r'\s+', ' ', p.get('descripcion_web') or nombre).strip()
    desc = desc_larga if len(desc_larga) <= 155 else desc_larga[:152].rsplit(' ', 1)[0] + '…'
    titulo = f'{nombre} tejido a mano | Lana Rosa'
    if len(titulo) > 60:
        titulo = f'{nombre} | Lana Rosa'
    disponible = bool(p.get('disponible_web'))
    entrega = ENTREGA_DISPONIBLE if disponible else ENTREGA_PEDIDO
    specs = [x for x in (p.get('especificaciones_web') or []) if isinstance(x, str)]
    cuidados = [x for x in (p.get('cuidados_web') or []) if isinstance(x, str)]

    ld = [{
        '@context': 'https://schema.org', '@type': 'Product', 'name': nombre, 'image': foto, 'description': desc_larga,
        'sku': p['id'], 'category': cat, 'brand': {'@type': 'Brand', 'name': 'Lana Rosa Crochet'},
        'offers': {'@type': 'Offer', 'url': url, 'priceCurrency': 'COP', 'price': str(int(round(float(p['precio'])))),
                   'availability': 'https://schema.org/InStock' if disponible else 'https://schema.org/BackOrder',
                   'itemCondition': 'https://schema.org/NewCondition', 'seller': {'@id': f'{SITIO}/#organizacion'}}},
        {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Inicio', 'item': f'{SITIO}/'},
            {'@type': 'ListItem', 'position': 2, 'name': 'Tienda', 'item': f'{SITIO}/tienda.html'},
            {'@type': 'ListItem', 'position': 3, 'name': cat, 'item': f'{SITIO}{url_cat}'},
            {'@type': 'ListItem', 'position': 4, 'name': nombre, 'item': url}]}]
    ld_html = ''.join('<script type="application/ld+json">\n' + json.dumps(x, ensure_ascii=False, indent=2) + '\n</script>\n' for x in ld)

    lista = lambda xs: '<ul class="ficha-datos">' + ''.join(f'<li>{esc(x)}</li>' for x in xs) + '</ul>' if xs else ''
    main = f'''<main id="contenido-principal" tabindex="-1" class="contenedor">
  <nav class="migas" aria-label="Estás en"><a href="/">Inicio</a> › <a href="/tienda.html">Tienda</a> › <a href="{url_cat}">{esc(cat)}</a> › <span>{esc(nombre)}</span></nav>
  <div class="ficha-grid">
    <figure class="ficha-foto"><img src="{esc(foto.replace(SITIO, ''))}" alt="{esc(nombre)}, tejido a mano por Lana Rosa Crochet" decoding="async"></figure>
    <div>
      <p class="eslogan">{esc(cat)} · Lana Rosa Crochet</p>
      <h1>{esc(nombre)}</h1>
      <p class="ficha-precio">{precio(p['precio'])} <small>COP</small></p>
      <p>{esc(desc_larga)}</p>
      {lista(specs)}
      <p class="ficha-entrega"><strong>⏱ Tiempo de entrega:</strong> {entrega}. Envíos a toda Colombia.</p>
      <div class="ficha-acciones">
        <a class="boton-primario" href="/tienda.html?producto={esc(p['id'])}">Comprar</a>
        <a class="ed-enlace" href="{url_cat}">Ver más {esc(cat.lower())} →</a>
      </div>
      {('<h2>Cuidados</h2>' + lista(cuidados)) if cuidados else ''}
      <p style="margin-top:18px">¿Lo quieres con otros colores o de una persona o mascota? <a href="/personaliza.html">Personaliza el tuyo</a>.</p>
    </div>
  </div>
</main>'''

    t = cascaron
    t = re.sub(r'<html[^>]*>', '<html lang="es-CO" data-casa="crochet">', t, count=1)
    t = re.sub(r'<title>.*?</title>', f'<title>{esc(titulo)}</title>', t, count=1, flags=re.S)
    t = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{esc(desc)}">', t, count=1)
    t = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url}">', t, count=1)
    t = re.sub(r'<meta property="og:type" content="[^"]*">', '<meta property="og:type" content="product">', t, count=1)
    t = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{esc(nombre)} — Lana Rosa Crochet">', t, count=1)
    t = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{esc(desc)}">', t, count=1)
    t = re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{url}">', t, count=1)
    t = re.sub(r'<meta property="og:image" content="[^"]*">', f'<meta property="og:image" content="{foto}">', t, count=1)
    t = re.sub(r'<script type="application/ld\+json">.*?</script>\s*', '', t, flags=re.S)
    t = t.replace('<link rel="stylesheet" href="/css/comun.css', ld_html + '<link rel="stylesheet" href="/css/comun.css', 1)
    # el <style> del modelo trae las variables y la letra base de la página: se conserva y se le suman los estilos de la ficha
    t = t.replace('</style>', CSS.replace('<style>', '').replace('</style>', '') + '</style>', 1)
    t = re.sub(r'<main\b.*?</main>', lambda m: main, t, count=1, flags=re.S)
    return s, t


def main():
    simular = '--simular' in sys.argv
    solo = sys.argv[sys.argv.index('--solo') + 1] if '--solo' in sys.argv else None
    cascaron = open(MODELO, encoding='utf-8').read()
    productos = rpc('obtener_tienda_web')
    personajes = {x['id'] for x in rpc('obtener_productos_personaje')}
    hechas = []
    for p in productos:
        n = p['nombre'] or ''
        if p['id'] in personajes or re.search(r'inspirad[oa] en', n, re.I) or re.match(r'^Amigurumi personalizado \d+ cm$', n):
            continue
        if solo and n.strip() != solo:
            continue
        s, t = pagina(p, cascaron)
        destino = os.path.join(RAIZ, 'productos', s, 'index.html')
        if not os.path.realpath(destino).startswith(os.path.join(RAIZ, 'productos') + os.sep):
            raise SystemExit('ruta fuera de productos/: ' + destino)
        hechas.append((n, '/productos/' + s + '/'))
        if not simular:
            os.makedirs(os.path.dirname(destino), exist_ok=True)
            open(destino, 'w', encoding='utf-8').write(t)
    if not simular and not solo:
        # sitemap.xml: se reemplazan solo las direcciones /productos/ (las demás no se tocan)
        import datetime
        sm_path = os.path.join(RAIZ, 'sitemap.xml')
        sm = open(sm_path, encoding='utf-8').read()
        sm = re.sub(r'\s*<url>\s*<loc>' + re.escape(SITIO) + r'/productos/[^<]*</loc>.*?</url>', '', sm, flags=re.S)
        hoy = datetime.date.today().isoformat()
        bloques = ''.join(f'\n  <url>\n    <loc>{SITIO}{u}</loc>\n    <lastmod>{hoy}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.6</priority>\n  </url>' for _, u in hechas)
        sm = sm.replace('\n</urlset>', bloques + '\n</urlset>', 1)
        open(sm_path, 'w', encoding='utf-8').write(sm)
        # avisa (sin borrar) si quedan carpetas de productos que ya no salen en la tienda
        actuales = {u.strip('/').split('/')[-1] for _, u in hechas}
        sobran = [d for d in os.listdir(os.path.join(RAIZ, 'productos')) if d not in actuales]
        if sobran:
            print('OJO, carpetas que ya no corresponden a un producto (revisar y borrar a mano):', ', '.join(sobran))
    for n, u in hechas:
        print(('(simulación) ' if simular else '') + u, '←', n)
    print(len(hechas), 'páginas')


if __name__ == '__main__':
    main()
