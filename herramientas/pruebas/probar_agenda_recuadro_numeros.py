"""Minutos, ovillos, movimientos del inventario y medidas de la clienta llevan el recuadro de las demás casillas (30-dic-2026, pedido de Jennifer).
Por partes a la vez: probar_agenda_recuadro_numeros.py 320 | 390 | 768 | 1280"""
from agenda_util import *
import sys, json
T = Prueba()
D = {'ag-duena': 'Sara', 'ag-f1-proyecto': 'Manta', 'ag-f1-estado': 'Tejiendo', 'ag-l1-marca': 'Alize', 'ag-l1-color': 'Rosa', 'ag-l1-ovillos': '4', 'ag-cl1-nombre': 'Luz'}
H = {'proyectos-fila': ('tabla-fila', '.ct-min, .pl-lana .pl-n, .pl-sel', '#ag-f1-paraquien'), 'inventario-lanas': ('tabla-lanas', '.iv-mov-n, .iv-mov-para', '#ag-l1-color'), 'mis-clientas': ('tabla-clientas', '.cl-p-in', '#ag-cl1-nombre')}
J = """([f, s]) => { const td0 = document.querySelector(f), ref = getComputedStyle(td0.querySelector('td.pd-basico :is(textarea, select)'));
 return [...td0.querySelectorAll(s)].filter(e => e.offsetWidth).map(e => { const c = getComputedStyle(e), r = e.getBoundingClientRect(), t = e.closest('td').getBoundingClientRect(); return { q: e.className, ok: ['borderTopColor','borderLeftWidth','borderTopLeftRadius','backgroundColor','fontSize'].every(k => c[k] === ref[k]), alto: r.height, dentro: r.left >= t.left - 1 && r.right <= t.right + 1, cabe: e.scrollWidth <= e.clientWidth + 1 }; }); }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for an, modo in ((320, 'claro'), (390, 'claro'), (390, 'oscuro'), (768, 'claro'), (1280, 'claro'), (1280, 'oscuro')):
        if len(sys.argv) > 1 and str(an) not in sys.argv[1:]: continue
        for h, (tb, s, _) in H.items():
            n = '%d px %s, %s: ' % (an, modo, h); F = '#%s tr.ficha[data-fila="1"]' % tb; c = contexto(b, an, 844, datos=D, config_abierta=False); c.add_init_script("localStorage.lrAgendaModo='%s'" % modo); pg = abrir(c, h, 2200, config=False)
            if pg.get_attribute(F + ' .ficha-cab', 'aria-expanded') != 'true': pg.click(F + ' .ficha-cab')
            pg.wait_for_timeout(300); pg.click(F + ' .pd-mas button'); pg.wait_for_timeout(500); pg.evaluate("f => document.querySelectorAll(f + ' details').forEach(d => d.open = true)", F); pg.wait_for_timeout(300)
            m = pg.evaluate(J, [F, s]); T.v(n + 'mismo recuadro, cómodas y dentro de la ficha', len(m) == {'proyectos-fila': 3, 'inventario-lanas': 2, 'mis-clientas': 10}[h] and all(x['ok'] and x['alto'] >= 49.5 and x['dentro'] and x['cabe'] for x in m), [x for x in m if not (x['ok'] and x['alto'] >= 49.5 and x['dentro'] and x['cabe'])] or len(m))
            if h == 'proyectos-fila': pg.fill(F + ' .pl-lana .pl-n', '12.5'); pg.click(F + ' .pl-lana .pl-fila button'); pg.wait_for_timeout(600); T.v(n + 'se anotan los ovillos', json.loads(pg.evaluate("localStorage.rosinaAgenda"))['_proyLana']['manta'][0]['n'] == 12.5)
            T.v(n + 'sin errores ni desborde', not pg.errs and pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), pg.errs[:2]); c.close()
    b.close()
T.fin()
