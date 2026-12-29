"""Mi visión del año más sencilla y por años (29-dic-2026): sueño y tres metas a la vista; lo demás plegado; cada año aparte.  python3 -m http.server 8765 y luego este archivo."""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from agenda_util import *
T = Prueba(); H = '#vision-anio '; CAB = H + '.vers-item.abierta .vers-cab'
CAJAS = ['anio', 'palabra', 'frase', 'verso', 'meta1', 'meta2', 'meta3', 'tejer', 'aprender', 'habitos', 'soltar', 'sueno']
D = {'ag-duena': 'J', **{'ag-vi-' + c: 'Dato ' + c for c in CAJAS}, 'ag-vi-anio': '2024'}   # como la tenía quien ya usaba la hoja: sin fichas
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    for w in (360, 390, 1280):
        n = '%d px: ' % w; pg = abrir(contexto(b, w, 844, datos=D, config_abierta=False), 'vision-anio', 1500, config=False)
        vis = lambda *i: [pg.locator('#ag-vi-' + x).is_visible() for x in i]
        val = lambda i: pg.input_value('#ag-vi-' + i)
        que = lambda k: pg.inner_text(H + '.fs-bloque:has(#vi-b-%s) .pd-mas-que' % k)
        tit = lambda: pg.locator(H + '.vers-cab .ficha-titulo').all_inner_texts()
        hoy = pg.evaluate("new Date().getFullYear()")
        T.v(n + 'siguen las 12 casillas de siempre, una sola vez', all(pg.locator('#ag-vi-' + i).count() == 1 for i in CAJAS))
        T.v(n + 'lo que ya estaba escrito queda como el primer año, completo', tit() == ['2024'] and all(val(c) == D['ag-vi-' + c] for c in CAJAS), tit())
        T.v(n + 'al entrar se ve la lista, con la palabra del año', not any(vis('sueno', 'meta1')) and 'Dato palabra' in pg.inner_text(CAB))
        pg.click(CAB); pg.wait_for_timeout(300)
        T.v(n + 'al abrir salen el sueño y las tres metas; lo demás no', all(vis('sueno', 'meta1', 'meta2', 'meta3')) and not any(vis('anio', 'palabra', 'frase', 'verso', 'tejer', 'aprender', 'habitos', 'soltar')))
        T.v(n + 'cada botón dice qué hay', [que(k) for k in ('palabra', 'planes', 'anio')] == ['Ya tienes 3 datos escritos aquí', 'Ya tienes 4 datos escritos aquí', 'El año se pone solo'], [que(k) for k in ('palabra', 'planes', 'anio')])
        for k, cs in (('palabra', ['palabra', 'frase', 'verso']), ('planes', ['tejer', 'aprender', 'habitos', 'soltar']), ('anio', ['anio'])):
            pg.click('#vi-b-' + k); pg.wait_for_timeout(150); T.v(n + 'el botón «%s» muestra lo suyo' % k, all(vis(*cs)))
        T.v(n + 'sin desplazamiento horizontal', pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"))
        pg.click(H + '.pd-listo'); pg.wait_for_timeout(200); T.v(n + '«Listo» cierra el año', not any(vis('sueno')))
        pg.click(H + '.vers-nueva'); pg.wait_for_timeout(300); T.v(n + '«Agregar año» propone el actual, en blanco y de primero', tit() == [str(hoy), '2024'] and val('sueno') == '' and val('tejer') == '', tit())
        pg.fill('#ag-vi-sueno', 'Sueño nuevo'); pg.wait_for_timeout(300)
        pg.click(H + '.vers-nueva'); pg.wait_for_timeout(300); T.v(n + 'y luego el que sigue', tit()[0] == str(hoy + 1) and len(tit()) == 3, tit())
        pg.click(H + '.vers-nueva'); pg.wait_for_timeout(300); T.v(n + 'si el que sigue está en blanco no crea otro', len(tit()) == 3, tit())
        pg.click(H + '.vers-borrar'); pg.wait_for_timeout(300); T.v(n + 'borrar quita solo ese', tit() == [str(hoy), '2024'], tit())
        pg.reload(); pg.wait_for_timeout(1500)
        pg.evaluate("window.lrVersiones.abrir('vision-anio', 'k1')"); pg.wait_for_timeout(300); T.v(n + 'al volver a entrar, el año viejo conserva todo', all(val(c) == D['ag-vi-' + c] for c in CAJAS))
        x = pg.evaluate("window.lrVersiones.paraExcel().filter(h => h.nombre === 'Mi visión del año')"); T.v(n + 'el Excel trae una fila por año', len(x) == 1 and len(x[0]['filas']) == 2 and 'Dato soltar' in json.dumps(x, ensure_ascii=False) and 'Sueño nuevo' in json.dumps(x, ensure_ascii=False))
        pg.emulate_media(media='print'); T.v(n + 'al imprimir sale todo', all(vis(*CAJAS)))
        T.v(n + 'sin errores de JavaScript', not pg.errs, pg.errs[:2])
    pg = abrir(contexto(b, 390, 844, datos={k: v for k, v in D.items() if k != 'ag-vi-anio'}, config_abierta=False), 'vision-anio', 1500, config=False)
    T.v('si no había escrito el año, no se pierde nada', tit() == ['Año sin nombre'] and pg.input_value('#ag-vi-sueno') == 'Dato sueno', tit())
    pg = abrir(contexto(b, 390, 844, datos={'ag-duena': 'J'}, config_abierta=False), 'vision-anio', 1500, config=False)
    T.v('quien empieza ve el año de hoy ya abierto, sin guardar nada solo', pg.locator('#ag-vi-sueno').is_visible() and pg.input_value('#ag-vi-anio') == str(hoy) and 'ag-vi-anio' not in json.loads(pg.evaluate("localStorage.getItem('rosinaAgenda') || '{}'")))   # en `_ver` sí queda la sugerencia, como en el mes y la semana
    b.close()
T.fin()
