"""Un pedido «Cotizado» (o «Cancelado») no cuenta como dinero que te deben, en ninguna hoja (30-dic-2026, decisión de Jennifer)."""
from agenda_util import *
from datetime import date, timedelta
T = Prueba()
man = (date.today() + timedelta(days=1)).strftime('%d/%m/%Y')
def ped(i, cli, est, tot, ab=''): return {'ag-p%d-%s' % (i, k): v for k, v in {'cliente': cli, 'pedido': 'Osito %d' % i, 'entrega': man, 'estado': est, 'totalcompra': tot, 'abono': ab, 'saldo': tot}.items() if v}
D = {**ped(1, 'Ana', 'Cotizado', '$85.000'), **ped(2, 'Luisa', 'En proceso', '$60.000', '$10.000'), **ped(3, 'Rita', 'Cancelado', '$33.000'), 'ag-p2-saldo': '$50.000', 'ag-duena': 'Sara', 'ag-cl1-nombre': 'Ana', 'ag-cl2-nombre': 'Luisa'}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for ancho in (390, 1280):
        n = '%d px: ' % ancho
        pg = abrir(contexto(b, ancho, 844, datos=D, config_abierta=False), '', 2200, config=False)
        ir = lambda h: (pg.evaluate("h => window.lrIrAHoja(h)", h), pg.wait_for_timeout(600))
        chip = lambda i: pg.inner_text('#tabla-pedidos tr[data-fila="%d"] .ficha-meta' % i)
        t = pg.evaluate("document.getElementById('panel-agenda').textContent"); T.v(n + 'Mi panel: por cobrar 50.000 y el aviso de la cotización no dice saldo', '50.000' in t and '135.000' not in t and '85.000' not in t, t[:300])
        ir('fin-resumen'); t = pg.inner_text('#fn-cobrar'); T.v(n + 'Quién te debe: solo Luisa, con la nota', 'Luisa' in t and 'Ana' not in t and 'Rita' not in t and '50.000' in t and 'Cotizado' in t, t)
        ir('control-pedidos'); T.v(n + 'la ficha cotizada dice «Vale» y la confirmada «Debe»', 'Vale $85.000' in chip(1) and 'Debe' not in chip(1) and 'Debe $50.000' in chip(2), (chip(1), chip(2)))
        t = pg.evaluate("document.querySelector('.resumen-pedidos').textContent"); T.v(n + 'resumen de pedidos: por cobrar 50.000', 'Por cobrar: $50.000' in t, t)
        ir('tablero-agenda'); t = pg.evaluate("document.getElementById('tablero-agenda').textContent"); T.v(n + 'Mi tablero: por cobrar 50.000', '$ 50.000' in t and '168.000' not in t and '135.000' not in t, t[:300])
        d = pg.evaluate("(() => { const h = new Date(); return window.lrInforme.datos(h.getFullYear(), h.getMonth() + 1).porCobrar })()"); T.v(n + 'informe del mes: por cobrar 50.000', d == 50000, d)
        ir('mis-clientas'); t = pg.evaluate("[1,2].map(i => (document.querySelector('#tabla-clientas tr[data-fila=\"' + i + '\"] .cl-historial') || {}).textContent || '')"); T.v(n + 'historial: Ana al día, Luisa debe 50.000', 'Al día' in t[0] and '50.000' in t[1], t)
        pg.evaluate("(() => { const e = document.getElementById('ag-p1-estado'); e.value = 'Pedido confirmado'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })) })()"); pg.wait_for_timeout(700)
        ir('control-pedidos'); T.v(n + 'al confirmarla pasa a «Debe»', 'Debe $85.000' in chip(1), chip(1))
        ir('fin-resumen'); t = pg.inner_text('#fn-cobrar'); T.v(n + 'y empieza a contar en Quién te debe (135.000), sin la nota', 'Ana' in t and '135.000' in t and 'Cotizado' not in t, t)
        T.v(n + 'sin errores ni desbordes', not pg.errs and pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), pg.errs[:2]); pg.close()
    b.close()
T.fin()
