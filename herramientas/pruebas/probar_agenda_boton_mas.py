"""El botón «Imprimir» al final de cada hoja (antes «Más ⋯»; 31-dic-2026) no queda debajo del botón redondo de Ayuda, en ningún tamaño (30-dic-2026).
En computador se mira toda la página; en celular y tableta Ayuda va en la barra fija y lo que importa es que al final de la página se vea completo."""
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from agenda_util import *
T = Prueba()
CRUCE = """async ([abierto, fijo]) => { const d = document.querySelector('.mas-acciones'), a = document.querySelector('.ayuda-flotante .af-boton'), m = []; d.open = abierto;
  const tope = document.documentElement.scrollHeight - innerHeight; for (let y = fijo ? tope : 0; ; y = Math.min(y + 40, tope)) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => requestAnimationFrame(r));
    const q = a.getBoundingClientRect(); for (const e of d.querySelectorAll('summary, .mas-lista button')) { const r = e.getBoundingClientRect(); if (q.width && r.width && r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top) m.push([y, e.innerText.trim()]) } if (y >= tope) break }
  return m }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for an, al in ((320, 640), (390, 844), (768, 1024), (844, 390), (900, 700), (1024, 768), (1280, 900), (1440, 900), (1920, 1080)):
        n = '%dx%d: ' % (an, al); c = contexto(b, an, al, datos={}, config_abierta=False); pg = abrir(c, '', 1700, config=False)
        for h in ('panel-agenda', 'control-pedidos', 'fin-movimientos', 'ficha-proyecto'):
            pg.evaluate("h=>lrIrAHoja(h)", h); pg.wait_for_timeout(350)
            for ab in (False, True): x = pg.evaluate(CRUCE, [ab, an <= 820 or al <= 520]); T.v(n + h + (' con el menú abierto' if ab else '') + ': no se tapan', not x, x[:2])
        T.v(n + 'nada se sale y sin errores', pg.evaluate("document.documentElement.scrollWidth<=innerWidth") and not pg.errs, pg.errs[:2]); c.close()
    for idi, nom, ops in (('es', 'Imprimir', ['Imprimir esta hoja', 'Imprimir en blanco']), ('en', 'Print', ['Print this page', 'Print blank']), ('pt', 'Imprimir', ['Imprimir esta página', 'Imprimir em branco'])):
        for an, osc in ((320, False), (390, True), (1280, False)):
            n = '%s %d%s: ' % (idi, an, ' oscuro' if osc else ''); c = contexto(b, an, 844, datos={}, config_abierta=False)
            c.add_init_script("localStorage.setItem('lrAgendaIdioma','%s'); localStorage.setItem('lrAgendaModo','%s'); window.print=()=>{window._imp=(window._imp||0)+1}" % (idi, 'oscuro' if osc else 'claro'))
            pg = abrir(c, '', 1900, config=False); pg.evaluate("lrIrAHoja('control-pedidos')"); pg.wait_for_timeout(400); s = pg.locator('.mas-acciones > summary')
            T.v(n + 'dice «%s» con su dibujo' % nom, s.inner_text().strip() == nom and s.locator('img,svg').count() == 1, s.inner_text())
            T.v(n + 'mide 40 px o más', s.bounding_box()['height'] >= 40); T.v(n + 'empieza cerrado', not pg.evaluate("document.querySelector('.mas-acciones').open"))
            s.focus(); pg.keyboard.press('Enter'); pg.wait_for_timeout(200); x = [y.strip() for y in pg.locator('.mas-lista button').all_inner_texts()]; T.v(n + 'se abre con el teclado y muestra las dos opciones', x == ops and pg.locator('.mas-lista button').first.is_visible(), x)
            for i in (0, 1):
                pg.evaluate("document.querySelector('.mas-acciones').open=true"); pg.locator('.mas-lista button').nth(i).click(); pg.wait_for_timeout(900); T.v(n + ops[i] + ': imprime y se cierra', pg.evaluate("window._imp") == i + 1 and not pg.evaluate("document.querySelector('.mas-acciones').open"), pg.evaluate("window._imp"))
            T.v(n + 'nada se sale y sin errores', pg.evaluate("document.documentElement.scrollWidth<=innerWidth") and not pg.errs, pg.errs[:2]); c.close()
    b.close()
T.fin()
