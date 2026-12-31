"""Ferias de varios días (31-dic-2026, pedido de Jennifer): se marcan todos los días, avisan desde el primero y siguen en «Lo que viene» hasta el último."""
from agenda_util import *
import datetime as dt, json, re
T = Prueba(); H = dt.date.today(); d = lambda n: H + dt.timedelta(days=n); f = lambda x: '%d/%d/%d' % (x.day, x.month, x.year)
R = "([a, b]) => { const r = window.lrAgendaNucleo.rangoFechas(a, b), c = x => x ? x.d + '/' + x.m + '/' + x.a : ''; return [c(r.f), c(r.fin), r.mal]; }"
F = {'orden': ['k1', 'k2', 'k3'], 'actual': 'k1', 'sig': 4, 'v': {'k1': {}, 'k2': {'ag-fr-nombre': 'Feria en curso', 'ag-fr-fecha': f(d(-3)), 'ag-fr-hasta': f(d(2))}, 'k3': {'ag-fr-nombre': 'Feria de un día', 'ag-fr-fecha': f(d(20))}}}
D = {'ag-duena': 'Sara', '_ver': {'ferias-mercados': F}, 'ag-fr-nombre': 'Expoferia', 'ag-fr-fecha': f(d(5)), 'ag-fr-hasta': f(d(15))}
CASOS = [(('2 al 12 de enero de 2028', ''), ['2/1/2028', '12/1/2028', '']), (('del 2 al 12/1/2028', ''), ['2/1/2028', '12/1/2028', '']), (('2-12 enero 2028', ''), ['2/1/2028', '12/1/2028', '']), (('30 de enero al 2 de febrero de 2028', ''), ['30/1/2028', '2/2/2028', '']),
    (('30 al 2 de febrero de 2028', ''), ['30/1/2028', '2/2/2028', '']), (('2/1/2028 al 12/1/2028', ''), ['2/1/2028', '12/1/2028', '']), (('viernes 2, 3 y 4 de junio de 2028', ''), ['2/6/2028', '4/6/2028', '']), (('28 dic 2027 hasta el 3 enero 2028', ''), ['28/12/2027', '3/1/2028', '']),
    (('2/1/2028', '12/1/2028'), ['2/1/2028', '12/1/2028', '']), (('2 enero', '12/1/2028'), ['2/1/2028', '12/1/2028', '']), (('28/12/2027', '3/1'), ['28/12/2027', '3/1/2028', '']), (('2/1/2028', ''), ['2/1/2028', '', '']), (('2/1/2028', '2/1/2028'), ['2/1/2028', '', '']),
    (('12/1/2028', '2/1/2028'), ['12/1/2028', '', 'antes']), (('2/1/2028', '2/9/2028'), ['2/1/2028', '', 'largo']), (('15-11-2028', ''), ['15/11/2028', '', '']), (('2028-11-15', ''), ['15/11/2028', '', '']), (('3 junio 2027', ''), ['3/6/2027', '', '']), (('nada', '12/1/2028'), ['', '', '']), (('', ''), ['', '', ''])]
P = '#ferias-mercados '
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for an, idi, modo in ((320, 'es', 'claro'), (390, 'es', 'oscuro'), (390, 'en', 'claro'), (390, 'pt', 'claro'), (1280, 'es', 'claro')):
        n = '%d px %s: ' % (an, idi); c = contexto(b, an, 844, datos=D, config_abierta=False); c.add_init_script("localStorage.lrAgendaModo='%s'; localStorage.lrAgendaIdioma='%s'" % (modo, idi)); pg = abrir(c, 'ferias-mercados', 2300, config=False)
        if an == 390 and idi == 'es':
            for a, e in CASOS: g = pg.evaluate(R, list(a)); T.v('entiende %s + %s' % a, g == e, g)
            g = pg.evaluate(R, ['%d/%d' % (d(-3).day, d(-3).month), '%d/%d' % (d(2).day, d(2).month)]); T.v('sin año y ya empezada: no salta al año siguiente', g[:2] == [f(d(-3)), f(d(2))], g)
            pg.evaluate("window.__u=''; window.open = u => { window.__u = u; }")
        ev = {x['titulo']: x for x in pg.evaluate("lrAgenda.eventos()")}
        T.v(n + 'el evento va del primer al último día', (ev['Expoferia']['fecha'], ev['Expoferia']['hasta']) == (d(5).isoformat(), d(15).isoformat()) and ev['Feria de un día']['hasta'] == '', ev)
        pg.click(P + '.vers-item:nth-child(1) .vers-cab'); pg.wait_for_timeout(400); nota = pg.inner_text(P + '#ag-fr-hasta ~ .fc-nota').replace('\xa0', ' ')
        T.v(n + 'la casilla dice cuántos días son', nota.endswith({'es': 'Días de feria: 11', 'en': 'Fair days: 11', 'pt': 'Dias de feira: 11'}[idi]), nota)
        T.v(n + 'la pregunta sale en su idioma', pg.inner_text(P + '.fs-preg[for=ag-fr-hasta]') == {'es': '¿Dura varios días? Escribe el último', 'en': 'Several days? Write the last one', 'pt': 'Dura vários dias? Escreva o último'}[idi])
        T.v(n + 'nada se sale', pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"))
        if an == 390 and idi == 'es':
            pg.locator(P + '.boton-cal').first.evaluate("e => e.click()"); u = pg.evaluate("window.__u"); T.v('el botón de Google lleva todos los días', 'dates=%s/%s' % (d(5).strftime('%Y%m%d'), d(16).strftime('%Y%m%d')) in u, u[:200])
            pg.locator('#ag-fr-hasta + .fc-ancla .fc-dia').fill(d(1).isoformat()); pg.wait_for_timeout(600); T.v('último antes del primero: avisa', 'antes del primero' in pg.inner_text(P + '#ag-fr-hasta ~ .fc-nota'))
            pg.locator('#ag-fr-hasta + .fc-ancla .fc-dia').fill(d(7).isoformat()); pg.wait_for_timeout(900); g = json.loads(pg.evaluate("localStorage.rosinaAgenda")); T.v('escoger el último día se guarda y la ficha muestra las dos fechas', g['ag-fr-hasta'] == d(7).strftime('%d/%m/%Y') and '–' in pg.inner_text(P + '.vers-item:nth-child(1) .ficha-meta'), pg.inner_text(P + '.vers-item:nth-child(1) .ficha-meta'))
            pg.fill('#ag-fr-hasta', ''); pg.fill('#ag-fr-fecha', '2 al 12 de enero de 2028'); pg.locator('#ag-fr-fecha').blur(); pg.wait_for_timeout(600); x = pg.inner_text(P + '#ag-fr-fecha ~ .fc-nota'); T.v('escrito junto: la nota dice las dos fechas', '2 de enero de 2028' in x and '12 de enero de 2028' in x, x)
            pg.fill('#ag-fr-fecha', f(d(5))); pg.fill('#ag-fr-hasta', f(d(15))); pg.locator('#ag-fr-hasta').blur(); pg.wait_for_timeout(700)
            with pg.expect_download() as dl: pg.evaluate("document.getElementById('agenda-ics').click()")
            t = open(dl.value.path()).read(); T.v('el archivo de calendario lleva todos los días', 'DTSTART;VALUE=DATE:%s\r\nDTEND;VALUE=DATE:%s' % (d(5).strftime('%Y%m%d'), d(16).strftime('%Y%m%d')) in t or 'DTSTART;VALUE=DATE:%s\nDTEND;VALUE=DATE:%s' % (d(5).strftime('%Y%m%d'), d(16).strftime('%Y%m%d')) in t)
        pg.evaluate("lrIrAHoja('panel-agenda')"); pg.wait_for_timeout(700); x = pg.inner_text('.pn-viene'); h = {'es': 'hasta el', 'en': 'until', 'pt': 'até'}[idi]
        T.v(n + 'Inicio muestra la feria en curso y la que viene, con su último día', 'Feria en curso' in x and 'Expoferia' in x and x.count(h) == 2, x)
        pg.evaluate("lrIrAHoja('planeador-dia')"); pg.wait_for_timeout(600); T.v(n + 'el Planeador de hoy la muestra', 'Feria en curso' in pg.inner_text('#pl-eventos'), pg.inner_text('#pl-eventos'))
        pg.evaluate("lrIrAHoja('calendario-anual')"); pg.wait_for_timeout(700); x = pg.inner_text('#agc-prox')
        T.v(n + 'calendario: en lo que viene sale una sola vez', x.count('Expoferia') == 1 and x.count('Feria en curso') == 1 and x.count(h) == 2, x)
        pg.evaluate("document.getElementById('agc-anio').open = true"); pg.wait_for_timeout(400)
        q = pg.evaluate("([a, n]) => { const o = []; for (let i = 0; i < n; i++) { const x = new Date(a[0], a[1] - 1, a[2] + i), y = document.getElementById('cal-anio-txt').textContent; if (String(x.getFullYear()) !== y) continue; o.push(document.querySelector('#cal-anual button[data-m=\"' + (x.getMonth() + 1) + '\"][data-d=\"' + x.getDate() + '\"]').classList.contains('tiene')); } return o; }", [[d(-3).year, d(-3).month, d(-3).day], 6])
        T.v(n + 'el año marca todos sus días', q and all(q), q); T.v(n + 'sin errores ni desborde', not pg.errs and pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), pg.errs[:2]); c.close()
    b.close()
T.fin()
