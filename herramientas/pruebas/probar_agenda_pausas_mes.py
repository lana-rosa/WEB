"""Pausas y hábitos más corta: «Hoy hice mi pausa» y el cambio de mes, que guarda los días anteriores (30-dic-2026, pedido de Jennifer)."""
import json
from agenda_util import *
T = Prueba()
def dat(pg): return json.loads(pg.evaluate("localStorage.rosinaAgenda || '{}'"))
def dias(d): return [i for i in range(1, 32) if d.get('ag-pa%d' % i)]
def hoja(b, ahora, datos, w=390):
    c = contexto(b, w, 900, datos=dict({'ag-duena': 'Sara'}, **datos), config_abierta=False); c.clock.set_fixed_time(ahora); return abrir(c, 'registro-pausas', 1600, config=False)
M = lambda *a: {'ag-pa%d' % i: True for i in a}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for w in (390, 1280):
        n = '%d px: ' % w; pg = hoja(b, '2026-12-29T15:00:00', M(3, 8), w)
        T.v(n + 'los días van plegados y dice cuántos lleva', pg.locator('#pausas-grid').is_hidden() and '2 días este mes' in pg.inner_text('.pg-hoy').replace('\n', ' '), pg.inner_text('.pg-hoy'))
        pg.click('.pg-hoy'); pg.wait_for_timeout(200); T.v(n + '«Hoy hice mi pausa» marca el día y lo guarda', dias(dat(pg)) == [3, 8, 29] and pg.get_attribute('.pg-hoy', 'aria-checked') == 'true', dias(dat(pg)))
        pg.click('.pg-hoy'); pg.wait_for_timeout(200); T.v(n + 'se desmarca igual', dias(dat(pg)) == [3, 8])
        pg.click('.pg-ver'); T.v(n + 'los días se abren con un botón', pg.locator('#pausas-grid').is_visible())
        pg.locator('#pausas-grid label').nth(9).click(); pg.wait_for_timeout(200); T.v(n + 'marcar otro día cambia la cuenta', '3 días' in pg.inner_text('.pg-hoy'), pg.inner_text('.pg-hoy'))
        T.v(n + 'sin desplazamiento horizontal ni errores', pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1") and not pg.errs, pg.errs)
        pg.emulate_media(media='print'); pg.wait_for_timeout(300); T.v(n + 'al imprimir salen los días y no los botones', pg.locator('#pausas-grid').is_visible() and pg.locator('.pg-hoy').is_hidden())
    D = dict(M(3, 8, 5), _pausas={'mes': '2026-12', 'antes': {}}); D['ag-pa-mes'] = 'Diciembre'
    pg = hoja(b, '2027-01-05T10:00:00', D); d = dat(pg)
    T.v('en enero la hoja empieza limpia y «Hoy» no sale marcado', dias(d) == [] and pg.get_attribute('.pg-hoy', 'aria-checked') == 'false', dias(d))
    T.v('los días de diciembre quedan guardados', d['_pausas'] == {'mes': '2027-01', 'antes': {'2026-12': [3, 5, 8]}}, d.get('_pausas'))
    pg.click('.pg-ver'); T.v('y se ven en «Meses anteriores»', 'Diciembre 2026: 3, 5, 8' in pg.inner_text('.pg-antes'), pg.inner_text('.pg-antes'))
    pg.click('.pg-hoy'); pg.wait_for_timeout(200); pg.reload(); pg.wait_for_timeout(1600); d = dat(pg)
    T.v('al volver a entrar no se repite el cambio de mes', dias(d) == [5] and d['_pausas']['antes'] == {'2026-12': [3, 5, 8]}, d.get('_pausas'))
    d = dat(hoja(b, '2027-01-05T10:00:00', M(3, 28)))
    T.v('sin mes anotado, un día que aún no llega se guarda como del mes pasado', dias(d) == [] and d['_pausas']['antes'] == {'2026-12': [3, 28]}, d.get('_pausas'))
    d = dat(hoja(b, '2026-12-29T10:00:00', M(3, 28)))
    T.v('sin mes anotado y sin días futuros, no se toca nada', dias(d) == [3, 28] and d['_pausas']['mes'] == '2026-12' and not d['_pausas']['antes'], d.get('_pausas'))
    pg = hoja(b, '2026-12-29T10:00:00', {}); T.v('una agenda sin pausas no guarda nada nuevo', '_pausas' not in dat(pg), dat(pg).get('_pausas'))
    b.close()
T.fin()
