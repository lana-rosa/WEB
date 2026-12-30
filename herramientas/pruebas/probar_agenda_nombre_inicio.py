"""La primera sección se llama «Inicio» en toda la agenda (30-dic-2026, pedido de Jennifer; antes «Panel», «Mi panel» e «Inicio»)."""
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from agenda_util import *
T = Prueba()
TODO = "(() => { const s = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const p = w.currentNode.parentElement; if (p && !/^(SCRIPT|STYLE)$/.test(p.tagName)) s.push(w.currentNode.data) } document.querySelectorAll('[aria-label],[title]').forEach(e => s.push(e.getAttribute('aria-label') || '', e.title || '')); return s.filter(x => /\\bpanel\\b/i.test(x)) })()"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for w in (320, 390, 1280):
        n = '%d px: ' % w; c = contexto(b, w, 850, datos={}, config_abierta=False); pg = abrir(c, '', 1900, config=False)
        x = [t.strip() for t in pg.locator('.pestana').first.locator('span:visible').all_inner_texts() if t.strip()]; T.v(n + 'el menú dice «Inicio»', x == ['Inicio'], x)
        T.v(n + '«panel» no sale en ningún texto', not pg.evaluate(TODO), pg.evaluate(TODO)[:4])
        pg.evaluate("lrIrAHoja('tablero-agenda')"); pg.wait_for_timeout(500); x = pg.locator('#tablero-agenda .sub-pestana').first.inner_text(); T.v(n + 'Mi tablero: la pestaña para volver dice «Inicio»', 'Inicio' in x, x)
        pg.locator('#tablero-agenda .sub-pestana').first.click(); pg.wait_for_timeout(400); T.v(n + 'y vuelve al inicio', pg.evaluate("document.getElementById('panel-agenda').classList.contains('abierta')"))
        pg.evaluate("lrIrAHoja('control-pedidos')"); pg.wait_for_timeout(400); pg.locator('.pestana').first.click(); pg.wait_for_timeout(500); T.v(n + 'tocar «Inicio» en el menú lleva al inicio', pg.evaluate("document.getElementById('panel-agenda').classList.contains('abierta')"))
        T.v(n + 'nada se sale y sin errores', pg.evaluate("document.documentElement.scrollWidth<=innerWidth") and not pg.errs, pg.errs[:2])
        pg.evaluate("window.lrAgendaTour.iniciar()"); pg.wait_for_timeout(700); T.v(n + 'la bienvenida tampoco dice «panel»', not pg.evaluate(TODO), pg.evaluate(TODO)[:2]); c.close()
    for l, q in (('en', 'Home'), ('pt', 'Início')):
        c = contexto(b, 1280, 850, datos={}, config_abierta=False); c.add_init_script("localStorage.lrAgendaIdioma='%s'" % l); pg = abrir(c, '', 2700, config=False); x = pg.locator('.pestana').first.inner_text(); T.v(l + ': el menú dice «%s»' % q, x.strip() == q, x); c.close()
    b.close()
T.fin()
