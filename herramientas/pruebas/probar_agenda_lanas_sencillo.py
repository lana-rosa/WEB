"""Inventario de lanas sencillo (27-dic-2026): lista alfabética con lo que queda, tres casillas, «Más datos», «Listo» y resumen plegado.
   Uso: con un servidor en la raíz (python3 -m http.server 8765), python3 herramientas/pruebas/probar_agenda_lanas_sencillo.py"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from agenda_util import *
T = Prueba()
D = {'ag-l1-marca': 'Gamitex', 'ag-l1-color': 'Rojo', 'ag-l1-ovillos': '2', 'ag-l1-minimo': '3', 'ag-l2-marca': 'Alize', 'ag-l2-color': 'Rosa', 'ag-l2-ovillos': '4', 'ag-l2-costo': '8.000', 'ag-l2-uso': 'Manta turquesa',
     'ag-l3-marca': 'Hilo', 'ag-l3-color': 'Azul', 'ag-l3-ovillos': '0', 'ag-l4-marca': 'Alize', 'ag-l4-color': 'Crema', 'ag-l4-ovillos': '1', 'ag-f1-proyecto': 'Chal', 'ag-f1-estado': 'Terminado'}
LISTA = "[...document.querySelectorAll('#tabla-lanas tr.ficha')].filter(t => t.offsetParent).map(t => [t.getBoundingClientRect(), t]).sort((a,b) => a[0].top - b[0].top || a[0].left - b[0].left).map(x => x[1].querySelector('.ficha-titulo').textContent + ' | ' + [...x[1].querySelectorAll('.ficha-chip')].map(c => c.textContent).join(','))"
CASILLAS = "n => [...document.querySelectorAll('#tabla-lanas tr[data-fila=\"'+n+'\"] [data-guardar]')].filter(e => e.offsetParent).map(e => e.id.split('-').pop())"
INI = ['Alize · Crema | 1 ovillo', 'Alize · Rosa | 4 ovillos', 'Gamitex · Rojo | Quedan 2', 'Hilo · Azul | Se acabó']
def datos(pg): return json.loads(pg.evaluate("localStorage.getItem('rosinaAgenda')"))
fila = lambda n: '#tabla-lanas tr[data-fila="%d"] ' % n
H = '#inventario-lanas '
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    for w, h in ((390, 844), (1280, 800)):
        t = '%d: ' % w; pg = abrir(contexto(b, w, h, datos=D, config_abierta=False), 'inventario-lanas', 1800, config=False)
        T.v(t + 'lista alfabética con lo que queda de cada lana', pg.evaluate(LISTA) == INI, pg.evaluate(LISTA))
        T.v(t + 'orden: agregar, aviso, lista, resumen, tienda', pg.evaluate("(() => { const y = s => document.querySelector('#inventario-lanas ' + s).getBoundingClientRect().top; const v = ['.pd-agregar', '.conexion-compras', '#tabla-lanas', '#inv-resumen', '.tienda-plegable'].map(y); return v.every((a, i) => !i || a > v[i-1]); })()"))
        pg.click(H + '#inv-resumen button'); T.v(t + 'el resumen se abre', '$ 32.000' in pg.inner_text('#iv-dentro')); pg.click(H + '#inv-resumen button'); T.v(t + 'y se cierra', not pg.locator('#iv-dentro').is_visible())
        pg.click(H + '.pd-agregar'); pg.wait_for_timeout(500)
        T.v(t + 'una lana nueva pide solo tres casillas', pg.evaluate(CASILLAS, 5) == ['marca', 'color', 'ovillos'], pg.evaluate(CASILLAS, 5))
        pg.evaluate("document.querySelector('#inventario-lanas .pd-agregar').click()"); pg.wait_for_timeout(300); T.v(t + 'tocar «Agregar» dos veces no deja fichas repetidas', sum('Lana nueva' in x for x in pg.evaluate(LISTA)) == 1)
        pg.fill('#ag-l5-marca', 'Bernat'); pg.fill('#ag-l5-ovillos', '3'); pg.wait_for_timeout(600)
        T.v(t + 'teclado de números en ovillos', pg.get_attribute('#ag-l5-ovillos', 'inputmode') == 'decimal')
        T.v(t + 'mientras escribe no sale «Compré o usé»', not pg.locator(fila(5) + 'td.iv-mov').is_visible())
        pg.click(fila(5) + '.pd-listo'); pg.wait_for_timeout(500)
        T.v(t + '«Listo» guarda, avisa y acomoda', pg.evaluate(LISTA) == INI[:2] + ['Bernat | 3 ovillos'] + INI[2:] and pg.inner_text(H + '.pd-aviso') == 'Lana guardada.' and datos(pg)['ag-l5-ovillos'] == '3', pg.evaluate(LISTA))
        pg.click(fila(2) + '.ficha-cab'); pg.wait_for_timeout(300); pg.click(fila(2) + '.pd-mas button'); pg.wait_for_timeout(300)
        T.v(t + '«Más datos» muestra grosor, uso, costo, mínimo y «Compré o usé»', all(pg.locator(s).is_visible() for s in ('#ag-l2-grosor', '#ag-l2-uso', '#ag-l2-costo', '#ag-l2-minimo', fila(2) + 'td.iv-mov', fila(2) + 'td.iv-calculo')))
        pg.click(fila(2) + '.iv-mov button:has-text("Usé")'); pg.wait_for_timeout(500); T.v(t + '«Usé» resta un ovillo', datos(pg)['ag-l2-ovillos'] == '3')
        pg.click(fila(2) + '.pd-listo'); pg.wait_for_timeout(400)
        pg.click(fila(4) + '.ficha-cab'); pg.wait_for_timeout(300); pg.click(fila(4) + '.ficha-borrar'); pg.wait_for_timeout(600)
        T.v(t + 'borrar quita solo esa lana', [x.split(' |')[0] for x in pg.evaluate(LISTA)] == ['Alize · Rosa', 'Bernat', 'Gamitex · Rojo', 'Hilo · Azul'], pg.evaluate(LISTA))
        pg.click('#buscar-lupa'); pg.fill('#buscar-agenda', 'turquesa'); pg.wait_for_timeout(500); pg.click('.bus-res >> nth=0'); pg.wait_for_timeout(700)
        T.v(t + 'el buscador abre la lana y su «Más datos»', pg.locator('#ag-l2-uso').is_visible()); pg.click(fila(2) + '.pd-listo'); pg.wait_for_timeout(300)
        pg.evaluate("lrIrAHoja('proyectos-fila')"); pg.wait_for_timeout(500); pg.click(H.replace('inventario-lanas', 'proyectos-fila') + '.pd-g2 button'); pg.click('#tabla-fila .ficha-cab'); pg.wait_for_timeout(500); pg.click('#tabla-fila .iv-proy'); pg.wait_for_timeout(900)
        T.v(t + 'desde un proyecto terminado explica qué hacer', pg.inner_text(H + '.pd-aviso').startswith('Toca la lana que gastaste'))
        pg.click(fila(1) + '.ficha-cab'); pg.wait_for_timeout(400); T.v(t + 'y «Usé» sale sin abrir «Más datos», con el nombre del proyecto', pg.locator(fila(1) + 'td.iv-mov').is_visible() and pg.input_value(fila(1) + '.iv-mov-para') == 'Chal')
        T.v(t + 'sin desplazamiento horizontal ni errores', pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1") and not pg.errs, pg.errs[:2])
        pg.emulate_media(media='print'); T.v(t + 'al imprimir salen todas las casillas', pg.evaluate("getComputedStyle(document.querySelector('#ag-l3-costo').closest('td')).display") != 'none'); pg.context.close()
    pg = abrir(contexto(b, 390, 844, config_abierta=False), 'inventario-lanas', 1200, config=False); pg.click(H + '.pd-listo')
    T.v('agenda nueva: «Listo» vacío explica qué falta', pg.inner_text(H + '.pd-aviso') == 'Escribe qué lana es o de qué color.'); b.close()
T.fin()
