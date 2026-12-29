"""Mis patrones guardados más sencilla (29-dic-2026): dos preguntas, cuadrito «Ya lo tejí», «Ya tejidos» plegados, lo diseñado debajo.
   Uso: con un servidor en la raíz (python3 -m http.server 8765), python3 herramientas/pruebas/probar_agenda_patrones_sencillo.py"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from agenda_util import *
T = Prueba(); H = '#coleccion-patrones '
D = {'ag-pt1-patron': 'Osito de apego', 'ag-pt1-fuente': 'Taller', 'ag-pt1-dificultad': 'Fácil', 'ag-pt1-guardado': True, 'ag-pt1-dondeguardo': 'Carpeta verde', 'ag-pt2-patron': 'Chal', 'ag-pt3-patron': 'Pulpo', 'ag-pt3-tejido': True,
     'ag-c1-material': 'Lana Alize', 'ag-c1-cantidad': '2', 'ag-c1-comprado': True}
LISTA = "[...document.querySelectorAll('#tabla-patrones tr.ficha')].filter(t => t.offsetParent).map(t => [t.getBoundingClientRect(), t]).sort((a,b) => a[0].top - b[0].top || a[0].left - b[0].left).map(x => x[1].querySelector('.ficha-titulo').textContent)"
CASILLAS = "[...document.querySelectorAll('#tabla-patrones [data-guardar]')].filter(e => e.offsetParent).map(e => e.id).sort()"
def datos(pg): return json.loads(pg.evaluate("localStorage.getItem('rosinaAgenda')"))
fila = lambda n: '#tabla-patrones tr[data-fila="%d"] ' % n
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    for w, h in ((360, 780), (390, 844), (1280, 800)):
        t = '%d: ' % w; pg = abrir(contexto(b, w, h, datos=D, config_abierta=False), 'coleccion-patrones', 1500, config=False); ver = lambda s: pg.locator(s).is_visible()
        T.v(t + 'por tejer en orden alfabético y lo tejido plegado con su cuenta', pg.evaluate(LISTA) == ['Chal', 'Osito de apego'] and pg.inner_text(H + '.pd-n') == '1', pg.evaluate(LISTA))
        T.v(t + 'sin botones repetidos y sin la caja vacía de lo diseñado', ver(H + '.pd-agregar') and not ver(H + '.ficha-barra') and not ver('#patrones-propios'))
        T.v(t + 'no cambia nada de lo guardado al entrar', {k: v for k, v in datos(pg).items() if k in D} == D)
        pg.click(fila(2) + '.pd-check'); pg.wait_for_timeout(400)
        T.v(t + 'el cuadrito marca «Ya lo tejí», sin tachar, y se queda en su sitio', datos(pg).get('ag-pt2-tejido') is True and pg.evaluate(LISTA) == ['Chal', 'Osito de apego'] and 'Ya lo tejí' in pg.inner_text(fila(2) + '.ficha-meta') and pg.evaluate("getComputedStyle(document.querySelector('#tabla-patrones tr[data-fila=\"2\"] .ficha-titulo')).textDecorationLine") == 'none')
        pg.click(fila(2) + '.pd-check'); pg.wait_for_timeout(400); T.v(t + 'tocarlo otra vez lo desmarca y no toca la lista de compras', not datos(pg).get('ag-pt2-tejido') and datos(pg).get('ag-c1-comprado') is True)
        pg.click(fila(2) + '.pd-check'); pg.wait_for_timeout(300); pg.evaluate("lrIrAHoja('mis-ideas')"); pg.wait_for_timeout(400); pg.evaluate("lrIrAHoja('coleccion-patrones')"); pg.wait_for_timeout(500)
        T.v(t + 'al volver a la hoja pasa a «Ya tejidos»', pg.evaluate(LISTA) == ['Osito de apego'] and pg.inner_text(H + '.pd-n') == '2', pg.evaluate(LISTA))
        pg.click(H + '.pd-g2 button'); pg.wait_for_timeout(300); T.v(t + '«Ya tejidos» se abre', set(pg.evaluate(LISTA)) == {'Osito de apego', 'Chal', 'Pulpo'})
        pg.click(H + '.pd-agregar'); pg.wait_for_timeout(400); T.v(t + 'agregar: dos casillas', pg.evaluate(CASILLAS) == ['ag-pt4-fuente', 'ag-pt4-patron'], pg.evaluate(CASILLAS))
        pg.fill('#ag-pt4-patron', 'Bolso'); pg.fill('#ag-pt4-fuente', 'Revista'); pg.click(fila(4) + '.pd-mas button'); pg.wait_for_timeout(300)
        T.v(t + '«Más datos» muestra todas las casillas de siempre', pg.evaluate(CASILLAS) == ['ag-pt4-' + c for c in ('dificultad', 'dondeguardo', 'fuente', 'guardado', 'patron', 'tejido')], pg.evaluate(CASILLAS))
        pg.select_option('#ag-pt4-dificultad', 'Media'); pg.wait_for_timeout(200); pg.click(fila(4) + '.pd-listo'); pg.wait_for_timeout(500); d = datos(pg)
        T.v(t + 'se guarda y queda en su lugar', d['ag-pt4-patron'] == 'Bolso' and d['ag-pt4-dificultad'] == 'Media' and pg.evaluate(LISTA)[0] == 'Bolso' and pg.inner_text(H + '.pd-aviso') == 'Patrón guardado.', pg.evaluate(LISTA))
        pg.click(fila(4) + '.ficha-cab'); pg.wait_for_timeout(300); pg.click(fila(4) + '.ficha-borrar'); pg.wait_for_timeout(600); T.v(t + 'borrar quita solo ese', 'Bolso' not in pg.evaluate(LISTA) and datos(pg)['ag-pt1-patron'] == 'Osito de apego')
        pg.click('#buscar-lupa'); pg.fill('#buscar-agenda', 'carpeta verde'); pg.wait_for_timeout(500); pg.click('.bus-res >> nth=0'); pg.wait_for_timeout(700); T.v(t + 'el buscador llega hasta «Más datos»', ver('#ag-pt1-dondeguardo'))
        pg.evaluate("lrImportarPatrones([{clave:'x1', nombre:'Medusa', fecha:'2026-12-20'}])"); pg.wait_for_timeout(600); T.v(t + 'un patrón comprado entra solo a la lista', datos(pg).get('ag-pt4-patron') == 'Medusa' and 'Medusa' in pg.evaluate(LISTA) and ver('#patrones-auto'), pg.evaluate(LISTA))
        pg.emulate_media(media='print'); T.v(t + 'al imprimir salen todos, también los tejidos', pg.evaluate("[1,2,3].every(n => getComputedStyle(document.querySelector('#tabla-patrones tr[data-fila=\"' + n + '\"]')).display !== 'none')")); pg.emulate_media(media='screen'); pg.wait_for_timeout(400)
        T.v(t + 'sin desplazamiento horizontal ni errores', pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1") and not pg.errs, pg.errs[:2]); pg.context.close()
        pg = abrir(contexto(b, w, h, datos=dict(D, **{'ag-dp-nombre': 'Ovejita Rosa'}), config_abierta=False), 'coleccion-patrones', 1500, config=False)
        T.v(t + 'lo diseñado sale debajo de la lista', pg.locator('#patrones-propios').is_visible() and pg.locator('#patrones-propios').bounding_box()['y'] > pg.locator(fila(1)).bounding_box()['y'] and pg.inner_text('.pp-nombre') == 'Ovejita Rosa')
        pg.click('.pp-item'); pg.wait_for_timeout(600); T.v(t + 'y al tocarlo se abre en «Diseñar»', pg.locator('#disena-patron').is_visible() and pg.input_value('#ag-dp-nombre') == 'Ovejita Rosa'); pg.context.close()
    b.close()
T.fin()
