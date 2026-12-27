#!/usr/bin/env python3
"""Ventas y gastos sencilla (26-dic-2026): lista primero, formulario con lo básico, «Más datos», editar, borrar, filtros plegados e impresión.
Uso: con un servidor local en el puerto 8765:  python3 herramientas/pruebas/probar_agenda_ventas_sencillo.py [carpeta_capturas]"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from agenda_util import *
from datetime import date
T = Prueba(); CAP = sys.argv[1] if len(sys.argv) > 1 else None
hoy = date.today().isoformat(); mes = hoy[:7]
MOVS = [{'id': '1', 'f': mes + '-01', 't': 'i', 'c': 'Ventas', 'd': 'Osito de apego', 'p': 'Osito de apego', 'cl': 'Ana Gómez', 'cm': 20000, 'v': 85000, 'm': 'Nequi / Daviplata'},
        {'id': '2', 'f': mes + '-01', 't': 'g', 'c': 'Materiales (lanas)', 'd': 'Lana de algodón', 'v': 30000, 'm': 'Efectivo'},
        {'id': '3', 'f': mes + '-01', 't': 'g', 'c': 'Mercado', 'd': 'Mercado del mes', 'v': 300000, 'm': '', 'neg': False}]
def movs(pg): return pg.evaluate("(JSON.parse(localStorage.getItem('rosinaAgenda'))._fin || {}).movs || []")
def foto(pg, n):
    if CAP: os.makedirs(CAP, exist_ok=True); pg.screenshot(path=CAP + '/' + n + '.png')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    for ancho, alto, kw in ((390, 844, {'has_touch': True, 'is_mobile': True}), (1280, 900, {})):
        n = '%d px: ' % ancho; s = str(ancho)
        ctx = contexto(b, ancho, alto, datos={'ag-duena': 'Jennifer', '_fin': {'movs': MOVS, 'fijos': [], 'deudas': []}}, config_abierta=False, device_scale_factor=2, **kw)
        pg = abrir(ctx, 'fin-movimientos', 1800, config=False)
        pg.evaluate("window.lrIrAHoja('fin-movimientos')"); pg.wait_for_timeout(700)
        T.v(n + 'al entrar se ve la lista y el botón, no el formulario ni los filtros', pg.is_visible('#fin-agregar') and pg.locator('#fin-tabla tbody tr').count() == 2 and not pg.is_visible('#fin-form') and not pg.is_visible('#fin-buscar'))
        T.v(n + 'el resumen dice lo que quedó', '55.000' in pg.inner_text('#fin-totales .queda'), pg.inner_text('#fin-totales'))
        foto(pg, s + '-1-lista')
        pg.click('#fin-agregar'); pg.wait_for_timeout(200)
        vis = lambda: pg.evaluate("[...document.querySelectorAll('#fin-form input,#fin-form select')].filter(e=>e.offsetParent).map(e=>e.id)")
        T.v(n + 'una venta pide solo tres cosas: qué, cuánto y cuándo', vis() == ['fin-p', 'fin-v', 'fin-f'], vis())
        T.v(n + 'la fecha ya viene con hoy', pg.input_value('#fin-f') == hoy)
        pg.fill('#fin-p', 'Gorro'); pg.click('#fin-guardar'); T.v(n + 'sin valor no guarda y lo dice', len(movs(pg)) == 3 and pg.inner_text('#fin-rapido-msg') == 'Escribe cuánto fue.')
        pg.fill('#fin-v', '40000'); foto(pg, s + '-2-venta'); pg.click('#fin-guardar'); pg.wait_for_timeout(300)
        m = movs(pg)[-1]; T.v(n + 'la venta queda guardada y el formulario se cierra', m['p'] == 'Gorro' and m['v'] == 40000 and m['c'] == 'Ventas' and m['f'] == hoy and not pg.is_visible('#fin-panel') and 'Gorro' in pg.inner_text('#fin-tabla'), m)
        anotar(pg, 'g'); T.v(n + 'un gasto pide en qué, cuánto, de qué tipo y cuándo', vis() == ['fin-d', 'fin-v', 'fin-c', 'fin-f'], vis())
        T.v(n + 'empieza en «Otros»', pg.input_value('#fin-c') == 'Otros')
        pg.type('#fin-d', 'bolsas de regalo'); T.v(n + 'la categoría se sugiere sola: Empaques', pg.input_value('#fin-c') == 'Empaques', pg.input_value('#fin-c')); foto(pg, s + '-3-gasto')
        pg.select_option('#fin-c', 'Publicidad'); pg.type('#fin-d', ' y lana'); T.v(n + 'si la persona escoge una, no se cambia', pg.input_value('#fin-c') == 'Publicidad')
        pg.fill('#fin-v', '5000'); pg.click('#fin-guardar'); pg.wait_for_timeout(300); m = movs(pg)[-1]; T.v(n + 'el gasto queda guardado', m['t'] == 'g' and m['c'] == 'Publicidad' and m['v'] == 5000 and 'p' not in m, m)
        anotar(pg, 'i', mas=True); T.v(n + '«Más datos» trae cliente, costo, medio, negocio o personal', all(pg.is_visible('#' + i) for i in ('fin-cl', 'fin-cm', 'fin-d', 'fin-m', 'fin-c', 'fin-de'))); foto(pg, s + '-4-mas')
        pg.select_option('#fin-c', 'Talleres'); T.v(n + 'otro ingreso: pregunta qué recibiste', pg.is_visible('#fin-d') and not pg.is_visible('#fin-p') and pg.inner_text('label[for=fin-d]') == '¿Qué recibiste?')
        pg.click('#fin-cancelar'); T.v(n + 'Cancelar cierra sin guardar', len(movs(pg)) == 5 and not pg.is_visible('#fin-panel'))
        pg.locator('#fin-tabla tr', has_text='Osito').locator('button').click(); pg.wait_for_timeout(300)
        T.v(n + 'tocar un renglón lo abre con sus datos', pg.input_value('#fin-p') == 'Osito de apego' and pg.input_value('#fin-v') == '85.000' and pg.is_visible('#fin-borrar'))
        pg.fill('#fin-v', '90000'); pg.click('#fin-guardar'); pg.wait_for_timeout(300); m = [x for x in movs(pg) if x['id'] == '1'][0]
        T.v(n + 'al cambiar solo el valor, lo demás no se pierde', m['v'] == 90000 and m['cl'] == 'Ana Gómez' and m['cm'] == 20000 and m['m'] == 'Nequi / Daviplata' and m['f'] == mes + '-01', m)
        pg.locator('#fin-tabla tr', has_text='Lana de').locator('button').click(); T.v(n + 'un gasto viejo conserva su categoría al abrirlo', pg.input_value('#fin-c') == 'Materiales (lanas)')
        pg.click('#fin-borrar'); pg.wait_for_timeout(300); T.v(n + 'Borrar quita solo ese', not [x for x in movs(pg) if x['id'] == '2'] and len(movs(pg)) == 4)
        frase(pg, 'gasté 120 mil en mercado personal'); T.v(n + 'la frase sigue funcionando y avisa que se ve lo personal', movs(pg)[-1]['neg'] is False and pg.inner_text('#fin-parte span') == 'Estás viendo lo personal.')
        pg.click('#fin-agregar'); T.v(n + 'viendo lo personal, lo nuevo empieza en Personal y se ve', pg.input_value('#fin-de') == 'p' and pg.is_visible('#fin-de')); pg.click('#fin-cancelar')
        pg.click('#fin-ver-todo'); T.v(n + 'se vuelve a la lista del negocio', not pg.is_visible('#fin-parte') and 'Gorro' in pg.inner_text('#fin-tabla'))
        filtros(pg); pg.fill('#fin-buscar', 'osito'); pg.wait_for_timeout(200); T.v(n + 'buscar deja un renglón y lo avisa', pg.locator('#fin-tabla tbody tr').count() == 1 and 'filtros' in pg.inner_text('#fin-parte')); pg.click('#fin-ver-todo')
        pg.evaluate("window.lrIrAHoja('panel-agenda')"); pg.wait_for_timeout(500); pg.click('.pn-boton:has-text("Anotar una venta o gasto")'); pg.wait_for_timeout(400)
        T.v(n + 'el botón del inicio abre lista para escribir', pg.is_visible('#fin-p') and pg.evaluate("document.activeElement.id") == 'fin-p'); pg.click('#fin-cancelar')
        T.v(n + 'sin desbordes ni errores', not pg.errs and pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), pg.errs[:2])
        pg.emulate_media(media='print'); T.v(n + 'impreso: sale la tabla sin botones ni formulario', pg.is_visible('#fin-tabla') and not pg.is_visible('#fin-agregar') and not pg.is_visible('#fin-panel') and not pg.is_visible('#fin-buscador')); ctx.close()
    b.close()
T.fin()
