"""«Presupuesto y metas» más corta (30-dic-2026): lo escrito a la vista, lo demás con su botón."""
from agenda_util import *
import json, datetime
T = Prueba(); MES = datetime.date.today().strftime('%Y-%m')
D = {'ag-duena': 'Sara', '_metaVentas': {'metas': {MES: 900000}, 'margen': 40}, '_fin': {'movs': [], 'pres': {'Empaques': 50000}, 'metas': [{'n': 'Máquina', 'meta': 1200000, 'ahorrado': 300000, 'fecha': ''}], 'planes': [{'n': 'Feria', 'mes': '3', 'costo': 250000}], 'fijos': [{'id': 'a', 'n': 'Internet', 'v': 70000, 'dia': 28, 't': 'g', 'c': 'Servicios', 'm': '', 'activo': True, 'desde': MES, 'saltados': []}], 'deudas': [], 'tarjetas': []}}
VIS = "[...document.querySelectorAll('#fin-pres label')].filter(l=>l.offsetParent).length"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for ancho in (320, 390, 1280):
        n = '%d px: ' % ancho; dat = lambda: json.loads(pg.evaluate("localStorage.getItem('rosinaAgenda')")); fin = lambda: dat()['_fin']
        pg = abrir(contexto(b, ancho, 844, datos={'ag-duena': 'Sara'}, config_abierta=False), 'fin-presupuesto', 2200, config=False)
        alto = pg.evaluate("document.getElementById('fin-presupuesto').offsetHeight"); T.v(n + 'vacía mide menos de 1,9 pantallas', alto < 1.9 * 844, alto)
        T.v(n + 'vacía: avisos y botones, sin formularios ni categorías', all(pg.is_visible(x) for x in ('#fm-abrir', '#fp-abrir', '#fin-pres-abrir', '#fin-pres-vacio', '#fin-metas-vacio', '#fin-planes-vacio', '#mv-meta')) and not any(pg.is_visible(x) for x in ('#fm-panel', '#fp-panel', '#mv-cuanto')) and pg.evaluate(VIS) == 0)
        T.v(n + 'la meta de ventas es lo primero y «Siguiente hoja» queda al final', pg.evaluate("(()=>{const h=document.getElementById('fin-presupuesto'),m=document.getElementById('metas-ventas');return m.previousElementSibling.classList.contains('amb-sw')&&!!(m.compareDocumentPosition(document.getElementById('fin-pres'))&4)})()"))
        pg.click('#fin-pres-abrir'); T.v(n + 'el botón muestra las 11 categorías y dice «Listo»', pg.evaluate(VIS) == 11 and pg.inner_text('#fin-pres-abrir') == 'Listo' and not pg.is_visible('#fin-pres-vacio'))
        pg.fill('#fin-pres input[data-cat=Empaques]', '80000'); pg.click('#fin-pres-abrir'); pg.wait_for_timeout(200)
        T.v(n + 'al tocar «Listo» queda solo la categoría escrita y se guarda', pg.evaluate(VIS) == 1 and fin()['pres'].get('Empaques') == 80000 and pg.inner_text('#fin-pres-abrir') == 'Cambiar presupuesto'); pg.close()
        pg = abrir(contexto(b, ancho, 844, datos=D, config_abierta=False), 'fin-presupuesto', 2200, config=False); pg.on('dialog', lambda d: d.accept())
        T.v(n + 'con datos: se ve lo escrito', 'Máquina' in pg.inner_text('#fin-metas') and 'Feria' in pg.inner_text('#fin-planes') and pg.evaluate(VIS) == 1 and pg.input_value('#mv-meta') == '900.000')
        T.v(n + 'la suma de los planes no dice «los 1 mes»', '250.000' in pg.inner_text('#fin-planes-info') and 'los 1 mes' not in pg.inner_text('#fin-planes-info'))
        pg.click('.mv-abrir'); ok = '175.000' in pg.inner_text('#mv-cuanto'); pg.click('.mv-usar'); pg.wait_for_timeout(300)
        T.v(n + '«¿Cuánto necesito vender?» se abre, calcula y sigue abierto al usarlo como meta', ok and pg.is_visible('#mv-cuanto') and pg.input_value('#mv-meta') == '175.000' and dat()['_metaVentas']['metas'][MES] == 175000)
        pg.click('#fm-abrir'); T.v(n + 'agregar meta abre con el cursor en la primera casilla', pg.evaluate("document.activeElement.id") == 'fm-n' and not pg.is_visible('#fm-abrir'))
        pg.click('#fm-agregar'); T.v(n + 'sin datos avisa y sigue abierto', pg.is_visible('#fm-panel') and 'Escribe' in pg.inner_text('#fm-msg'))
        pg.fill('#fm-n', 'X'); pg.click('#fm-cancelar'); T.v(n + 'cancelar no guarda y limpia', not pg.is_visible('#fm-panel') and len(fin()['metas']) == 1 and pg.input_value('#fm-n') == '')
        pg.evaluate("window.lrFinReset(); window.lrFinRender('fin-presupuesto')"); pg.click('#fm-abrir'); pg.fill('#fm-n', 'Local'); pg.fill('#fm-meta', '500000'); pg.press('#fm-meta', 'Enter'); pg.wait_for_timeout(300)
        T.v(n + 'guardar con Enter agrega una sola vez, también si la hoja se rearmó', len(fin()['metas']) == 2 and not pg.is_visible('#fm-panel') and 'Meta agregada' in pg.inner_text('#fm-msg'), (len(fin()['metas']), pg.inner_text('#fm-msg')))
        pg.click('#fp-abrir'); pg.fill('#fp-n', 'Curso'); pg.select_option('#fp-mes', '12'); pg.fill('#fp-c', '100000'); pg.click('#fp-agregar'); pg.wait_for_timeout(300); T.v(n + 'agregar plan guarda y cierra', len(fin()['planes']) == 2 and fin()['planes'][1]['costo'] == 100000 and not pg.is_visible('#fp-panel'))
        pg.click('#fm-abrir'); pg.click('#fin-presupuesto .amb-sw button[data-amb=p]'); pg.wait_for_timeout(300); T.v(n + 'en «Personal» no se mezcla nada y se cierra el formulario', not pg.is_visible('#fm-panel') and not pg.is_visible('#metas-ventas') and pg.is_visible('#fin-pres-vacio') and pg.is_visible('#fin-metas-vacio') and pg.evaluate(VIS) == 0)
        pg.click('#fin-presupuesto .amb-sw button[data-amb=n]'); pg.wait_for_timeout(200)
        for x in ('#fm-abrir', '#fp-abrir', '#fin-pres-abrir'): pg.click(x)
        T.v(n + 'con todo abierto nada se sale por el borde', pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), pg.evaluate("[...document.querySelectorAll('body *')].filter(e=>e.offsetParent&&e.getBoundingClientRect().right>innerWidth+1).slice(0,4).map(e=>e.tagName+'#'+e.id+'.'+e.className)"))
        pg.emulate_media(media='print'); T.v(n + 'al imprimir salen todas las categorías y no los botones', pg.evaluate(VIS) == 11 and not pg.is_visible('#fin-pres-abrir')); pg.emulate_media(media='screen'); pg.wait_for_timeout(600)
        T.v(n + 'sin errores ni desbordes', not pg.errs and pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), pg.errs[:2]); pg.close()
    b.close()
T.fin()
