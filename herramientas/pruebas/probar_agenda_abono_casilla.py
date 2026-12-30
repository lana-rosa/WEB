"""«Pagos de este pedido»: el abono nuevo lleva título y el mismo recuadro de las demás casillas (30-dic-2026, pedido de Jennifer)."""
from agenda_util import *
T = Prueba()
D = {'ag-p1-cliente': 'Ana', 'ag-p1-pedido': 'Osito', 'ag-p1-estado': 'En proceso', 'ag-p1-totalcompra': '$80.000', 'ag-p1-saldo': '$80.000', 'ag-duena': 'Sara'}
F = '#tabla-pedidos tr.ficha[data-fila="1"] '
J = """s => { const q = [...document.querySelectorAll(s + '.pd-campo')], td = document.querySelector(s + 'td.pd-abonos').getBoundingClientRect(), ref = getComputedStyle(document.getElementById('ag-p1-costoenvio'));
  return q.map(l => { const i = l.querySelector('input'), c = getComputedStyle(i), t = getComputedStyle(l.querySelector('span')), r = i.getBoundingClientRect(); return { t: l.innerText.trim(), alto: r.height, igual: c.borderTopColor === ref.borderTopColor && c.borderLeftWidth === ref.borderLeftWidth && c.borderTopLeftRadius === ref.borderTopLeftRadius && c.backgroundColor === ref.backgroundColor, letra: parseFloat(t.fontSize), dentro: r.left >= td.left - 1 && r.right <= td.right + 1, ligado: l.control === i }; }); }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for an, idi, modo in ((320, 'es', 'claro'), (390, 'es', 'claro'), (390, 'en', 'oscuro'), (390, 'pt', 'claro'), (768, 'es', 'claro'), (1280, 'es', 'oscuro')):
        n = '%d px %s %s: ' % (an, idi, modo); c = contexto(b, an, 844, datos=D, config_abierta=False); c.add_init_script("localStorage.lrAgendaModo='%s'; localStorage.lrAgendaIdioma='%s'" % (modo, idi)); pg = abrir(c, 'control-pedidos', 2200, config=False)
        if pg.get_attribute(F + '.ficha-cab', 'aria-expanded') != 'true': pg.click(F + '.ficha-cab')
        pg.click(F + '.pd-mas button'); pg.wait_for_timeout(500); m = pg.evaluate(J, F)
        T.v(n + 'valor y fecha llevan su título', [x['t'] for x in m] == {'es': ['Valor del abono', 'Fecha del abono'], 'en': ['Payment amount', 'Payment date'], 'pt': ['Valor do pagamento', 'Data do pagamento']}[idi], m)
        T.v(n + 'mismo recuadro que las demás casillas, 50 px, título de 16 px y dentro de la ficha', all(x['igual'] and 49.5 <= x['alto'] <= 50.5 and x['letra'] >= 15.5 and x['dentro'] and x['ligado'] for x in m), m)
        pg.click(F + '.pd-campo span >> nth=0'); T.v(n + 'tocar el título lleva a la casilla', pg.evaluate("document.activeElement.classList.contains('pd-valor')"))
        pg.keyboard.type('30000'); pg.click(F + '.pd-nuevo button'); pg.wait_for_timeout(700); T.v(n + 'registra el abono y calcula el saldo', pg.input_value('#ag-p1-saldo') == '$50.000' and pg.locator(F + '.pd-lista li').count() == 1, pg.input_value('#ag-p1-saldo'))
        T.v(n + 'sin errores ni desbordes', not pg.errs and pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), pg.errs[:2]); c.close()
    b.close()
T.fin()
