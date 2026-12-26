"""Buscador con lista, sin «Dictar» suelto y nombres siempre visibles en la barra del celular (26-dic-2026). Con FOTOS=/ruta/ guarda capturas. Uso: python3 probar_agenda_buscar.py"""
import os
from agenda_util import *
T = Prueba(); FOT = os.environ.get('FOTOS', '')
D = {'ag-duena': 'Jennifer', 'ag-cl1-nombre': 'Ana Gómez', 'ag-cl1-whatsapp': '3001234567', 'ag-cl1-notas': 'Le gusta la lana suave', 'ag-cl2-nombre': 'Beto Ruiz'}
def busca(pg, q):
    if not pg.is_visible('#caja-buscar'): pg.click('#buscar-lupa')
    pg.fill('#buscar-agenda', q); pg.wait_for_timeout(400); return [t.replace('\n', ' | ') for t in pg.locator('.bus-res').all_inner_texts()]
hoja = lambda pg: pg.evaluate("[...document.querySelectorAll('.hoja-agenda.abierta')].map(e=>e.id).join()")
def foto(pg, n):
    if FOT: pg.screenshot(path=FOT + n + '.png')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for w, h, kw in ((390, 844, {'has_touch': True, 'is_mobile': True}), (1280, 800, {})):
        tag = '%d px: ' % w
        pg = abrir(contexto(b, w, h, datos=D, config_abierta=False, **kw), '', 1500, config=False); foto(pg, 'p1-inicio-%d' % w)
        T.v(tag + 'el botón dice «Buscar» y se ve', pg.is_visible('#buscar-lupa') and pg.inner_text('#buscar-lupa').strip() == 'Buscar')
        T.v(tag + 'no hay «Dictar» suelto ni franja vacía arriba', pg.locator('.voz-global').count() == 0 and pg.evaluate("document.getElementById('panel-agenda').getBoundingClientRect().top-document.querySelector('.encabezado').getBoundingClientRect().bottom") < 36, pg.evaluate("document.getElementById('panel-agenda').getBoundingClientRect().top-document.querySelector('.encabezado').getBoundingClientRect().bottom"))
        r = busca(pg, 'ana'); foto(pg, 'p1-buscar-%d' % w)
        T.v(tag + '«ana»: sale la clienta Ana y no salta sola de hoja', len(r) >= 1 and r[0].startswith('Ana Gómez') and hoja(pg) == 'panel-agenda', r)
        T.v(tag + 'el recuadro cabe en la pantalla', pg.evaluate("(()=>{const r=document.getElementById('caja-buscar').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&document.documentElement.scrollWidth<=innerWidth})()"))
        pg.click('.bus-res >> nth=0'); pg.wait_for_timeout(600)
        T.v(tag + 'al escogerla abre su ficha y cierra la lista', hoja(pg) == 'mis-clientas' and pg.is_visible('#ag-cl1-nombre') and not pg.is_visible('#caja-buscar'), hoja(pg))
        for q, esp in (('pedidos', 'Control de pedidos'), ('ganchos', 'Mis agujas'), ('hilos', 'Inventario de lanas'), ('deudas', 'Gastos fijos'), ('plata', 'Ventas y gastos'), ('CUMPLEANOS', 'Fechas especiales')):
            r = busca(pg, q); T.v(tag + '«%s» muestra «%s»' % (q, esp), any(x.startswith(esp) for x in r), r)
        T.v(tag + 'sin coincidencias lo dice claro', busca(pg, 'zzzz') == [] and 'No encontré eso' in pg.inner_text('.bus-lista'))
        busca(pg, 'pedidos'); pg.keyboard.press('Enter'); pg.keyboard.press('Enter'); pg.wait_for_timeout(500)
        T.v(tag + 'con el teclado: Enter elige el primero', hoja(pg) == 'control-pedidos', hoja(pg))
        busca(pg, 'ana'); pg.keyboard.press('Escape'); T.v(tag + 'Esc cierra y vuelve al botón', not pg.is_visible('#caja-buscar') and pg.evaluate("document.activeElement.id") == 'buscar-lupa')
        T.v(tag + 'sin errores de JavaScript', not pg.errs, pg.errs)
    NOM = "[...document.querySelectorAll('.pestana .p-corto')].map(s=>{const r=s.getBoundingClientRect(),b=s.parentElement.getBoundingClientRect();return [s.textContent,r.width>8&&s.scrollWidth<=s.clientWidth+1&&r.left>=b.left-1&&r.right<=b.right+1]})"
    for w in (320, 360, 390, 414, 768):
        for idi in ('es', 'en', 'pt'):
            ctx = contexto(b, w, 800, datos=D, config_abierta=False, has_touch=True, is_mobile=True); ctx.add_init_script("localStorage.setItem('lrAgendaIdioma','%s')" % idi)
            pg = abrir(ctx, '', 1300, config=False); n = pg.evaluate(NOM); arr = pg.evaluate("(()=>{const q=s=>document.querySelector(s).getBoundingClientRect(),t=q('.titulo-barra-agenda'),l=q('#buscar-lupa'),m=q('#mc-boton');return t.right<=l.left+1&&l.right<=m.left+1&&m.right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth})()")
            T.v('%d px %s: los 6 nombres se leen completos y la barra de arriba no se encima' % (w, idi), len(n) == 6 and all(x[1] for x in n) and arr, (n, arr))
            if w == 390 and idi == 'en': T.v('en inglés el buscador sale traducido', pg.inner_text('#buscar-lupa').strip() == 'Search' and any('Orders' in x or 'order' in x.lower() for x in busca(pg, 'order')), busca(pg, 'order'))
            if w == 390 and idi == 'es':
                pg.evaluate("document.documentElement.dataset.modo='oscuro'"); busca(pg, 'lana'); foto(pg, 'p1-oscuro-390')
            pg.close(); ctx.close()
    b.close()
T.fin()
