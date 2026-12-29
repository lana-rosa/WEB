"""Lo que aprendí más sencilla (29-dic-2026): dos preguntas, cuadrito «Ya lo domino», lo más nuevo primero y los cursos de Academy plegados debajo.
   Uso: con un servidor en la raíz (python3 -m http.server 8765), python3 herramientas/pruebas/probar_agenda_aprendi_sencillo.py"""
import sys, os, json, re; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from agenda_util import *
T = Prueba(); H = '#lo-que-aprendi '
D = {'ag-ap1-tecnica': 'Anillo mágico', 'ag-ap1-donde': 'Taller', 'ag-ap1-fecha': '03/11/2026', 'ag-ap2-tecnica': 'Punto alto doble', 'ag-ap2-fecha': '20/12/2026',
     'ag-ap3-tecnica': 'Cadeneta', 'ag-ap3-domino': True, 'ag-ap3-fecha': '01/10/2026', 'ag-ap4-donde': 'Mi abuela', 'ag-ap4-fecha': '05/09/2026', 'ag-c1-material': 'Lana', 'ag-c1-comprado': True}
LISTA = "[...document.querySelectorAll('#tabla-aprendi tr.ficha')].filter(t => t.offsetParent).map(t => [t.getBoundingClientRect(), t]).sort((a,b) => a[0].top - b[0].top || a[0].left - b[0].left).map(x => x[1].querySelector('.ficha-titulo').textContent)"
CASILLAS = "[...document.querySelectorAll('#tabla-aprendi [data-guardar]')].filter(e => e.offsetParent).map(e => e.id).sort()"
def datos(pg): return json.loads(pg.evaluate("localStorage.getItem('rosinaAgenda')"))
fila = lambda n: '#tabla-aprendi tr[data-fila="%d"] ' % n
BASE = ['Punto alto doble', 'Anillo mágico', 'Mi abuela']
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    for w, h in ((360, 780), (390, 844), (1280, 800)):
        t = '%d: ' % w; pg = abrir(contexto(b, w, h, datos=D, config_abierta=False), 'lo-que-aprendi', 1500, config=False); ver = lambda s: pg.locator(s).is_visible()
        T.v(t + 'lo más nuevo primero; sin nombre, el título es dónde se aprendió; lo dominado plegado', pg.evaluate(LISTA) == BASE and pg.inner_text(H + '.pd-n') == '1', pg.evaluate(LISTA))
        T.v(t + 'cursos de Academy plegados debajo y sin botones repetidos', not ver('#aprendi-curso') and not ver(H + '.ficha-barra') and pg.locator(H + '.tienda-plegable').bounding_box()['y'] > pg.locator(fila(4)).bounding_box()['y'])
        T.v(t + 'no cambia nada de lo guardado al entrar', {k: v for k, v in datos(pg).items() if k in D} == D)
        pg.click(fila(2) + '.pd-check'); pg.wait_for_timeout(400)
        T.v(t + 'el cuadrito marca «Ya lo domino», sin tachar, y se queda en su sitio', datos(pg).get('ag-ap2-domino') is True and pg.evaluate(LISTA) == BASE and pg.evaluate("getComputedStyle(document.querySelector('#tabla-aprendi tr[data-fila=\"2\"] .ficha-titulo')).textDecorationLine") == 'none', pg.evaluate(LISTA))
        pg.click(fila(2) + '.pd-check'); pg.wait_for_timeout(400); T.v(t + 'tocarlo otra vez lo desmarca y no toca Compras', not datos(pg).get('ag-ap2-domino') and datos(pg).get('ag-c1-comprado') is True)
        pg.click(fila(2) + '.pd-check'); pg.wait_for_timeout(300); pg.evaluate("lrIrAHoja('mis-ideas')"); pg.wait_for_timeout(400); pg.evaluate("lrIrAHoja('lo-que-aprendi')"); pg.wait_for_timeout(500)
        T.v(t + 'al volver pasa a «Ya los domino»', pg.evaluate(LISTA) == BASE[1:] and pg.inner_text(H + '.pd-n') == '2', pg.evaluate(LISTA))
        pg.click(H + '.pd-g2 button'); pg.wait_for_timeout(300); T.v(t + '«Ya los domino» se abre', set(pg.evaluate(LISTA)) == set(BASE + ['Cadeneta']))
        pg.click(H + '.pd-agregar'); pg.wait_for_timeout(400); T.v(t + 'agregar: dos casillas y la fecha puesta sola', pg.evaluate(CASILLAS) == ['ag-ap5-donde', 'ag-ap5-tecnica'] and re.match(r'\d\d/\d\d/\d{4}$', pg.input_value('#ag-ap5-fecha')), pg.evaluate(CASILLAS))
        pg.fill('#ag-ap5-tecnica', 'Punto piña'); pg.fill('#ag-ap5-donde', 'Revista'); pg.click(fila(5) + '.pd-mas button'); pg.wait_for_timeout(300); T.v(t + '«Cambiar la fecha» la muestra', ver('#ag-ap5-fecha'))
        pg.click(fila(5) + '.pd-listo'); pg.wait_for_timeout(500); T.v(t + 'se guarda y queda de primera', datos(pg)['ag-ap5-tecnica'] == 'Punto piña' and pg.evaluate(LISTA)[0] == 'Punto piña' and pg.inner_text(H + '.pd-aviso') == 'Guardado.', pg.evaluate(LISTA))
        pg.click(fila(5) + '.ficha-cab'); pg.wait_for_timeout(300); pg.click(fila(5) + '.ficha-borrar'); pg.wait_for_timeout(600); T.v(t + 'borrar quita solo ese', 'Punto piña' not in pg.evaluate(LISTA) and datos(pg)['ag-ap1-tecnica'] == 'Anillo mágico')
        pg.click(H + '.tienda-plegable summary'); pg.wait_for_timeout(200); op = pg.evaluate("[...document.querySelectorAll('#aprendi-curso option')].filter(o => o.value).map(o => [o.value, o.textContent])")
        normal = [o for o in op if not o[1].startswith('Otro video')][0]; otro = [o for o in op if o[1].startswith('Otro video')]
        pg.select_option('#aprendi-curso', normal[0]); pg.click('#aprendi-agregar'); pg.wait_for_timeout(500)
        T.v(t + 'un curso de Academy entra a la lista sin tapar lo que solo dice dónde', datos(pg).get('ag-ap5-tecnica') == normal[1] and datos(pg)['ag-ap4-donde'] == 'Mi abuela' and pg.evaluate(LISTA)[0] == normal[1] and pg.inner_text('#aprendi-ayuda') == 'Agregado a tu lista.', (datos(pg).get('ag-ap5-tecnica'), pg.evaluate(LISTA)))
        if otro:
            pg.select_option('#aprendi-curso', otro[0][0]); pg.click('#aprendi-agregar'); pg.wait_for_timeout(500)
            T.v(t + '«Otro video» abre la ficha para escribir qué fue', pg.evaluate("document.activeElement.id") == 'ag-ap6-tecnica' and ver('#ag-ap6-tecnica'), pg.evaluate("document.activeElement.id"))
        pg.click('#buscar-lupa'); pg.fill('#buscar-agenda', 'taller'); pg.wait_for_timeout(500); pg.click('.bus-res >> nth=0'); pg.wait_for_timeout(700); T.v(t + 'el buscador lo encuentra', ver('#ag-ap1-donde'))
        pg.emulate_media(media='print'); T.v(t + 'al imprimir salen todos', pg.evaluate("[1,2,3,4].every(n => getComputedStyle(document.querySelector('#tabla-aprendi tr[data-fila=\"' + n + '\"]')).display !== 'none')")); pg.emulate_media(media='screen'); pg.wait_for_timeout(400)
        T.v(t + 'sin desplazamiento horizontal ni errores', pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1") and not pg.errs, pg.errs[:2]); pg.context.close()
    b.close()
T.fin()
