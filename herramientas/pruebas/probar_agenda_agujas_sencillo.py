"""Mis agujas más sencilla (27-dic-2026): medidas arriba con su cuenta, fechas tras un botón, lista por medida.
   Uso: con un servidor en la raíz (python3 -m http.server 8765), python3 herramientas/pruebas/probar_agenda_agujas_sencillo.py"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from agenda_util import *
T = Prueba()
G = {'ag-a3': True, 'ag-a4-5': True}
D = dict(G, **{'ag-ag1-medida': '10', 'ag-ag1-material': 'Plástico', 'ag-ag2-medida': '2,5', 'ag-ag2-material': 'Acero', 'ag-ag2-notas': 'tornasol', 'ag-ag3-medida': '2,25', 'ag-ag4-medida': '3', 'ag-ag4-material': 'Bambú o madera', 'ag-ag4-compra': 'ene 2020', 'ag-agujas-notas': 'Lanera'})
LISTA = "[...document.querySelectorAll('#tabla-agujas tr.ficha')].filter(t => t.offsetParent).map(t => [t.getBoundingClientRect(), t]).sort((a,b) => a[0].top - b[0].top || a[0].left - b[0].left).map(x => x[1].querySelector('.ficha-titulo').textContent)"
def datos(pg): return json.loads(pg.evaluate("localStorage.getItem('rosinaAgenda')"))
fila = lambda n: '#tabla-agujas tr[data-fila="%d"] ' % n
H = '#mis-agujas '; ver = lambda pg, s: pg.locator(H + s).is_visible()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    for w, h in ((390, 844), (1280, 800)):
        t = '%d: ' % w; pg = abrir(contexto(b, w, h, datos=G, config_abierta=False), 'mis-agujas', 1500, config=False)
        T.v(t + 'solo medidas: cuenta a la vista y las fechas tras el botón', pg.inner_text('#ag-cuenta') == 'Tienes 2 de 18 medidas.' and ver(pg, '#ag-fechas-ver') and not ver(pg, '#ag-fechas'))
        r = pg.locator(H + '.agujas-grid label >> nth=0').bounding_box(); T.v(t + 'las medidas son fáciles de tocar', r['height'] >= 44, r)
        pg.click(H + '.agujas-grid label:has(#ag-a6)'); pg.wait_for_timeout(500); T.v(t + 'tocar una medida la guarda y sube la cuenta', datos(pg).get('ag-a6') is True and pg.inner_text('#ag-cuenta') == 'Tienes 3 de 18 medidas.')
        pg.click(H + '.agujas-grid label:has(#ag-a6)'); pg.wait_for_timeout(500); T.v(t + 'tocarla otra vez la quita', not datos(pg).get('ag-a6') and '2 de 18' in pg.inner_text('#ag-cuenta'))
        pg.click('#ag-fechas-ver'); pg.wait_for_timeout(400)
        T.v(t + 'el botón abre una ficha con cuatro casillas y sin «Más datos»', pg.evaluate("[...document.querySelectorAll('#tabla-agujas tr.ficha:not([hidden]) [data-guardar]')].filter(e => e.offsetParent).map(e => e.id)") == ['ag-ag1-medida', 'ag-ag1-material', 'ag-ag1-compra', 'ag-ag1-notas'] and not pg.locator(fila(1) + '.pd-mas').count())
        pg.click('#ag-fechas-ver'); pg.wait_for_timeout(200); T.v(t + 'y la vuelve a cerrar', not ver(pg, '#ag-fechas')); pg.click('#ag-fechas-ver'); pg.wait_for_timeout(300)
        pg.click(fila(1) + '.pd-listo'); T.v(t + '«Listo» vacío explica qué falta', pg.inner_text(H + '.pd-aviso') == 'Escoge la medida o el material.')
        pg.select_option('#ag-ag1-medida', '3,5'); pg.select_option('#ag-ag1-material', 'Aluminio'); pg.wait_for_timeout(500); pg.click(fila(1) + '.pd-listo'); pg.wait_for_timeout(400); d = datos(pg)
        T.v(t + 'se guarda y la medida queda marcada arriba', d['ag-ag1-medida'] == '3,5' and d.get('ag-a3-5') is True and pg.evaluate(LISTA) == ['3,5 mm · Aluminio'] and '3 de 18' in pg.inner_text('#ag-cuenta'), [pg.evaluate(LISTA), d])
        T.v(t + 'con algo anotado la lista se queda a la vista y no hay botones repetidos', not ver(pg, '#ag-fechas-ver') and ver(pg, '#ag-fechas') and not ver(pg, '.ficha-barra'))
        T.v(t + 'sin errores', not pg.errs, pg.errs[:2]); pg.context.close()
        pg = abrir(contexto(b, w, h, datos=D, config_abierta=False), 'mis-agujas', 1500, config=False)
        T.v(t + 'orden por medida (2,25 antes de 2,5 y 10 al final)', pg.evaluate(LISTA) == ['2,25 mm', '2,5 mm · Acero', '3 mm · Bambú o madera', '10 mm · Plástico'], pg.evaluate(LISTA))
        T.v(t + 'avisa la aguja para cambiar', '1 aguja para cambiar' in pg.inner_text('.aviso-agujas') and 'Cámbiala' in pg.inner_text(fila(4) + '.ficha-meta'))
        T.v(t + 'no marca ni desmarca nada por su cuenta', {k: v for k, v in datos(pg).items() if k in D} == D and not datos(pg).get('ag-a10'))
        T.v(t + 'las notas viejas siguen ahí', pg.input_value('#ag-agujas-notas') == 'Lanera' and ver(pg, '#ag-agujas-notas'))
        pg.click(H + '.pd-agregar'); pg.wait_for_timeout(400); T.v(t + 'agregar abre otra ficha', ver(pg, '#ag-ag5-medida')); pg.select_option('#ag-ag5-medida', '8'); pg.wait_for_timeout(400); pg.click(fila(5) + '.pd-listo'); pg.wait_for_timeout(400)
        T.v(t + 'y queda en su lugar', pg.evaluate(LISTA)[3:] == ['8 mm', '10 mm · Plástico'], pg.evaluate(LISTA))
        pg.click(fila(5) + '.ficha-cab'); pg.wait_for_timeout(300); pg.click(fila(5) + '.ficha-borrar'); pg.wait_for_timeout(600); T.v(t + 'borrar quita solo esa', len(pg.evaluate(LISTA)) == 4 and datos(pg)['ag-ag1-medida'] == '10', pg.evaluate(LISTA))
        pg.click('#buscar-lupa'); pg.fill('#buscar-agenda', 'tornasol'); pg.wait_for_timeout(500); pg.click('.bus-res >> nth=0'); pg.wait_for_timeout(700); T.v(t + 'el buscador abre la aguja', pg.evaluate("[...document.querySelectorAll('#tabla-agujas textarea')].some(e => e.offsetParent && e.value === 'tornasol')"))
        T.v(t + 'sin desplazamiento horizontal ni errores', pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1") and not pg.errs, pg.errs[:2]); pg.context.close()
    pg = abrir(contexto(b, 1280, 800, datos=G, config_abierta=False), 'mis-agujas', 1200, config=False); pg.emulate_media(media='print')
    T.v('al imprimir sale la tabla aunque esté plegada', pg.evaluate("getComputedStyle(document.getElementById('ag-fechas')).display") != 'none'); pg.context.close()
    ctx = contexto(b, 390, 844, datos=D, config_abierta=False); ctx.add_init_script("localStorage.setItem('lrAgendaIdioma','pt')"); pg = abrir(ctx, 'mis-agujas', 1800, config=False)
    T.v('el aviso sale traducido', 'agulha para trocar' in pg.inner_text('.aviso-agujas'), pg.inner_text('.aviso-agujas')); b.close()
T.fin()
