"""Hoja de dibujo y «Dibujo del diseño»: cada botón con su nombre y lo menos usado en «Más opciones» (30-dic-2026, pedido de Jennifer). Los dibujos guardados no cambian."""
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from agenda_util import *
T = Prueba(); L = '#puntos-lienzo '
D = {'_dib': {'puntos:1': {'s': [[1, 1, 100, 100, 500, 400], ['#8E5BD9', 2, 200, 700, 800, 700]], 'img': ''}, 'puntos:2': {'s': [[0, 0, 100, 100, 300, 300]], 'img': ''}}, '_puntosN': 2}
SIN = "s => [...document.querySelectorAll(s + '.dib-barra button, ' + s + '.dib-barra label')].filter(e => e.offsetParent && !e.matches('.dib-color')).filter(e => !e.innerText.trim()).length"
MIDE = "s => [...document.querySelectorAll(s + '.dib-barra button, ' + s + '.dib-barra label')].filter(e => e.offsetParent && !e.closest('.dib-rueda')).filter(e => e.getBoundingClientRect().height < 33.5).map(e => e.innerText)"
def trazo(pg, sel=L + 'canvas', y=60):
    pg.locator(sel).scroll_into_view_if_needed(); q = pg.locator(sel).bounding_box(); pg.mouse.move(q['x'] + 40, q['y'] + y); pg.mouse.down(); pg.mouse.move(q['x'] + 160, q['y'] + y + 20, steps=5); pg.mouse.up(); pg.wait_for_timeout(300)
s1 = lambda pg, k='puntos:1': (dib_idb(pg).get(k) or {}).get('s') or []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for an, al in ((320, 640), (390, 844), (768, 1024), (1280, 900)):
        n = '%d px: ' % an; c = contexto(b, an, al, datos={}, config_abierta=False, has_touch=an < 1000); pg = abrir(c, 'hoja-puntos', 1700, config=False)
        x = pg.inner_text(L + '.dib-usar').split('\n'); T.v(n + 'a la vista: Dibujar, Borrador y Deshacer con su nombre', [k.strip() for k in x if k.strip()] == ['Dibujar', 'Borrador', 'Deshacer'], x)
        T.v(n + 'borrar todo, descargar y grosor esperan en «Más opciones»', not any(pg.locator(L + k).first.is_visible() for k in ('[data-acc=limpiar]', '[data-acc=bajar]', '.dib-ancho', '.dib-dedo')))
        T.v(n + 'con una página no salen las flechas; sí «Agregar página»', not pg.locator('#puntos-nav').is_visible() and pg.locator('#puntos-nueva').is_visible())
        trazo(pg); T.v(n + 'dibuja', len(s1(pg)) == 1); pg.click(L + '[data-acc=deshacer]'); pg.wait_for_timeout(300); T.v(n + 'deshacer', len(s1(pg)) == 0)
        pg.click(L + '.dib-mas'); pg.wait_for_timeout(200); T.v(n + '«Más opciones» abre todo y ningún botón queda sin nombre', pg.locator(L + '[data-acc=limpiar]').is_visible() and pg.evaluate(SIN, L) == 0 and pg.get_attribute(L + '.dib-mas', 'aria-expanded') == 'true')
        T.v(n + 'los botones se tocan bien', not pg.evaluate(MIDE, L), pg.evaluate(MIDE, L)); T.v(n + 'nada se sale', pg.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        pg.click(L + '.dib-ancho[data-a="2"]'); pg.click(L + '.dib-color[data-c="2"]'); trazo(pg); T.v(n + 'línea gruesa y azul', s1(pg) and s1(pg)[0][:2] == [2, 2], s1(pg)[:1])
        pg.click(L + '[data-h=borrar]'); trazo(pg); T.v(n + 'el borrador quita el trazo', len(s1(pg)) == 0); pg.click(L + '[data-h=pluma]'); trazo(pg)
        with pg.expect_download() as d: pg.click(L + '[data-acc=bajar]')
        T.v(n + 'descarga la imagen', d.value.suggested_filename == 'hoja-de-dibujo.png')
        pg.click(L + '[data-acc=limpiar]'); pg.wait_for_timeout(400); T.v(n + 'borrar todo (pregunta antes)', len(s1(pg)) == 0)
        pg.click('#puntos-nueva'); pg.wait_for_timeout(400); T.v(n + 'con dos páginas salen las flechas y el lienzo queda a la vista', pg.locator('#puntos-nav').is_visible() and 'Página 2 de 2' in pg.inner_text('#puntos-cuenta') and pg.evaluate("document.querySelector('#puntos-lienzo .dib-caja').getBoundingClientRect().top < innerHeight"))
        T.v(n + 'nada se sale con dos páginas y sin errores', pg.evaluate("document.documentElement.scrollWidth<=innerWidth") and not pg.errs, pg.errs[:2]); c.close()
    for an, al in ((390, 844), (320, 640), (844, 390)):
        n = 'pantalla completa %dx%d: ' % (an, al); c = contexto(b, an, al, datos={}, config_abierta=False, has_touch=True); pg = abrir(c, 'hoja-puntos', 1700, config=False); pg.click(L + '.dib-pantalla'); pg.wait_for_timeout(400)
        F = "(() => { const k = document.querySelector('.dib-completo .dib-caja').getBoundingClientRect(), s = document.querySelector('.dib-completo .dib-pantalla').getBoundingClientRect(); return [k.bottom <= innerHeight + 1 && k.right <= innerWidth + 1, s.top >= 0 && s.bottom <= innerHeight, Math.round(k.width), Math.round(k.height)] })()"
        x = pg.evaluate(F); T.v(n + 'el lienzo cabe y «Salir» se ve', x[0] and x[1], x); pg.click('.dib-completo .dib-mas'); pg.wait_for_timeout(400); x = pg.evaluate(F); T.v(n + 'con «Más opciones» abierto el lienzo sigue cabiendo', x[0], x); T.v(n + 'sin errores', not pg.errs, pg.errs[:2]); c.close()
    c = contexto(b, 390, 844, datos=D, config_abierta=False); pg = abrir(c, 'hoja-puntos', 2000, config=False); T.v('los dibujos de antes siguen iguales', s1(pg) == D['_dib']['puntos:1']['s'] and s1(pg, 'puntos:2') == D['_dib']['puntos:2']['s'], s1(pg)); T.v('y se ve en qué página está', 'Página 1 de 2' in pg.inner_text('#puntos-cuenta')); c.close()
    c = contexto(b, 390, 844, datos={}, config_abierta=False); pg = abrir(c, 'ficha-proyecto', 1700, config=False)
    if not pg.locator('.dib-abrir').is_visible(): pg.click('#fs-mas'); pg.wait_for_timeout(300)
    pg.click('.dib-abrir'); pg.wait_for_timeout(400); P = '#dibujo-proyecto '; T.v('dibujo del proyecto: los mismos nombres y «Subir foto» a la vista', 'Borrador' in pg.inner_text(P + '.dib-usar') and pg.locator(P + '.dib-subir').is_visible() and pg.evaluate(SIN, P) == 0); trazo(pg, P + 'canvas'); T.v('dibujo del proyecto: dibuja, sin desborde ni errores', len(s1(pg, 'ficha-proyecto:k1')) == 1 and pg.evaluate("document.documentElement.scrollWidth<=innerWidth") and not pg.errs, pg.errs[:2]); c.close()
    for l, q in (('en', ['Draw', 'Eraser', 'Undo', 'More options', 'Line thickness', 'Thin', 'Draw with my finger', 'Download drawing', 'Erase everything']), ('pt', ['Desenhar', 'Borracha', 'Desfazer', 'Mais opções', 'Espessura da linha', 'Baixar desenho', 'Apagar tudo'])):
        c = contexto(b, 390, 844, datos={}, config_abierta=False, has_touch=True, is_mobile=True); c.add_init_script("localStorage.lrAgendaIdioma='%s'" % l); pg = abrir(c, 'hoja-puntos', 2700, config=False); pg.click(L + '.dib-mas'); pg.wait_for_timeout(300); x = pg.inner_text(L + '.dib-barra'); T.v(l + ': traducido', all(k in x for k in q), [k for k in q if k not in x]); T.v(l + ': nada se sale', pg.evaluate("document.documentElement.scrollWidth<=innerWidth")); c.close()
    b.close()
T.fin()
