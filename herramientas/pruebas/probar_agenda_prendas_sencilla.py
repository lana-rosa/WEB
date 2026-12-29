"""Prendas a medida más sencilla (29-dic-2026): cinco preguntas, el resultado a la vista y lo demás plegado.  python3 -m http.server 8765 y luego este archivo."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from agenda_util import *
T = Prueba(); H = '#prendas-medida '; CAB = H + '.vers-item.abierta .vers-cab'
CAJAS = ['cliente', 'prenda', 'talla', 'ajuste', 'color', 'busto', 'cintura', 'cadera', 'hombros', 'largo', 'manga', 'brazo', 'puno', 'cabeza', 'ancho', 'pts', 'vts', 'notas']
D = {'ag-duena': 'J', 'ag-pr-cliente': 'Ana', 'ag-pr-prenda': 'Suéter', 'ag-pr-talla': 'M', 'ag-pr-color': '#3399cc', 'ag-pr-pts': '16', 'ag-pr-vts': '18', 'ag-pr-busto': '95', 'ag-pr-hombros': '39', 'ag-pr-largo': '58', 'ag-pr-manga': '43', 'ag-pr-brazo': '30', 'ag-pr-puno': '16', 'ag-pr-cabeza': '56', 'ag-pr-notas': 'Cuello alto',
     '_ver': {'prendas-medida': {'orden': ['k1', 'k2'], 'actual': 'k1', 'sig': 3, 'v': {'k1': {}, 'k2': {'ag-pr-prenda': 'Gorro', 'ag-pr-talla': 'S', 'ag-pr-cabeza': '55', 'ag-pr-largo': '20', 'ag-pr-color': '#e74e96'}}}}}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    for w in (360, 390, 1280):
        n = '%d px: ' % w; pg = abrir(contexto(b, w, 844, datos=D, config_abierta=False), 'prendas-medida', 1500, config=False)
        vis = lambda *ids: [pg.locator('#ag-pr-' + i).is_visible() for i in ids]
        que = lambda k: pg.inner_text(H + '.fs-bloque:has(#pr-b-%s) .pd-mas-que' % k)
        T.v(n + 'siguen las 18 casillas de siempre, una sola vez', all(pg.locator('#ag-pr-' + i).count() == 1 for i in CAJAS))
        T.v(n + 'al entrar se ve la lista; ni casillas ni resultado', pg.locator(H + '.vers-cab:visible').count() == 2 and not any(vis('cliente', 'busto')) and not pg.locator('#pr-calculos').is_visible())
        pg.click(CAB); pg.wait_for_timeout(300)
        T.v(n + 'al abrir salen las cinco preguntas y el resultado', all(vis('cliente', 'prenda', 'talla', 'pts', 'vts')) and not any(vis('busto', 'ajuste', 'color', 'notas')) and 'Monta' in pg.inner_text('#pr-calculos'))
        T.v(n + 'dice cuántas medidas hay (solo las de esa prenda) y que se revisen', que('medidas') == '6 medidas escritas. Revisa que sean las de tu clienta' and que('mas') == 'Ya tienes 1 dato escrito aquí', [que('medidas'), que('mas')])
        T.v(n + 'el dibujo está plegado', not pg.locator('#pr-maniqui').is_visible())
        pg.click('#pr-b-dibujo'); pg.wait_for_timeout(150); T.v(n + '«Ver cómo quedaría» muestra el maniquí y las piezas', pg.locator('#pr-maniqui svg').is_visible() and pg.locator('#pr-esquema svg').is_visible())
        pg.click('#pr-b-medidas'); pg.wait_for_timeout(150)
        T.v(n + '«Medidas de la clienta» muestra solo las de la prenda', all(vis('busto', 'hombros', 'largo', 'manga', 'brazo', 'puno')) and not any(vis('cabeza', 'cintura', 'ancho')) and pg.input_value('#ag-pr-busto') == '95')
        antes = pg.inner_text('#pr-calculos'); pg.fill('#ag-pr-busto', '110'); pg.wait_for_timeout(400); T.v(n + 'cambiar una medida cambia el resultado', pg.inner_text('#pr-calculos') != antes and '110 de busto' in pg.inner_text('#pr-calculos'))
        pg.click('#pr-b-mas'); pg.wait_for_timeout(150); T.v(n + '«Más datos» trae cómo le queda, color y notas', all(vis('ajuste', 'color', 'notas')) and pg.input_value('#ag-pr-color') == '#3399cc')
        T.v(n + 'sin desplazamiento horizontal', pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"))
        pg.click(H + '.pd-listo'); pg.wait_for_timeout(200); T.v(n + '«Listo» cierra la prenda y su resultado', not any(vis('cliente')) and not pg.locator('#pr-calculos').is_visible())
        pg.click(H + '.vers-item:nth-child(2) .vers-cab'); pg.wait_for_timeout(400)
        T.v(n + 'la otra prenda abre con lo suyo y pide la muestra', pg.input_value('#ag-pr-prenda') == 'Gorro' and 'Escribe tu muestra' in pg.inner_text('#pr-aviso') and que('medidas').startswith('2 medidas'), que('medidas'))
        pg.click(H + '.vers-nueva'); pg.wait_for_timeout(300)
        T.v(n + '«Agregar prenda» abre una en blanco, con el rosado de siempre (antes quedaba negro)', pg.locator(H + '.vers-item').count() == 3 and pg.input_value('#ag-pr-prenda') == '' and pg.input_value('#ag-pr-color') == '#e74e96', pg.input_value('#ag-pr-color'))
        T.v(n + 'sin prenda solo dice qué hacer', 'Elige la prenda' in pg.inner_text('#pr-resultado') and not pg.locator('#pr-b-dibujo').is_visible() and not pg.locator('#pr-imprimir').is_visible())
        pg.click(H + '.vers-nueva'); pg.wait_for_timeout(200); T.v(n + 'si ya hay una en blanco no crea otra', pg.locator(H + '.vers-item').count() == 3)
        T.v(n + 'el botón dice «Borrar esta prenda»', 'Borrar esta prenda' in pg.inner_text(H + '.vers-borrar')); pg.click(H + '.vers-borrar'); pg.wait_for_timeout(300)
        T.v(n + 'borrar quita solo esa', pg.locator(H + '.vers-item').count() == 2)
        pg.evaluate("window.lrVersiones.abrir('prendas-medida', 'k1')"); pg.wait_for_timeout(300)
        T.v(n + 'la primera conserva todo', pg.input_value('#ag-pr-cliente') == 'Ana' and pg.input_value('#ag-pr-busto') == '110' and pg.input_value('#ag-pr-notas') == 'Cuello alto' and pg.input_value('#ag-pr-color') == '#3399cc')
        pg.emulate_media(media='print'); T.v(n + 'al imprimir la hoja sale todo', all(vis('cliente', 'busto', 'notas')) and pg.locator('#pr-maniqui svg').is_visible() and pg.locator('#pr-calculos').is_visible())
        T.v(n + 'sin errores de JavaScript', not pg.errs, pg.errs[:2])
    b.close()
T.fin()
