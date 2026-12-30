"""Pedido con valor por unidad y sin cantidad: la agenda pone 1, avisa y calcula el saldo; lo que ya tenía valor no se toca (30-dic-2026, pedido de Jennifer)."""
from agenda_util import *
import json, re
T = Prueba()
def ped(i, **k): return {'ag-p%d-%s' % (i, c): v for c, v in {'cliente': 'Clienta %d' % i, 'pedido': 'Osito', 'estado': 'En proceso', **k}.items()}
D = {**ped(1), **ped(2, totalcompra='$85.000', precio='$85.000', saldo='$85.000'), **ped(3, valorunidad='$40.000'), **ped(4, cantidad='3'), **ped(5), 'ag-duena': 'Sara'}
sal = lambda t: int(re.sub(r'\D', '', t) or -1)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for an in (320, 390, 1280):
        n = '%d px: ' % an; pg = abrir(contexto(b, an, 844, datos=D, config_abierta=False), 'control-pedidos', 2000, config=False)
        v = lambda i, c: pg.input_value('#ag-p%d-%s' % (i, c)); F = lambda i: '#tabla-pedidos tr.ficha[data-fila="%d"] ' % i; g = lambda: json.loads(pg.evaluate("localStorage.getItem('rosinaAgenda')"))
        def abre(i):
            if pg.get_attribute(F(i) + '.ficha-cab', 'aria-expanded') != 'true': pg.click(F(i) + '.ficha-cab')
            if pg.locator(F(i) + '.pd-mas button').get_attribute('aria-expanded') != 'true': pg.click(F(i) + '.pd-mas button')
            pg.wait_for_timeout(350)
        def abona(i, x): pg.fill(F(i) + '.pd-valor', x); pg.click(F(i) + '.pd-nuevo button'); pg.wait_for_timeout(500)
        def pon(i, c, x): pg.fill('#ag-p%d-%s' % (i, c), x); pg.locator('#ag-p%d-%s' % (i, c)).blur(); pg.wait_for_timeout(350)
        T.v(n + 'al abrir no cambia ningún pedido guardado', v(1, 'cantidad') == v(2, 'cantidad') == v(3, 'cantidad') == '' and v(3, 'saldo') == '')
        abre(1); pg.fill('#ag-p1-valorunidad', '80000'); T.v(n + 'mientras escribe no se adelanta', v(1, 'cantidad') == '')
        pon(1, 'valorunidad', '80000'); T.v(n + 'al salir: cantidad 1, a la vista, y total y saldo de 80.000', v(1, 'cantidad') == '1' and sal(v(1, 'totalcompra')) == sal(v(1, 'saldo')) == 80000, [v(1, 'cantidad'), v(1, 'saldo')])
        T.v(n + 'el aviso se ve junto a «Cantidad»', pg.is_visible(F(1) + 'td[data-col="cantidad"] .aviso-cantidad'))
        abona(1, '30000'); T.v(n + 'con abono de 30.000 el saldo es 50.000 y queda guardado', sal(v(1, 'saldo')) == 50000 and g()['ag-p1-cantidad'] == '1' and sal(g()['ag-p1-saldo']) == 50000, v(1, 'saldo'))
        T.v(n + 'ya cuenta en lo que te deben: 85.000 + 50.000', '135.000' in pg.evaluate("document.querySelector('.resumen-pedidos').textContent"), pg.evaluate("document.querySelector('.resumen-pedidos').textContent"))
        pg.select_option('#ag-p1-cantidad', '3'); pg.wait_for_timeout(350); T.v(n + 'al cambiarla a 3 todo se recalcula y el aviso se quita', sal(v(1, 'saldo')) == 210000 and pg.locator(F(1) + '.aviso-cantidad').count() == 0, v(1, 'saldo'))
        abre(2); pon(2, 'valorunidad', '20000'); T.v(n + 'un pedido con valor ya escrito no se toca', v(2, 'cantidad') == '' and sal(v(2, 'totalcompra')) == 85000)
        abre(3); abona(3, '10000'); T.v(n + 'uno de antes, sin cantidad, se completa al anotar el abono', v(3, 'cantidad') == '1' and sal(v(3, 'saldo')) == 30000, v(3, 'saldo'))
        abre(4); pon(4, 'valorunidad', '10000'); T.v(n + 'una cantidad ya puesta se respeta', v(4, 'cantidad') == '3' and sal(v(4, 'saldo')) == 30000)
        abre(5); abona(5, '10000'); T.v(n + 'sin valor por unidad no se inventa nada', v(5, 'cantidad') == '' and v(5, 'saldo') == '')
        T.v(n + 'sin errores ni desbordes', not pg.errs and pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), pg.errs[:2]); pg.close()
    for idi, txt in (('en', 'no quantity'), ('pt', 'não havia quantidade')):
        c = contexto(b, 390, 844, datos=D, config_abierta=False); c.add_init_script("localStorage.setItem('lrAgendaIdioma','%s')" % idi); pg = abrir(c, 'control-pedidos', 2600, config=False); abre(1); pon(1, 'valorunidad', '80000'); pg.wait_for_timeout(500)
        x = pg.inner_text(F(1) + '.aviso-cantidad'); T.v(idi + ': el aviso sale traducido', txt in x, x); pg.close()
    b.close()
T.fin()
