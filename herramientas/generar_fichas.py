#!/usr/bin/env python3
"""Genera una página propia por producto de la tienda: /productos/<nombre>/index.html (SEO, plan aprobado por Jennifer, 21-dic-2026).

- Lee los productos con la llave pública de la web (la misma de js/cuenta.js): funciones obtener_tienda_web y obtener_productos_personaje.
- Las piezas de personajes y figuras públicas SÍ tienen página (decisión de Jennifer, 21-dic-2026), sin la franquicia entre
  paréntesis y con el aviso aprobado. No se crean páginas para los amigurumis personalizados por tamaño (se piden en Personaliza).
- Compra en la misma página: js/pagina-producto.js usa el carrito de siempre y js/pago.js; css/pagina-producto.css los estilos.
  Lo que cambie en la ficha de tienda.html (modal) hay que llevarlo también aquí.
- Solo escribe dentro de productos/<nombre>/ (no «tienda/», para no chocar con tienda.html). Después correr sincronizar_encabezado.py (menú y pie) y actualizar_lastmod.py.

Uso:
  python3 herramientas/generar_fichas.py --solo "Peluche Oso 21cm"   # una sola página (ejemplo)
  python3 herramientas/generar_fichas.py                            # todas
  python3 herramientas/generar_fichas.py --simular                  # muestra qué haría, sin escribir
  python3 herramientas/generar_fichas.py --verificar                # todas y revisa antes de publicar (lo usa el flujo diario)
"""
import json, os, re, sys, unicodedata, urllib.request, html
from urllib.parse import quote

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITIO = 'https://lanarosacrochet.com'
SUPABASE = 'https://ngjoognzvehwjtpqwrqe.supabase.co'
LLAVE = 'sb_publishable_2TQ_piaHlSMHa79zjmOOXg_6bEwgkKD'   # pública (ya está en js/cuenta.js)
MODELO = os.path.join(RAIZ, 'revista', 'rellenar-amigurumi', 'index.html')   # cascarón: consentimiento, GTM, fuentes, pie
ANCLA = {'Amigurumis': 'amigurumis', 'Peluches': 'peluches', 'Llaveros': 'llaveros', 'Macetas': 'macetas', 'Flores': 'flores',
         'Separadores de libros': 'separadores-de-libros', 'Bolsos': 'bolsos', 'Complementos': 'complementos'}
ENTREGA_DISPONIBLE = 'Se despacha el siguiente día hábil'
ENTREGA_PEDIDO = '8 días hábiles de elaboración; se despacha el siguiente día hábil'

# Título y resumen para Google escritos a mano (Jennifer, 22-dic-2026), por id. El que no esté aquí usa el automático.
GOOGLE = json.load(open(os.path.join(RAIZ, 'herramientas', 'fichas-google.json'), encoding='utf-8'))

V_CSS, V_JS = 1, 1   # subir al cambiar css/pagina-producto.css o js/pagina-producto.js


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


IDS_FIGURA_PUBLICA = {'f4e20b3c-666a-4ec2-a4c8-656f46ee7604', 'efc61b6c-66fc-4307-8e33-c0728aff61ef'}   # Messi y Michael Jackson (igual que tienda.html)
AVISO_PERSONAJE = 'Esta pieza artesanal está inspirada en {pj} y ha sido elaborada completamente a mano mediante la técnica de crochet. Cada pieza es única y puede presentar pequeñas variaciones propias de su proceso de elaboración artesanal. Es una interpretación artística independiente, no es un producto oficial.'
AVISO_FIGURA = 'Pieza artesanal tejida a mano, inspirada en una figura pública. Es una creación artesanal independiente y no corresponde a un producto oficial.'


def sin_franquicia(t):
    return re.sub(r'\s*\([^)]*\)\s*$', '', t).strip()


def sin_medida(n):
    """El nombre visible no lleva la medida en cm (igual que nombreSinMedida de tienda.html): la medida va en Especificaciones."""
    n = re.sub(r'\s*\(\s*\d+(?:[.,]\d+)?\s*cm\s*\)', '', n, flags=re.I)
    n = re.sub(r'\s*\d+(?:[.,]\d+)?\s*cm(?:\s*[*x×]\s*\d+(?:[.,]\d+)?\s*cm)?', '', n, flags=re.I)
    return re.sub(r'\s{2,}', ' ', n).strip()


def pagina(p, cascaron, personaje=False, pj_nombre='', url_base=''):
    nombre = p['nombre'].strip()
    aviso = ''
    if personaje:
        # diseño de ficha de Jennifer (21-dic-2026): sin la franquicia entre paréntesis y con el aviso aprobado
        nombre = sin_franquicia(nombre)
        m = re.search(r'inspirad[oa] en (.+)$', nombre, re.I)
        pj_nombre = pj_nombre or (m.group(1).strip() if m else '')
        aviso = AVISO_FIGURA if p['id'] in IDS_FIGURA_PUBLICA else AVISO_PERSONAJE.format(pj=(pj_nombre or 'un personaje de ficción'))
        if m:
            pj_nombre = ''   # el nombre ya dice «inspirado en»: sin subtítulo repetido
    s = slug(nombre)   # la dirección conserva la medida, para no cambiar las ya publicadas
    url = f'{SITIO}/productos/{s}/'
    nombre = sin_medida(nombre)
    cat = p.get('categoria_web') or 'Tienda'
    ancla = ANCLA.get(cat, '')
    url_cat = '/tienda.html' + ('#' + ancla if ancla else '')
    foto = f'{SITIO}/img/productos/{p["foto_url"]}' if p.get('foto_url') else f'{SITIO}/img/og-lana-rosa-2.jpg'
    desc_larga = re.sub(r'\s+', ' ', p.get('descripcion_web') or nombre).strip()
    desc = desc_larga if len(desc_larga) <= 155 else desc_larga[:152].rsplit(' ', 1)[0] + '…'
    titulo = f'{nombre} · Hecho a mano | Lana Rosa'   # sin «tejido/tejida»: muchos nombres son femeninos
    if len(titulo) > 60:
        titulo = f'{nombre} | Lana Rosa'
    manual = GOOGLE.get(p['id'])
    if manual:
        # si una medida del resumen ya no está en el inventario, se vuelve al texto automático para no publicar un dato viejo
        numeros = set(re.findall(r'\d+', ' '.join(str(x) for x in (p.get('especificaciones_web') or [])) + ' ' + desc_larga))
        viejas = [n for n in re.findall(r'\d+', manual['titulo'] + ' ' + manual['descripcion']) if n not in numeros]
        if viejas:
            print('OJO: medida distinta al inventario, se usa el texto automático:', p['nombre'], viejas)
        else:
            titulo, desc = manual['titulo'], manual['descripcion']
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

    lista = lambda xs: '<ul class="ficha-datos">' + ''.join(f'<li>{x}</li>' for x in xs) + '</ul>' if xs else ''
    con_base = lambda x: esc(x) + (f' <a href="{url_base}">Ver y agregar la base</a>' if url_base and re.match(r'base de exhibici', x, re.I) else '')
    tipo = {'Amigurumis': 'Amigurumi', 'Peluches': 'Peluche', 'Llaveros': 'Llavero'}.get(cat, 'Otro')
    personalizar = '/personaliza.html?tipo=' + quote(tipo) + '&amp;inspiracion=' + quote(nombre) + '#form-personalizado'
    main = f'''<main id="contenido-principal" tabindex="-1" class="contenedor">
  <nav class="migas" aria-label="Estás en"><a href="/">Inicio</a> › <a href="/tienda.html">Tienda</a> › <a href="{url_cat}">{esc(cat)}</a> › <span>{esc(nombre)}</span></nav>
  <div class="ficha-grid" id="ficha-producto" data-id="{esc(p['id'])}" data-nombre="{esc(nombre)}" data-precio="{int(round(float(p['precio'])))}" data-entrega-disponible="{ENTREGA_DISPONIBLE}" data-entrega-pedido="{ENTREGA_PEDIDO}">
    <figure class="ficha-foto"><img id="modal-foto-principal" src="{esc(foto.replace(SITIO, ''))}" alt="{esc(nombre)}, tejido a mano por Lana Rosa Crochet" decoding="async"></figure>
    <div>
      <p class="eslogan">{esc(cat)} · Lana Rosa Crochet</p>
      <h1 id="modal-nombre">{esc(nombre)}</h1>
      {('<p class="inspirado-en">Inspirado en ' + esc(pj_nombre) + '</p>') if pj_nombre else ''}
      <button type="button" class="boton-favorito-ficha" id="ficha-favorito" aria-pressed="false" hidden></button>
      <p class="calificacion-ficha" id="ficha-calificacion" hidden></p>
      <p class="ficha-precio"><span id="ficha-precio">{precio(p['precio'])}</span> <small>COP</small></p>
      <p id="ficha-descripcion">{esc(desc_larga)}</p>
      {('<p class="aviso-personaje">' + esc(aviso) + '</p>') if aviso else ''}
      <p class="ficha-retirado" id="ficha-retirado" hidden>Este producto ya no está disponible en la tienda. <a href="{url_cat}">Mira otros {esc(cat.lower())}</a> o <a href="/personaliza.html">pide uno personalizado</a>.</p>
      <div id="ficha-compra">
        <div class="fila-compra">
          <div class="cantidad-producto">
            <button type="button" id="ficha-menos" aria-label="Menos">−</button>
            <input type="number" id="ficha-cantidad" value="1" min="1" max="99" inputmode="numeric" aria-label="Cantidad">
            <button type="button" id="ficha-mas" aria-label="Más">+</button>
          </div>
          <button type="button" class="boton-anadir" id="modal-boton-carrito">Añadir al carrito</button>
        </div>
        <a class="boton-comprar-ahora" id="ficha-comprar" href="/tienda.html?producto={esc(p['id'])}">Comprar ahora</a>
      </div>
      <a class="enlace-whatsapp-ficha" id="ficha-whatsapp" href="https://wa.me/573205072801" target="_blank" rel="noopener">¿Dudas? Escríbenos por WhatsApp</a>
      <ul class="caja-confianza-producto">
        <li><span class="ico" aria-hidden="true">🤍</span><span><strong>Hecho a mano en Colombia</strong>Cada pieza, tejida con amor</span></li>
        <li><span class="ico" aria-hidden="true">🚚</span><span><strong>Envíos a toda Colombia</strong>Entregas a nivel nacional</span></li>
        <li><span class="ico" aria-hidden="true"><img src="/img/wompi-icono.webp" alt="" width="22" height="22" loading="lazy"></span><span><strong>Pago fácil y seguro</strong>Tarjeta, PSE, Nequi, Bre-B y más con Wompi</span></li>
      </ul>
      <h2>Detalles del producto</h2>
      <ul class="ficha-lineas">
        <li><span>⏱ Tiempo de entrega</span><span id="ficha-entrega">{entrega}</span></li>
        <li><span>Disponibilidad</span><span id="ficha-disponibilidad">{'Disponible' if disponible else 'Bajo pedido'}</span></li>
      </ul>
      {('<h2>Especificaciones</h2>' + lista([con_base(x) for x in specs])) if specs else ''}
      {('<h2>Cuidados</h2>' + lista([esc(x) for x in cuidados]) + '<p><a class="enlace-cuidados" href="/revista/cuidar-lavar-tejidos/">Cómo cuidar y lavar tu tejido →</a></p>') if cuidados else ''}
      <div class="personalizalo-ficha"><p>¿Te gusta este diseño pero quieres cambiarlo?</p><a href="{personalizar}">✨ Personalízalo</a></div>
      <div id="ficha-resenas" hidden></div>
      <p><a class="ficha-volver" href="{url_cat}">Ver más {esc(cat.lower())} →</a></p>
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
    # el <style> del modelo trae las variables y la letra base de la página: se conserva; los estilos de la ficha van en su archivo
    t = t.replace('</style>', f'</style>\n<link rel="stylesheet" href="/css/pagina-producto.css?v={V_CSS}">', 1)
    t = re.sub(r'<main\b.*?</main>', lambda m: main, t, count=1, flags=re.S)
    guiones = f'<script src="/js/carrito-agregado.js?v=3" defer></script>\n<script src="/js/pagina-producto.js?v={V_JS}" defer></script>\n'
    k = t.rindex('</body>')
    t = t[:k] + guiones + t[k:]
    return s, t


def con_bloques_actuales(t, viejo):
    """Pone en la página nueva el menú y el pie que ya tiene la actual (los mantiene sincronizar_encabezado.py),
    para que una página sin cambios de datos quede idéntica y no se reescriba."""
    for a, b in (('<!-- CASAS:INICIO', '<!-- CASAS:FIN -->'), ('<!-- PIE:INICIO', '<!-- PIE:FIN -->')):
        if a in viejo and a in t:
            bloque = viejo[viejo.index(a):viejo.index(b) + len(b)]
            t = t[:t.index(a)] + bloque + t[t.index(b) + len(b):]
    for a, b in (('<!-- CASAS:FIN -->', '<main'),):   # barra de Rosina u otro bloque que el sincronizador pone después del menú
        if a in viejo and a in t:
            t = t[:t.index(a)] + viejo[viejo.index(a):viejo.index(b)] + t[t.index(b):]
    return t


def verificar(paginas, paginas_pj=()):
    """Revisión antes de publicar: datos estructurados válidos, foto existente, canonical propio, sin piezas de personajes."""
    errores = []
    for ruta in paginas:
        t = open(ruta, encoding='utf-8').read()
        for m in re.findall(r'<script type="application/ld\+json">(.*?)</script>', t, re.S):
            try:
                json.loads(m)
            except ValueError as e:
                errores.append(f'{ruta}: JSON-LD inválido ({e})')
        img = re.search(r'<img id="modal-foto-principal" src="([^"]+)"', t)
        if not img or not os.path.exists(os.path.join(RAIZ, img.group(1).lstrip('/'))):
            errores.append(f'{ruta}: falta la foto')
        carpeta = os.path.basename(os.path.dirname(ruta))
        if f'<link rel="canonical" href="{SITIO}/productos/{carpeta}/">' not in t:
            errores.append(f'{ruta}: canonical incorrecto')
        h1 = re.search(r'<h1[^>]*>(.*?)</h1>', t, re.S).group(1)
        if re.search(r'inspirad[oa] en', h1, re.I) and ('(' in h1 or 'class="aviso-personaje"' not in t):
            errores.append(f'{ruta}: pieza de personaje sin aviso o con la franquicia en el título')
        for falta in ('id="modal-boton-carrito"', 'id="ficha-comprar"', 'data-precio="', '/js/pagina-producto.js', 'id="boton-carrito"', '/js/pago.js'):
            if falta not in t:
                errores.append(f'{ruta}: no se puede comprar (falta {falta})')
        if ruta in paginas_pj and 'class="aviso-personaje"' not in t:
            errores.append(f'{ruta}: pieza de personaje sin aviso')
    return errores


def escribir_indice(indice):
    ruta = os.path.join(RAIZ, 'js', 'fichas-producto.js')
    t = ('// Generado por herramientas/generar_fichas.py: no se edita a mano.\n'
         '// id del producto → su página propia; tienda.html enlaza el nombre de la tarjeta y el ItemList.\n'
         'window.FICHAS_PRODUCTO = ' + json.dumps(dict(sorted(indice.items())), ensure_ascii=False, indent=0) + ';\n')
    open(ruta, 'w', encoding='utf-8').write(t)


def main():
    simular = '--simular' in sys.argv
    solo = sys.argv[sys.argv.index('--solo') + 1] if '--solo' in sys.argv else None
    carpeta = os.path.join(RAIZ, 'productos')
    cascaron = open(MODELO, encoding='utf-8').read()
    productos = rpc('obtener_tienda_web')
    personajes = {x['id']: (x.get('personaje') or '') for x in rpc('obtener_productos_personaje')}   # id → personaje (dato aparte, 21-dic-2026)
    if not productos:
        raise SystemExit('La tienda no devolvió productos: no se toca nada.')
    hechas, cambiadas, sin_foto = [], set(), []
    base = next((p for p in productos if p.get('categoria_web') == 'Complementos' and re.match(r'base (para amigurumi|ajustable para amigurumis)', p['nombre'] or '', re.I)), None)
    url_base = f"/productos/{slug(base['nombre'])}/" if base else ''
    urls_pj = set()
    indice = {}   # id del producto → su página (lo usa tienda.html para enlazar la tarjeta y los datos estructurados)
    for p in productos:
        n = p['nombre'] or ''
        if re.match(r'^Amigurumi personalizado \d+ cm$', n):
            continue   # se piden en Personaliza
        es_pj = p['id'] in personajes or bool(re.search(r'inspirad[oa] en', n, re.I))
        if solo and n.strip() != solo:
            continue
        if not p.get('foto_url') or not os.path.exists(os.path.join(RAIZ, 'img', 'productos', p['foto_url'])):
            sin_foto.append(n)   # sin foto en la web: no se crea página (se avisa)
            continue
        s, t = pagina(p, cascaron, es_pj, personajes.get(p['id'], ''), '' if base and p['id'] == base['id'] else url_base)
        destino = os.path.join(carpeta, s, 'index.html')
        if not os.path.realpath(destino).startswith(carpeta + os.sep):
            raise SystemExit('ruta fuera de productos/: ' + destino)
        u = '/productos/' + s + '/'
        hechas.append((n, u))
        if es_pj:
            urls_pj.add(u)
        indice[p['id']] = u
        viejo = open(destino, encoding='utf-8').read() if os.path.exists(destino) else ''
        if viejo:
            t = con_bloques_actuales(t, viejo)
        if t != viejo:
            cambiadas.add(u)
            if not simular:
                os.makedirs(os.path.dirname(destino), exist_ok=True)
                open(destino, 'w', encoding='utf-8').write(t)
    if not simular and not solo:
        import datetime
        hoy = datetime.date.today().isoformat()
        sm_path = os.path.join(RAIZ, 'sitemap.xml')
        sm = open(sm_path, encoding='utf-8').read()
        previas = dict(re.findall(r'<loc>' + re.escape(SITIO) + r'(/productos/[^<]*)</loc>\s*<lastmod>([^<]*)</lastmod>', sm))
        sm = re.sub(r'\s*<url>\s*<loc>' + re.escape(SITIO) + r'/productos/[^<]*</loc>.*?</url>', '', sm, flags=re.S)
        bloques = ''.join(f'\n  <url>\n    <loc>{SITIO}{u}</loc>\n    <lastmod>{hoy if u in cambiadas or u not in previas else previas[u]}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.6</priority>\n  </url>' for _, u in hechas)
        sm = sm.replace('\n</urlset>', bloques + '\n</urlset>', 1)
        open(sm_path, 'w', encoding='utf-8').write(sm)
        escribir_indice(indice)
        # páginas viejas: si el producto sigue en la tienda con otra dirección (cambió el nombre), la vieja lleva a la nueva;
        # si el producto ya no está, queda con «noindex» y fuera del sitemap. Nunca se borra nada.
        actuales = {u.strip('/').split('/')[-1] for _, u in hechas}
        for d in sorted(os.listdir(carpeta)):
            ruta = os.path.join(carpeta, d, 'index.html')
            if d in actuales or not os.path.exists(ruta):
                continue
            t = open(ruta, encoding='utf-8').read()
            sku = re.search(r'"sku":\s*"([^"]+)"', t) or re.search(r"var ID = '([^']+)'", t) or re.search(r'<!-- sku:([^ ]+) ', t)
            nueva = indice.get(sku.group(1)) if sku else None
            if nueva:
                stub = ('<!DOCTYPE html>\n<html lang="es-CO">\n<head>\n<meta charset="UTF-8">\n'
                        '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n'
                        '<title>Lana Rosa Crochet</title>\n<meta name="robots" content="noindex, follow">\n'
                        f'<link rel="canonical" href="{SITIO}{nueva}">\n<meta http-equiv="refresh" content="0; url={nueva}">\n'
                        f"<script>location.replace('{nueva}' + location.search + location.hash);</script>\n"
                        '<!-- sku:' + sku.group(1) + ' (redirección generada por generar_fichas.py) -->\n</head>\n<body>\n'
                        f'<p>Este producto ahora está en <a href="{nueva}">lanarosacrochet.com{nueva}</a>.</p>\n</body>\n</html>\n')
                if t != stub:
                    open(ruta, 'w', encoding='utf-8').write(stub)
                    print('redirige:', '/productos/' + d + '/', '→', nueva)
                continue
            if 'name="robots"' not in t:
                t = t.replace('<meta name="viewport"', '<meta name="robots" content="noindex, follow">\n<meta name="viewport"', 1)
                open(ruta, 'w', encoding='utf-8').write(t)
                print('retirada (noindex):', '/productos/' + d + '/')
    for n, u in hechas:
        print(('(simulación) ' if simular else '') + ('cambia ' if u in cambiadas else 'igual  ') + u, '←', n)
    if sin_foto:
        print('OJO, sin foto en /img/productos/ (no se creó página):', '; '.join(sin_foto))
    print(len(hechas), 'páginas,', len(cambiadas), 'con cambios')
    if '--verificar' in sys.argv and not simular:
        ruta_de = lambda u: os.path.join(carpeta, u.strip('/').split('/')[-1], 'index.html')
        errores = verificar([ruta_de(u) for _, u in hechas], {ruta_de(u) for u in urls_pj})
        if errores:
            print('ERRORES:\n' + '\n'.join(errores))
            sys.exit(1)
        print('verificación: OK')


if __name__ == '__main__':
    main()
