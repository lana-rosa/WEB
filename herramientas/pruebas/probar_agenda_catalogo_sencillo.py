"""Mi catálogo de precios más sencillo (27-dic-2026): lista con precio, tres casillas, «¿Cuánto debo cobrar?» y reglas debajo de la lista.
   Uso: con un servidor en la raíz (python3 -m http.server 8765), python3 herramientas/pruebas/probar_agenda_catalogo_sencillo.py"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from agenda_util import *
T = Prueba()
D = {'ag-ct1-producto': 'Osito', 'ag-ct1-tamano': '20 cm', 'ag-ct1-precio': '$ 85.000', 'ag-ct1-horas': '6', 'ag-ct1-materiales': '$ 18.000', 'ag-ct1-empaque': '$ 3.000', 'ag-ct2-producto': 'Gorro turquesa', 'ag-ct3-producto': 'Bufanda', 'ag-ct3-precio': '$ 10.000', 'ag-ct3-materiales': '$ 15.000'}
LISTA = "[...document.querySelectorAll('#tabla-catalogo tr.ficha')].filter(t => t.offsetParent).map(t => [t.getBoundingClientRect(), t]).sort((a,b) => a[0].top - b[0].top || a[0].left - b[0].left).map(x => x[1].querySelector('.ficha-titulo').textContent)"
VE = "n => [...document.querySelectorAll('#tabla-catalogo tr[data-fila=\"'+n+'\"] [data-guardar]')].filter(e => e.offsetParent).map(e => e.id.split('-').pop())"
def datos(pg): return json.loads(pg.evaluate("localStorage.getItem('rosinaAgenda')"))
fila = lambda n: '#tabla-catalogo tr[data-fila="%d"] ' % n
H = '#catalogo-precios '; meta = lambda pg, n: pg.inner_text(fila(n) + '.ficha-meta')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    for w, h in ((390, 844), (1280, 800)):
        t = '%d: ' % w; pg = abrir(contexto(b, w, h, datos=D, config_abierta=False), 'catalogo-precios', 1800, config=False); ve = lambda s: pg.locator(H + s).first.is_visible()
        T.v(t + 'productos en orden alfabético', pg.evaluate(LISTA) == ['Bufanda', 'Gorro turquesa', 'Osito · 20 cm'], pg.evaluate(LISTA))
        T.v(t + 'cada uno con su precio y sus avisos desde que se entra', '85.000' in meta(pg, 1) and 'No cubre' not in meta(pg, 1) and 'Sin precio' in meta(pg, 2) and 'No cubre lo que te cuesta' in meta(pg, 3), [meta(pg, i) for i in (1, 2, 3)])
        T.v(t + 'las reglas van debajo de la lista y plegadas; sin botones repetidos', not ve('#ct-reglas') and ve('.ct-caja > button') and not ve('.ficha-barra') and pg.evaluate("(() => { const v = ['.pd-agregar', '#tabla-catalogo', '.ct-caja', '.herr-plegable', '.hojas-pasos'].map(s => document.querySelector('#catalogo-precios ' + s).getBoundingClientRect().top); return v.every((a, i) => !i || a > v[i-1]); })()"))
        pg.click(fila(1) + '.ficha-cab'); pg.wait_for_timeout(300); T.v(t + 'al abrir salen tres casillas', pg.evaluate(VE, 1) == ['producto', 'tamano', 'precio'] and not pg.locator(fila(1) + '.ct-calculo').is_visible(), pg.evaluate(VE, 1))
        pg.click(fila(1) + '.pd-mas button'); pg.wait_for_timeout(300); T.v(t + '«¿Cuánto debo cobrar?» muestra lo demás y el cálculo', set(pg.evaluate(VE, 1)) >= {'horas', 'materiales', 'empaque'} and '$ 64.000' in pg.inner_text(fila(1) + '.ct-calculo'))
        T.v(t + 'sin valor de la hora no dice que ya la pagó', 'sin contar tu hora de trabajo' in pg.inner_text(fila(1) + '.ct-aviso'), pg.inner_text(fila(1) + '.ct-aviso'))
        pg.click(fila(1) + '.ct-ir-reglas'); pg.wait_for_timeout(500); T.v(t + '«Escribir cuánto quiero ganar» abre las reglas y deja lista la casilla', ve('#ct-reglas') and pg.evaluate("document.activeElement.id") == 'ct-hora')
        pg.keyboard.type('5000'); pg.keyboard.press('Tab'); pg.wait_for_timeout(400); pg.fill('#ct-margen', '40'); pg.press('#ct-margen', 'Tab'); pg.wait_for_timeout(700); d = datos(pg)
        T.v(t + 'las reglas se guardan y sale el precio sugerido (51.000 ÷ 0,6 = 85.000)', d['_costos'] == {'hora': 5000, 'margen': 40} and '$ 85.000' in pg.inner_text(fila(1) + '.ct-lista') and not pg.locator(fila(1) + '.ct-ir-reglas').count(), d['_costos'])
        T.v(t + 'nada de lo escrito cambió', all(d[k] == v for k, v in D.items()))
        pg.click(fila(1) + '.pd-listo'); pg.wait_for_timeout(400); T.v(t + '«Listo» cierra y avisa', pg.inner_text(H + '.pd-aviso') == 'Producto guardado.' and pg.evaluate(VE, 1) == [])
        pg.click(H + '.pd-agregar'); pg.wait_for_timeout(400); pg.fill('#ag-ct4-producto', 'Llavero'); pg.fill('#ag-ct4-precio', '15000'); pg.press('#ag-ct4-precio', 'Tab'); pg.wait_for_timeout(500); pg.click(fila(4) + '.pd-listo'); pg.wait_for_timeout(400)
        T.v(t + 'uno nuevo queda guardado en su lugar', pg.evaluate(LISTA) == ['Bufanda', 'Gorro turquesa', 'Llavero', 'Osito · 20 cm'] and '15.000' in meta(pg, 4), [pg.evaluate(LISTA), meta(pg, 4)])
        pg.click(fila(4) + '.ficha-cab'); pg.wait_for_timeout(300); pg.click(fila(4) + '.ficha-borrar'); pg.wait_for_timeout(600); T.v(t + 'borrar quita solo ese', pg.evaluate(LISTA) == ['Bufanda', 'Gorro turquesa', 'Osito · 20 cm'], pg.evaluate(LISTA))
        pg.click('#buscar-lupa'); pg.fill('#buscar-agenda', 'turquesa'); pg.wait_for_timeout(500); pg.click('.bus-res >> nth=0'); pg.wait_for_timeout(700); T.v(t + 'el buscador abre el producto', pg.evaluate(VE, 2) == ['producto', 'tamano', 'precio'], pg.evaluate(VE, 2))
        T.v(t + 'sin desplazamiento horizontal ni errores', pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1") and not pg.errs, pg.errs[:2])
        pg.emulate_media(media='print'); T.v(t + 'al imprimir salen todas las columnas', pg.evaluate("['horas','materiales','empaque'].every(c => getComputedStyle(document.getElementById('ag-ct1-' + c).closest('td')).display !== 'none')")); pg.context.close()
    pg = abrir(contexto(b, 390, 844, config_abierta=False), 'catalogo-precios', 1200, config=False); pg.click(H + '.pd-listo')
    T.v('agenda nueva: «Listo» vacío explica qué falta', pg.inner_text(H + '.pd-aviso') == 'Escribe qué vendes.'); b.close()
T.fin()
