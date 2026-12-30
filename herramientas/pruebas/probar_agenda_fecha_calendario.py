"""Prueba el calendario en las fechas de pedidos y proyectos (30-dic-2026, js/agenda/fecha-calendario.js): se escoge o se escribe, se guarda igual que antes y las fechas viejas no cambian."""
import json, sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from agenda_util import *
T = Prueba()
VIEJAS = {'ag-p1-cliente': 'Ana', 'ag-p1-pedido': 'Osito', 'ag-p1-entrega': '5 enero', 'ag-p1-reserva': 'apenas pague', 'ag-p2-cliente': 'Eva', 'ag-p2-entrega': '2027-03-09', 'ag-f1-proyecto': 'Gorro', 'ag-f1-fecha': '15/11', 'ag-nombre': 'Manta', 'ag-fin': '20 feb 2027'}
G = "JSON.parse(localStorage.getItem('rosinaAgenda')||'{}')"
def ir(pg, h): pg.evaluate("h=>{location.hash=h}", h); pg.wait_for_timeout(600)
def abre(pg, i): pg.evaluate("i=>{const t=document.getElementById(i).closest('tr.ficha'); if(!t.classList.contains('abierta')) t.querySelector('.ficha-cab').click()}", i); pg.wait_for_timeout(400)
def fecha(pg, i): return pg.locator('#' + i + ' + .fc-ancla .fc-dia')
def nota(pg, i): return pg.locator('#' + i + ' ~ .fc-nota')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for w in (320, 390, 768, 1280):
        c = contexto(b, w, 850, datos=VIEJAS, config_abierta=False); pg = abrir(c, '', 1800, config=False); n = '%d px: ' % w
        ir(pg, 'control-pedidos'); abre(pg, 'ag-p1-entrega')
        T.v(n + 'la fecha escrita se conserva y debajo dice cuál entendió', pg.input_value('#ag-p1-entrega') == '5 enero' and 'de enero de' in nota(pg, 'ag-p1-entrega').inner_text().lower(), nota(pg, 'ag-p1-entrega').inner_text())
        pg.evaluate("document.getElementById('ag-p1-entrega').scrollIntoView({block:'center'})"); pg.wait_for_timeout(200)
        q = fecha(pg, 'ag-p1-entrega').bounding_box(); k = pg.locator('#ag-p1-entrega').bounding_box(); ic = pg.locator('#ag-p1-entrega + .fc-ancla .fc-ic').bounding_box()
        T.v(n + 'el botón mide 44 px o más y está dentro de la casilla', q['width'] >= 44 and q['height'] >= 44 and q['x'] >= k['x'] and q['x'] + q['width'] <= k['x'] + k['width'] + 1 and k['y'] - 1 <= ic['y'] and ic['y'] + ic['height'] <= k['y'] + k['height'] + 1, (q, k, ic))
        pg.mouse.click(ic['x'] + 14, ic['y'] + 14); pg.wait_for_timeout(150)
        T.v(n + 'tocar el dibujo abre el calendario en la fecha que ya había', pg.evaluate("document.querySelector('#ag-p1-entrega + .fc-ancla .fc-dia').matches(':open')") and fecha(pg, 'ag-p1-entrega').input_value().endswith('-01-05'))
        pg.keyboard.press('Escape'); fecha(pg, 'ag-p1-entrega').fill('2027-01-15'); pg.wait_for_timeout(900)
        T.v(n + 'escoger escribe día/mes/año y lo guarda', pg.input_value('#ag-p1-entrega') == '15/01/2027' and pg.evaluate(G)['ag-p1-entrega'] == '15/01/2027', pg.input_value('#ag-p1-entrega'))
        T.v(n + 'dice el día de la semana', nota(pg, 'ag-p1-entrega').inner_text().lower() == 'viernes, 15 de enero de 2027', nota(pg, 'ag-p1-entrega').inner_text())
        T.v(n + 'sin desplazamiento horizontal ni errores', pg.evaluate("document.documentElement.scrollWidth<=innerWidth") and not pg.errs, pg.errs[:2])
        d = pg.evaluate(G); T.v(n + 'las demás fechas quedaron tal cual', all(d.get(x) == v for x, v in VIEJAS.items() if x not in ('ag-p1-entrega',)), {x: d.get(x) for x in VIEJAS}); c.close()
    c = contexto(b, 390, 850, datos=VIEJAS, config_abierta=False); pg = abrir(c, '', 1800, config=False); ir(pg, 'control-pedidos'); abre(pg, 'ag-p1-entrega')
    pg.fill('#ag-p1-entrega', ''); pg.locator('#ag-p1-entrega').press_sequentially('pron'); T.v('mientras escribe no la regaña', nota(pg, 'ag-p1-entrega').is_hidden())
    pg.evaluate("document.activeElement.blur()"); pg.wait_for_timeout(150); T.v('al salir avisa que no la entiende y no borra lo escrito', 'No entiendo' in nota(pg, 'ag-p1-entrega').inner_text() and pg.input_value('#ag-p1-entrega') == 'pron')
    fecha(pg, 'ag-p1-entrega').fill(''); fecha(pg, 'ag-p1-entrega').dispatch_event('change'); T.v('«Borrar» del calendario vacía la casilla', pg.input_value('#ag-p1-entrega') == '')
    pg.evaluate("document.querySelector('#control-pedidos .pd-agregar').click()"); pg.wait_for_timeout(500)
    T.v('un pedido nuevo también trae su calendario', pg.evaluate("(()=>{const t=document.querySelector('#tabla-pedidos tr.ficha.abierta');return t.querySelectorAll('.fc-dia').length})()") == 3)
    for _ in range(12): pg.evaluate("window.lrAgendaNucleo.agregarRenglon('tabla-pedidos')")
    pg.wait_for_timeout(400); T.v('y los renglones que se agregan después', pg.evaluate("[...document.querySelectorAll('#tabla-pedidos td[data-col=entrega]')].every(t=>t.querySelectorAll('.fc-dia').length===1)"))
    ir(pg, 'proyectos-fila'); abre(pg, 'ag-f1-fecha'); fecha(pg, 'ag-f1-fecha').fill('2027-02-03'); pg.wait_for_timeout(700); T.v('proyectos: escoger la guarda', pg.evaluate(G)['ag-f1-fecha'] == '03/02/2027')
    ir(pg, 'ficha-proyecto'); pg.evaluate("(()=>{const v=document.querySelector('#ficha-proyecto .vers-item.abierta.plegada .vers-cab, #ficha-proyecto .vers-item.abierta.plegada button'); if(v) v.click()})()"); pg.wait_for_timeout(400)
    if not pg.locator('#ag-fin').is_visible(): pg.click('#fs-mas'); pg.wait_for_timeout(300)
    T.v('ficha: conserva la que había', pg.input_value('#ag-fin') == '20 feb 2027'); fecha(pg, 'ag-fin').fill('2027-04-01'); pg.wait_for_timeout(700); T.v('ficha: escoger la guarda', pg.evaluate(G)['ag-fin'] == '01/04/2027')
    pg.emulate_media(media='print'); T.v('al imprimir no salen el botón ni la línea', pg.evaluate("[...document.querySelectorAll('.fc-ancla,.fc-nota')].every(e=>getComputedStyle(e).display==='none')")); T.v('sin errores', not pg.errs, pg.errs[:2]); c.close()
    for idi, dia, ph in (('en', 'friday, january 15, 2027', 'Day/month/year'), ('pt', 'sexta-feira, 15 de janeiro de 2027', 'Dia/mês/ano')):
        c = contexto(b, 390, 850, datos=dict(VIEJAS, **{'ag-p1-entrega': '15/01/2027'}), config_abierta=False); c.add_init_script("localStorage.setItem('lrAgendaIdioma','%s')" % idi); pg = abrir(c, '', 2500, config=False); ir(pg, 'control-pedidos'); abre(pg, 'ag-p1-entrega')
        T.v(idi + ': fecha y ejemplo traducidos', nota(pg, 'ag-p1-entrega').inner_text().lower() == dia and pg.get_attribute('#ag-p1-entrega', 'placeholder') == ph, (nota(pg, 'ag-p1-entrega').inner_text(), pg.get_attribute('#ag-p1-entrega', 'placeholder'))); c.close()
T.fin()
