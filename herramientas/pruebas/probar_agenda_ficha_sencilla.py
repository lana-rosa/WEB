"""Ficha de proyecto más corta (29-dic-2026): lo básico primero y lo demás en «Más datos», sin perder nada.  python3 -m http.server 8765 y luego este archivo."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from agenda_util import *
T = Prueba()
def guardado(pg):
    d = json.loads(pg.evaluate("localStorage.getItem('rosinaAgenda') || '{}'")); d['_dib'] = dib_idb(pg); return d   # los dibujos están en IndexedDB
H = '#ficha-proyecto '
CAB = H + '.vers-item.abierta .vers-cab'
D = {'ag-duena': 'J', 'ag-nombre': 'Osito Bruno', 'ag-lana': 'Algodón', 'ag-para': 'Ana', 'ag-colores': 'Café', 'ag-medidas': '20 cm',
     '_ver': {'ficha-proyecto': {'orden': ['k1', 'k2'], 'actual': 'k1', 'sig': 3, 'v': {'k1': {}, 'k2': {'ag-nombre': 'Manta', 'ag-puntos': 'Punto bajo'}}}}}
IDS = ['nombre', 'para', 'autor', 'patron', 'inicio', 'fin', 'marca', 'lana', 'aguja', 'colores', 'muestras', 'muestra', 'medidas', 'puntos', 'ajustes', 'notas']
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    vis = lambda pg, s: pg.locator(s).is_visible()
    for w in (360, 390, 1280):
        n = '%d px: ' % w
        pg = abrir(contexto(b, w, 844, datos=D, config_abierta=False), 'ficha-proyecto', 1500, config=False)
        T.v(n + 'siguen las 16 casillas con su nombre de siempre, una sola vez', all(pg.locator('#ag-' + i).count() == 1 for i in IDS))
        T.v(n + 'al entrar se ve la lista y ninguna ficha abierta', pg.locator(H + '.vers-cab:visible').count() == 2 and not vis(pg, '#ag-nombre') and not vis(pg, '#ag-para'))
        T.v(n + '«Agregar ficha» se lee (blanco sobre rosado)', pg.evaluate("getComputedStyle(document.querySelector('#ficha-proyecto .vers-nueva')).color") == 'rgb(255, 255, 255)')
        pg.click(CAB); pg.wait_for_timeout(200)
        T.v(n + 'al abrir salen lo básico y las fotos, no lo demás', all(vis(pg, '#ag-' + i) for i in ('nombre', 'patron', 'lana', 'aguja', 'notas')) and vis(pg, H + '.fp-caja') and not any(vis(pg, '#ag-' + i) for i in ('para', 'fin', 'colores', 'puntos')))
        T.v(n + 'avisa cuántos datos hay guardados en «Más datos»', pg.inner_text('#fs-que') == 'Ya tienes 3 datos escritos aquí', pg.inner_text('#fs-que'))
        pg.click('#fs-mas'); pg.wait_for_timeout(200)
        T.v(n + '«Más datos» muestra el resto con lo escrito', all(vis(pg, '#ag-' + i) for i in IDS) and pg.input_value('#ag-para') == 'Ana' and pg.input_value('#ag-medidas') == '20 cm' and vis(pg, H + '.dib-abrir') and vis(pg, H + '.acceso-contador a'))
        T.v(n + 'sin desplazamiento horizontal', pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"))
        pg.fill('#ag-puntos', 'Medio alto'); pg.fill('#ag-nombre', 'Osito Leo'); pg.wait_for_timeout(500)
        pg.click(H + '.pd-listo'); pg.wait_for_timeout(300)
        T.v(n + '«Listo» cierra la ficha y el nombre queda en la lista', not vis(pg, '#ag-nombre') and 'Osito Leo' in pg.inner_text(CAB) and guardado(pg).get('ag-puntos') == 'Medio alto')
        pg.click(H + '.vers-item:nth-child(2) .vers-cab'); pg.wait_for_timeout(300)
        T.v(n + 'otra ficha se abre con lo suyo y con «Más datos» cerrado', pg.input_value('#ag-nombre') == 'Manta' and vis(pg, '#ag-nombre') and not vis(pg, '#ag-puntos') and pg.inner_text('#fs-que') == 'Ya tienes 1 dato escrito aquí', pg.inner_text('#fs-que'))
        pg.click(CAB); pg.wait_for_timeout(150); T.v(n + 'tocar el nombre la cierra', not vis(pg, '#ag-nombre') and pg.get_attribute(CAB, 'aria-expanded') == 'false')
        pg.click(H + '.vers-nueva'); pg.wait_for_timeout(400); T.v(n + '«Agregar ficha» abre una en blanco', vis(pg, '#ag-nombre') and pg.input_value('#ag-nombre') == '' and pg.locator(H + '.vers-item').count() == 3)
        pg.click(H + '.vers-nueva'); pg.wait_for_timeout(300); T.v(n + 'si ya hay una en blanco no crea otra', pg.locator(H + '.vers-item').count() == 3)
        pg.click(H + '.vers-borrar'); pg.wait_for_timeout(400); T.v(n + 'borrar quita solo esa', pg.locator(H + '.vers-item').count() == 2)
        pg.evaluate("window.lrVersiones.abrir('ficha-proyecto', 'k1')"); pg.wait_for_timeout(300)
        T.v(n + 'la primera conserva todo', pg.input_value('#ag-nombre') == 'Osito Leo' and pg.input_value('#ag-puntos') == 'Medio alto' and pg.input_value('#ag-colores') == 'Café')
        pg.click(H + '.pd-listo'); pg.evaluate("document.getElementById('ag-medidas').dispatchEvent(new CustomEvent('mostrar-casilla', { bubbles: true }))"); T.v(n + '«Buscar» abre la ficha y «Más datos» si la casilla está escondida', vis(pg, '#ag-medidas'))
        pg.click(H + '.pd-listo'); pg.emulate_media(media='print')
        T.v(n + 'al imprimir sale todo, con los nombres de siempre', pg.locator('#ag-medidas').is_visible() and pg.locator('label[for="ag-nombre"]').first.is_visible() and not pg.locator(H + '.fs-preg').first.is_visible() and pg.locator('#ag-medidas').bounding_box()['height'] > 5)
        T.v(n + 'sin errores de JavaScript', not pg.errs, pg.errs[:2])
    pg = abrir(contexto(b, 390, 844, datos={'ag-duena': 'J'}, config_abierta=False), 'ficha-proyecto', 1500, config=False)
    T.v('sin nada escrito, la ficha en blanco sale abierta y dice qué hay en «Más datos»', vis(pg, '#ag-nombre') and 'medidas' in pg.inner_text('#fs-que'))
    pg.click(H + '.pd-listo'); T.v('«Listo» sin escribir nada lleva a la primera casilla', pg.evaluate("document.activeElement.id") == 'ag-nombre')
    b.close()
T.fin()
