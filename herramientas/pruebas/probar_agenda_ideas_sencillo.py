"""Mis ideas más sencilla (29-dic-2026): dos preguntas, la más nueva primero, fecha sola, dictado junto a «Agregar idea».
   Uso: con un servidor en la raíz (python3 -m http.server 8765), python3 herramientas/pruebas/probar_agenda_ideas_sencillo.py"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from agenda_util import *
T = Prueba(); H = '#mis-ideas '
D = {'ag-id1-fecha': '03/11/2026', 'ag-id1-tema': 'Regalo de Lucía', 'ag-id1-nota': 'Osito lila', 'ag-id2-fecha': '20/12/2026', 'ag-id2-nota': 'Manta con los colores del arcoíris', 'ag-id3-tema': 'Vieja sin fecha', 'ag-id3-nota': 'Llavero de medusa'}
LISTA = "[...document.querySelectorAll('#tabla-ideas tr.ficha')].filter(t => t.offsetParent).map(t => [t.getBoundingClientRect(), t]).sort((a,b) => a[0].top - b[0].top || a[0].left - b[0].left).map(x => x[1].querySelector('.ficha-titulo').textContent)"
HOY = "(() => { const h = new Date(); return ('0'+h.getDate()).slice(-2)+'/'+('0'+(h.getMonth()+1)).slice(-2)+'/'+h.getFullYear(); })()"
def datos(pg): return json.loads(pg.evaluate("localStorage.getItem('rosinaAgenda')"))
fila = lambda n: '#tabla-ideas tr[data-fila="%d"] ' % n
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    for w, h in ((360, 780), (390, 844), (1280, 800)):
        t = '%d: ' % w; pg = abrir(contexto(b, w, h, datos=D, config_abierta=False), 'mis-ideas', 1500, config=False); ver = lambda s: pg.locator(s).is_visible(); hoy = pg.evaluate(HOY)
        T.v(t + 'la más nueva primero, la que no tiene fecha al final, y sin tema el título es la idea', pg.evaluate(LISTA) == ['Manta con los colores del arcoíris', 'Regalo de Lucía', 'Vieja sin fecha'], pg.evaluate(LISTA))
        T.v(t + 'arriba «Agregar idea» y «Hablar para escribir»; sin botones repetidos', ver(H + '.pd-arriba .pd-agregar') and ver(H + '.pd-arriba [data-voz="dictar"]') and pg.locator(H + '[data-voz="dictar"]').count() == 1 and not ver(H + '.ficha-barra'))
        T.v(t + 'no cambia nada de lo guardado al entrar', {k: v for k, v in datos(pg).items() if k in D} == D and not datos(pg).get('ag-id3-fecha'))
        pg.click(H + '.pd-agregar'); pg.wait_for_timeout(400)
        T.v(t + 'agregar: solo dos casillas y el cursor en la idea', pg.evaluate("[...document.querySelectorAll('#tabla-ideas [data-guardar]')].filter(e => e.offsetParent).map(e => e.id)") == ['ag-id4-nota', 'ag-id4-tema'] or set(pg.evaluate("[...document.querySelectorAll('#tabla-ideas [data-guardar]')].filter(e => e.offsetParent).map(e => e.id)")) == {'ag-id4-nota', 'ag-id4-tema'})
        T.v(t + 'el cursor queda en «¿Qué idea tienes?», con espacio para escribir', pg.evaluate("document.activeElement.id") == 'ag-id4-nota' and pg.locator('#ag-id4-nota').bounding_box()['height'] >= 120)
        pg.click(fila(4) + '.pd-listo'); pg.wait_for_timeout(400); T.v(t + '«Listo» sin escribir no deja una idea fantasma', len(pg.evaluate(LISTA)) == 3 and not datos(pg).get('ag-id4-fecha'), pg.evaluate(LISTA))
        pg.click(H + '.pd-agregar'); pg.wait_for_timeout(400); pg.fill('#ag-id4-nota', 'Gorro con orejas'); pg.click(fila(4) + '.pd-listo'); pg.wait_for_timeout(500); d = datos(pg)
        T.v(t + 'se guarda con la fecha de hoy y queda de primera', d['ag-id4-nota'] == 'Gorro con orejas' and d['ag-id4-fecha'] == hoy and pg.evaluate(LISTA)[0] == 'Gorro con orejas' and pg.inner_text(H + '.pd-aviso') == 'Idea guardada.', [pg.evaluate(LISTA), d.get('ag-id4-fecha')])
        pg.click(fila(3) + '.ficha-cab'); pg.wait_for_timeout(300); pg.fill('#ag-id3-nota', 'Llavero de pulpo'); pg.wait_for_timeout(300)
        T.v(t + 'a una idea vieja sin fecha no se le inventa', datos(pg)['ag-id3-nota'] == 'Llavero de pulpo' and not datos(pg).get('ag-id3-fecha'))
        pg.click(fila(3) + '.vs-mas'); pg.wait_for_timeout(200); T.v(t + '«Cambiar la fecha» muestra la fecha', ver('#ag-id3-fecha')); pg.fill('#ag-id3-fecha', '01/01/2020'); pg.click(fila(3) + '.pd-listo'); pg.wait_for_timeout(300)
        pg.click(fila(1) + '.ficha-cab'); pg.wait_for_timeout(300); pg.click(fila(1) + '.ficha-borrar'); pg.wait_for_timeout(600); T.v(t + 'borrar quita solo esa', pg.evaluate(LISTA) == ['Gorro con orejas', 'Manta con los colores del arcoíris', 'Vieja sin fecha'], pg.evaluate(LISTA))
        pg.click('#buscar-lupa'); pg.fill('#buscar-agenda', 'pulpo'); pg.wait_for_timeout(500); pg.click('.bus-res >> nth=0'); pg.wait_for_timeout(700); T.v(t + 'el buscador abre la idea', pg.evaluate("[...document.querySelectorAll('#tabla-ideas textarea')].some(e => e.offsetParent && /pulpo/.test(e.value))"))
        pg.emulate_media(media='print'); T.v(t + 'al imprimir salen ideas y fechas, sin botones', pg.evaluate("[...document.querySelectorAll('#tabla-ideas [data-col=\"nota\"]')].some(e => getComputedStyle(e).display !== 'none')") and pg.evaluate("[...document.querySelectorAll('#tabla-ideas [data-col=\"fecha\"]')].some(e => getComputedStyle(e).display !== 'none')") and not ver(H + '.pd-agregar')); pg.emulate_media(media='screen'); pg.wait_for_timeout(400)   # al salir de la vista de impresión la página tarda un instante en reacomodarse
        T.v(t + 'sin desplazamiento horizontal ni errores', pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1") and not pg.errs, [pg.errs[:2], pg.evaluate("[document.documentElement.scrollWidth, innerWidth, [...document.querySelectorAll('body *')].filter(e => e.offsetParent && !e.closest('.panel-carrito') && e.getBoundingClientRect().right > innerWidth + 1).slice(0, 9).map(e => e.tagName + '.' + e.className + '#' + e.id + ' ' + Math.round(e.getBoundingClientRect().right))]")]); pg.context.close()
        pg = abrir(contexto(b, w, h, config_abierta=False), 'mis-ideas', 1500, config=False); pg.click('#ag-id1-nota'); pg.keyboard.type('Chal'); pg.wait_for_timeout(400)
        T.v(t + 'la primera vez, escribir en la ficha abierta también pone la fecha', datos(pg).get('ag-id1-nota') == 'Chal' and datos(pg).get('ag-id1-fecha') == hoy, datos(pg)); pg.context.close()
    b.close()
T.fin()
