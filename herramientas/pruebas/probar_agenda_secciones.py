"""Secciones más cortas (26-dic-2026): lo que más se usa, «Ver las otras hojas» y «Ver mis gráficas». Con FOTOS=/ruta/ guarda capturas. Uso: python3 probar_agenda_secciones.py"""
import os
from agenda_util import *
T = Prueba(); FOT = os.environ.get('FOTOS', '')
D = {'ag-duena': 'Jennifer', 'ag-f1-proyecto': 'Chal', 'ag-f1-estado': 'Tejiendo', 'ag-cl1-nombre': 'Ana Gómez'}
def sec(pg, i): pg.evaluate("document.querySelectorAll('.pestana')[%d].click()" % i); pg.wait_for_timeout(400)
vis = lambda pg: pg.evaluate("[...document.querySelectorAll('.vs-hoja')].filter(e=>e.offsetParent).map(e=>e.querySelector('b').textContent)")
des = lambda pg: pg.evaluate("document.documentElement.scrollWidth>innerWidth")
def foto(pg, n):
    if FOT: pg.evaluate("window.scrollTo(0,0)"); pg.screenshot(path=FOT + n + '.png')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for w, h, kw in ((390, 844, {'has_touch': True, 'is_mobile': True}), (1280, 800, {})):
        g = '%d px: ' % w; pg = abrir(contexto(b, w, h, datos=D, config_abierta=False, **kw), '', 1500, config=False)
        T.v(g + '5 secciones', pg.locator('.pestana').count() == 5)
        sec(pg, 1); v = vis(pg); foto(pg, 'p2-proyectos-%d' % w)
        T.v(g + 'Mis proyectos abre con 4 hojas', v == ['Proyectos', 'Mis patrones', 'Mis ideas', 'Mi semana tejiendo'], v)
        T.v(g + 'sin gráficas ni ceros al abrir', not pg.is_visible('.vs-dash') and pg.is_visible('text=Ver mis gráficas'))
        pg.click('text=Ver las otras 7 hojas'); foto(pg, 'p2-proyectos-todas-%d' % w)
        T.v(g + '«Ver las otras 7 hojas» muestra las 11', len(vis(pg)) == 11 and pg.locator('.vs-mas').nth(0).get_attribute('aria-expanded') == 'true' and not des(pg))
        pg.click('.vs-hoja:has-text("Mi visión del año")'); pg.wait_for_timeout(400)
        T.v(g + 'una de las otras hojas abre', pg.is_visible('#vision-anio'))
        sec(pg, 1); T.v(g + 'al volver sigue abierto lo que se abrió', len(vis(pg)) == 11)
        sec(pg, 3); foto(pg, 'p2-negocio-%d' % w); v = vis(pg)
        T.v(g + 'Mi emprendimiento abre con 4 hojas', v == ['Control de pedidos', 'Clientas y contactos', 'Ventas y gastos', 'Mi catálogo de precios'], v)
        pg.click('text=Ver las otras 4 hojas'); v = vis(pg)
        T.v(g + 'y guarda presupuesto, gastos fijos, ferias y resumen', len(v) == 8 and 'Presupuesto y metas' in v and 'Gastos fijos, tarjetas y deudas' in v and not des(pg), v)
        pg.click('text=Ver mis gráficas'); pg.wait_for_timeout(300)
        T.v(g + 'las gráficas se ven al pedirlas, sin desborde', pg.is_visible('.vs-dash .db-grid') and not des(pg))
        pg.click('text=Ocultar mis gráficas'); T.v(g + 'y se ocultan', not pg.is_visible('.vs-dash'))
        for i, n in ((2, 3), (4, 5)): sec(pg, i); T.v(g + 'la sección %d muestra sus %d hojas sin botón de más hojas' % (i, n), len(vis(pg)) == n and pg.locator('#vs-otras').count() == 0, vis(pg))
        foto(pg, 'p2-fechas-%d' % w)
        T.v(g + 'sin errores de JavaScript', not pg.errs, pg.errs)
        if w == 390:
            pg.evaluate("document.documentElement.dataset.modo='oscuro'"); sec(pg, 3); foto(pg, 'p2-oscuro-390')
    for idi, tx in (('en', 'See the other 7 pages'), ('pt', 'Ver as outras 7 páginas')):
        ctx = contexto(b, 390, 844, datos=D, config_abierta=False); ctx.add_init_script("localStorage.setItem('lrAgendaIdioma','%s')" % idi)
        pg = abrir(ctx, '', 1500, config=False); sec(pg, 1); t = pg.inner_text('#vista-seccion')
        T.v(idi + ': los botones salen traducidos', tx in t and 'Lo que' not in t, t)
    b.close()
T.fin()
