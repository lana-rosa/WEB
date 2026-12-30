"""«Tiempo tejido»: los minutos a mano dicen para qué son y los dos botones van juntos (30-dic-2026, pedido de Jennifer)."""
from agenda_util import *
T = Prueba()
D = {'ag-duena': 'Sara', 'ag-f1-proyecto': 'Manta', 'ag-f1-estado': 'Tejiendo'}
W = {'es': '¿Se te olvidó el cronómetro? Anota los minutos', 'en': 'Forgot the timer? Write down the minutes', 'pt': 'Esqueceu o cronômetro? Anote os minutos'}
J = """f => { const q = s => document.querySelector(f + s), R = e => e.getBoundingClientRect(), l = q('.ct-olvido'), i = q('.ct-min'), b = [...document.querySelectorAll(f + '.ct-par button')].map(R), t = R(q('td.pl-tiempo')); return { t: l.innerText, liga: l.control === i, arriba: R(l).bottom <= R(i).top + 1, juntos: Math.abs(b[0].top - b[1].top) < 2, mismo: b[0].top < R(i).bottom, dentro: b[1].right <= t.right + 1, letra: parseFloat(getComputedStyle(l).fontSize) }; }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for an, idi, modo in ((320, 'es', 'claro'), (390, 'es', 'oscuro'), (390, 'en', 'claro'), (390, 'pt', 'claro'), (768, 'es', 'claro'), (1280, 'es', 'claro')):
        n = '%d px %s %s: ' % (an, idi, modo); F = '#tabla-fila tr.ficha[data-fila="1"] '; c = contexto(b, an, 844, datos=D, config_abierta=False); c.add_init_script("localStorage.lrAgendaModo='%s'; localStorage.lrAgendaIdioma='%s'" % (modo, idi)); pg = abrir(c, 'proyectos-fila', 2200, config=False)
        if pg.get_attribute(F + '.ficha-cab', 'aria-expanded') != 'true': pg.click(F + '.ficha-cab')
        pg.wait_for_timeout(300); pg.click(F + '.pd-mas button'); pg.wait_for_timeout(500); m = pg.evaluate(J, F)
        T.v(n + 'título en su idioma, encima y ligado a la casilla', m['t'] == W[idi] and m['liga'] and m['arriba'] and m['letra'] >= 15.5, m)
        T.v(n + 'los dos botones en el mismo renglón y dentro de la ficha', m['juntos'] and m['dentro'] and (m['mismo'] or an == 320 or idi != 'es'), m)
        pg.click(F + '.ct-olvido'); T.v(n + 'tocar el título lleva a la casilla', pg.evaluate("document.activeElement.classList.contains('ct-min')"))
        pg.fill(F + '.ct-min', '40'); pg.locator(F + '.ct-par button').nth(0).click(); pg.wait_for_timeout(600); a = pg.inner_text(F + '.ct-reloj'); pg.fill(F + '.ct-min', '10'); pg.locator(F + '.ct-par button').nth(1).click(); pg.wait_for_timeout(600); T.v(n + 'suma 40 y resta 10', '40' in a and '30' in pg.inner_text(F + '.ct-reloj'), a)
        T.v(n + 'sin errores ni desborde', not pg.errs and pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), pg.errs[:2]); c.close()
    b.close()
T.fin()
