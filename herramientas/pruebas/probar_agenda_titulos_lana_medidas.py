"""Títulos claros en «Lana de este proyecto» y en «Medidas y gustos» (30-dic-2026, pedido de Jennifer).
Por partes a la vez: probar_agenda_titulos_lana_medidas.py 320es | 390es | 390en | 390pt | 768es | 1280es"""
from agenda_util import *
import sys
T = Prueba()
D = {'ag-duena': 'Sara', 'ag-f1-proyecto': 'Manta', 'ag-f1-estado': 'Tejiendo', 'ag-l1-marca': 'Alize', 'ag-l1-color': 'Rosa', 'ag-l1-ovillos': '4', 'ag-cl1-nombre': 'Luz'}
W = {'es': (['Lana', 'Ovillos'], 'Busto o pecho (cm)'), 'en': (['Yarn', 'Skeins'], 'Bust or chest (cm)'), 'pt': (['Lã', 'Novelos'], 'Busto ou peito (cm)')}
J = """([f, s]) => { const td0 = document.querySelector(f), ref = getComputedStyle(td0.querySelector('td.pd-basico[data-label]'), '::before');
 return [...td0.querySelectorAll(s)].map(l => { const sp = l.querySelector('span'), i = l.querySelector('input,select,textarea'), c = getComputedStyle(sp), r = sp.getBoundingClientRect(), q = i.getBoundingClientRect(), t = l.closest('td').getBoundingClientRect(); return { t: sp.innerText, ok: c.fontSize === ref.fontSize && c.color === ref.color && c.textTransform === 'none', arriba: r.bottom <= q.top + 1 && Math.abs(r.left - q.left) < 3, dentro: q.right <= t.right + 1, liga: l.control === i, y: Math.round(q.bottom), x: Math.round(q.left) }; }); }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for an, idi, modo in ((320, 'es', 'claro'), (390, 'es', 'oscuro'), (390, 'en', 'claro'), (390, 'pt', 'claro'), (768, 'es', 'claro'), (1280, 'es', 'claro')):
        if len(sys.argv) > 1 and '%d%s' % (an, idi) not in sys.argv[1:]: continue
        for h, tb, s in (('proyectos-fila', 'tabla-fila', '.pl-lana .pl-campo'), ('mis-clientas', 'tabla-clientas', '.cl-p-campo')):
            n = '%d px %s %s, %s: ' % (an, idi, modo, h); F = '#%s tr.ficha[data-fila="1"]' % tb; c = contexto(b, an, 844, datos=D, config_abierta=False); c.add_init_script("localStorage.lrAgendaModo='%s'; localStorage.lrAgendaIdioma='%s'" % (modo, idi)); pg = abrir(c, h, 2200, config=False)
            if pg.get_attribute(F + ' .ficha-cab', 'aria-expanded') != 'true': pg.click(F + ' .ficha-cab')
            pg.wait_for_timeout(300); pg.click(F + ' .pd-mas button'); pg.wait_for_timeout(400); pg.evaluate("f => document.querySelectorAll(f + ' details').forEach(d => d.open = true)", F); pg.wait_for_timeout(300)
            m = pg.evaluate(J, [F, s]); T.v(n + 'títulos como los demás, encima de su casilla y ligados', len(m) == (2 if tb == 'tabla-fila' else 10) and all(x['ok'] and x['arriba'] and x['dentro'] and x['liga'] for x in m), m)
            t = [x['t'] for x in m]; T.v(n + 'en su idioma', t == W[idi][0] if tb == 'tabla-fila' else t[0] == W[idi][1], t)
            if tb == 'tabla-fila':
                T.v(n + 'las dos casillas en el mismo renglón', m[0]['y'] == m[1]['y'], m); pg.fill(F + ' .pl-lana .pl-n', '2'); pg.click(F + ' .pl-lana .pl-fila button'); pg.wait_for_timeout(600); T.v(n + 'se agrega la lana', '2 × Alize' in pg.inner_text(F + ' .pl-lista'))
            elif an >= 768: T.v(n + 'casillas vecinas alineadas', all(m[i]['y'] == m[i + 1]['y'] for i in (0, 2, 5, 7)), [x['y'] for x in m])
            T.v(n + 'sin errores ni desborde', not pg.errs and pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), pg.errs[:2]); c.close()
    b.close()
T.fin()
