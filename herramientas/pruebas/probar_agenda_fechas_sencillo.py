"""Fechas y bienestar en 2 entradas; Fechas especiales y Diario como listas sencillas (29-dic-2026, pedido de Jennifer)."""
from datetime import date, timedelta
from agenda_util import *
T = Prueba()
h = date.today(); f = lambda n: (h + timedelta(days=n)).strftime('%d/%m/%Y')
D = {'ag-duena': 'Sara', 'ag-fe1-ocasion': 'Cumpleaños', 'ag-fe1-para': 'Mamá', 'ag-fe1-fecha': f(25), 'ag-fe1-idea': 'Chal', 'ag-fe2-ocasion': 'Graduación', 'ag-fe2-para': 'Laura', 'ag-fe2-fecha': f(6),
     'ag-fe3-ocasion': 'Aniversario', 'ag-fe3-para': 'Tía', 'ag-fe3-fecha': f(-40), 'ag-fe4-ocasion': 'Otra', 'ag-fe4-para': 'Ana', 'ag-fe5-para': 'Hoy', 'ag-fe5-fecha': f(0),
     'ag-dr1-fecha': f(-9), 'ag-dr1-animo': '😊 Feliz', 'ag-dr1-teji': 'Osito', 'ag-dr2-fecha': f(-2), 'ag-dr2-teji': 'Gorro', 'ag-dr2-frase': 'Qué rico'}
VIS = "t => [...document.querySelectorAll('#' + t + ' tr.ficha')].filter(e => e.offsetParent).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left).map(e => e.dataset.fila).join()"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for w in (390, 1280):
        n = '%d px: ' % w
        ctx = contexto(b, w, 900, datos=D, config_abierta=False); pg = abrir(ctx, 'panel-agenda', 1500, config=False)
        pg.locator('.pestana').nth(4).click(); pg.wait_for_timeout(350)
        T.v(n + 'la sección tiene 2 entradas', [x.split('\n')[0] for x in pg.locator('.vs-hoja').all_inner_texts()] == ['Calendario', 'Mi bienestar'], pg.locator('.vs-hoja').all_inner_texts())
        pg.evaluate("lrIrAHoja('fechas-especiales')"); pg.wait_for_timeout(500); F = '#fechas-especiales '
        T.v(n + 'las fechas van en orden; la de hoy sigue arriba, la que no tiene fecha al final y la pasada plegada', pg.evaluate(VIS, 'tabla-fechas') == '5,2,1,4', pg.evaluate(VIS, 'tabla-fechas'))
        pg.click(F + '.pd-g2 button'); T.v(n + 'la pasada sale al abrir «Listas y ya pasadas»', pg.locator(F + 'tr[data-fila="3"]').is_visible()); pg.click(F + '.pd-g2 button')
        pg.click(F + 'tr[data-fila="2"] .pd-check'); pg.wait_for_timeout(250)
        T.v(n + 'el cuadrito marca «Regalo listo», guarda el dato y no mueve el renglón todavía', pg.is_checked('#ag-fe2-listo') and pg.locator(F + 'tr[data-fila="2"]').is_visible() and pg.evaluate("JSON.parse(localStorage.rosinaAgenda)['ag-fe2-listo']") is True)
        pg.evaluate("lrIrAHoja('calendario-anual')"); pg.wait_for_timeout(300); pg.evaluate("lrIrAHoja('fechas-especiales')"); pg.wait_for_timeout(400)
        T.v(n + 'al volver, la lista queda plegada', pg.evaluate(VIS, 'tabla-fechas') == '5,1,4', pg.evaluate(VIS, 'tabla-fechas'))
        pg.click(F + '.pd-agregar'); pg.wait_for_timeout(400); a = F + 'tr.ficha.abierta '
        T.v(n + 'al agregar salen tres preguntas; la idea y Google van en «Más datos»', pg.locator(a + '.pd-basico:visible').count() == 3 and pg.locator(a + '[data-col=idea]').is_hidden())
        pg.locator(a + '[data-col=ocasion] select').select_option('Amor y amistad'); pg.locator(a + '[data-col=para] textarea').fill('Pablo'); pg.locator(a + '[data-col=fecha] textarea').fill(f(10))
        pg.click(a + '.pd-mas button'); T.v(n + '«Más datos» muestra la idea de regalo', pg.locator(a + '[data-col=idea]').is_visible()); pg.keyboard.press('Escape'); pg.click(a + '.pd-listo'); pg.wait_for_timeout(400)
        T.v(n + 'la nueva entra en su orden', pg.evaluate(VIS, 'tabla-fechas') == '5,6,1,4', pg.evaluate(VIS, 'tabla-fechas'))
        T.v(n + 'el calendario la recibe', 'Pablo' in pg.evaluate("(lrIrAHoja('calendario-anual'), document.getElementById('calendario-anual').textContent)") or 'Pablo' in (pg.wait_for_timeout(500) or pg.inner_text('#calendario-anual')))
        pg.evaluate("lrIrAHoja('diario-tejido')"); pg.wait_for_timeout(500); R = '#diario-tejido '
        T.v(n + 'el diario va de lo más nuevo a lo más viejo', pg.evaluate(VIS, 'tabla-diario') == '2,1', pg.evaluate(VIS, 'tabla-diario'))
        pg.click(R + '.pd-agregar'); pg.wait_for_timeout(400); a = R + 'tr.ficha.abierta '
        T.v(n + 'la fecha de hoy se pone sola y hay dos preguntas', pg.input_value('#ag-dr3-fecha') == f(0) and pg.locator(a + '.pd-basico:visible').count() == 2)
        pg.click(a + '.pd-listo'); pg.wait_for_timeout(300)
        T.v(n + 'si no escribe nada no queda un día fantasma', pg.input_value('#ag-dr3-fecha') == '' and not pg.evaluate("JSON.parse(localStorage.rosinaAgenda)['ag-dr3-fecha']"))
        pg.click(R + '.pd-agregar'); pg.wait_for_timeout(300); pg.locator(a + '[data-col=teji] textarea').fill('Manta'); pg.click(a + '.pd-listo'); pg.wait_for_timeout(400)
        T.v(n + 'el día nuevo queda de primero', pg.evaluate(VIS, 'tabla-diario') == '3,2,1', pg.evaluate(VIS, 'tabla-diario'))
        d = pg.evaluate("JSON.parse(localStorage.rosinaAgenda)")
        T.v(n + 'no se perdió ni cambió nada de lo escrito', all(d.get(k) == v for k, v in D.items()), [k for k, v in D.items() if d.get(k) != v])
        T.v(n + 'sin desplazamiento horizontal ni errores', pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1") and not pg.errs, pg.errs)
        pg.emulate_media(media='print'); pg.wait_for_timeout(300)
        T.v(n + 'al imprimir salen todos los días y no los botones', pg.locator(R + '.pd-agregar').is_hidden() and pg.locator('#ag-dr2-frase').is_visible()); ctx.close()
    b.close()
T.fin()
