"""Lista de compras sencilla (27-dic-2026): cuadrito para marcar sin abrir, lo recién marcado se queda en su sitio, «Ya comprado» plegado, tres casillas y «Listo».
   Uso: con un servidor en la raíz (python3 -m http.server 8765), python3 herramientas/pruebas/probar_agenda_compras_sencillo.py"""
import sys, os, json, urllib.parse; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from agenda_util import *
T = Prueba()
D = {'ag-c1-material': 'Relleno', 'ag-c1-cantidad': '1 bolsa', 'ag-c2-material': 'Lana Alize', 'ag-c2-color': 'Rosa', 'ag-c2-cantidad': '3', 'ag-c3-material': 'Marcadores', 'ag-c3-comprado': True, 'ag-c4-material': 'Ojos', 'ag-c4-color': '10 mm turquesa',
     'ag-l1-marca': 'Alize', 'ag-l1-color': 'Rosa', 'ag-l1-ovillos': '2'}
LISTA = "[...document.querySelectorAll('#tabla-compras tr.ficha')].filter(t => t.offsetParent).map(t => [t.getBoundingClientRect(), t]).sort((a,b) => a[0].top - b[0].top || a[0].left - b[0].left).map(x => x[1].querySelector('.ficha-titulo').textContent.split(' · ')[0])"
CASILLAS = "n => [...document.querySelectorAll('#tabla-compras tr[data-fila=\"'+n+'\"] [data-guardar]')].filter(e => e.offsetParent).map(e => e.id.split('-').pop())"
def datos(pg): return json.loads(pg.evaluate("localStorage.getItem('rosinaAgenda')"))
fila = lambda n: '#tabla-compras tr[data-fila="%d"] ' % n
H = '#lista-compras '
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    for w, h in ((390, 844), (1280, 800)):
        t = '%d: ' % w; pg = abrir(contexto(b, w, h, datos=D, config_abierta=False), 'lista-compras', 1800, config=False)
        T.v(t + 'primero lo que falta; lo comprado, plegado con su cuenta', pg.evaluate(LISTA) == ['Lana Alize', 'Ojos', 'Relleno'] and pg.inner_text(H + '.pd-g2 .pd-n') == '1', pg.evaluate(LISTA))
        T.v(t + 'orden: agregar, lista, WhatsApp, tienda', pg.evaluate("(() => { const v = ['.pd-agregar', '#tabla-compras', '.compras-enviar', '.tienda-plegable'].map(s => document.querySelector('#lista-compras ' + s).getBoundingClientRect().top); return v.every((a, i) => !i || a > v[i-1]); })()"))
        c = pg.locator(fila(2) + '.pd-check'); r = c.bounding_box(); T.v(t + 'el cuadrito es fácil de tocar (44 px o más)', r['width'] >= 44 and r['height'] >= 44, r)
        c.click(); pg.wait_for_timeout(900); d = datos(pg)
        T.v(t + 'marcar no abre la ficha, queda en su sitio y suma la lana al inventario', pg.evaluate(LISTA) == ['Lana Alize', 'Ojos', 'Relleno'] and not pg.locator(fila(2)[:-1] + '.abierta').count() and d['ag-c2-comprado'] is True and d['ag-l1-ovillos'] == '5' and c.get_attribute('aria-checked') == 'true', [pg.evaluate(LISTA), d.get('ag-l1-ovillos')])
        T.v(t + 'el renglón dice que se sumó', 'Sumado a tu inventario' in pg.inner_text(fila(2) + '.ficha-meta'))
        c.click(); pg.wait_for_timeout(900); d = datos(pg); T.v(t + 'tocarlo otra vez lo desmarca y devuelve la lana', not d.get('ag-c2-comprado') and d['ag-l1-ovillos'] == '2' and not d.get('_compraInv', {}).get('c2') and not d.get('_lanaMovs'), d.get('_lanaMovs'))
        c.focus(); pg.keyboard.press('Space'); pg.wait_for_timeout(700); T.v(t + 'también con el teclado', datos(pg)['ag-c2-comprado'] is True)
        pg.evaluate("window.open = () => null; document.getElementById('enviar-compras').addEventListener('click', e => e.preventDefault())"); pg.click('#enviar-compras'); u = urllib.parse.unquote(pg.get_attribute('#enviar-compras', 'href'))
        T.v(t + 'WhatsApp lleva solo lo que falta', 'Relleno' in u and 'Ojos' in u and 'Alize' not in u and 'Marcadores' not in u, u)
        pg.click(H + '.pd-agregar'); pg.wait_for_timeout(500); T.v(t + 'un material nuevo pide solo tres casillas, sin «Más datos»', pg.evaluate(CASILLAS, 5) == ['material', 'color', 'cantidad'] and not pg.locator(fila(5) + '.pd-mas').count(), pg.evaluate(CASILLAS, 5))
        T.v(t + 'vacío no tiene cuadrito', not pg.locator(fila(5) + '.pd-check').is_visible()); pg.evaluate("document.querySelector('#lista-compras .pd-agregar').click()"); pg.wait_for_timeout(300); T.v(t + 'tocar «Agregar» dos veces no deja fichas repetidas', pg.evaluate(LISTA).count('Material nuevo') == 1)
        pg.fill('#ag-c5-material', 'Hilo'); pg.wait_for_timeout(400); pg.click(fila(5) + '.pd-listo'); pg.wait_for_timeout(500)
        T.v(t + '«Listo» guarda, avisa y acomoda', pg.evaluate(LISTA) == ['Hilo', 'Lana Alize', 'Ojos', 'Relleno'] and pg.inner_text(H + '.pd-aviso') == 'Material guardado.' and datos(pg)['ag-c5-material'] == 'Hilo', pg.evaluate(LISTA))
        pg.evaluate("lrIrAHoja('inventario-lanas')"); pg.wait_for_timeout(400); pg.evaluate("lrIrAHoja('lista-compras')"); pg.wait_for_timeout(500)
        T.v(t + 'al volver, lo marcado está en «Ya comprado»', pg.evaluate(LISTA) == ['Hilo', 'Ojos', 'Relleno'] and pg.inner_text(H + '.pd-g2 .pd-n') == '2', pg.evaluate(LISTA))
        pg.click(H + '.pd-g2 button'); pg.wait_for_timeout(200); T.v(t + 'y se ve al tocarlo', set(pg.evaluate(LISTA)[3:]) == {'Lana Alize', 'Marcadores'}); pg.click(fila(3) + '.pd-check'); pg.wait_for_timeout(500)
        T.v(t + 'desmarcar uno viejo lo devuelve a «Por comprar»', pg.evaluate(LISTA)[:4] == ['Hilo', 'Marcadores', 'Ojos', 'Relleno'], pg.evaluate(LISTA)); pg.click(H + '.pd-g2 button')
        pg.click(fila(1) + '.ficha-cab'); pg.wait_for_timeout(300); pg.click(fila(1) + '.ficha-borrar'); pg.wait_for_timeout(600); T.v(t + 'borrar quita solo ese material', pg.evaluate(LISTA) == ['Hilo', 'Marcadores', 'Ojos'], pg.evaluate(LISTA))
        pg.click('#buscar-lupa'); pg.fill('#buscar-agenda', 'turquesa'); pg.wait_for_timeout(500); pg.click('.bus-res >> nth=0'); pg.wait_for_timeout(700); T.v(t + 'el buscador abre el material', pg.evaluate("[...document.querySelectorAll('#tabla-compras textarea')].some(e => e.offsetParent && e.value.includes('turquesa'))"))
        T.v(t + 'sin desplazamiento horizontal ni errores', pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1") and not pg.errs, pg.errs[:2])
        pg.emulate_media(media='print'); T.v(t + 'al imprimir sale la columna «Comprado»', pg.evaluate("getComputedStyle(document.querySelector('#ag-c2-comprado').closest('td')).display") != 'none'); pg.context.close()
    pg = abrir(contexto(b, 390, 844, config_abierta=False), 'lista-compras', 1200, config=False); pg.click(H + '.pd-listo')
    T.v('agenda nueva: «Listo» vacío explica qué falta', pg.inner_text(H + '.pd-aviso') == 'Escribe qué necesitas.'); b.close()
T.fin()
