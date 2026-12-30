"""«Deshacer» al borrar una tarea del Planeador y al quitar una lana de un proyecto (30-dic-2026, pedido de Jennifer).
Tarda ~2 min completa; por partes a la vez: probar_agenda_deshacer_tareas_lana.py 320es | 390es | 390en | 390pt | 1280es"""
from agenda_util import *
import json, datetime, sys
T = Prueba(); H = datetime.date.today().isoformat()
TA = [{'x': 'Comprar relleno', 'ok': True}, {'x': 'Empacar el oso', 'ok': False, 'q': 'a'}, {'x': 'Llamar', 'ok': False}]
LA = [{'id': 'x', 'lana': 'Alize · Rosa', 'n': 2, 'hecho': False}, {'id': 'y', 'lana': 'Gamitex · Rojo', 'n': 1.5, 'hecho': False}]
D = {'ag-duena': 'Sara', '_dias': {H: {'t': TA, 'n': ''}}, '_proyLana': {'manta': LA}, 'ag-f1-proyecto': 'Manta', 'ag-f1-estado': 'Tejiendo', 'ag-l1-marca': 'Alize', 'ag-l1-color': 'Rosa', 'ag-l1-ovillos': '4', 'ag-l2-marca': 'Gamitex', 'ag-l2-color': 'Rojo', 'ag-l2-ovillos': '3'}
W = {'es': ('Borraste la tarea:', 'Quitaste la lana:', 'Deshacer'), 'en': ('You deleted the task:', 'You removed the yarn:', 'Undo'), 'pt': ('Você apagou a tarefa:', 'Você removeu o fio:', 'Desfazer')}
MED = "s => { const e = document.querySelector(s), r = e.getBoundingClientRect(), t = e.parentNode.getBoundingClientRect(), q = e.querySelector('button').getBoundingClientRect(); return [q.height, r.left >= t.left - 1 && r.right <= t.right + 1 && q.right <= r.right]; }"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for an, idi in ((320, 'es'), (390, 'es'), (390, 'en'), (390, 'pt'), (1280, 'es')):
        if len(sys.argv) > 1 and '%d%s' % (an, idi) not in sys.argv[1:]: continue
        n = '%d px %s: ' % (an, idi)
        def nueva(hoja):
            c = contexto(b, an, 844, datos=D, config_abierta=False); c.add_init_script("localStorage.lrAgendaIdioma='%s'" % idi); return c, abrir(c, hoja, 2200, config=False)
        c, pg = nueva('planeador-dia'); g = lambda: json.loads(pg.evaluate("localStorage.getItem('rosinaAgenda')"))
        tar = lambda: g().get('_dias', {}).get(H, {}).get('t', []); av = pg.locator('#pl-deshacer'); X = lambda i: (pg.locator('#planeador-dia .pl-borrar').nth(i).click(), pg.wait_for_timeout(300)); Z = lambda: (av.locator('button').click(), pg.wait_for_timeout(300))
        T.v(n + 'tareas: sin borrar nada no hay aviso', av.count() == 0)
        X(1); t = av.inner_text(); T.v(n + 'tareas: avisa en su idioma', W[idi][0] in t and 'Empacar el oso' in t and W[idi][2] in t and len(tar()) == 2, t)
        m = pg.evaluate(MED, '#pl-deshacer'); T.v(n + 'tareas: botón cómodo y cabe', m[0] >= 43.5 and m[1], m)
        Z(); T.v(n + 'tareas: vuelve igual, con su prioridad y su lugar', tar() == TA and av.count() == 0, tar())
        X(0); X(0); X(0); T.v(n + 'tareas: borrar todas', tar() == []); Z(); Z(); Z(); T.v(n + 'tareas: vuelven las tres en orden', tar() == TA, tar())
        X(2); pg.click('#pl-sig'); pg.wait_for_timeout(200); T.v(n + 'tareas: en otro día no se ofrece', av.count() == 0)
        pg.click('#pl-ant'); pg.wait_for_timeout(200); X(0); pg.fill('#pl-tarea', 'Nueva'); pg.click('#pl-form button'); pg.wait_for_timeout(300); T.v(n + 'tareas: al agregar otra deja de ofrecerse', av.count() == 0 and [x['x'] for x in tar()] == ['Empacar el oso', 'Nueva'], tar())
        pg.click('#pl-ver-matriz'); pg.wait_for_timeout(200); X(0); T.v(n + 'tareas: también en «Por prioridad»', av.is_visible()); Z(); T.v(n + 'tareas: y vuelve', len(tar()) == 2)
        X(0); pg.reload(); pg.wait_for_timeout(1500); T.v(n + 'tareas: al recargar sigue borrada y sin aviso', len(tar()) == 1 and pg.locator('#pl-deshacer').count() == 0)
        T.v(n + 'tareas: sin errores ni desborde', not pg.errs and pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), pg.errs[:2]); c.close()
        c, pg = nueva('proyectos-fila'); F = '#tabla-fila tr.ficha[data-fila="1"] '; lan = lambda: g().get('_proyLana', {}).get('manta', []); av = pg.locator(F + '.pd-deshacer'); X = lambda i: (pg.locator(F + '.pl-lista li button').nth(i).click(), pg.wait_for_timeout(600)); Z = lambda: (av.locator('button').click(), pg.wait_for_timeout(600))
        if pg.get_attribute(F + '.ficha-cab', 'aria-expanded') != 'true': pg.click(F + '.ficha-cab')
        pg.click(F + '.pd-mas button'); pg.wait_for_timeout(500); ap = lambda: pg.evaluate("window.lrProyLana.apartadas()")
        T.v(n + 'lana: sin quitar nada no hay aviso', av.count() == 0); a0 = ap()
        X(1); t = av.inner_text(); T.v(n + 'lana: avisa en su idioma', W[idi][1] in t and '1,5 × Gamitex · Rojo' in t and W[idi][2] in t and len(lan()) == 1, t)
        m = pg.evaluate(MED, F + '.pd-deshacer'); T.v(n + 'lana: botón cómodo y cabe', m[0] >= 43.5 and m[1], m)
        Z(); T.v(n + 'lana: vuelve igual y apartada', lan() == LA and ap() == a0 and av.count() == 0, [lan(), ap()])
        X(0); X(0); T.v(n + 'lana: quitar las dos', lan() == []); Z(); Z(); T.v(n + 'lana: vuelven en orden', lan() == LA, lan())
        T.v(n + 'lana: el inventario no cambia', g()['ag-l1-ovillos'] == '4' and g()['ag-l2-ovillos'] == '3' and not g().get('_lanaMovs'))
        X(1); pg.locator(F + 'td.pl-lana .pl-fila button').click(); pg.wait_for_timeout(600); T.v(n + 'lana: al agregar otra deja de ofrecerse', av.count() == 0 and len(lan()) == 2)
        X(0); pg.reload(); pg.wait_for_timeout(1800); T.v(n + 'lana: al recargar sigue quitada y sin aviso', len(lan()) == 1 and pg.locator('.pd-deshacer').count() == 0)
        T.v(n + 'lana: sin errores ni desborde', not pg.errs and pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), pg.errs[:2]); c.close()
    b.close()
T.fin()
