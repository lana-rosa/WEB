"""«Deshacer» al quitar un abono de un pedido (30-dic-2026, pedido de Jennifer)."""
from agenda_util import *
import json
T = Prueba()
L = [{'id': 'x', 'f': '2026-12-01', 'v': 20000}, {'id': 'y', 'f': '2026-12-02', 'v': 15000}]
D = {'ag-p1-cliente': 'Ana', 'ag-p1-pedido': 'Osito', 'ag-p1-estado': 'Cotizado', 'ag-p1-totalcompra': '$80.000', 'ag-p1-abono': '$45.000', 'ag-p1-saldo': '$35.000', '_abonos': {'p1': L}, 'ag-duena': 'Sara'}
F = '#tabla-pedidos tr.ficha[data-fila="1"] '
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for an, idi in ((320, 'es'), (390, 'es'), (390, 'en'), (390, 'pt'), (1280, 'es')):
        n = '%d px %s: ' % (an, idi); c = contexto(b, an, 844, datos=D, config_abierta=False); c.add_init_script("localStorage.lrAgendaIdioma='%s'" % idi); pg = abrir(c, 'control-pedidos', 2300, config=False)
        g = lambda: json.loads(pg.evaluate("localStorage.getItem('rosinaAgenda')")); v = lambda k: pg.input_value('#ag-p1-' + k).replace(' ', ''); lis = lambda: g().get('_abonos', {}).get('p1', []); X = lambda i: (pg.locator(F + '.pd-lista li button').nth(i).click(), pg.wait_for_timeout(600)); av = pg.locator(F + '.pd-deshacer')
        def deshacer(): av.locator('button').click(); pg.wait_for_timeout(600)
        if pg.get_attribute(F + '.ficha-cab', 'aria-expanded') != 'true': pg.click(F + '.ficha-cab')
        pg.click(F + '.pd-mas button'); pg.wait_for_timeout(500); T.v(n + 'sin quitar nada no sale el aviso', av.count() == 0)
        X(1); t = av.inner_text(); T.v(n + 'al quitar el de 20.000 avisa en su idioma y ofrece «Deshacer»', '$20.000' in t and {'es': 'Quitaste', 'en': 'removed', 'pt': 'removeu'}[idi] in t and {'es': 'Deshacer', 'en': 'Undo', 'pt': 'Desfazer'}[idi] in t and v('abono') == '$25.000', t)
        m = pg.evaluate("s => { const r = document.querySelector(s + '.pd-deshacer').getBoundingClientRect(), t = document.querySelector(s + 'td.pd-abonos').getBoundingClientRect(), q = document.querySelector(s + '.pd-deshacer button').getBoundingClientRect(); return [q.height, r.left >= t.left - 1 && r.right <= t.right + 1 && q.right <= r.right]; }", F); T.v(n + 'el botón es cómodo de tocar y cabe', m[0] >= 43.5 and m[1], m)
        deshacer(); T.v(n + 'deshacer devuelve valor, fecha y lugar, y las cuentas', lis() == L and v('abono') == '$45.000' and v('saldo') == '$35.000' and av.count() == 0, [lis(), v('abono'), v('saldo')])
        T.v(n + 'no cambia el estado que tenía el pedido', pg.input_value('#ag-p1-estado') == 'Cotizado')
        X(0); T.v(n + 'el anticipo de antes también avisa', '$10.000' in av.inner_text() and v('abono') == '$35.000', v('abono')); deshacer(); T.v(n + 'y vuelve', v('abono') == '$45.000' and pg.locator(F + '.pd-lista li').count() == 3)
        X(2); X(1); deshacer(); T.v(n + 'dos seguidos: primero vuelve el último', [x['id'] for x in lis()] == ['x'] and '$15.000' in av.inner_text(), lis()); deshacer(); T.v(n + 'y después el otro: todo como al principio', lis() == L and v('abono') == '$45.000' and av.count() == 0)
        X(1); pg.fill(F + '.pd-valor', '5000'); pg.click(F + '.pd-nuevo button'); pg.wait_for_timeout(700); T.v(n + 'si se anota otro pago deja de ofrecerse y las cuentas cuadran', av.count() == 0 and v('abono') == '$30.000' and v('saldo') == '$50.000', [av.count(), v('abono')])
        X(1); pg.reload(); pg.wait_for_timeout(1800); T.v(n + 'al recargar lo quitado sigue quitado y no queda el aviso', len(lis()) == 1 and pg.locator('.pd-deshacer').count() == 0, lis())
        T.v(n + 'sin errores ni desbordes', not pg.errs and pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), pg.errs[:2]); c.close()
    b.close()
T.fin()
