"""Diseña tu patrón más sencilla (29-dic-2026): sin los siete pasos; el nombre y las vueltas a la vista y lo demás en botones.
   Uso: con un servidor en la raíz (python3 -m http.server 8765), python3 herramientas/pruebas/probar_agenda_disena_sencilla.py"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from agenda_util import *
T = Prueba(); H = '#disena-patron '; A = H + '.vers-item.abierta '
K1 = {'ag-dp-nombre': 'Ovejita Rosa', 'ag-dp-nivel': 'Principiante', 'ag-dp-lana': 'Algodón rosa', 'ag-dp-aguja': '2,5', 'ag-dp-p1-nombre': 'Cabeza', 'ag-dp-p1-vueltas': 'V1: 6 pb en am (6)',
      'ag-dp-p8-nombre': 'Cola', 'ag-dp-p8-vueltas': 'V1: 4 pb', 'ag-dp-armado': 'Coser la cabeza', 'ag-dp-notas': 'Relleno firme', 'ag-dp-probado': True}
K2 = {'ag-dp-nombre': 'Gorro de invierno'}
D = dict(K1, **{'ag-duena': 'Ana', '_ver': {'disena-patron': {'orden': ['k1', 'k2'], 'actual': 'k1', 'sig': 3, 'v': {'k1': K1, 'k2': K2}}}})
def datos(pg): return json.loads(pg.evaluate("localStorage.getItem('rosinaAgenda')"))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    for w, h in ((360, 780), (390, 844), (1280, 800)):
        t = '%d: ' % w; pg = abrir(contexto(b, w, h, datos=D, config_abierta=False), 'disena-patron', 1500, config=False); ver = lambda s: pg.locator(s).is_visible(); val = pg.input_value
        partes = lambda: pg.evaluate("[...document.querySelectorAll('#dp-partes .dp-parte')].filter(d => !d.hidden).length")
        T.v(t + 'primero la lista de patrones, sin abrir ninguno', pg.locator(H + '.vers-item').count() == 2 and not ver('#ag-dp-nombre') and ver(H + '.pd-agregar'))
        T.v(t + 'ya no hay siete pasos', pg.locator('#dp-pasos, #dp-sig, #dp-atras').count() == 0)
        pg.click(A + '.vers-cab'); pg.wait_for_timeout(300)
        T.v(t + 'al abrir: el nombre y las vueltas; lo demás guardado', ver('#ag-dp-nombre') and ver('#ag-dp-p1-vueltas') and not any(ver(x) for x in ('#ag-dp-lana', '#ag-dp-abrev', '#ag-dp-armado', '#ag-dp-nivel', '#dp-vista', '#dp-imprimir')))
        T.v(t + 'las 8 partes de antes siguen, con su nombre en el renglón', partes() == 8 and pg.inner_text('#dp-partes .dp-parte >> nth=0 >> summary').split() == ['Parte', '1', 'Cabeza'] and 'Cola' in pg.inner_text('#dp-partes .dp-parte >> nth=7 >> summary'), partes())
        T.v(t + 'cada botón dice cuánto hay escrito', 'Ya tienes 2 datos' in pg.inner_text('#dp-b-mat + p') and 'Ya tienes 3 datos' in pg.inner_text('#dp-b-fin + p') and '1 dato' in pg.inner_text('#dp-b-mas + p'), pg.inner_text('#dp-b-fin + p'))
        for x, c in (('mat', 'lana'), ('abr', 'abrev'), ('fin', 'armado'), ('mas', 'nivel')): pg.click('#dp-b-' + x); T.v(t + 'el botón «%s» abre su parte' % x, ver('#ag-dp-' + c))
        pg.click('.dp-chip:has-text("pb = punto bajo")'); T.v(t + 'las abreviaturas se escriben con un toque', val('#ag-dp-abrev') == 'pb = punto bajo')
        pg.click('#dp-b-ver'); pg.wait_for_timeout(300); v = pg.text_content('#dp-vista')
        T.v(t + '«Ver e imprimir» arma todo el patrón', all(x in v for x in ('Ovejita Rosa', 'Algodón rosa', 'pb = punto bajo', 'V1: 6 pb en am (6)', 'Cola', 'Coser la cabeza', 'Patrón de Ana')) and ver('#dp-imprimir') and ver('#dp-txt'), v[:200])
        pg.fill('#ag-dp-p1-vueltas', 'V1: 6 pb en am (6)\nV2: aum (12)'); pg.wait_for_timeout(300); T.v(t + 'la vista se pone al día al escribir', 'V2: aum (12)' in pg.text_content('#dp-vista'))
        pg.click(A + '.pd-listo'); pg.wait_for_timeout(400); T.v(t + '«Listo» cierra el patrón', not ver('#ag-dp-nombre') and datos(pg)['ag-dp-p1-vueltas'].endswith('(12)'))
        pg.click(H + '.vers-item[data-k="k2"] .vers-cab'); pg.wait_for_timeout(500); T.v(t + 'el otro patrón: su nombre y una sola parte', val('#ag-dp-nombre') == 'Gorro de invierno' and partes() == 1 and not ver('#ag-dp-lana') and pg.text_content('#dp-partes .dp-parte-nom >> nth=0') == '', partes())
        pg.click('#dp-parte-mas'); pg.wait_for_timeout(200); pg.keyboard.type('Pompón'); T.v(t + '«Agregar otra parte» la abre y se puede escribir', partes() == 2 and val('#ag-dp-p2-nombre') == 'Pompón' and pg.text_content('#dp-partes .dp-parte-nom >> nth=1') == 'Pompón')
        pg.click(H + '.pd-agregar'); pg.wait_for_timeout(500); T.v(t + '«Diseñar un patrón» abre uno en blanco', val('#ag-dp-nombre') == '' and ver('#ag-dp-nombre') and pg.locator(H + '.vers-item').count() == 3 and partes() == 1)
        pg.click(H + '.pd-agregar'); pg.wait_for_timeout(300); T.v(t + 'si ya hay uno en blanco, usa ese', pg.locator(H + '.vers-item').count() == 3)
        pg.click(A + '.vers-borrar'); pg.wait_for_timeout(600); T.v(t + 'borrar quita solo ese', pg.locator(H + '.vers-item').count() == 2)
        pg.click('#buscar-lupa'); pg.fill('#buscar-agenda', 'relleno firme'); pg.wait_for_timeout(500)
        if pg.locator('.bus-res').count(): pg.click('.bus-res >> nth=0'); pg.wait_for_timeout(700)
        else: pg.keyboard.press('Escape')
        pg.evaluate("lrVersiones.abrir('disena-patron', 'k1')"); pg.wait_for_timeout(500)
        T.v(t + 'al volver al primero está todo', val('#ag-dp-p8-nombre') == 'Cola' and val('#ag-dp-notas') == 'Relleno firme' and pg.is_checked('#ag-dp-probado') and partes() == 8)
        pg.evaluate("document.getElementById('ag-dp-p8-vueltas').dispatchEvent(new CustomEvent('mostrar-casilla', { bubbles: true }))"); T.v(t + 'el buscador puede llegar a una parte cerrada', ver('#ag-dp-p8-vueltas'))
        pg.emulate_media(media='print'); T.v(t + 'al imprimir la hoja sale todo, sin los botones', ver('#ag-dp-lana') and ver('#ag-dp-armado') and ver('#ag-dp-p1-vueltas') and not ver('#dp-b-mat') and not ver('#dp-vista')); pg.emulate_media(media='screen'); pg.wait_for_timeout(400)
        T.v(t + 'sin desplazamiento horizontal ni errores', pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1") and not pg.errs, pg.errs[:2])
        pg.reload(); pg.wait_for_timeout(1800); T.v(t + 'al abrir la agenda otra vez nada se perdió', all(datos(pg).get(k) == v for k, v in K1.items() if k != 'ag-dp-p1-vueltas') and val('#ag-dp-p8-nombre') == 'Cola'); pg.context.close()
    b.close()
T.fin()
