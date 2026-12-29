"""Mi semana tejiendo más sencilla (29-dic-2026): meta y siete días a la vista; compras y fecha plegadas.  python3 -m http.server 8765 y luego este archivo."""
import sys, os, datetime; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from agenda_util import *
T = Prueba(); H = '#semana-tejiendo '; CAB = H + '.vers-item.abierta .vers-cab'; DIAS = ['lun', 'mar', 'mie', 'jue', 'vie', 'sab', 'dom']
D = {'ag-duena': 'J', 'ag-semana': '12/10/2026', 'ag-meta': 'Terminar el osito de Lucía', 'ag-lun': 'Cabeza', 'ag-comprar': 'Ojos de 10 mm\nRelleno',
     '_ver': {'semana-tejiendo': {'orden': ['k2', 'k1'], 'actual': 'k1', 'sig': 3, 'v': {'k1': {}, 'k2': {'ag-semana': '05/10/2026', 'ag-vie': 'Medias'}}}}}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    for w in (360, 390, 1280):
        n = '%d px: ' % w; pg = abrir(contexto(b, w, 844, datos=D, config_abierta=False), 'semana-tejiendo', 1500, config=False)
        vis = lambda *i: [pg.locator('#ag-' + x).is_visible() for x in i]
        que = lambda k: pg.inner_text(H + '.fs-bloque:has(#se-b-%s) .pd-mas-que' % k)
        tit = lambda: pg.locator(H + '.vers-cab .ficha-titulo').all_inner_texts()
        hoy = datetime.date.fromisoformat(pg.evaluate("new Date().toLocaleDateString('sv')")); lun = hoy - datetime.timedelta(days=hoy.weekday()); f = lambda d: d.strftime('%d/%m/%Y')
        T.v(n + 'siguen las 10 casillas de siempre, una sola vez', all(pg.locator('#ag-' + i).count() == 1 for i in DIAS + ['semana', 'meta', 'comprar']))
        T.v(n + 'al entrar se ve la lista, la última de primera', tit() == ['Semana del 12/10/2026', 'Semana del 05/10/2026'] and not any(vis('meta', 'lun')), tit())
        T.v(n + 'la meta sale completa en la lista', 'Terminar el osito de Lucía' in pg.inner_text(CAB))
        pg.click(CAB); pg.wait_for_timeout(300)
        T.v(n + 'al abrir salen la meta y los siete días; compras y fecha no', all(vis('meta', *DIAS)) and not any(vis('comprar', 'semana')))
        T.v(n + 'un día por renglón', pg.evaluate("ds => { const y = ds.map(d => document.getElementById('ag-' + d).getBoundingClientRect().top); return y.every((v, i) => !i || v > y[i - 1] + 30); }", DIAS))
        T.v(n + 'dice cuántos materiales hay', que('compras') == 'Ya tienes 2 datos escritos aquí' and que('fecha') == 'La semana se pone sola', que('compras'))
        pg.click('#se-b-compras'); pg.click('#se-b-fecha'); pg.wait_for_timeout(200)
        T.v(n + 'los botones muestran compras (con su botón) y fecha', all(vis('comprar', 'semana')) and pg.locator(H + '.compras-semana button').is_visible() and pg.input_value('#ag-semana') == '12/10/2026')
        alto = pg.locator('#ag-mar').bounding_box()['height']; pg.fill('#ag-mar', 'Brazos\nPiernas\nOrejas\nCola'); pg.wait_for_timeout(200); T.v(n + 'la casilla del día crece al escribir', pg.locator('#ag-mar').bounding_box()['height'] > alto + 20)
        T.v(n + 'sin desplazamiento horizontal', pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"))
        pg.click(H + '.pd-listo'); pg.wait_for_timeout(200); T.v(n + '«Listo» cierra la semana', not any(vis('meta', 'lun')))
        pg.click(H + '.vers-nueva'); pg.wait_for_timeout(300); T.v(n + '«Agregar semana» propone la actual si hace tiempo no se usa', tit()[0] == 'Semana del ' + f(lun) and pg.input_value('#ag-lun') == '', tit())
        pg.click(H + '.vers-nueva'); pg.wait_for_timeout(300); T.v(n + 'aunque la de hoy esté en blanco deja planear la siguiente', tit()[0] == 'Semana del ' + f(lun + datetime.timedelta(days=7)) and len(tit()) == 4, tit())
        pg.click(H + '.vers-nueva'); pg.wait_for_timeout(300); T.v(n + 'si la siguiente está en blanco no crea otra', len(tit()) == 4, tit())
        pg.click(H + '.vers-borrar'); pg.wait_for_timeout(300); T.v(n + 'borrar quita solo esa', len(tit()) == 3 and 'Semana del 12/10/2026' in tit(), tit())
        pg.evaluate("window.lrVersiones.abrir('semana-tejiendo', 'k2')"); pg.wait_for_timeout(300); T.v(n + 'la semana más vieja conserva lo suyo', pg.input_value('#ag-vie') == 'Medias' and pg.input_value('#ag-lun') == '')
        pg.evaluate("window.lrVersiones.abrir('semana-tejiendo', 'k1')"); pg.wait_for_timeout(300); T.v(n + 'y la otra también', pg.input_value('#ag-lun') == 'Cabeza' and 'Orejas' in pg.input_value('#ag-mar') and 'Relleno' in pg.input_value('#ag-comprar'))
        pg.emulate_media(media='print'); T.v(n + 'al imprimir sale todo', all(vis('meta', 'comprar', 'semana', *DIAS)))
        T.v(n + 'sin errores de JavaScript', not pg.errs, pg.errs[:2])
    pg = abrir(contexto(b, 390, 844, datos={'ag-duena': 'J'}, config_abierta=False), 'semana-tejiendo', 1500, config=False)
    T.v('quien empieza ve la semana de hoy ya abierta', pg.locator('#ag-meta').is_visible() and pg.locator(H + '.vers-item').count() == 1 and pg.input_value('#ag-semana') != '')
    b.close()
T.fin()
