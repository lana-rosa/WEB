"""Calendario en el cumpleaños de Mis clientas (30-dic-2026): guarda día y mes, sin año; lo ya escrito no cambia; el tablero cuenta también los que tienen año de nacimiento."""
import sys, datetime; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from agenda_util import *
T = Prueba(); h = datetime.date.today() + datetime.timedelta(days=5)
D = {'ag-cl1-nombre': 'Ana', 'ag-cl1-cumpleanos': '5 de enero', 'ag-cl1-desde': '2025', 'ag-cl2-nombre': 'Bea', 'ag-cl2-cumpleanos': '13/01/1985', 'ag-cl3-nombre': 'Caro', 'ag-cl3-cumpleanos': '29/02', 'ag-cl4-nombre': 'Diana', 'ag-cl4-cumpleanos': h.strftime('%d/%m/1990')}
G = "JSON.parse(localStorage.getItem('rosinaAgenda')||'{}')"
I = lambda r: '#ag-cl%d-cumpleanos' % r
def abre(pg, r): pg.evaluate("r=>{const t=document.getElementById('ag-cl'+r+'-nombre').closest('tr.ficha'); if(!t.classList.contains('abierta')) t.querySelector('.ficha-cab').click()}", r); pg.wait_for_timeout(350); pg.click('#mis-clientas tr.ficha.abierta .pd-mas button'); pg.wait_for_timeout(250)
def cierra(pg): pg.click('#mis-clientas tr.ficha.abierta .pd-listo'); pg.wait_for_timeout(350)
nota = lambda pg, r: pg.inner_text(I(r) + ' ~ .fc-nota')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for w in (320, 390, 1280):
        n = '%d px: ' % w; c = contexto(b, w, 850, datos=D, config_abierta=False); pg = abrir(c, 'mis-clientas', 1900, config=False)
        abre(pg, 1); d = pg.locator(I(1) + ' + .fc-ancla .fc-dia'); T.v(n + 'lo escrito se conserva y dice que se repite', pg.input_value(I(1)) == '5 de enero' and '5 de enero' in nota(pg, 1) and 'Se repite cada año.' in nota(pg, 1), nota(pg, 1))
        pg.evaluate("s=>document.querySelector(s).scrollIntoView({block:'center'})", I(1)); k, q = pg.locator(I(1)).bounding_box(), d.bounding_box(); T.v(n + 'el botón queda en la casilla y mide 44 px o más', min(q['width'], q['height']) >= 44 and q['x'] + q['width'] <= k['x'] + k['width'] + 1 and q['y'] >= k['y'] - 1, (k, q))
        T.v(n + '«Cliente desde» sigue siendo libre, sin calendario', pg.locator('#ag-cl1-desde.fc-campo').count() == 0 and pg.input_value('#ag-cl1-desde') == '2025')
        d.fill('2027-03-20'); pg.wait_for_timeout(800); T.v(n + 'escoger guarda día y mes, sin año', pg.evaluate(G)['ag-cl1-cumpleanos'] == '20/03' and '20 de marzo' in nota(pg, 1), nota(pg, 1))
        pg.fill(I(1), 'mañana'); pg.locator(I(1)).blur(); pg.wait_for_timeout(200); T.v(n + 'si no la entiende, lo dice con un ejemplo sin año', nota(pg, 1).endswith('así: 15/1.'), nota(pg, 1)); cierra(pg)
        abre(pg, 2); d = pg.locator(I(2) + ' + .fc-ancla .fc-dia'); T.v(n + 'con año de nacimiento: no cambia y dice que se repite', pg.input_value(I(2)) == '13/01/1985' and 'Se repite' in nota(pg, 2), nota(pg, 2)); d.focus(); T.v(n + 'el calendario abre en su próximo cumpleaños', d.input_value()[5:] == '01-13' and d.input_value() >= str(datetime.date.today()), d.input_value()); cierra(pg)
        abre(pg, 3); T.v(n + '29 de febrero: se entiende', '29 de febrero' in nota(pg, 3), nota(pg, 3)); cierra(pg)
        g = pg.evaluate(G); T.v(n + 'los demás datos siguen iguales', all(g.get(x) == D[x] for x in D if x != 'ag-cl1-cumpleanos'))
        ev = [e for e in pg.evaluate("lrAgenda.eventos()") if e['titulo'].startswith('Cumpleaños de')]; T.v(n + 'los cumpleaños siguen en el calendario y se repiten', len(ev) == 3 and all(e['anual'] for e in ev), ev)
        pg.evaluate("lrIrAHoja('tablero-agenda')"); pg.wait_for_timeout(900); x = pg.inner_text('#tablero-agenda'); T.v(n + 'el tablero avisa el cumpleaños con año de nacimiento', 'Diana' in x and 'en 5 d' in x, x[-300:])
        T.v(n + 'nada se sale y sin errores', pg.evaluate("document.documentElement.scrollWidth<=innerWidth") and not pg.errs, pg.errs[:2]); c.close()
    for l, w, ph in (('en', 'It repeats every year.', 'Day/month'), ('pt', 'Repete todo ano.', 'Dia/mês')):
        c = contexto(b, 390, 850, datos=D, config_abierta=False); c.add_init_script("localStorage.lrAgendaIdioma='%s'" % l); pg = abrir(c, 'mis-clientas', 2700, config=False); abre(pg, 1); T.v(l + ': traducido', w in nota(pg, 1) and pg.get_attribute(I(1), 'placeholder') == ph, nota(pg, 1)); c.close()
    b.close()
T.fin()
