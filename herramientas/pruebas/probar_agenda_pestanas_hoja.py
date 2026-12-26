"""Hojas unidas con pestañas (10-nov-2026): Mi tablero dentro de Mi panel y Proyectos por tejer junto a la Ficha de proyecto. Uso: python3 probar_agenda_pestanas_hoja.py"""
from agenda_util import *
T = Prueba()
DATOS = {'ag-duena': 'Sara', 'ag-f1-proyecto': 'Chal', 'ag-f1-estado': 'Tejiendo'}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    for ancho in (1280, 390):
        n = '%d px: ' % ancho
        pg = abrir(contexto(b, ancho, 900, datos=DATOS, config_abierta=False), '', 2000, config=False)
        T.v(n + 'el menú tiene 5 secciones (sin «Mi tablero» ni «Mis números» aparte)', pg.locator('.pestana').count() == 5 and 'tablero' not in ' '.join(pg.eval_on_selector_all('.pestana', 'e => e.map(x => x.textContent.toLowerCase())')))
        T.v(n + 'el menú de hojas ya no tiene «Mi tablero», «Ficha de proyecto» ni el Índice', pg.locator('#menu-hojas-lista a[data-hoja="tablero-agenda"], #menu-hojas-lista a[data-hoja="ficha-proyecto"], #menu-hojas-lista a[data-hoja="indice-agenda"]').count() == 0)
        T.v(n + 'Mi panel tiene la pestaña «Mi tablero»', pg.locator('#panel-agenda .sub-pestana').count() == 2)
        pg.evaluate("document.querySelector('#panel-agenda .sub-pestana:not([aria-current])').click()"); pg.wait_for_timeout(500)
        T.v(n + 'tocar «Mi tablero» abre el tablero, con Inicio marcado en el menú y la pestaña actual', pg.evaluate("document.getElementById('tablero-agenda').classList.contains('abierta')") and pg.evaluate("document.querySelectorAll('.pestana')[0].getAttribute('aria-selected')") == 'true' and pg.evaluate("document.querySelector('#tablero-agenda .sub-pestana[aria-current]').textContent").endswith('Mi tablero'))
        pg.evaluate("document.querySelector('#tablero-agenda .sub-pestana:not([aria-current])').click()"); pg.wait_for_timeout(400)
        T.v(n + 'y se puede volver a Mi panel', pg.evaluate("document.getElementById('panel-agenda').classList.contains('abierta')"))
        pg.evaluate("window.lrIrAHoja('ficha-proyecto')"); pg.wait_for_timeout(400)
        T.v(n + 'Ficha de proyecto tiene la pestaña «Proyectos por tejer»', pg.locator('#ficha-proyecto .sub-pestana').count() == 2)
        pg.evaluate("document.querySelector('#ficha-proyecto .sub-pestana:not([aria-current])').click()"); pg.wait_for_timeout(500)
        T.v(n + 'que abre la lista, con «Mis proyectos» marcada en el menú', pg.evaluate("document.getElementById('proyectos-fila').classList.contains('abierta')") and pg.evaluate("document.querySelectorAll('.pestana')[1].getAttribute('aria-selected')") == 'true')
        T.v(n + 'la lista conserva lo escrito (datos intactos)', 'Chal' in pg.evaluate("document.getElementById('tabla-fila').innerText") or pg.evaluate("document.getElementById('ag-f1-proyecto') ? document.getElementById('ag-f1-proyecto').value : (JSON.parse(localStorage.getItem('rosinaAgenda')||'{}')['ag-f1-proyecto']||'')") == 'Chal')
        # 26-dic-2026: «Proyectos» y «Seguir un proyecto» abren la lista; la Ficha queda en su pestaña
        abierta = lambda: pg.evaluate("document.querySelector('.hoja-agenda.abierta').id")
        pg.evaluate("window.lrIrAHoja('panel-agenda')"); pg.wait_for_timeout(400); pg.get_by_role('button', name='Seguir un proyecto').click(); pg.wait_for_timeout(400)
        T.v(n + '«Seguir un proyecto» abre la lista de proyectos', abierta() == 'proyectos-fila', abierta())
        T.v(n + 'la primera pestaña es «Por tejer»', pg.locator('#proyectos-fila .sub-pestana').first.inner_text().endswith('Por tejer'))
        pg.click('.pestana >> nth=1'); pg.wait_for_timeout(400); pg.locator('.vs-hoja', has_text='Proyectos').first.click(); pg.wait_for_timeout(400)
        T.v(n + 'la tarjeta «Proyectos» de la sección también', abierta() == 'proyectos-fila', abierta())
        pg.click('#proyectos-fila .sub-pestana:not([aria-current])'); pg.wait_for_timeout(400)
        T.v(n + 'la Ficha sigue a un toque, con «Proyectos» elegida en la lista de hojas y su dibujo', abierta() == 'ficha-proyecto' and pg.input_value('#selector-hoja-lista') == 'proyectos-fila' and pg.locator('#ficha-proyecto .hoja-ic').count() == 1)
        T.v(n + 'y su «Siguiente hoja» es Mi semana tejiendo (no Mi panel)', 'Mi semana tejiendo' in pg.inner_text('#ficha-proyecto .paso-sig'), pg.inner_text('#ficha-proyecto .paso-sig'))
        # fase C: patrones y clientas
        T.v(n + 'el menú ya no tiene «Diseña tu patrón» ni «Contactos» aparte', pg.locator('#menu-hojas-lista a[data-hoja="disena-patron"], #menu-hojas-lista a[data-hoja="contactos"]').count() == 0)
        pg.evaluate("window.lrIrAHoja('coleccion-patrones')"); pg.wait_for_timeout(400)
        pg.evaluate("document.querySelector('#coleccion-patrones .sub-pestana:not([aria-current])').click()"); pg.wait_for_timeout(500)
        T.v(n + 'Mis patrones lleva a «Diseña tu patrón» con la sección Mis proyectos marcada', pg.evaluate("document.getElementById('disena-patron').classList.contains('abierta')") and pg.evaluate("document.querySelectorAll('.pestana')[1].getAttribute('aria-selected')") == 'true' and pg.locator('#disena-patron .sub-pestana').count() == 2)
        pg.evaluate("window.lrIrAHoja('mis-clientas')"); pg.wait_for_timeout(400)
        pg.evaluate("document.querySelector('#mis-clientas .sub-pestana:not([aria-current])').click()"); pg.wait_for_timeout(500)
        T.v(n + 'Mis clientas lleva a Contactos con Mi emprendimiento marcado', pg.evaluate("document.getElementById('contactos').classList.contains('abierta')") and pg.evaluate("document.querySelectorAll('.pestana')[3].getAttribute('aria-selected')") == 'true' and pg.locator('#contactos .sub-pestana').count() == 2)
        T.v(n + 'sin errores de JavaScript', not pg.errs, pg.errs)
    b.close()
T.fin()
