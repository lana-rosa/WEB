"""La sección se llama solo «Fechas» en el menú, el título y la lista de hojas (30-dic-2026), en los tres idiomas."""
from agenda_util import *
T = Prueba()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for ancho in (320, 390, 820, 1280):
        for idi, nom in (('es', 'Fechas'), ('en', 'Dates'), ('pt', 'Datas')):
            n = '%d px %s: ' % (ancho, idi); c = contexto(b, ancho, 844, datos={'ag-duena': 'Sara'}, config_abierta=False); c.add_init_script("localStorage.setItem('lrAgendaIdioma', '%s')" % idi); pg = abrir(c, '', 1700, config=False)
            t = pg.locator('#pestanas-agenda .pestana').nth(4); T.v(n + 'los dos rótulos del menú', t.evaluate("e=>[...e.querySelectorAll('.p-largo,.p-corto')].map(x=>x.textContent).join()") == nom + ',' + nom, t.text_content())
            t.click(); pg.wait_for_timeout(500); v = pg.evaluate("[...document.querySelectorAll('.vs-hoja')].filter(e=>e.offsetParent).length"); tx = pg.inner_text('body')
            T.v(n + 'la sección abre con sus 2 entradas y sin el nombre viejo', v == 2 and 'y bienestar' not in tx and '& wellbeing' not in tx and 'e bem-estar' not in tx, v)
            pg.evaluate("lrIrAHoja('diario-tejido')"); pg.wait_for_timeout(500); e = pg.text_content('#selector-hoja-etq'); T.v(n + 'la lista de hojas dice el mismo nombre', nom in e and '2' in e, e)
            T.v(n + 'sin errores ni desbordes', not pg.errs and pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), pg.errs[:2]); c.close()
    b.close()
T.fin()
