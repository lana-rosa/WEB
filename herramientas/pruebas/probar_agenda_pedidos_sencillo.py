"""Control de pedidos sencillo (26-dic-2026): lista por entregar, entregados plegados, cinco casillas, «Más datos» y «Listo».
   Uso: con un servidor en la raíz (python3 -m http.server 8765), python3 herramientas/pruebas/probar_agenda_pedidos_sencillo.py"""
import sys, os, json, datetime; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from agenda_util import *
T = Prueba()
def f(n): return (datetime.date.today() + datetime.timedelta(days=n)).strftime('%d/%m/%Y')
D = {'ag-p1-cliente': 'Ana', 'ag-p1-pedido': 'Gorro', 'ag-p1-entrega': f(13), 'ag-p1-estado': 'En proceso', 'ag-p1-direccion': 'Calle Zafiro 5',
     'ag-p2-cliente': 'Luz', 'ag-p2-pedido': 'Manta', 'ag-p2-entrega': f(-9), 'ag-p2-estado': 'Entregado', 'ag-p2-totalcompra': '$90.000', 'ag-p2-abono': '$50.000', 'ag-p2-saldo': '$40.000',
     'ag-p3-cliente': 'María', 'ag-p3-pedido': 'Osito', 'ag-p3-entrega': f(3), 'ag-p3-estado': 'Terminado'}
LISTA = "[...document.querySelectorAll('#tabla-pedidos tr.ficha')].filter(t => t.offsetParent).sort((a,b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left).map(t => +t.dataset.fila)"
CASILLAS = "n => [...document.querySelectorAll('#tabla-pedidos tr[data-fila=\"'+n+'\"] [data-guardar]')].filter(e => e.offsetParent).map(e => e.id.split('-').pop())"
def datos(pg): return json.loads(pg.evaluate("localStorage.getItem('rosinaAgenda')"))
fila = lambda n: '#tabla-pedidos tr[data-fila="%d"] ' % n
BAS = ['cliente', 'pedido', 'entrega', 'totalcompra', 'estado']
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    for w, h in ((390, 844), (1280, 800)):
        t = '%d: ' % w
        pg = abrir(contexto(b, w, h, datos=D, config_abierta=False), 'control-pedidos', 1500, config=False)
        T.v(t + 'la lista muestra solo lo pendiente, primero lo más próximo', pg.evaluate(LISTA) == [3, 1], pg.evaluate(LISTA))
        T.v(t + '«Agregar pedido» está arriba de la lista', pg.evaluate("document.querySelector('#control-pedidos .pd-agregar').getBoundingClientRect().bottom < document.querySelector('#tabla-pedidos').getBoundingClientRect().top + 1"))
        pg.click('#control-pedidos .pd-g2 button'); T.v(t + 'los entregados salen al tocar el botón', pg.evaluate(LISTA) == [3, 1, 2], pg.evaluate(LISTA))
        T.v(t + 'un entregado que aún debe lo dice', 'Debe $40.000' in pg.inner_text(fila(2) + '.ficha-meta'), pg.inner_text(fila(2) + '.ficha-meta'))
        pg.click('#control-pedidos .pd-g2 button'); pg.click('#control-pedidos .pd-agregar'); pg.wait_for_timeout(500)
        T.v(t + 'un pedido nuevo pide solo cinco casillas y sale de primero', pg.evaluate(CASILLAS, 4) == BAS and pg.evaluate(LISTA)[0] == 4, [pg.evaluate(CASILLAS, 4), pg.evaluate(LISTA)])
        T.v(t + 'el cursor queda en «¿Quién lo pidió?»', pg.evaluate("document.activeElement.id") == 'ag-p4-cliente')
        pg.keyboard.type('Sofía'); pg.keyboard.press('Tab'); T.v(t + 'con Tab se pasa a «¿Qué es?»', pg.evaluate("document.activeElement.id") in ('ag-p4-pedido',), pg.evaluate("document.activeElement.outerHTML.slice(0,90)"))
        pg.fill('#ag-p4-pedido', 'Llavero'); pg.fill('#ag-p4-entrega', f(1)); pg.click('#ag-p4-totalcompra'); pg.keyboard.type('30000'); pg.wait_for_timeout(300)
        T.v(t + 'mientras se escribe, la ficha no cambia de sitio', pg.evaluate(LISTA)[0] == 4)
        pg.click(fila(4) + '.pd-mas button'); T.v(t + '«Más datos» muestra todo lo demás', set(['telefono', 'obs', 'reserva', 'cantidad', 'valorunidad', 'costoenvio', 'abono', 'saldo', 'medio', 'direccion', 'forma', 'envio']) <= set(pg.evaluate(CASILLAS, 4)), pg.evaluate(CASILLAS, 4))
        T.v(t + 'con «Más datos» también salen abonos, presupuesto, proyecto y Google Calendar', all(pg.locator(fila(4) + s).is_visible() for s in ('td.pd-abonos', 'td.pd-presup', '.boton-cal')))
        pg.fill('#ag-p4-abono', '10000'); pg.wait_for_timeout(300); T.v(t + 'el saldo se calcula igual', pg.input_value('#ag-p4-saldo') == '$20.000', pg.input_value('#ag-p4-saldo'))
        T.v(t + 'sin desplazamiento horizontal', pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"))
        pg.click(fila(4) + '.pd-listo'); pg.wait_for_timeout(500)
        T.v(t + '«Listo» cierra, avisa y deja el pedido en su lugar por fecha', pg.evaluate(LISTA) == [4, 3, 1] and pg.inner_text('#control-pedidos .pd-aviso') == 'Pedido guardado.' and pg.locator('#tabla-pedidos tr.abierta').count() == 0, pg.evaluate(LISTA))
        d = datos(pg); T.v(t + 'se guarda con los nombres de siempre', [d.get('ag-p4-' + c) for c in ('cliente', 'pedido', 'entrega')] == ['Sofía', 'Llavero', f(1)] and d['ag-p1-direccion'] == 'Calle Zafiro 5')
        pg.click(fila(3) + '.ficha-cab'); pg.select_option('#ag-p3-estado', 'Entregado'); pg.wait_for_timeout(300); T.v(t + 'al marcar Entregado la ficha sigue abierta', pg.locator(fila(3) + '.pd-listo').is_visible())
        pg.click(fila(3) + '.pd-listo'); pg.wait_for_timeout(400); T.v(t + 'y al cerrar pasa a Entregados', pg.evaluate(LISTA) == [4, 1] and pg.inner_text('#control-pedidos .pd-g2 .pd-n') == '2', pg.evaluate(LISTA))
        pg.click('#buscar-lupa'); pg.fill('#buscar-agenda', 'Zafiro'); pg.wait_for_timeout(500); pg.click('.bus-res >> nth=0'); pg.wait_for_timeout(700)
        T.v(t + 'el buscador abre «Más datos» si el resultado está ahí', pg.locator('#ag-p1-direccion').is_visible())
        pg.click(fila(1) + '.ficha-borrar'); pg.wait_for_timeout(500)
        T.v(t + 'borrar quita solo ese pedido', 'Ana' not in [datos(pg).get('ag-p%d-cliente' % k) for k in range(1, 9)] and pg.input_value('#ag-p1-cliente') == 'Luz' and pg.evaluate(LISTA) == [3], pg.evaluate(LISTA))
        pg.click('#control-pedidos .pd-agregar'); pg.wait_for_timeout(400); n = pg.evaluate(LISTA)[0]; pg.click(fila(n) + '.pd-listo'); pg.wait_for_timeout(300)
        T.v(t + '«Listo» sin escribir nada no deja una ficha vacía', pg.evaluate(LISTA) == [3], pg.evaluate(LISTA))
        pg.emulate_media(media='print'); pg.evaluate("document.querySelectorAll('#tabla-pedidos tr.ficha')[0].classList.add('abierta')"); T.v(t + 'impreso salen también los entregados y todas las casillas', pg.evaluate("getComputedStyle(document.querySelector('#tabla-pedidos tr[data-fila=\"1\"]')).display !== 'none' && getComputedStyle(document.getElementById('ag-p1-direccion').closest('td')).display !== 'none' && getComputedStyle(document.querySelector('#control-pedidos .pd-arriba')).display === 'none'"))
        T.v(t + 'sin errores', not pg.errs, pg.errs[:2]); pg.context.close()
    pg = abrir(contexto(b, 390, 844, config_abierta=False), 'control-pedidos', 1200, config=False)
    pg.click(fila(1) + '.pd-listo'); T.v('agenda nueva: «Listo» vacío explica qué falta', pg.inner_text('#control-pedidos .pd-aviso') == 'Escribe quién lo pidió o qué es.')
    for i in range(1, 10): pg.click('#control-pedidos .pd-agregar') if i > 1 else None; pg.wait_for_timeout(150); pg.fill('#ag-p%d-cliente' % i, 'C%d' % i); pg.click(fila(i) + '.pd-listo')
    T.v('más de 8 pedidos: los renglones nuevos también son sencillos', pg.locator(fila(9) + '.pd-mas').count() == 1 and len(pg.evaluate(LISTA)) == 9)
    b.close()
T.fin()
