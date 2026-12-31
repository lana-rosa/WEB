"""«Tejer en ciclos» dice para qué sirve (31-dic-2026, pedido de Jennifer)."""
from agenda_util import *
import json
T = Prueba()
D = {'ag-duena': 'Sara', 'ag-f1-proyecto': 'Manta', 'ag-f1-estado': 'Tejiendo'}
W = {'es': 'Teje un rato y la agenda te avisa cuándo descansar. Déjala abierta.', 'en': 'Crochet for a while and the planner tells you when to rest. Keep it open.', 'pt': 'Faça crochê um pouco e a agenda avisa quando descansar. Deixe-a aberta.'}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for an, idi, modo in ((320, 'es', 'claro'), (390, 'es', 'oscuro'), (390, 'en', 'claro'), (390, 'pt', 'claro'), (768, 'es', 'claro'), (1280, 'es', 'claro')):
        n = '%d px %s %s: ' % (an, idi, modo); F = '#tabla-fila tr.ficha[data-fila="1"] '; c = contexto(b, an, 844, datos=D, config_abierta=False); c.add_init_script("localStorage.lrAgendaModo='%s'; localStorage.lrAgendaIdioma='%s'" % (modo, idi)); pg = abrir(c, 'proyectos-fila', 2200, config=False)
        if pg.get_attribute(F + '.ficha-cab', 'aria-expanded') != 'true': pg.click(F + '.ficha-cab')
        pg.wait_for_timeout(300); pg.click(F + '.pd-mas button'); pg.wait_for_timeout(500)
        T.v(n + 'la frase se ve en su idioma y queda ligada a la casilla', pg.inner_text(F + '.ct-explica') == W[idi] and pg.evaluate("f => document.getElementById(document.querySelector(f + '.ct-ck').getAttribute('aria-describedby')) === document.querySelector(f + '.ct-explica')", F), pg.inner_text(F + '.ct-explica'))
        T.v(n + 'apagado no pide minutos', pg.locator(F + '.ct-cic').count() == 0)
        pg.click(F + '.ct-ciclos-l'); pg.wait_for_timeout(600)
        m = pg.evaluate("f => { const t = document.querySelector(f + 'td.pl-tiempo').getBoundingClientRect(); return [...document.querySelectorAll(f + '.ct-ciclos-n')].map(l => { const i = l.querySelector('input').getBoundingClientRect(), s = l.querySelector('span').getBoundingClientRect(); return [s.bottom <= i.top + 1, i.right <= t.right + 1, i.height, Math.round(i.top)]; }); }", F)
        T.v(n + 'al marcarlo salen los dos tiempos, con su título encima y en un renglón', len(m) == 2 and all(x[0] and x[1] and x[2] >= 49.5 for x in m) and m[0][3] == m[1][3], m)
        pg.locator(F + '.ct-cic').nth(0).fill('30'); pg.locator(F + '.ct-cic').nth(0).blur(); pg.wait_for_timeout(500); T.v(n + 'se guardan los minutos', json.loads(pg.evaluate("localStorage.rosinaAgenda"))['_ciclos']['trabajo'] == 30)
        T.v(n + 'sin errores ni desborde', not pg.errs and pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), pg.errs[:2]); c.close()
    b.close()
T.fin()
