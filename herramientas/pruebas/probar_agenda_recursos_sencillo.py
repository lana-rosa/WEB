"""Recursos de Rosina: menú de seis tarjetas, cada recurso en grupos cerrados, abreviaturas sin tabla ancha en el celular (30-dic-2026, pedido de Jennifer)."""
import sys, re; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from agenda_util import *
T = Prueba(); H = '#recursos-rosina '
R = ['glosario', 'abreviaturas', 'paletas', 'calculadoras', 'checklist', 'descargables']
CHICO = "[...document.querySelectorAll('#recursos-rosina a, #recursos-rosina button, #recursos-rosina label, #recursos-rosina summary')].filter(e => e.checkVisibility()).filter(e => e.getBoundingClientRect().height < 39.5).map(e => e.innerText.slice(0, 25) + Math.round(e.getBoundingClientRect().height))"
ALTO = "document.getElementById('recursos-rosina').offsetHeight / innerHeight"
CABE = "document.documentElement.scrollWidth <= innerWidth"
nv = lambda pg, s: pg.evaluate("s => [...document.querySelectorAll(s)].filter(e => e.checkVisibility()).length", s)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for an, al in ((320, 640), (390, 844), (768, 1024), (1280, 900)):
        n = '%d px: ' % an; c = contexto(b, an, al, datos={}, config_abierta=False, has_touch=an < 1000); pg = abrir(c, 'recursos-rosina', 2200, config=False)
        T.v(n + 'seis tarjetas con nombre y explicación; ningún recurso abierto', nv(pg, H + '.rr-pestanas button') == 6 and pg.evaluate("[...document.querySelectorAll('#recursos-rosina .rr-pestanas button')].every(b => b.querySelector('strong').innerText && b.querySelector('small').innerText)") and nv(pg, H + '.rr-panel') == 0)
        for k in R:
            pg.click('#rr-t-' + k); pg.wait_for_timeout(1500 if k == 'calculadoras' else 250)
            T.v(n + k + ': se ve solo ese recurso, con su nombre y «Todos los recursos»', nv(pg, H + '.rr-panel') == 1 and pg.locator('#rr-' + k).is_visible() and pg.locator('#rr-volver').is_visible() and pg.inner_text('#rr-titulo').strip().lower() == k and not nv(pg, H + '.rr-pestanas button'))
            T.v(n + k + ': nada se sale y todo se toca bien', pg.evaluate(CABE) and not pg.evaluate(CHICO), pg.evaluate(CHICO))
            if an == 390 and k not in ('calculadoras', 'abreviaturas'): T.v(n + k + ': cabe en menos de dos pantallas', pg.evaluate(ALTO) < 2, pg.evaluate(ALTO))
            if k != 'calculadoras':
                pg.evaluate("k => document.querySelectorAll('#rr-' + k + ' details').forEach(d => d.open = true)", k); pg.wait_for_timeout(200); T.v(n + k + ': con todo abierto nada se sale', pg.evaluate(CABE)); pg.evaluate("k => document.querySelectorAll('#rr-' + k + ' details').forEach(d => d.open = false)", k)
            pg.click('#rr-volver'); T.v(n + k + ': vuelve al menú y el teclado queda en su tarjeta', nv(pg, H + '.rr-pestanas button') == 6 and pg.evaluate("document.activeElement.id") == 'rr-t-' + k)
        pg.click('#rr-t-glosario'); T.v(n + 'glosario: grupos cerrados con su cantidad y los mismos 30 términos', nv(pg, '#rr-glosario .rr-termino') == 0 and nv(pg, '#rr-glosario .rr-n') == 4 and pg.locator('#rr-glosario .rr-termino').count() == 30)
        pg.fill('#rr-buscar', 'anillo'); pg.wait_for_timeout(200); T.v(n + 'buscar abre los grupos con lo encontrado', 0 < nv(pg, '#rr-glosario .rr-termino') < 30 and 'término' in pg.inner_text('#rr-glosario .rr-cuenta'))
        pg.fill('#rr-buscar', 'zzzz'); pg.wait_for_timeout(200); T.v(n + 'si no lo encuentra, lo dice', pg.locator('#rr-glosario .rr-vacio').is_visible()); pg.fill('#rr-buscar', ''); pg.wait_for_timeout(200); T.v(n + 'al borrar la búsqueda todo vuelve a cerrarse', nv(pg, '#rr-glosario .rr-termino') == 0 and pg.locator('#rr-glosario .rr-termino').count() == 30)
        pg.click('#rr-volver'); pg.click('#rr-t-abreviaturas'); cel = an <= 640
        T.v(n + 'abreviaturas: renglones en el celular, tabla en pantallas grandes', pg.locator('.rr-ab-lista').is_visible() == cel and pg.locator('#rr-abreviaturas table').is_visible() != cel and pg.locator('.rr-ab-lista details').count() == 20)
        pg.click('#rr-abreviaturas .rr-pliegue summary'); pg.check('#rr-abreviaturas input[value=fr]'); pg.uncheck('#rr-abreviaturas input[value=pt]')
        if cel: pg.click('.rr-ab-lista summary >> nth=0'); x = pg.inner_text('.rr-ab-lista details >> nth=0'); T.v(n + 'el punto se abre y respeta los idiomas elegidos', 'Francés' in x and 'Portugués' not in x and 'chain' in x, x)
        else: T.v(n + 'la tabla respeta los idiomas elegidos', pg.locator('th[data-idioma=fr]').is_visible() and not pg.locator('th[data-idioma=pt]').is_visible())
        pg.click('#rr-volver'); pg.click('#rr-t-checklist'); pg.click('#rr-checklist .rr-pliegue summary >> nth=0'); pg.locator('#rr-checklist input >> nth=0').check(); T.v(n + 'checklist: marca, cuenta y guarda', pg.inner_text('#rr-checklist .rr-n >> nth=0').startswith('1/') and 'Llevas 1 de 16' in pg.inner_text('.rr-ck-prog') and 'true' in pg.evaluate("localStorage.rosinaChecklist"))
        pg.click('#rr-volver'); pg.click('#rr-t-descargables'); pg.click('#rr-descargables .rr-pliegue summary >> nth=1'); pg.select_option('#rr-tamano', 'iphone'); T.v(n + 'descargables: los fondos siguen al celular elegido y están los 36 stickers', 'iphone.jpg' in (pg.get_attribute('.rr-tema a', 'href') or '') and pg.locator('.rr-st').count() == 36)
        T.v(n + 'sin errores', not pg.errs, pg.errs[:2]); c.close()
    c = contexto(b, 1280, 900, datos={}, config_abierta=False); pg = abrir(c, 'recursos-rosina', 2000, config=False)
    pg.evaluate("dispatchEvent(new Event('beforeprint'))"); pg.emulate_media(media='print'); T.v('al imprimir desde el menú sale el glosario abierto', nv(pg, '#rr-glosario .rr-termino') == 30); pg.emulate_media(media='screen'); pg.evaluate("dispatchEvent(new Event('afterprint'))"); T.v('después de imprimir vuelve el menú', nv(pg, H + '.rr-pestanas button') == 6 and pg.locator('#rr-glosario .rr-pliegue[open]').count() == 0); c.close()
    c = contexto(b, 390, 844, datos={}, config_abierta=False); pg = abrir(c, 'coleccion-patrones', 2000, config=False); pg.evaluate("document.querySelector('#coleccion-patrones .herr-rosina a[href*=abreviaturas]').click()"); pg.wait_for_timeout(500); T.v('los enlaces de otras hojas abren el recurso de una vez', pg.locator('#rr-abreviaturas').is_visible() and pg.locator('#rr-volver').is_visible()); c.close()
    for l, q in (('en', ['What would you like to look up?', 'What each stitch', 'Stickers and wallpapers']), ('pt', ['O que você quer consultar?', 'O que significa cada ponto', 'Stickers e fundos'])):
        c = contexto(b, 390, 844, datos={}, config_abierta=False); c.add_init_script("localStorage.lrAgendaIdioma='%s'" % l); pg = abrir(c, 'recursos-rosina', 2700, config=False); x = pg.inner_text('#recursos-rosina'); T.v(l + ': traducido', all(k in x for k in q), [k for k in q if k not in x]); pg.click('#rr-t-abreviaturas'); pg.wait_for_timeout(300); x = pg.inner_text('#recursos-rosina'); T.v(l + ': volver y elegir idiomas traducidos; nada se sale', ('All resources' if l == 'en' else 'Todos os recursos') in x and ('Choose languages' if l == 'en' else 'Escolher idiomas') in x and pg.evaluate(CABE)); c.close()
    b.close()
T.fin()
