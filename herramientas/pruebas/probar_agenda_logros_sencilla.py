"""Mis logros (Mi año tejiendo) más sencilla (29-dic-2026): anotar en el mes de hoy, un mes por renglón, años aparte; y el Excel sin hojas repetidas.  python3 -m http.server 8765 y luego este archivo."""
import sys, os, json, re, zipfile; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from agenda_util import *
T = Prueba(); H = '#anio-tejiendo '
D = {'ag-duena': 'J', 'ag-anio': '2025', 'ag-mes-3': 'Bufanda\nGorro', 'ag-mes-12': 'Manta', '_anios': {'2024': ['Mi primer llavero']}, 'ag-vi-anio': '2025', 'ag-vi-sueno': 'Vivir de tejer'}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    for w in (360, 390, 1280):
        n = '%d px: ' % w; pg = abrir(contexto(b, w, 844, datos=D, config_abierta=False), 'anio-tejiendo', 1500, config=False)
        vis = lambda s: pg.locator(H + s).is_visible()
        val = lambda m: pg.input_value('#ag-mes-%d' % m)
        guard = lambda: json.loads(pg.evaluate("localStorage.getItem('rosinaAgenda')"))
        hoy, mes = pg.evaluate("[new Date().getFullYear(), new Date().getMonth() + 1]")
        T.v(n + 'siguen las 12 casillas y el año, una sola vez', all(pg.locator('#ag-mes-%d' % i).count() == 1 for i in range(1, 13)) and pg.locator('#ag-anio').count() == 1)
        T.v(n + 'al entrar: «Anotar un logro», el año y los doce meses', vis('.pd-agregar') and pg.inner_text(H + '.lo-anio') == '2025' and pg.locator(H + '.mes:visible').count() == 12)
        T.v(n + 'no salen botones que no hacen falta', not any(vis(s) for s in ('.mes-volver', '#ag-anio-diario', '.lo-listo', '.lo-preg', '.elegir-anio')))
        T.v(n + 'un mes por renglón, con lo anotado', pg.evaluate("(() => { const y = [...document.querySelectorAll('#anio-tejiendo .mes')].map(e => e.getBoundingClientRect().top); return y.every((v, i) => !i || v > y[i - 1] + 30); })()") and 'Gorro' in pg.inner_text(H + '.mes:nth-child(3)'))
        pg.click(H + '.mes:nth-child(3)'); pg.wait_for_timeout(250)
        T.v(n + 'al tocar un mes se abre solo ese, con «Listo»', pg.locator(H + '.mes:visible').count() == 1 and pg.is_visible('#ag-mes-3') and vis('.lo-listo') and not vis('.pd-agregar') and not vis('.lo-otros'))
        pg.fill('#ag-mes-3', 'Bufanda\nGorro\nGuantes'); pg.click(H + '.lo-listo'); pg.wait_for_timeout(250)
        T.v(n + '«Listo» vuelve a la lista y queda guardado', pg.locator(H + '.mes:visible').count() == 12 and 'Guantes' in pg.inner_text(H + '.mes:nth-child(3)') and 'Guantes' in guard()['_anios']['2025'][2])
        T.v(n + 'sin desplazamiento horizontal', pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"))
        pg.click(H + '.pd-agregar'); pg.wait_for_timeout(300)
        T.v(n + '«Anotar un logro» abre el mes y el año de hoy, aunque se estuviera viendo uno viejo', pg.is_visible('#ag-mes-%d' % mes) and pg.input_value('#ag-anio') == str(hoy) and val(mes) == '')
        pg.fill('#ag-mes-%d' % mes, 'Logro de hoy'); pg.click(H + '.mes-volver'); pg.wait_for_timeout(300); g = guard()['_anios']
        T.v(n + 'cada año conserva lo suyo', pg.inner_text(H + '.lo-anio') == str(hoy) and g[str(hoy)][mes - 1] == 'Logro de hoy' and g['2025'][11] == 'Manta' and g['2024'][0] == 'Mi primer llavero', g)
        pg.click(H + '.lo-otros .vs-mas'); pg.select_option('#ag-anio-sel', '2024'); pg.wait_for_timeout(300)
        T.v(n + '«Ver otro año» muestra el que se escoja', pg.inner_text(H + '.lo-anio') == '2024' and 'Mi primer llavero' in pg.inner_text(H + '.mes:nth-child(1)') and val(12) == '')
        pg.evaluate("window.prompt = () => '2030'"); pg.click('#ag-anio-agregar'); pg.wait_for_timeout(300); T.v(n + '«Agregar año» sigue funcionando', pg.inner_text(H + '.lo-anio') == '2030' and val(1) == '')
        pg.select_option('#ag-anio-sel', '2025'); pg.wait_for_timeout(300)
        pg.emulate_media(media='print'); T.v(n + 'al imprimir salen el año y los doce meses, sin botones', vis('.lo-anio') and pg.locator(H + '.mes:visible').count() == 12 and not vis('.pd-agregar') and not vis('.lo-otros')); pg.emulate_media(media='screen')
        if w == 1280:
            with pg.expect_download(timeout=20000) as d: pg.evaluate("document.getElementById('agenda-excel').click()")
            h = re.findall(r'<sheet name="([^"]+)"', zipfile.ZipFile(d.value.path()).read('xl/workbook.xml').decode())
            T.v('el Excel trae Mi visión del año y Mi año tejiendo una sola vez', h.count('Mi visión del año') == 1 and h.count('Mi año tejiendo') == 1 and not [x for x in h if re.search(r' \d$', x)], h)
        T.v(n + 'sin errores de JavaScript', not pg.errs, pg.errs[:2])
    b.close()
T.fin()
