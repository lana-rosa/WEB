"""Prioridades del mes más sencilla (29-dic-2026): tres prioridades y meta de ventas a la vista; lo demás plegado.  python3 -m http.server 8765 y luego este archivo."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from agenda_util import *
T = Prueba(); H = '#prioridades-mes '; CAB = H + '.vers-item.abierta .vers-cab'
MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
CAJAS = ['mes', 'meta', 'frase', 'ok1', 'ok2', 'ok3', 'p1', 'p2', 'p3', 'proyectos', 'terminar', 'habito', 'gracias', 'final']
D = {'ag-duena': 'J', 'ag-pm-mes': 'Marzo 2026', 'ag-pm-p1': 'Terminar el osito', 'ag-pm-ok1': True, 'ag-pm-p2': 'Tomar fotos', 'ag-pm-meta': '$ 500.000', 'ag-pm-frase': 'Un punto a la vez', 'ag-pm-habito': 'Tejer 20 minutos',
     '_ver': {'prioridades-mes': {'orden': ['k2', 'k1'], 'actual': 'k1', 'sig': 3, 'v': {'k1': {}, 'k2': {'ag-pm-mes': 'Febrero 2026', 'ag-pm-final': 'Muy bien'}}}}}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    for w in (360, 390, 1280):
        n = '%d px: ' % w; pg = abrir(contexto(b, w, 844, datos=D, config_abierta=False), 'prioridades-mes', 1500, config=False)
        vis = lambda *i: [pg.locator('#ag-pm-' + x).is_visible() for x in i]
        que = lambda k: pg.inner_text(H + '.fs-bloque:has(#pm-b-%s) .pd-mas-que' % k)
        tit = lambda: pg.locator(H + '.vers-cab .ficha-titulo').all_inner_texts()
        a, m = pg.evaluate("[new Date().getFullYear(), new Date().getMonth()]"); hoy = '%s %d' % (MESES[m], a); sig = '%s %d' % (MESES[(m + 1) % 12], a + (m == 11))
        T.v(n + 'siguen las 14 casillas de siempre, una sola vez', all(pg.locator('#ag-pm-' + i).count() == 1 for i in CAJAS))
        T.v(n + 'al entrar se ve la lista, el último mes de primero', tit() == ['Marzo 2026', 'Febrero 2026'] and not any(vis('p1', 'meta')), tit())
        T.v(n + 'dice cuántas prioridades se lograron', 'Lograste 1 de 2' in pg.inner_text(CAB))
        pg.click(CAB); pg.wait_for_timeout(300)
        T.v(n + 'al abrir salen las tres prioridades y la meta; lo demás no', all(vis('p1', 'p2', 'p3', 'ok1', 'ok2', 'ok3', 'meta')) and not any(vis('mes', 'frase', 'proyectos', 'terminar', 'habito', 'gracias', 'final')))
        T.v(n + 'cada botón dice qué hay', [que(k) for k in ('planes', 'fue', 'mes')] == ['Ya tienes 2 datos escritos aquí', 'Para el final del mes', 'El mes se pone solo'], [que(k) for k in ('planes', 'fue', 'mes')])
        for k, cs in (('planes', ['proyectos', 'terminar', 'habito', 'frase']), ('fue', ['final', 'gracias']), ('mes', ['mes'])):
            pg.click('#pm-b-' + k); pg.wait_for_timeout(150); T.v(n + 'el botón «%s» muestra lo suyo' % k, all(vis(*cs)))
        pg.check('#ag-pm-ok2'); pg.wait_for_timeout(200); T.v(n + 'marcar una prioridad cambia la cuenta', 'Lograste 2 de 2' in pg.inner_text(CAB))
        T.v(n + 'sin desplazamiento horizontal', pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"))
        pg.click(H + '.pd-listo'); pg.wait_for_timeout(200); T.v(n + '«Listo» cierra el mes', not any(vis('p1', 'meta')))
        pg.click(H + '.vers-nueva'); pg.wait_for_timeout(300); T.v(n + '«Agregar mes» propone el actual si hace tiempo no se usa', tit()[0] == hoy and pg.input_value('#ag-pm-p1') == '' and not pg.is_checked('#ag-pm-ok1'), tit())
        pg.click(H + '.vers-nueva'); pg.wait_for_timeout(300); T.v(n + 'aunque el actual esté en blanco deja planear el siguiente', tit()[0] == sig and len(tit()) == 4, tit())
        pg.click(H + '.vers-nueva'); pg.wait_for_timeout(300); T.v(n + 'si el siguiente está en blanco no crea otro', len(tit()) == 4, tit())
        pg.click(H + '.vers-borrar'); pg.wait_for_timeout(300); T.v(n + 'borrar quita solo ese', len(tit()) == 3 and 'Marzo 2026' in tit(), tit())
        pg.evaluate("window.lrVersiones.abrir('prioridades-mes', 'k2')"); pg.wait_for_timeout(300); T.v(n + 'el mes más viejo conserva lo suyo', pg.input_value('#ag-pm-final') == 'Muy bien' and pg.input_value('#ag-pm-p1') == '')
        pg.evaluate("window.lrVersiones.abrir('prioridades-mes', 'k1')"); pg.wait_for_timeout(300); T.v(n + 'y el otro también', pg.input_value('#ag-pm-p1') == 'Terminar el osito' and pg.is_checked('#ag-pm-ok2') and pg.input_value('#ag-pm-frase') == 'Un punto a la vez')
        pg.emulate_media(media='print'); T.v(n + 'al imprimir sale todo', all(vis(*CAJAS)))
        T.v(n + 'sin errores de JavaScript', not pg.errs, pg.errs[:2])
    pg = abrir(contexto(b, 390, 844, datos={'ag-duena': 'J'}, config_abierta=False), 'prioridades-mes', 1500, config=False)
    T.v('quien empieza ve el mes de hoy ya abierto', pg.locator('#ag-pm-p1').is_visible() and pg.locator(H + '.vers-item').count() == 1 and pg.input_value('#ag-pm-mes') != '')
    b.close()
T.fin()
