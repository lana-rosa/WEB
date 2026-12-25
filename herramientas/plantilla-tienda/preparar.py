#!/usr/bin/env python3
"""Arma la página lista para publicar en la carpeta _site.

Lee configuracion.txt, une cada página de sitio/ con partes/plantilla.html y cambia los marcadores.
Uso:   python3 preparar.py
Prueba: python3 preparar.py --config pruebas/configuracion-ejemplo.txt
No necesita instalar nada. Si falta un dato, lo dice y no arma nada.
"""
import argparse, base64, datetime, hashlib, html, json, re, shutil, sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
ENLACES = ('INSTAGRAM', 'FACEBOOK', 'TIKTOK', 'YOUTUBE', 'MAPA')
FOTOS = ('LOGO', 'FOTO_PORTADA', 'FOTO_PROCESO', 'FOTO_SOBRE')
LISTAS = ('ANUNCIOS', 'CONFIANZA', 'OPINIONES', 'MEDIOS_PAGO', 'ENVIOS')  # varios textos separados por |
OPCIONALES = {*ENLACES, 'RECOGER', 'GTM_ID', 'GOOGLE_VERIFICACION', 'FRASE_RESALTADA', 'SOBRE_TEXTO', 'PAGINAS', *FOTOS, *LISTAS}
SECCIONES = ('confianza', 'categorias', 'destacados', 'proceso', 'encargos', 'sobre', 'blog', 'opiniones', 'preguntas', 'cierre')
PAGINAS = ('blog', 'sobre', 'personaliza', 'aprende', 'precios')  # se pueden quitar; cada una es una carpeta de sitio/
MESES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split()
# El probador usa estas mismas tablas (las copia hacer_probador.py)
LETRAS = {'elegante': ('Fraunces', 'fraunces', '600', 'Georgia,serif'), 'clasica': ('Lora', 'lora', '700', 'Georgia,serif'),
          'moderna': ('Hanken Grotesk', 'hanken-grotesk', '800', 'system-ui,sans-serif'), 'redonda': ('Baloo 2', 'baloo', '700', 'system-ui,sans-serif'),
          'manuscrita': ('Kalam', 'kalam', '700', 'cursive')}
FORMAS = {'redonda': ('999px', '22px'), 'suave': ('10px', '12px'), 'recta': ('0', '0')}
FORMATOS = {
    'DOMINIO': (r'(?!www\.)[a-z0-9-]+(\.[a-z0-9-]+)+', 'solo el dominio, sin https:// ni www. Ejemplo: mitienda.com'),
    'WHATSAPP': (r'\d{10,15}', 'solo números, con el 57 adelante'),
    'CORREO': (r'[^@\s]+@[^@\s]+\.[^@\s]+', 'un correo completo'),
    **{k: (r'https://\S+', 'la dirección completa, con https://') for k in ENLACES},
    'COLOR_PRINCIPAL': (r'#[0-9A-Fa-f]{6}', 'un color como #2F6B57'),
    'COLOR_SUAVE': (r'#[0-9A-Fa-f]{6}', 'un color como #EEF5F0'),
    'COLOR_TEXTO': (r'#[0-9A-Fa-f]{6}', 'un color como #2B3330'),
    'COLOR_ACENTO': (r'#[0-9A-Fa-f]{6}', 'un color como #D9825B'),
    'COLOR_SUAVE_2': (r'#[0-9A-Fa-f]{6}', 'un color como #FBEFE6'),
    'LETRA_TITULOS': ('|'.join(LETRAS), 'una de estas: ' + ', '.join(LETRAS)),
    'FORMA': ('|'.join(FORMAS), 'una de estas: ' + ', '.join(FORMAS)),
    **{f: (r'[A-Za-z0-9_-]+\.(webp|jpg|jpeg|png|svg)', 'solo el nombre de un archivo de sitio/img, sin espacios ni tildes, como logo.webp') for f in FOTOS},
    'SUPABASE_URL': (r'https://[a-z0-9-]+\.supabase\.co', 'como https://abcdefgh.supabase.co, sin nada después'),
    'GTM_ID': (r'GTM-[A-Z0-9]+', 'empieza con GTM-'),
    'TIENDA_ABIERTA': (r'si|no', 'si o no'),
    'PAGO_EN_LINEA': (r'si|no', 'si o no'),
    'POLITICAS_REVISADAS': (r'si|no', 'si o no'),
}


def salir(errores):
    print('No se armó la página. Revisa configuracion.txt:')
    for e in errores:
        print(' -', e)
    sys.exit(1)


def leer_config(ruta):
    c = {}
    for linea in ruta.read_text(encoding='utf-8-sig').splitlines():
        linea = linea.strip()
        if linea and not linea.startswith('#') and '=' in linea:
            k, v = linea.split('=', 1)
            c[k.strip()] = v.strip()
    return c


def es_clave_secreta(v):
    if v.startswith('sb_secret_'):
        return True
    trozos = v.split('.')
    if len(trozos) == 3:  # claves antiguas de Supabase
        try:
            cuerpo = base64.urlsafe_b64decode(trozos[1] + '=' * (-len(trozos[1]) % 4))
            return json.loads(cuerpo).get('role') != 'anon'
        except ValueError:
            return True
    return False


def luz(color):
    def canal(x):
        x = int(x, 16) / 255
        return x / 12.92 if x <= .03928 else ((x + .055) / 1.055) ** 2.4
    r, g, b = (canal(color[i:i + 2]) for i in (1, 3, 5))
    return .2126 * r + .7152 * g + .0722 * b


def contraste(a, b):
    a, b = sorted((luz(a), luz(b)))
    return (b + .05) / (a + .05)


def revisar(c):
    # los nombres que deben existir son los de la configuración vacía original
    esperados = set(re.findall(r'^([A-Z_0-9]+) *=', (RAIZ / 'pruebas/configuracion-ejemplo.txt').read_text(encoding='utf-8'), re.M))
    errores = []
    for k in ('TIENDA_ABIERTA', 'PAGO_EN_LINEA', 'POLITICAS_REVISADAS', 'LETRA_TITULOS', 'FORMA', 'SECCIONES', 'PAGINAS'):
        c[k] = c.get(k, '').lower().replace('í', 'i').replace('á', 'a')
    for k in sorted(esperados):
        v = c.get(k, '')
        if not v or '{{' in v:
            if k in OPCIONALES:
                c[k] = ''
            else:
                errores.append(f'{k}: falta llenarlo')
        elif k in FORMATOS and not re.fullmatch(FORMATOS[k][0], v):
            errores.append(f'{k}: debe ser {FORMATOS[k][1]}')
    for f in FOTOS:
        if c.get(f) and not (RAIZ / 'sitio/img' / c[f]).exists():
            errores.append(f'{f}: no encuentro el archivo {c[f]} en la carpeta sitio/img')
    for k, hay in (('SECCIONES', SECCIONES), ('PAGINAS', PAGINAS)):
        c[k] = [x.strip() for x in c[k].split(',') if x.strip() and '{{' not in x]
        for x in c[k]:
            if x not in hay:
                errores.append(f'{k}: no existe «{x}». Hay: ' + ', '.join(hay))
    for x in c.get('ENVIOS', '').split('|'):
        if x.strip() and not re.fullmatch(r'[^:]+:\s*\d+', x.strip()):
            errores.append(f'ENVIOS: «{x.strip()}» debe ser zona, dos puntos y el valor sin puntos ni signos. Ejemplo: Resto de Colombia: 18000')
    zonas = [x.split(':')[0].strip() for x in partir(c.get('ENVIOS', ''))]
    if len(set(zonas)) < len(zonas):
        errores.append('ENVIOS: hay dos zonas con el mismo nombre')
    if c['PAGO_EN_LINEA'] == 'si':
        if not zonas and not c.get('RECOGER'):
            errores.append('PAGO_EN_LINEA: llena ENVIOS (o RECOGER). Para cobrar, la página tiene que saber cuánto vale el envío')
        if c['TIENDA_ABIERTA'] == 'si' and c['POLITICAS_REVISADAS'] != 'si':
            errores.append('PAGO_EN_LINEA: al cobrar se guardan datos de quien compra. Primero la abogada revisa las políticas y luego pones POLITICAS_REVISADAS = si')
    if es_clave_secreta(c.get('SUPABASE_CLAVE_PUBLICA', '')):
        errores.append('SUPABASE_CLAVE_PUBLICA: esa es una clave SECRETA. Bórrala, cámbiala en Supabase y usa la pública (sb_publishable_)')
    if errores:
        salir(errores)
    fondos = ('#FFFFFF', c['COLOR_SUAVE'], c['COLOR_SUAVE_2'])
    if min(contraste(c['COLOR_PRINCIPAL'], f) for f in fondos) < 4.5:
        print('Aviso: COLOR_PRINCIPAL se lee mal sobre blanco o sobre los fondos claros. Prueba uno más oscuro.')
    if min(contraste(c['COLOR_TEXTO'], f) for f in fondos) < 7:
        print('Aviso: COLOR_TEXTO debe ser más oscuro para que se lea bien.')
    if c['TIENDA_ABIERTA'] == 'si' and c['POLITICAS_REVISADAS'] == 'no':
        print('Aviso: la tienda está abierta y las políticas siguen en BORRADOR.')


def partir(t):
    return [x.strip() for x in t.split('|') if x.strip()]


def derivar(c):
    """Datos que salen de otros. El probador también la usa."""
    w = c['WHATSAPP']
    c['WHATSAPP_VISIBLE'] = f'{w[2:5]} {w[5:8]} {w[8:]}' if re.fullmatch(r'57\d{10}', w) else '+' + w
    c['ANIO'] = str(datetime.date.today().year)
    c['MEDIOS_PAGO_TEXTO'] = ', '.join(partir(c['MEDIOS_PAGO']))
    envios = [(z.strip(), int(v)) for z, v in (x.split(':') for x in partir(c['ENVIOS']))]
    c['ENVIOS_TEXTO'] = ' | '.join(f'{z}: ' + (f'${v:,}'.replace(',', '.') if v else 'gratis') for z, v in envios)
    return envios


def texto_a_html(t):
    """Formato sencillo: ## subtítulo, - lista, 1. lista, **negrita** y [texto](enlace). Lo demás es texto tal cual."""
    def linea(x):
        x = seguro(x)
        x = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', x)
        return re.sub(r'\[([^\]]+)\]\((https://[^\s)]+|/(?!/)[^\s)]*)\)', r'<a href="\2">\1</a>', x)
    sale, parrafo, lista = [], [], None

    def cerrar(nueva=None):
        nonlocal lista
        if parrafo:
            sale.append('<p>' + ' '.join(parrafo) + '</p>')
            parrafo.clear()
        if lista != nueva:
            sale.extend(([f'</{lista}>'] if lista else []) + ([f'<{nueva}>'] if nueva else []))
            lista = nueva
    for x in t.strip().splitlines():
        x = x.strip()
        punto = re.match(r'(-|\d+\.)\s+(.*)', x)
        if punto:
            cerrar('ul' if punto[1] == '-' else 'ol')
            sale.append(f'<li>{linea(punto[2])}</li>')
        elif x.startswith('## '):
            cerrar()
            sale.append(f'<h2>{linea(x[3:])}</h2>')
        elif not x:
            cerrar()
        else:
            if lista:
                cerrar()
            parrafo.append(linea(x))
    cerrar()
    return '\n'.join(sale)


def seguro(x):
    return html.escape(x).replace('{', '&#123;').replace('[[', '&#91;[')


def leer_articulos(borradores=False):
    """Un artículo = un archivo articulos/AAAA-MM-DD-nombre-del-enlace.txt. Los más nuevos van primero."""
    lista, errores = [], []
    for f in sorted((RAIZ / 'articulos').glob('*.txt'), reverse=True):
        m = re.fullmatch(r'(\d{4}-\d\d-\d\d)-([a-z0-9]+(?:-[a-z0-9]+)*)', f.stem)
        cabeza, raya, texto = f.read_text(encoding='utf-8-sig').replace('\r\n', '\n').partition('\n---\n')
        a = dict([y.strip() for y in x.split('=', 1)] for x in cabeza.splitlines() if '=' in x)
        if a.get('PUBLICAR', 'no').lower() not in ('si', 'sí') and not borradores:
            continue
        try:
            dia = datetime.date.fromisoformat(m[1])
        except (TypeError, ValueError):
            errores.append(f'{f.name}: el nombre debe ser como 2026-01-31-mi-articulo.txt, sin tildes ni espacios')
            continue
        if not raya or not a.get('TITULO') or not a.get('RESUMEN') or not texto.strip():
            errores.append(f'{f.name}: necesita TITULO, RESUMEN, una línea con --- y el texto debajo')
        if a.get('FOTO') and (not re.fullmatch(FORMATOS['LOGO'][0], a['FOTO']) or not (RAIZ / 'sitio/img' / a['FOTO']).exists()):
            errores.append(f"{f.name}: no encuentro la foto {a['FOTO']} en sitio/img")
        lista.append({**a, 'dia': m[1], 'fecha': f'{dia.day} de {MESES[dia.month - 1]} de {dia.year}', 'slug': m[2], 'texto': texto})
    if len({a['slug'] for a in lista}) < len(lista):
        errores.append('Hay dos artículos con el mismo nombre de enlace')
    if errores:
        salir(errores)
    return lista


def tarjeta_articulo(a, nivel):
    foto = f'<img src="/img/{a["FOTO"]}" alt="" loading="lazy">' if a.get('FOTO') else '[[DIBUJO:articulo]]'
    return (f'<a class="nota" href="/blog/{a["slug"]}/"><div class="marco">{foto}</div><p class="antetitulo">{seguro(a.get("CATEGORIA") or "Blog")}</p>'
            f'<{nivel}>{seguro(a["TITULO"])}</{nivel}><p>{seguro(a["RESUMEN"])}</p></a>')


def pagina_articulo(a):
    p = (RAIZ / 'partes/articulo.html').read_text(encoding='utf-8')
    foto = f'<div class="marco"><img src="/img/{a["FOTO"]}" alt="{seguro(a["TITULO"])}"></div>' if a.get('FOTO') else ''
    for k, v in (('CATEGORIA', seguro(a.get('CATEGORIA') or 'Artículo')), ('TITULO', seguro(a['TITULO'])),
                 ('FECHA', f'<time datetime="{a["dia"]}">{a["fecha"]}</time>'), ('FOTO', foto), ('TEXTO', texto_a_html(a['texto']))):
        p = p.replace(f'[[{k}]]', v)
    return p


def condiciones(texto, activas):
    """<!--SI:X--> … <!--FIN:X--> se queda solo si X está activa. Puede haber una dentro de otra."""
    n = 1
    while n:
        texto, n = re.subn(r'<!--SI:(\w+)-->(.*?)<!--FIN:\1-->', lambda m: m[2] if m[1] in activas else '', texto, flags=re.S)
    return texto


def repetir(texto, c):
    """<!--CADA:X--> … {{ITEM}} … <!--FINCADA:X--> se repite por cada texto de la lista X."""
    return re.sub(r'<!--CADA:(\w+)-->(.*?)<!--FINCADA:\1-->', lambda m: ''.join(
        m[2].replace('{{ITEM}}', html.escape(x.strip()).replace('{', '&#123;')) for x in c[m[1]].split('|') if x.strip()), texto, flags=re.S)


def cambiar(texto, valores, escapar=False):
    def uno(m):
        if m[1] not in valores:
            raise SystemExit(f'Marcador desconocido: {m[0]}')
        return html.escape(valores[m[1]]) if escapar else valores[m[1]]
    return re.sub(r'\{\{([A-Z_0-9]+)\}\}', uno, texto)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--config', default=RAIZ / 'configuracion.txt', type=Path)
    ap.add_argument('--salida', default=RAIZ / '_site', type=Path)
    ap.add_argument('--borradores', action='store_true', help='muestra también los artículos con PUBLICAR = no')
    a = ap.parse_args()
    c = leer_config(a.config)
    revisar(c)
    articulos = leer_articulos(a.borradores) if 'blog' in c['PAGINAS'] else []
    paginas = [x for x in c['PAGINAS'] if (x != 'blog' or articulos) and (x != 'sobre' or c['SOBRE_TEXTO'])]

    envios = derivar(c)
    abierta, pago = c['TIENDA_ABIERTA'] == 'si', c['PAGO_EN_LINEA'] == 'si'
    activas = {n for n, si in {
        'ABIERTA': abierta, 'CERRADA': not abierta, 'PAGO': pago, 'SIN_PAGO': not pago, 'PEDIDOS': abierta or pago, 'BORRADOR': c['POLITICAS_REVISADAS'] == 'no',
        'GTM': c['GTM_ID'], **{k: c[k] for k in (*ENLACES, 'MEDIOS_PAGO', 'ENVIOS', 'RECOGER')}, 'REDES': any(c[k] for k in ENLACES[:4]),
        'ENTREGA': c['ENVIOS'] or c['RECOGER'], 'VER_OPINIONES': c['OPINIONES'] and 'opiniones' in c['SECCIONES'], 'VERIFICACION': c['GOOGLE_VERIFICACION'],
        **{('' if x in paginas else 'SIN_') + 'PAG_' + x.upper(): True for x in PAGINAS}, 'ANUNCIOS': c['ANUNCIOS'], 'FRASE_RESALTADA': c['FRASE_RESALTADA'],
        **{f: c[f] for f in FOTOS}, **{'SIN_' + f: not c[f] for f in FOTOS}}.items() if si}
    letra, archivo, peso, respaldo = LETRAS[c['LETRA_TITULOS']]
    c.update(TITULOS=f'"{letra}",{respaldo}', TITULOS_ARCHIVO=archivo, TITULOS_PESO=peso)
    c['RADIO_BOTON'], c['RADIO_CAJA'] = FORMAS[c['FORMA']]
    vacias = {'sobre': not c['SOBRE_TEXTO'], 'opiniones': not c['OPINIONES'], 'confianza': not c['CONFIANZA'], 'blog': 'blog' not in paginas}
    inicio = '\n'.join((RAIZ / f'partes/inicio/{x}.html').read_text(encoding='utf-8') for x in c['SECCIONES'] if not vacias.get(x))
    textos = {k: v for k, v in c.items() if isinstance(v, str)}
    url = 'https://' + c['DOMINIO']

    if a.salida.exists():
        if not (a.salida / '.armado-por-preparar').exists():
            raise SystemExit(f'{a.salida} ya existe y no la creó este programa; no la borro.')
        shutil.rmtree(a.salida)
    shutil.copytree(RAIZ / 'sitio', a.salida)
    (a.salida / '.armado-por-preparar').touch()
    (a.salida / '.nojekyll').touch()
    for x in PAGINAS:
        if x not in paginas:
            shutil.rmtree(a.salida / x)

    # JSON seguro dentro de <script>
    js = lambda d: json.dumps(d, ensure_ascii=False).replace('<', '\\u003c')
    negocio = {'@context': 'https://schema.org', '@type': 'OnlineStore', 'name': c['NOMBRE_TIENDA'], 'url': url + '/',
               'description': c['DESCRIPCION_TIENDA'], 'email': c['CORREO'], 'telephone': '+' + c['WHATSAPP']}
    if any(c[k] for k in ENLACES[:4]):
        negocio['sameAs'] = [c[k] for k in ENLACES[:4] if c[k]]
    plantilla = (RAIZ / 'partes/plantilla.html').read_text(encoding='utf-8')
    for x in articulos:
        pub = {'@context': 'https://schema.org', '@type': 'BlogPosting', 'headline': x['TITULO'], 'description': x['RESUMEN'], 'datePublished': x['dia'],
               'mainEntityOfPage': f"{url}/blog/{x['slug']}/", 'author': {'@type': 'Organization', 'name': c['NOMBRE_TIENDA']}}
        if x.get('FOTO'):
            pub['image'] = f"{url}/img/{x['FOTO']}"
        limpio = lambda t: t.replace('{', '').replace('}', '')
        cabeza = {'titulo': limpio(x['TITULO']) + ' | {{NOMBRE_TIENDA}}', 'descripcion': limpio(x['RESUMEN']), 'ruta': f"/blog/{x['slug']}/"}
        destino = a.salida / 'blog' / x['slug']
        destino.mkdir()
        (destino / 'index.html').write_text('<!--PAGINA ' + js(cabeza).replace('>', '\\u003e') + '-->\n' + pagina_articulo(x)
            + '<script type="application/ld+json">' + js(pub).replace('{{', '{ {') + '</script>\n', encoding='utf-8')
    ultimos = ''.join(tarjeta_articulo(x, 'h3') for x in articulos[:3])
    todos = ''.join(tarjeta_articulo(x, 'h2') for x in articulos)
    mapa = []
    for f in sorted(a.salida.rglob('*.html')):
        crudo = f.read_text(encoding='utf-8')
        m = re.match(r'<!--PAGINA (\{.*?\})-->\s*', crudo, re.S)
        if not m:
            raise SystemExit(f'{f}: falta la primera línea <!--PAGINA {{…}}-->')
        datos = json.loads(m[1])
        indexar = abierta and datos.get('indexar', True)
        ficha = datos.get('ficha', False)  # una sola página para todos los productos: tienda.js pone el enlace de cada uno
        if indexar and not ficha:
            mapa.append(url + datos['ruta'])
        pagina = plantilla.replace('[[CONTENIDO]]', crudo[m.end():]).replace('[[SECCIONES]]', inicio)
        pagina = pagina.replace('[[ULTIMOS]]', ultimos).replace('[[ARTICULOS]]', todos)
        pagina = re.sub(r'\[\[DIBUJO:(\w+)\]\]', lambda d: (RAIZ / f'partes/dibujos/{d[1]}.svg').read_text(encoding='utf-8'), pagina)
        pagina = condiciones(repetir(pagina, c), activas | ({'NO_INDEXAR'} if not indexar else set() if ficha else {'INDEXAR'}))
        titulo = cambiar(datos['titulo'], textos)
        pagina = cambiar(pagina, {**textos, 'TITULO': titulo, 'DESCRIPCION': cambiar(datos['descripcion'], textos), 'URL': url + datos['ruta']}, True)
        pagina = pagina.replace('[[NEGOCIO]]', js(negocio))
        f.write_text(pagina, encoding='utf-8')
        if datos['ruta'] == '/politicas/':  # huella del texto: queda en cada pedido para saber qué políticas aceptó la persona
            version = hashlib.sha256(re.search(r'<h1>.*</section>', pagina, re.S)[0].encode()).hexdigest()[:12]

    for f in a.salida.rglob('*'):
        if f.name in ('tienda.css', 'robots.txt', 'llms.txt', 'icono.svg') and 'fonts' not in f.parts:
            f.write_text(cambiar(condiciones(f.read_text(encoding='utf-8'), activas), textos), encoding='utf-8')
    publico = {'nombre': c['NOMBRE_TIENDA'], 'url': url, 'whatsapp': c['WHATSAPP'], 'supabaseUrl': c['SUPABASE_URL'],
               'supabaseClave': c['SUPABASE_CLAVE_PUBLICA'], 'gtm': c['GTM_ID'], 'abierta': abierta,
               'envios': [{'zona': z, 'precio': v} for z, v in envios], 'recoger': c['RECOGER'], 'pago': pago}
    # Lo lee la función «pagos» de Supabase para cobrar el envío correcto
    (a.salida / 'tarifas.json').write_text(json.dumps({'pago': pago, 'abierta': abierta, 'envios': publico['envios'], 'recoger': bool(c['RECOGER']), 'politicas': version}, ensure_ascii=False), encoding='utf-8')
    (a.salida / 'js/configuracion.js').write_text('window.TIENDA = ' + js(publico) + ';\n', encoding='utf-8')
    (a.salida / 'sitemap.xml').write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + ''.join(f'  <url><loc>{html.escape(u)}</loc></url>\n' for u in mapa) + '</urlset>\n', encoding='utf-8')
    print(f'Listo: {a.salida} ({"ABIERTA" if abierta else "todavía cerrada: «Abrimos pronto»"})')


if __name__ == '__main__':
    main()
