"""Mi panel, menú lateral y vista de sección de la Agenda para tejedoras (30-oct-2026). Uso: /usr/bin/python3 probar_agenda_panel.py"""
from agenda_util import *
import datetime
hoy = datetime.date.today(); f = lambda d: d.strftime('%d/%m/%Y')
DATOS = {'ag-duena': 'Sara Pérez',
         'ag-vt1-fecha': f(hoy), 'ag-vt1-producto': 'Osito', 'ag-vt1-cliente': 'María', 'ag-vt1-precio': '$ 85.000', 'ag-vt1-costo': '$ 20.000',
         'ag-vt2-fecha': f(hoy), 'ag-vt2-producto': 'Manta', 'ag-vt2-cliente': 'Laura', 'ag-vt2-precio': '$ 150.000', 'ag-vt2-costo': '$ 40.000',
         'ag-gs1-fecha': f(hoy), 'ag-gs1-detalle': 'Lana', 'ag-gs1-valor': '$ 60.000', 'ag-gs1-categoria': 'Materiales',
         'ag-p1-cliente': 'María Gómez', 'ag-p1-pedido': 'Osito', 'ag-p1-entrega': f(hoy + datetime.timedelta(days=3)), 'ag-p1-estado': 'En proceso', 'ag-p1-totalcompra': '$ 85.000', 'ag-p1-abono': '$ 45.000',
         'ag-p2-cliente': 'Laura', 'ag-p2-pedido': 'Manta', 'ag-p2-entrega': f(hoy), 'ag-p2-estado': 'Entregado', 'ag-p2-totalcompra': '$ 150.000', 'ag-p2-abono': '$ 150.000',
         'ag-f1-proyecto': 'Chaleco de María', 'ag-f1-para': 'María', 'ag-f1-estado': 'Tejiendo', 'ag-f2-proyecto': 'Manta bebé', 'ag-f2-estado': 'Por empezar', 'ag-f3-proyecto': 'Ya listo', 'ag-f3-estado': 'Terminado'}
T = Prueba()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    # --- computador con datos
    pg = abrir(contexto(b, 1280, 900, datos=DATOS, config_abierta=False), '', 2200, config=False)
    T.v('abre en «Mi panel» sin ancla', pg.evaluate("document.getElementById('panel-agenda').classList.contains('abierta')"))
    T.v('sin errores de JavaScript', not pg.errs, pg.errs)
    T.v('saludo con el primer nombre', 'Sara' in pg.inner_text('.pn-saludo h4') and 'Pérez' not in pg.inner_text('.pn-saludo h4'), pg.inner_text('.pn-saludo h4'))
    k = pg.inner_text('.pn-mes')
    T.v('ventas del mes = 235.000', '235.000' in k, k)
    T.v('gastos del mes = 60.000', '60.000' in k, k)
    T.v('«Te quedó» = 175.000', '175.000' in k, k)
    T.v('pedidos activos = 1 (el entregado no cuenta)', pg.evaluate("document.querySelector('.pn-pedidos strong').textContent") == '1')
    T.v('por cobrar 40.000', 'Por cobrar $ 40.000' in k, k)
    T.v('próximas fechas incluye la entrega del pedido', 'Osito' in pg.inner_text('#panel-contenido'), pg.inner_text('#panel-contenido'))
    T.v('las gráficas están guardadas hasta pedirlas (26-dic-2026)', not pg.is_visible('#pn-graficas')); pg.click('.vs-mas[aria-controls="pn-graficas"]')
    pr = pg.inner_text('#panel-contenido')
    T.v('proyectos en curso: el que teje y el por empezar, no el terminado', 'Chaleco de María' in pr and 'Manta bebé' in pr and 'Ya listo' not in pr, pr)
    T.v('el menú lateral tiene 5 secciones', pg.locator('.pestana').count() == 5, pg.locator('.pestana').count())
    T.v('el menú lateral está a la izquierda del contenido', pg.evaluate("document.querySelector('.pestanas-agenda').getBoundingClientRect().right <= document.querySelector('.hojas-contenido').getBoundingClientRect().left + 1"))
    T.v('sin desbordes laterales', not pg.evaluate("document.documentElement.scrollWidth>innerWidth"))
    T.v('«Mi panel» marcada en el menú', pg.evaluate("document.querySelectorAll('.pestana')[0].getAttribute('aria-selected')") == 'true')
    T.v('el dibujo de Rosina no se ve en las cabeceras', pg.evaluate("[...document.querySelectorAll('#agenda .hoja-agenda > header > img')].every(i=>getComputedStyle(i).display==='none')"))
    # acción rápida
    pg.click('.pn-boton:has-text("Anotar una venta o gasto")'); pg.wait_for_timeout(500)
    T.v('«Anotar una venta o gasto» abre Ventas y gastos', pg.evaluate("document.getElementById('fin-movimientos').classList.contains('abierta')"))
    # sección
    pg.evaluate("document.querySelectorAll('.pestana')[3].click()"); pg.wait_for_timeout(400)
    T.v('al tocar «Negocio» se ve la vista de sección', pg.evaluate("!document.getElementById('vista-seccion').hidden"))
    T.v('la vista muestra sus 4 entradas (29-dic-2026)', pg.locator('.vs-hoja:visible').count() == 4 and pg.locator('.vs-hoja').count() == 4, pg.locator('.vs-hoja').count())
    T.v('ninguna hoja queda abierta detrás', pg.evaluate("document.querySelectorAll('#agenda .hoja-agenda.abierta').length") == 0)
    T.v('el título de la vista recibe el foco', pg.evaluate("document.activeElement.id") == 'vs-titulo', pg.evaluate("document.activeElement.id"))
    T.v('la sección queda marcada en el menú', pg.evaluate("document.querySelectorAll('.pestana')[3].getAttribute('aria-selected')") == 'true')
    pg.locator('.vs-hoja', has_text='Control de pedidos').click(); pg.wait_for_timeout(500)
    T.v('al tocar una tarjeta se abre esa hoja', pg.evaluate("document.getElementById('control-pedidos').classList.contains('abierta')"))
    T.v('y la vista de sección se oculta', pg.evaluate("document.getElementById('vista-seccion').hidden"))
    pg.evaluate("document.querySelectorAll('.pestana')[0].click()"); pg.wait_for_timeout(400)
    T.v('«Mi panel» vuelve al panel', pg.evaluate("document.getElementById('panel-agenda').classList.contains('abierta')"))
    pg.evaluate("window.lrIrAHoja('tablero-agenda')"); pg.wait_for_timeout(400)
    T.v('«Mi tablero» se abre dentro de Mi panel (pestaña Inicio marcada)', pg.evaluate("document.getElementById('tablero-agenda').classList.contains('abierta')") and pg.evaluate("document.querySelectorAll('.pestana')[0].getAttribute('aria-selected')") == 'true' and pg.locator('#tablero-agenda .sub-pestana').count() == 2)
    # ancla directa
    pg2 = abrir(contexto(b, 1280, 900, datos=DATOS, config_abierta=False), 'inventario-lanas', 1800, config=False)
    T.v('una ancla directa sigue abriendo esa hoja', pg2.evaluate("document.getElementById('inventario-lanas').classList.contains('abierta')"))
    # --- sin datos
    pv = abrir(contexto(b, 1280, 900, config_abierta=False), '', 2000, config=False)
    T.v('sin datos: mensajes de ayuda en vez de listas vacías', pv.locator('.pn-nada:visible').count() == 2, pv.locator('.pn-nada').count())
    T.v('sin datos: saludo sin nombre', pv.inner_text('.pn-saludo h4').startswith('Buen') and ',' not in pv.inner_text('.pn-saludo h4'), pv.inner_text('.pn-saludo h4'))
    # --- celular
    pc = abrir(contexto(b, 390, 844, datos=DATOS, config_abierta=False), '', 2200, config=False)
    T.v('celular: sin desbordes laterales', not pc.evaluate("document.documentElement.scrollWidth>innerWidth"))
    T.v('celular: el menú es una barra fija abajo', pc.evaluate("(()=>{const r=document.querySelector('.pestanas-agenda').getBoundingClientRect();return getComputedStyle(document.querySelector('.pestanas-agenda')).position==='fixed'&&Math.abs(r.bottom-innerHeight)<2})()"))
    T.v('celular: los 5 botones de la barra miden al menos 44 px de alto', pc.evaluate("[...document.querySelectorAll('.pestana')].every(b=>b.getBoundingClientRect().height>=44)"))
    T.v('celular: nombres cortos en la barra', pc.evaluate("[...document.querySelectorAll('.pestana .p-corto')].every(s=>getComputedStyle(s).display!=='none')"))
    T.v('celular: «Ayuda» tiene su puesto en la barra de abajo, con nombre, y no tapa las hojas ni las otras pestañas', pc.evaluate("(()=>{const f=document.getElementById('agenda-ayuda').getBoundingClientRect(),n=document.getElementById('pestanas-agenda').getBoundingClientRect(),t=document.querySelector('.af-txt');return f.top>=n.top-2&&f.bottom<=n.bottom+1&&t.offsetWidth>0&&t.textContent==='Ayuda'&&[...document.querySelectorAll('.pestana')].every(e=>e.getBoundingClientRect().right<=f.left+1)})()"))
    T.v('hay un solo botón flotante visible (Rosina y WhatsApp salen del menú de ayuda)', pc.evaluate("['.whatsapp-flotante','.rc-boton','.saludo-rosina'].every(s => { const e = document.querySelector(s); return !e || getComputedStyle(e).display === 'none'; })") and pc.is_visible('#af-boton'))
    pc.click('#af-boton')
    T.v('el botón de ayuda abre un menú visible con Rosina y Subir (sin WhatsApp)', pc.is_visible('#af-menu') and pc.locator('#af-menu [data-af]').count() == 2 and pc.locator('#af-menu a').count() == 0)
    pc.keyboard.press('Escape')
    T.v('Esc cierra el menú de ayuda', pc.evaluate("document.getElementById('af-menu').hidden"))
    pe = abrir(contexto(b, 1280, 900, config_abierta=False), '', 2000, config=False)
    T.v('agenda vacía: el panel ofrece los 4 botones de «¿Qué quieres hacer?»', pe.locator('.pn-boton:visible').count() == 4)
    pe.evaluate("window.lrIrAHoja('control-pedidos')"); pe.wait_for_timeout(400)
    T.v('hoja vacía: va directo al formulario, sin el ejemplo encima (30-dic-2026)', not pe.is_visible('#control-pedidos .vacio-ejemplo') and pe.is_visible('#ag-p1-cliente'))
    pe.evaluate("document.querySelector('#control-pedidos tr[data-fila=\"1\"] input, #control-pedidos tr[data-fila=\"1\"] textarea').value = 'María'; document.querySelector('#control-pedidos tr[data-fila=\"1\"] input, #control-pedidos tr[data-fila=\"1\"] textarea').dispatchEvent(new Event('input', {bubbles: true}))"); pe.wait_for_timeout(700)
    T.v('al escribir, el ejemplo desaparece', not pe.is_visible('#control-pedidos .vacio-ejemplo'))
    T.v('con datos el panel no muestra «Empieza aquí»', pg.locator('#panel-contenido .ea-paso').count() == 0)
    T.v('los íconos (de línea o dibujados) reemplazan al emoji en la barra de herramientas', pg.locator('#agenda .ic-l').count() >= 5)
    pc.evaluate("document.querySelectorAll('.pestana')[2].click()"); pc.wait_for_timeout(400)
    T.v('celular: la vista de sección se ve en una columna', pc.evaluate("(()=>{const r=[...document.querySelectorAll('.vs-hoja')].filter(x=>x.offsetParent).map(x=>Math.round(x.getBoundingClientRect().left));return r.length>0&&r.every(x=>x===r[0])})()"))
    T.v('celular: sin desbordes en la vista de sección', not pc.evaluate("document.documentElement.scrollWidth>innerWidth"))
    b.close()
T.fin()
