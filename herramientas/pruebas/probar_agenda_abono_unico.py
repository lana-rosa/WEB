"""Un solo lugar para anotar abonos: «Pagos de este pedido»; «Total abonado» solo muestra la suma y nada de lo guardado cambia (30-dic-2026, pedido de Jennifer)."""
from agenda_util import *
import json
T = Prueba()
def ped(i, **k): return {'ag-p%d-%s' % (i, c): v for c, v in {'cliente': 'Clienta %d' % i, 'pedido': 'Osito', 'estado': 'En proceso', **k}.items()}
D = {**ped(1, totalcompra='$80.000', saldo='$50.000', abono='$30.000'), **ped(2, totalcompra='$80.000', saldo='$70.000', abono='$10.000'), **ped(3, totalcompra='$80.000', saldo='$80.000', abono='-5.000'),
     '_abonos': {'p2': [{'id': 'x', 'f': '2026-12-01', 'v': 20000}, {'id': 'y', 'f': '2026-12-02', 'v': 15000}]}, 'ag-duena': 'Sara'}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for an, idi in ((320, 'es'), (390, 'es'), (390, 'en'), (390, 'pt'), (1280, 'es')):
        n = '%d px %s: ' % (an, idi); c = contexto(b, an, 844, datos=D, config_abierta=False); c.add_init_script("localStorage.lrAgendaIdioma='%s'" % idi); pg = abrir(c, 'control-pedidos', 2300, config=False)
        F = lambda i: '#tabla-pedidos tr.ficha[data-fila="%d"] ' % i; v = lambda i, k: pg.input_value('#ag-p%d-%s' % (i, k)); g = lambda: json.loads(pg.evaluate("localStorage.getItem('rosinaAgenda')")); ro = lambda i: pg.evaluate("i => document.getElementById('ag-p' + i + '-abono').readOnly", i)
        def abre(i):
            if pg.get_attribute(F(i) + '.ficha-cab', 'aria-expanded') != 'true': pg.click(F(i) + '.ficha-cab')
            if pg.locator(F(i) + '.pd-mas button').get_attribute('aria-expanded') != 'true': pg.click(F(i) + '.pd-mas button')
            pg.wait_for_timeout(450)
        T.v(n + 'al abrir nada guardado cambia', [v(1, 'abono'), v(2, 'abono'), v(3, 'abono')] == ['$30.000', '$10.000', '-5.000'] and len(g()['_abonos']['p2']) == 2)
        abre(1); tit = pg.evaluate("s => getComputedStyle(document.querySelector(s), '::before').content", F(1) + 'td[data-col="abono"]')
        T.v(n + 'la casilla se llama «Total abonado», en su idioma', {'es': 'Total abonado', 'en': 'Total paid so far', 'pt': 'Total já pago'}[idi] in tit, tit)
        nota = pg.inner_text(F(1) + '.pd-nota'); T.v(n + 'la nota explica dónde se anota', {'es': 'Se suma solo', 'en': 'adds up', 'pt': 'Soma sozinho'}[idi] in nota and pg.is_visible(F(1) + '.pd-nota'), nota)
        pg.click('#ag-p1-abono'); pg.keyboard.type('999'); pg.wait_for_timeout(300); T.v(n + 'no se puede escribir en ella', ro(1) and v(1, 'abono') == '$30.000', v(1, 'abono'))
        T.v(n + 'lo de antes sigue como «Anticipo anotado», con su ✕', pg.locator(F(1) + '.pd-lista li').count() == 1 and pg.locator(F(1) + '.pd-lista li button').count() == 1)
        pg.fill(F(1) + '.pd-valor', '20000'); pg.click(F(1) + '.pd-nuevo button'); pg.wait_for_timeout(700); T.v(n + 'registrar 20.000 suma: 50.000 abonado y falta 30.000', v(1, 'abono') == '$50.000' and v(1, 'saldo') == '$30.000', [v(1, 'abono'), v(1, 'saldo')])
        pg.locator(F(1) + '.pd-lista li button').first.click(); pg.wait_for_timeout(700); T.v(n + 'quitar el anticipo deja solo el pago: 20.000 y falta 60.000', v(1, 'abono') == '$20.000' and v(1, 'saldo') == '$60.000' and len(g()['_abonos']['p1']) == 1, [v(1, 'abono'), v(1, 'saldo')])
        pg.locator(F(1) + '.pd-lista li button').first.click(); pg.wait_for_timeout(700); T.v(n + 'quitar el último pago deja el abono vacío', v(1, 'abono') == '' and v(1, 'saldo') == '$80.000', [v(1, 'abono'), v(1, 'saldo')])
        abre(2); T.v(n + 'si el total no cuadra con la lista, la casilla queda abierta para corregir', not ro(2) and pg.locator(F(2) + '.iv-aviso.mal:not([hidden])').count() == 1)
        pg.locator(F(2) + '.pd-lista li button').first.click(); pg.wait_for_timeout(800); T.v(n + 'al quitar un pago el total vuelve a cuadrar (15.000) y se cierra', v(2, 'abono').replace(' ', '') == '$15.000' and v(2, 'saldo') == '$65.000' and ro(2), [v(2, 'abono'), v(2, 'saldo')])
        abre(3); T.v(n + 'un abono negativo de antes se puede corregir', not ro(3)); pg.fill('#ag-p3-abono', '5000'); pg.locator('#ag-p3-abono').blur(); pg.wait_for_timeout(700); T.v(n + 'y luego se cierra', ro(3) and v(3, 'saldo') == '$75.000', v(3, 'saldo'))
        T.v(n + 'sin errores ni desbordes', not pg.errs and pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), pg.errs[:2]); c.close()
    b.close()
T.fin()
