"""Al anotar un abono, un pedido «Cotizado» pasa solo a «Pedido confirmado» (30-dic-2026, decisión de Jennifer)."""
from agenda_util import *
import json
T = Prueba()
def ped(i, est, ab=''): return {'ag-p%d-%s' % (i, k): v for k, v in {'cliente': 'Clienta %d' % i, 'pedido': 'Osito', 'estado': est, 'totalcompra': '$85.000', 'abono': ab, 'saldo': '$85.000'}.items() if v}
D = {**ped(1, 'Cotizado'), **ped(2, 'Cotizado'), **ped(3, 'En proceso'), **ped(4, 'Cotizado', '$5.000'), **ped(5, 'Cancelado'), 'ag-duena': 'Sara'}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for ancho in (390, 1280):
        n = '%d px: ' % ancho; pg = abrir(contexto(b, ancho, 844, datos=D, config_abierta=False), 'control-pedidos', 2200, config=False)
        est = lambda i: pg.input_value('#ag-p%d-estado' % i)
        F = lambda i: '#tabla-pedidos tr.ficha[data-fila="%d"] ' % i
        def abre(i):
            if pg.get_attribute(F(i) + '.ficha-cab', 'aria-expanded') != 'true': pg.click(F(i) + '.ficha-cab')
            if pg.locator(F(i) + '.pd-mas button').get_attribute('aria-expanded') != 'true': pg.click(F(i) + '.pd-mas button')
            pg.wait_for_timeout(450)
        T.v(n + 'al abrir la agenda no cambia ningún estado, aunque ya hubiera abono', est(1) == 'Cotizado' and est(4) == 'Cotizado')
        abre(1); pg.fill(F(1) + '.pd-valor', '0'); pg.click(F(1) + 'button:has-text("Registrar abono")'); pg.wait_for_timeout(400); T.v(n + 'un abono de 0 no lo confirma', est(1) == 'Cotizado')
        pg.fill(F(1) + '.pd-valor', '20000'); pg.click(F(1) + 'button:has-text("Registrar abono")'); pg.wait_for_timeout(700)
        T.v(n + 'con el botón: pasa a «Pedido confirmado» y avisa', est(1) == 'Pedido confirmado' and pg.is_visible(F(1) + '.pd-confirmado'), est(1))
        T.v(n + 'la ficha dice «Debe $65.000» y el estado quedó guardado', 'Debe $65.000' in pg.evaluate("s => document.querySelector(s).textContent", F(1) + '.ficha-meta') and json.loads(pg.evaluate("localStorage.getItem('rosinaAgenda')"))['ag-p1-estado'] == 'Pedido confirmado')
        pg.select_option('#ag-p1-estado', 'Cotizado'); pg.wait_for_timeout(700); T.v(n + 'si la persona lo devuelve a «Cotizado», se respeta y el aviso se quita', est(1) == 'Cotizado' and pg.locator(F(1) + '.pd-confirmado').count() == 0)
        pg.click(F(1) + '.pd-lista button'); pg.wait_for_timeout(700); T.v(n + 'quitar un abono no cambia el estado', est(1) == 'Cotizado')
        abre(2); pg.fill(F(2) + '.pd-valor', '10000'); pg.click(F(2) + 'button:has-text("Registrar abono")'); pg.wait_for_timeout(700); T.v(n + 'en otro pedido: también', est(2) == 'Pedido confirmado' and pg.is_visible(F(2) + '.pd-confirmado'), est(2))
        abre(3); pg.fill(F(3) + '.pd-valor', '10000'); pg.click(F(3) + 'button:has-text("Registrar abono")'); pg.wait_for_timeout(500); T.v(n + 'un pedido «En proceso» sigue igual', est(3) == 'En proceso' and pg.locator(F(3) + '.pd-confirmado').count() == 0)
        T.v(n + 'el cancelado sigue cancelado', est(5) == 'Cancelado')
        T.v(n + 'sin errores ni desbordes', not pg.errs and pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), pg.errs[:2]); pg.close()
    c = contexto(b, 390, 844, datos=D, config_abierta=False); c.add_init_script("localStorage.setItem('lrAgendaIdioma','en')"); pg = abrir(c, 'control-pedidos', 2600, config=False); ancho = 390; abre(1)
    pg.fill(F(1) + '.pd-valor', '20000'); pg.click(F(1) + '.pd-nuevo button'); pg.wait_for_timeout(1000); T.v('en inglés el aviso sale traducido', 'Order confirmed' in pg.inner_text(F(1) + '.pd-confirmado'), pg.inner_text(F(1) + '.pd-confirmado'))
    b.close()
T.fin()
