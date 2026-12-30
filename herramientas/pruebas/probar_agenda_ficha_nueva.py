"""Prueba (30-dic-2026) de los tres arreglos del recorrido: con una ficha nueva abierta no salen «Agregar» ni «Aún no hay…»,
«¿Cómo va?» empieza en el primer estado sin dejar fichas fantasma, y la sección se llama «Negocio» en todas partes."""
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from agenda_util import *
T = Prueba()
def pagina(b, ancho, datos, hoja):
    c = contexto(b, ancho, 850, datos=datos, config_abierta=False); pg = abrir(c, '', 1500, config=False); pg.evaluate('h=>{location.hash=h}', hoja); return c, pg
VAL = "id => document.getElementById(id).value"
GUARD = "id => (JSON.parse(localStorage.rosinaAgenda || '{}')[id] || '')"
VISTO = "id => { const s = document.getElementById(id); return s.options[s.selectedIndex].textContent }"
CASOS = [('control-pedidos', 'tabla-pedidos', 'ag-p', 'cliente', 'Cotizado', 'En proceso'), ('proyectos-fila', 'tabla-fila', 'ag-f', 'proyecto', 'Por empezar', 'Tejiendo')]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for ancho in (390, 1280):
        for hoja, tabla, pre, primera, ini, otro in CASOS:
            n = '%d %s: ' % (ancho, hoja); H = '#' + hoja + ' '
            c, pg = pagina(b, ancho=ancho, datos={}, hoja=hoja); pg.wait_for_timeout(700)
            T.v(n + 'vacía: sin «Agregar» ni «Aún no hay» sobre el formulario', not pg.is_visible(H + '.pd-agregar') and not pg.is_visible(H + '.vacio-ejemplo') and pg.is_visible('#' + pre + '1-' + primera))
            T.v(n + '«¿Cómo va?» muestra el primer estado sin guardar nada', pg.evaluate(VISTO, pre + '1-estado') == ini and pg.evaluate(VAL, pre + '1-estado') == '' and pg.evaluate(GUARD, pre + '1-estado') == '')
            pg.fill('#%s1-%s' % (pre, primera), 'Uno'); pg.wait_for_timeout(500)
            T.v(n + 'al escribir se guarda el primer estado', pg.evaluate(VAL, pre + '1-estado') == ini and pg.evaluate(GUARD, pre + '1-estado') == ini)
            T.v(n + 'mientras se escribe «Agregar» no reaparece', not pg.is_visible(H + '.pd-agregar'))
            pg.click(H + 'tr.abierta .pd-listo'); pg.wait_for_timeout(400)
            T.v(n + 'con «Listo» vuelve «Agregar»', pg.is_visible(H + '.pd-agregar'))
            pg.click(H + '.pd-agregar'); pg.wait_for_timeout(400)
            T.v(n + 'la segunda también empieza en el primer estado', pg.evaluate(VISTO, pre + '2-estado') == ini and not pg.is_visible(H + '.pd-agregar'))
            pg.fill('#%s2-%s' % (pre, primera), 'x'); pg.wait_for_timeout(150); pg.fill('#%s2-%s' % (pre, primera), ''); pg.click(H + 'tr[data-fila="2"] .pd-listo'); pg.wait_for_timeout(500)
            T.v(n + 'si se borra lo escrito no queda ficha fantasma', pg.evaluate(VAL, pre + '2-estado') == '' and pg.evaluate(GUARD, pre + '2-estado') == '')
            pg.click(H + '.pd-agregar'); pg.wait_for_timeout(400); pg.select_option('#%s2-estado' % pre, otro); pg.fill('#%s2-%s' % (pre, primera), 'Dos'); pg.wait_for_timeout(500)
            T.v(n + 'el estado que escoge la persona se respeta', pg.evaluate(GUARD, pre + '2-estado') == otro)
            pg.click(H + 'tr[data-fila="2"] .pd-listo'); pg.wait_for_timeout(300)
            pg.locator(H + 'tr[data-fila="1"] .ficha-cab').click(); pg.wait_for_timeout(300)
            T.v(n + 'al abrir una ya escrita «Agregar» sigue', pg.is_visible(H + '.pd-agregar'))
            T.v(n + 'sin desplazamiento horizontal', pg.evaluate("document.documentElement.scrollWidth <= innerWidth")); c.close()
        c, pg = pagina(b, ancho=ancho, datos={'ag-p1-cliente': 'Vieja', 'ag-f1-proyecto': 'Viejo'}, hoja='control-pedidos'); pg.wait_for_timeout(1500)
        pg.locator('#control-pedidos tr[data-fila="1"] .ficha-cab').click(); pg.fill('#ag-p1-pedido', 'Oso'); pg.wait_for_timeout(400)
        T.v('%d a un pedido viejo sin estado no se le inventa' % ancho, pg.evaluate(GUARD, 'ag-p1-estado') == '' and pg.evaluate(VISTO, 'ag-p1-estado') == '')
        T.v('%d la lista de hojas dice «Hojas de Negocio»' % ancho, pg.text_content('#selector-hoja-etq').startswith('Hojas de Negocio'), pg.text_content('#selector-hoja-etq'))
        pg.locator('.pestana').nth(3).click(); pg.wait_for_timeout(400)
        T.v('%d menú y título dicen «Negocio»' % ancho, set(pg.locator('.pestana').nth(3).locator('span').all_text_contents()) == {'Negocio'} and 'Mi emprendimiento' not in pg.inner_text('#agenda'), pg.locator('.pestana').nth(3).locator('span').all_text_contents())
        T.v('%d «Negocio» conserva a Rosina en su título' % ancho, pg.locator('.vs-cab .vs-rosina').count() == 1); c.close()
        c, pg = pagina(b, ancho=ancho, datos={}, hoja='control-pedidos'); pg.wait_for_timeout(500)
        pg.fill('#ag-p1-cliente', 'María'); pg.fill('#ag-p1-pedido', 'Osito'); pg.click('#control-pedidos .pd-listo'); pg.wait_for_timeout(500)
        pg.evaluate("lrIrAHoja('mis-clientas')"); pg.wait_for_timeout(600); C = '#mis-clientas '
        T.v('%d la clienta que llega de un pedido sale en la lista, cerrada y con «Agregar»' % ancho, pg.is_visible(C + '.pd-agregar') and pg.input_value('#ag-cl1-nombre') == 'María' and pg.locator(C + 'tr.ficha.abierta').count() == 0 and pg.locator(C + 'tr[data-fila="1"] .ficha-cab').is_visible())
        pg.click(C + '.pd-agregar'); pg.wait_for_timeout(300); pg.fill('#ag-cl2-nombre', 'Eva'); pg.wait_for_timeout(300); pg.evaluate("lrIrAHoja('control-pedidos')"); pg.wait_for_timeout(400); pg.evaluate("lrIrAHoja('mis-clientas')"); pg.wait_for_timeout(400)
        T.v('%d lo que la persona estaba escribiendo sigue abierto al volver' % ancho, pg.is_visible('#ag-cl2-nombre') and pg.input_value('#ag-cl2-nombre') == 'Eva')
        pg.evaluate("lrIrAHoja('fin-presupuesto')"); pg.wait_for_timeout(400)
        T.v('%d «Agregar meta» y «Agregar plan» llevan el estilo de la marca' % ancho, pg.evaluate("['fm','fp'].every(i => { const f = x => { const s = getComputedStyle(document.getElementById(x)); return [s.color, s.borderRadius, s.fontFamily, s.borderColor].join() }; return f(i + '-agregar') === f('ff-guardar') })"))
        pg.click('#fm-abrir'); pg.fill('#fm-n', 'Máquina'); pg.fill('#fm-meta', '900000'); pg.click('#fm-agregar'); pg.wait_for_timeout(300); T.v('%d «Agregar meta» sigue agregando' % ancho, 'Máquina' in pg.inner_text('#fin-metas')); c.close()
    b.close()
T.fin()
