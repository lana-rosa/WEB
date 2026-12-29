"""Ferias y mercados más sencilla (29-dic-2026): nombre, fecha y lugar a la vista; «Qué llevar», «Costo y contacto» y «¿Cómo te fue?» plegados.  python3 -m http.server 8765 y luego este archivo."""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from agenda_util import *
T = Prueba(); H = '#ferias-mercados '; CAB = H + '.vers-item.abierta .vers-cab'
def dat(pg): return pg.evaluate("window.lrAgendaNucleo.datos()")
D = {'ag-duena': 'J', 'ag-fr-nombre': 'Feria del parque', 'ag-fr-fecha': '10/02/2027', 'ag-fr-costo': '50000', 'ag-fr-l1': True, 'ag-fr-l3': True, 'ag-fr-mejorar': 'Llevar sombrilla',
     '_ver': {'ferias-mercados': {'orden': ['k1', 'k2'], 'actual': 'k1', 'sig': 3, 'v': {'k1': {}, 'k2': {'ag-fr-nombre': 'Feria del Libro', 'ag-fr-vendido': '300000'}}}}}
CAJAS = ['nombre', 'fecha', 'lugar', 'contacto', 'tel', 'costo', 'vendido', 'pedidos', 'mas', 'mejorar'] + ['l%d' % i for i in range(1, 11)]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    for w in (360, 390, 1280):
        n = '%d px: ' % w; pg = abrir(contexto(b, w, 844, datos=D, config_abierta=False), 'ferias-mercados', 1500, config=False)
        vis = lambda *ids: [pg.locator('#ag-fr-' + i).is_visible() for i in ids]
        que = lambda k: pg.inner_text(H + '.fs-bloque:has(#fr-b-%s) .pd-mas-que' % k)
        T.v(n + 'siguen las 20 casillas de siempre, una sola vez', all(pg.locator('#ag-fr-' + i).count() == 1 for i in CAJAS))
        T.v(n + 'al entrar se ve la lista y ninguna feria abierta', pg.locator(H + '.vers-cab:visible').count() == 2 and not any(vis('nombre', 'costo', 'l1')))
        T.v(n + '«Agregar feria» se lee en blanco', pg.evaluate("getComputedStyle(document.querySelector('#ferias-mercados .vers-nueva')).color") == 'rgb(255, 255, 255)')
        pg.click(CAB); pg.wait_for_timeout(200)
        T.v(n + 'al abrir salen nombre, fecha y lugar, y nada más', all(vis('nombre', 'fecha', 'lugar')) and not any(vis('costo', 'tel', 'l1', 'vendido', 'mejorar')))
        T.v(n + 'cada botón dice lo que ya hay', que('llevar') == 'Marcaste 2 de 10' and que('costo') == que('fue') == 'Ya tienes 1 dato escrito aquí', [que(k) for k in ('llevar', 'costo', 'fue')])
        pg.click('#fr-b-llevar'); pg.wait_for_timeout(150)
        T.v(n + '«Qué llevar» abre solo la lista', all(vis('l1', 'l10')) and not any(vis('costo', 'vendido')))
        pg.click(H + 'label:has(> #ag-fr-l2)'); pg.click('#fr-b-llevar'); pg.wait_for_timeout(300)
        T.v(n + 'marcar cuenta y se guarda', que('llevar') == 'Marcaste 3 de 10' and dat(pg).get('ag-fr-l2') is True, que('llevar'))
        pg.click('#fr-b-costo'); pg.click('#fr-b-fue'); pg.wait_for_timeout(150)
        T.v(n + 'los otros dos botones muestran lo escrito', all(vis('costo', 'contacto', 'tel', 'vendido', 'pedidos', 'mas', 'mejorar')) and pg.input_value('#ag-fr-costo').replace('.', '') == '50000' and pg.input_value('#ag-fr-mejorar') == 'Llevar sombrilla')
        T.v(n + 'sin desplazamiento horizontal', pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"))
        pg.click(H + '.pd-listo'); pg.wait_for_timeout(200); T.v(n + '«Listo» cierra la feria', not any(vis('nombre', 'costo')))
        pg.click(H + '.vers-item:nth-child(2) .vers-cab'); pg.wait_for_timeout(300)
        T.v(n + 'otra feria abre con lo suyo', pg.input_value('#ag-fr-nombre') == 'Feria del Libro' and que('llevar') == 'Una lista para no olvidar nada' and que('fue') == 'Ya tienes 1 dato escrito aquí')
        pg.click(H + '.vers-nueva'); pg.wait_for_timeout(300); pg.click(H + '.vers-nueva'); pg.wait_for_timeout(300)
        T.v(n + '«Agregar feria» crea una sola en blanco', pg.locator(H + '.vers-item').count() == 3 and pg.input_value('#ag-fr-nombre') == '')
        pg.click(H + '.vers-borrar'); pg.wait_for_timeout(300); T.v(n + 'borrar quita solo esa', pg.locator(H + '.vers-item').count() == 2)
        pg.evaluate("window.lrVersiones.abrir('ferias-mercados', 'k1')"); pg.wait_for_timeout(300)
        T.v(n + 'la primera conserva todo', pg.input_value('#ag-fr-nombre') == 'Feria del parque' and pg.is_checked('#ag-fr-l2') and pg.input_value('#ag-fr-mejorar') == 'Llevar sombrilla')
        T.v(n + 'sigue en el calendario', any('Feria del parque' in x for x in pg.evaluate("window.lrAgenda.eventos().filter(e => e.clave.startsWith('feria:')).map(e => e.titulo)")))
        pg.evaluate("document.getElementById('ag-fr-tel').dispatchEvent(new CustomEvent('mostrar-casilla', { bubbles: true }))"); T.v(n + '«Buscar» abre solo el bloque de esa casilla', vis('tel', 'l1', 'vendido') == [True, False, False])
        pg.click(H + '.pd-listo'); pg.emulate_media(media='print')
        T.v(n + 'al imprimir sale todo', all(vis('nombre', 'l1', 'tel', 'vendido')) and pg.locator(H + '.solo-papel').is_visible() and not pg.locator(H + '.fs-preg').first.is_visible())
        T.v(n + 'sin errores de JavaScript', not pg.errs, pg.errs[:2])
    b.close()
T.fin()
