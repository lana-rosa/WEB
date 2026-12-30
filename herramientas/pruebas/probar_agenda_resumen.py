"""«Resumen del negocio» (4-nov-2026): une «Mi negocio en números», «Resultados del negocio» y «Análisis del negocio» en una sola hoja que solo mira (pestañas Este mes · Comparar meses · El año)."""
from agenda_util import *
from datetime import date
T = Prueba()
hoy = date.today(); mes = hoy.strftime('%Y-%m')
D = {'_fin': {'movs': [{'id': '1', 'f': mes + '-03', 't': 'i', 'c': 'Ventas', 'd': 'Osito', 'p': 'Osito', 'cl': 'Ana', 'cm': 20000, 'v': 85000, 'm': ''},
                       {'id': '2', 'f': mes + '-05', 't': 'g', 'c': 'Materiales (lanas)', 'd': 'Lana', 'v': 30000, 'm': 'Efectivo'}, {'id': '3', 'f': mes + '-06', 't': 'a', 'c': 'Ahorro', 'd': '', 'v': 10000, 'm': ''}], 'fijos': [], 'deudas': []},
     'ag-p1-cliente': 'Luisa', 'ag-p1-pedido': 'Conejo', 'ag-p1-estado': 'En proceso', 'ag-p1-totalcompra': '$ 60.000', 'ag-p1-abono': '$ 10.000', 'ag-duena': 'Ana'}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    for ancho, alto, kw in ((1280, 900, {}), (390, 844, {'has_touch': True, 'is_mobile': True})):
        n = '%d px: ' % ancho
        pg = abrir(contexto(b, ancho, alto, datos=D, config_abierta=False, **kw), '', 2200, config=False)
        T.v(n + 'el Resumen es una pestaña de «Mi dinero» y no hay Resultados, Mi negocio en números ni Análisis', pg.locator('#fin-movimientos .sub-pestana[data-hoja=fin-resumen]').count() == 1 and not pg.evaluate("[...document.querySelectorAll('#menu-hojas-lista a')].some(a=>/Resultados del negocio|Mi negocio en números|Análisis del negocio/.test(a.textContent))"))
        pg.evaluate("window.lrIrAHoja('fin-negocio')"); pg.wait_for_timeout(700)
        T.v(n + 'los enlaces a «Resultados del negocio» abren el Resumen', pg.evaluate("document.getElementById('fin-resumen').classList.contains('abierta')"))
        T.v(n + 'Este mes (30-dic-2026): a la vista las tarjetas, quién te debe, por pagar y Rosina; gráficas y tablas cerradas', all(pg.is_visible(x) for x in ('#fin-tarjetas', '#fn-cobrar', '#fn-pagar', '#fin-insights', '#inf-boton')) and not any(pg.is_visible(x) for x in ('#fn-resultados', '#fin-barras', '#fin-dona', '#gr-equilibrio', '#fin-pres-resumen', '#fin-deudas-panel')))
        T.v(n + 'la hoja mide menos de 2,6 pantallas', pg.evaluate("document.getElementById('fin-resumen').offsetHeight") < 2.6 * 844, pg.evaluate("document.getElementById('fin-resumen').offsetHeight"))
        T.v(n + 'los dibujos de las tres partes cargan', pg.evaluate("Promise.all([...document.querySelectorAll('.rs-parte .bj-ic img')].map(i => { i.loading = 'eager'; return i.decode().then(() => i.naturalWidth > 0, () => false) }))") == [True] * 3)
        for parte, cosas in (('graficas', ('#fin-barras svg', '#fin-dona svg', '#gr-equilibrio', '#gr-acumulado', '#gr-utilidad')), ('presupuesto', ('#fin-pres-resumen', '#fin-fijos-panel', '#fin-deudas-panel')), ('cuentas', ('#fn-resultados',))):
            pg.click('.rs-parte[data-parte=%s] .bj-abrir' % parte); pg.wait_for_timeout(450)
            T.v(n + '«%s» se abre con todo lo suyo y cierra las otras' % parte, all(pg.is_visible(x) for x in cosas) and pg.locator('.rs-parte .bj-abrir[aria-expanded=true]').count() == 1)
            if parte == 'graficas': T.v(n + 'la gráfica se dibuja al ancho de su caja', pg.evaluate("(() => { const c = document.getElementById('fin-barras'), v = c.querySelector('svg').viewBox.baseVal.width; return Math.abs(v - Math.max(300, c.clientWidth)) <= 2 })()"), pg.evaluate("[document.getElementById('fin-barras').clientWidth, document.querySelector('#fin-barras svg').viewBox.baseVal.width]"))
        pg.click('.rs-parte[data-parte=cuentas] .bj-abrir'); T.v(n + 'tocar otra vez la cierra', not pg.is_visible('#fn-resultados')); pg.click('.rs-parte[data-parte=cuentas] .bj-abrir')
        T.v(n + 'Este mes: tarjetas, tabla de resultados, por cobrar y por pagar con contenido', all(pg.evaluate("s=>{const e=document.querySelector(s);return !!e&&e.offsetParent!==null&&e.innerText.trim().length>0}", s_) for s_ in ('#fin-tarjetas', '#fn-resultados', '#fn-cobrar', '#fn-pagar')))
        T.v(n + 'Este mes trae 85.000 de ingresos, 30.000 de gastos y 10.000 ahorrados', all(x in pg.inner_text('#fin-tarjetas') for x in ('85.000', '30.000', '10.000')), pg.inner_text('#fin-tarjetas')[:150])
        T.v(n + 'el botón del informe y el punto de equilibrio siguen en la hoja', pg.locator('#fin-resumen #inf-boton').count() == 1)
        T.v(n + 'no hay casillas para escribir (solo mira)', pg.evaluate("[...document.querySelectorAll('#fin-resumen input:not([type=button]), #fin-resumen textarea, #fin-resumen select')].filter(e=>e.offsetParent!==null).length") == 0)
        pg.click('#rs-t-comp'); pg.wait_for_timeout(400)
        T.v(n + 'Comparar meses: se ve la comparación y el ahorro, y se esconde lo demás', pg.is_visible('#fa-comparar') and pg.is_visible('#fa-ahorro') and not pg.is_visible('#fin-tarjetas') and pg.get_attribute('#rs-t-comp', 'aria-selected') == 'true')
        pg.click('#rs-t-anio'); pg.wait_for_timeout(400)
        T.v(n + 'El año: se ve el resumen del año con su Excel', pg.is_visible('#fa-anio-cards') and pg.is_visible('#fa-exportar') and not pg.is_visible('#fa-comparar'))
        pg.click('#rs-t-mes'); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(300)
        T.v(n + 'las flechas del teclado cambian de pestaña', pg.get_attribute('#rs-t-comp', 'aria-selected') == 'true')
        pg.emulate_media(media='print'); T.v(n + 'al imprimir salen las tres partes', all(pg.is_visible(s) for s in ('#rs-mes', '#rs-comp', '#rs-anio', '#fn-resultados', '#fin-barras', '#fin-pres-resumen'))); pg.emulate_media(media='screen'); pg.wait_for_timeout(400)
        T.v(n + 'sin desbordes ni errores de JavaScript', not pg.errs and pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), (pg.errs[:2], pg.evaluate("[document.documentElement.scrollWidth, innerWidth]")))
    b.close()
T.fin()
