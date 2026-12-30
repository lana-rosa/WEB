"""Prueba el calendario en Fechas especiales y Ferias (30-dic-2026, js/agenda/fecha-calendario.js): cumpleaños y aniversarios sin año (se repiten), lo demás con año; las fechas viejas no cambian."""
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from agenda_util import *
T = Prueba()
D = {'ag-fe1-ocasion': 'Cumpleaños', 'ag-fe1-para': 'Mamá', 'ag-fe1-fecha': '5 marzo', 'ag-fe2-ocasion': 'Graduación', 'ag-fe2-para': 'Eva', 'ag-fe2-fecha': '20/11/2027',
     '_ver': {'ferias-mercados': {'orden': ['k1', 'k2'], 'actual': 'k1', 'v': {'k1': {}, 'k2': {'ag-fr-nombre': 'Feria dos', 'ag-fr-fecha': '9 abril 2027'}}, 'sig': 3}}, 'ag-fr-nombre': 'Feria uno', 'ag-fr-fecha': '3 junio 2027'}
G = "JSON.parse(localStorage.getItem('rosinaAgenda')||'{}')"
fecha = lambda pg, i: pg.locator('#' + i + ' + .fc-ancla .fc-dia')
nota = lambda pg, i: pg.locator('#' + i + ' ~ .fc-nota')
def abre(pg, r): pg.evaluate("r=>{const t=document.getElementById('ag-fe'+r+'-fecha').closest('tr.ficha'); if(!t.classList.contains('abierta')) t.querySelector('.ficha-cab').click()}", r); pg.wait_for_timeout(400)
def dentro(pg, i):
    pg.evaluate("i=>document.getElementById(i).scrollIntoView({block:'center'})", i); pg.wait_for_timeout(150)
    k, ic, q = pg.locator('#' + i).bounding_box(), pg.locator('#' + i + ' + .fc-ancla .fc-ic').bounding_box(), fecha(pg, i).bounding_box()
    return k['y'] - 1 <= ic['y'] and ic['y'] + ic['height'] <= k['y'] + k['height'] + 1 and ic['x'] + ic['width'] <= k['x'] + k['width'] and min(q['width'], q['height']) >= 44
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for w in (320, 390, 1280):
        n = '%d px: ' % w; c = contexto(b, w, 850, datos=D, config_abierta=False); pg = abrir(c, 'fechas-especiales', 1900, config=False)
        abre(pg, 1); T.v(n + 'el cumpleaños viejo se conserva y dice que se repite', pg.input_value('#ag-fe1-fecha') == '5 marzo' and 'Se repite cada año.' in nota(pg, 'ag-fe1-fecha').inner_text(), nota(pg, 'ag-fe1-fecha').inner_text())
        T.v(n + 'el botón queda dentro de la casilla y mide 44 px', dentro(pg, 'ag-fe1-fecha'))
        fecha(pg, 'ag-fe1-fecha').fill('2027-01-15'); pg.wait_for_timeout(800)
        T.v(n + 'cumpleaños: escoger guarda día y mes, sin año', pg.input_value('#ag-fe1-fecha') == '15/01' and pg.evaluate(G)['ag-fe1-fecha'] == '15/01', pg.input_value('#ag-fe1-fecha'))
        pg.click('#fechas-especiales tr.ficha.abierta .pd-listo'); pg.wait_for_timeout(400); abre(pg, 2)
        T.v(n + 'graduación: con año y sin decir que se repite', 'repite' not in nota(pg, 'ag-fe2-fecha').inner_text()); fecha(pg, 'ag-fe2-fecha').fill('2027-12-02'); pg.wait_for_timeout(700); T.v(n + 'graduación: guarda el año', pg.evaluate(G)['ag-fe2-fecha'] == '02/12/2027')
        pg.click('#fechas-especiales tr.ficha.abierta .pd-listo'); pg.wait_for_timeout(400); pg.click('#fechas-especiales .pd-agregar'); pg.wait_for_timeout(500)
        i = pg.evaluate("document.querySelector('#fechas-especiales tr.ficha.abierta td[data-col=fecha] .fc-campo').id"); fecha(pg, i).fill('2027-05-08'); pg.wait_for_timeout(300)
        pg.select_option('#' + i.replace('fecha', 'ocasion'), 'Aniversario'); pg.wait_for_timeout(700); T.v(n + 'si la ocasión se escoge después, también queda sin año', pg.evaluate(G)[i] == '08/05', pg.evaluate(G).get(i))
        pg.fill('#' + i, '08/05/2027'); pg.select_option('#' + i.replace('fecha', 'ocasion'), 'Cumpleaños'); pg.wait_for_timeout(500); T.v(n + 'lo escrito a mano no se toca', pg.input_value('#' + i) == '08/05/2027')
        T.v(n + 'fechas: nada se sale', pg.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        pg.evaluate("lrIrAHoja('ferias-mercados')"); pg.wait_for_timeout(700)
        if not pg.locator('#ag-fr-fecha').is_visible(): pg.evaluate("document.querySelector('#ferias-mercados .vers-item.abierta .vers-cab, #ferias-mercados .vers-item .vers-cab, #ferias-mercados .vers-item button').click()"); pg.wait_for_timeout(500)
        v = pg.input_value('#ag-fr-fecha'); T.v(n + 'feria: conserva la fecha y la explica', v == '3 junio 2027' and '3 de junio de 2027' in nota(pg, 'ag-fr-fecha').inner_text(), v)
        T.v(n + 'feria: el botón queda dentro y mide 44 px', dentro(pg, 'ag-fr-fecha')); fecha(pg, 'ag-fr-fecha').fill('2027-07-10'); pg.wait_for_timeout(800); g = pg.evaluate(G)
        T.v(n + 'feria: escoger guarda con año y no toca la otra feria', g.get('ag-fr-fecha') == '10/07/2027' and g['_ver']['ferias-mercados']['v']['k2']['ag-fr-fecha'] == '9 abril 2027', g.get('ag-fr-fecha'))
        T.v(n + 'feria: nada se sale y sin errores', pg.evaluate("document.documentElement.scrollWidth<=innerWidth") and not pg.errs, pg.errs[:2]); c.close()
    for l, w in (('en', 'It repeats every year.'), ('pt', 'Repete todo ano.')):
        c = contexto(b, 390, 850, datos=D, config_abierta=False); c.add_init_script("localStorage.lrAgendaIdioma='%s'" % l); pg = abrir(c, 'fechas-especiales', 2700, config=False); abre(pg, 1); T.v(l + ': traducido', w in nota(pg, 'ag-fe1-fecha').inner_text(), nota(pg, 'ag-fe1-fecha').inner_text()); c.close()
    b.close()
T.fin()
