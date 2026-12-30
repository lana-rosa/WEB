"""Proyectos por tejer sencilla (26-dic-2026): por fecha, terminados plegados, cuatro casillas, «Más datos» y «Listo»; «Terminado» marca «Ya lo cumplí».
   Uso: con un servidor en la raíz (python3 -m http.server 8765), python3 herramientas/pruebas/probar_agenda_proyectos_sencillo.py"""
import sys, os, json, datetime; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from agenda_util import *
T = Prueba(); hoy = datetime.date.today(); f = lambda n: (hoy + datetime.timedelta(days=n)).strftime('%d/%m/%Y')
D = {'ag-f1-proyecto': 'Chal', 'ag-f1-fecha': f(20), 'ag-f1-estado': 'Por empezar', 'ag-f2-proyecto': 'Osito', 'ag-f2-para': 'María', 'ag-f2-fecha': f(3), 'ag-f2-estado': 'Tejiendo', 'ag-f2-avance': 'Cabeza turquesa',
     'ag-f3-proyecto': 'Gorro', 'ag-f3-estado': 'Terminado', 'ag-f4-proyecto': 'Bufanda', 'ag-f4-cumplido': True, 'ag-f5-proyecto': 'Manta', 'ag-l1-marca': 'Alize', 'ag-l1-color': 'Lila', 'ag-l1-ovillos': '5'}
LISTA = "[...document.querySelectorAll('#tabla-fila tr.ficha')].filter(t => t.offsetParent).map(t => [t.getBoundingClientRect(), t]).sort((a,b) => a[0].top - b[0].top || a[0].left - b[0].left).map(x => x[1].querySelector('.ficha-titulo').textContent.split(' · ')[0])"
CASILLAS = "n => [...document.querySelectorAll('#tabla-fila tr[data-fila=\"'+n+'\"] [data-guardar]')].filter(e => e.offsetParent).map(e => e.id.split('-').pop())"
def datos(pg): return json.loads(pg.evaluate("localStorage.getItem('rosinaAgenda')"))
fila = lambda n: '#tabla-fila tr[data-fila="%d"] ' % n
H = '#proyectos-fila '
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    for w, h in ((390, 844), (1280, 800)):
        t = '%d: ' % w; pg = abrir(contexto(b, w, h, datos=D, config_abierta=False), 'proyectos-fila', 1500, config=False)
        T.v(t + 'primero lo más próximo; sin fecha al final; terminados y cumplidos plegados', pg.evaluate(LISTA) == ['Osito', 'Chal', 'Manta'], pg.evaluate(LISTA))
        T.v(t + 'el botón dice cuántos terminados hay', pg.inner_text(H + '.pd-g2 .pd-n') == '2')
        pg.click(H + '.pd-g2 button'); pg.wait_for_timeout(200); T.v(t + 'y los muestra al tocarlo', set(pg.evaluate(LISTA)[3:]) == {'Gorro', 'Bufanda'}, pg.evaluate(LISTA)); pg.click(H + '.pd-g2 button')
        T.v(t + 'las dos pestañas caben en un renglón', pg.evaluate("new Set([...document.querySelectorAll('#proyectos-fila .sub-pestana')].map(e => e.getBoundingClientRect().top)).size") == 1)
        pg.click(H + '.pd-agregar'); pg.wait_for_timeout(500)
        T.v(t + 'un proyecto nuevo pide solo cuatro casillas', pg.evaluate(CASILLAS, 6) == ['proyecto', 'para', 'fecha', 'estado'], pg.evaluate(CASILLAS, 6))
        pg.evaluate("document.querySelector('#proyectos-fila .pd-agregar').click()"); pg.wait_for_timeout(300); T.v(t + 'tocar «Agregar» dos veces no deja fichas repetidas', pg.evaluate(LISTA).count('Proyecto nuevo') == 1, pg.evaluate(LISTA))
        pg.fill('#ag-f6-proyecto', 'Cojín'); pg.fill('#ag-f6-fecha', f(8)); pg.wait_for_timeout(700)
        T.v(t + 'mientras escribe no salen tiempo ni lana', not pg.locator(fila(6) + 'td.pl-tiempo').is_visible() and not pg.locator(fila(6) + 'td.pl-lana').is_visible())
        pg.click(fila(6) + '.pd-listo'); pg.wait_for_timeout(400); T.v(t + '«Listo» guarda, avisa y acomoda por fecha', pg.evaluate(LISTA) == ['Osito', 'Cojín', 'Chal', 'Manta'] and pg.inner_text(H + '.pd-aviso') == 'Proyecto guardado.' and datos(pg)['ag-f6-proyecto'] == 'Cojín', pg.evaluate(LISTA))
        pg.click(fila(2) + '.ficha-cab'); pg.wait_for_timeout(300); pg.click(fila(2) + '.pd-mas button'); pg.wait_for_timeout(300)
        T.v(t + '«Más datos» muestra avances, tiempo, lana y Google Calendar', all(pg.locator(fila(2) + s).is_visible() for s in ('#ag-f2-avance', '.avance-btn', 'td.pl-tiempo', 'td.pl-lana', '#ag-f2-cumplido', '.boton-cal')))
        pg.click(fila(2) + '.ct-empezar'); pg.wait_for_timeout(700); pg.click(fila(2) + '.pd-mas button'); pg.wait_for_timeout(300)
        T.v(t + 'con el cronómetro andando, «Parar» queda siempre a la vista', pg.locator(fila(2) + '.ct-parar').is_visible() and not pg.locator('#ag-f2-avance').is_visible())
        pg.click(fila(2) + '.ct-parar'); pg.wait_for_timeout(700); T.v(t + 'al pararlo se vuelve a guardar en «Más datos»', not pg.locator(fila(2) + 'td.pl-tiempo').is_visible())
        pg.select_option('#ag-f2-estado', 'Terminado'); pg.wait_for_timeout(700); d = datos(pg)
        T.v(t + '«Terminado» marca «Ya lo cumplí» con la fecha de hoy', d.get('ag-f2-cumplido') is True and bool(d.get('ag-f2-cumplidoen')), [d.get('ag-f2-cumplido'), d.get('ag-f2-cumplidoen')])
        T.v(t + 'y ofrece anotar la lana gastada', pg.locator(fila(2) + '.iv-proy').is_visible())
        pg.select_option('#ag-f2-estado', 'Tejiendo'); pg.wait_for_timeout(600); d = datos(pg); T.v(t + 'si vuelve a «Tejiendo» se desmarca', not d.get('ag-f2-cumplido') and d['ag-f2-estado'] == 'Tejiendo', [d.get('ag-f2-cumplido'), d['ag-f2-estado']])
        pg.select_option('#ag-f2-estado', 'Terminado'); pg.wait_for_timeout(500); pg.click(fila(2) + '.pd-listo'); pg.wait_for_timeout(500)
        T.v(t + 'al cerrarlo pasa a «Terminados»', pg.evaluate(LISTA) == ['Cojín', 'Chal', 'Manta'] and pg.inner_text(H + '.pd-g2 .pd-n') == '3', pg.evaluate(LISTA))
        pg.click(fila(1) + '.ficha-cab'); pg.wait_for_timeout(300); pg.click(fila(1) + '.ficha-borrar'); pg.wait_for_timeout(600); d = datos(pg)
        T.v(t + 'borrar quita solo ese proyecto', pg.evaluate(LISTA) == ['Cojín', 'Manta'] and d['ag-f1-proyecto'] == 'Osito' and 'Chal' not in json.dumps(d), pg.evaluate(LISTA))
        pg.click('#buscar-lupa'); pg.fill('#buscar-agenda', 'turquesa'); pg.wait_for_timeout(500); pg.click('.bus-res >> nth=0'); pg.wait_for_timeout(700)
        T.v(t + 'el buscador abre un terminado y su «Más datos»', pg.locator('#ag-f1-avance').is_visible())
        T.v(t + 'sin desplazamiento horizontal ni errores', pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1") and not pg.errs, pg.errs[:2])
        pg.emulate_media(media='print'); T.v(t + 'al imprimir salen todas las casillas', pg.evaluate("getComputedStyle(document.querySelector('#ag-f4-avance').closest('td')).display") != 'none'); pg.context.close()
    pg = abrir(contexto(b, 390, 844, datos={'ag-p1-cliente': 'Ana', 'ag-p1-pedido': 'Osito'}, config_abierta=False), 'control-pedidos', 1500, config=False); pg.click('#tabla-pedidos .ficha-cab'); pg.wait_for_timeout(500)
    T.v('en pedidos, «Proyecto de este pedido» también espera en «Más datos»', pg.locator('#tabla-pedidos tr.abierta td.pd-proyecto').count() == 1 and not pg.locator('#tabla-pedidos tr.abierta td.pd-proyecto').is_visible())
    pg.click('#tabla-pedidos tr.abierta .pd-mas button'); T.v('y sale al tocarlo', pg.locator('#tabla-pedidos tr.abierta td.pd-proyecto').is_visible()); pg.context.close()
    pg = abrir(contexto(b, 390, 844, config_abierta=False), 'proyectos-fila', 1200, config=False); pg.click(H + '.pd-listo')
    T.v('agenda nueva: «Listo» vacío explica qué falta', pg.inner_text(H + '.pd-aviso') == 'Escribe qué vas a tejer.'); b.close()
T.fin()
