"""El botón «Más» (imprimir la hoja) no queda debajo del botón redondo de Ayuda, en ningún tamaño (30-dic-2026).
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
    b.close()
T.fin()
