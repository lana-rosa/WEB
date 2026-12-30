"""Prueba Configuración en partes (30-dic-2026): lista corta, una parte a la vez, copias primero, «Borrar» aparte y que ninguna opción se haya perdido."""
import json, sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from agenda_util import *
T = Prueba()
PARTES = {'copias': ['#agenda-descargar', '#agenda-cargar', '#agenda-excel', '#agenda-ics'], 'google': ['#cx-resumen'], 'colores': ['#modo-opciones', '#ac-rueda', '#ac-claridad', '#ac-reset'],
          'imprimir': ['#agenda-config [data-imprimir="agenda"]'], 'ayuda': ['#agenda-intro', '#agenda-tour-btn', '#donde-datos'], 'borrar': ['#aviso-borrar', '#agenda-borrar']}
OK = lambda r: r.fulfill(status=200, content_type='application/json', body='{"configurado":true,"conectado":false}')
def ctx_(b, w, idi=None):
    c = contexto(b, w, 800, datos={'ag-duena': 'Ana', 'ag-p1-cliente': 'Eva'}, config_abierta=False)
    if idi: c.add_init_script("localStorage.setItem('lrAgendaIdioma','%s')" % idi)
    for f in ('google-calendar', 'google-drive'): c.route('**/functions/v1/' + f + '*', OK)
    return c
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for w in (320, 390, 768, 1280):
        c = ctx_(b, w); pg = abrir(c, '', 2200, config=False); n = '%d px: ' % w
        pg.evaluate("window.lrAgendaConfig.abrir()"); pg.wait_for_timeout(300)
        T.v(n + 'las copias van primero y «Borrar lo escrito» de último', pg.evaluate("[...document.querySelectorAll('.cfg-parte')].map(x=>x.dataset.parte).join()") == 'copias,google,colores,imprimir,ayuda,borrar')
        T.v(n + 'todas empiezan cerradas y los renglones miden al menos 44 px', pg.locator('.cfg-cuerpo:visible').count() == 0 and all(x.bounding_box()['height'] >= 44 for x in pg.locator('.cfg-abrir').all()))
        for k, sel in PARTES.items():
            pg.click('#cfg-b-' + k); pg.wait_for_timeout(120)
            T.v(n + k + ': se abre sola, con todo lo suyo, y se ve su título', pg.locator('.cfg-cuerpo:visible').count() == 1 and all(pg.locator(s).is_visible() for s in sel) and pg.get_attribute('#cfg-b-' + k, 'aria-expanded') == 'true' and 0 <= pg.locator('#cfg-b-' + k).bounding_box()['y'] < 800)
            T.v(n + k + ': sin desplazamiento horizontal', pg.evaluate("document.documentElement.scrollWidth <= innerWidth"))
        pg.click('#cfg-b-borrar'); T.v(n + 'al tocarla otra vez se cierra', pg.locator('.cfg-cuerpo:visible').count() == 0)
        pg.click('#cfg-b-google'); T.v(n + 'Google empieza solo con el resumen', pg.locator('.calendario-sync:visible').count() == 0)
        pg.locator('[data-cx="Google Drive"] .cx-ir').click(); pg.wait_for_timeout(300)
        T.v(n + '«Ver y administrar» abre solo esa tarjeta y la deja a la vista', pg.locator('.calendario-sync:visible').count() == 1 and pg.locator('#ds-conectar').is_visible() and 0 <= pg.locator('#drive-sync').bounding_box()['y'] < 700)
        T.v(n + 'el ícono de Google es pequeño', pg.locator('#drive-sync .cs-ic').bounding_box()['width'] <= 26)
        cu = pg.locator('[data-cx="Copia en tu cuenta de Lana Rosa"] .cx-ir')
        if cu.count(): cu.click(); T.v(n + 'la copia en la cuenta lleva a Copias y el foco no cae en «Borrar»', pg.locator('#agenda-descargar').is_visible() and pg.evaluate("document.activeElement.id") == 'cfg-b-copias')
        pg.evaluate("window.lrAgendaConfig.cerrar()"); pg.evaluate("document.getElementById('mc-boton').click()"); pg.get_by_text('Copias y Google').click(); pg.wait_for_timeout(300)
        T.v(n + '«Copias y Google» del menú abre las copias', pg.locator('#agenda-descargar').is_visible() and pg.locator('#agenda-descargar').bounding_box()['y'] < 700)
        T.v(n + 'sin emoji de color en los renglones y sin errores', pg.locator('.cfg-ic img').count() == 6 and not pg.errs, (pg.locator('.cfg-ic img').count(), pg.errs[:2])); c.close()
    c = ctx_(b, 390); pg = abrir(c, '', 2200, config=False); pg.evaluate("window.lrAgendaConfig.abrir(false,'copias')")
    with pg.expect_download() as d: pg.click('#agenda-descargar')
    T.v('la copia baja con lo escrito', 'Eva' in open(d.value.path()).read())
    pg.evaluate("['nube-activar','nube-borrar'].forEach(i=>document.getElementById(i).hidden=false)")
    y = [pg.locator('#' + i).bounding_box()['y'] for i in ('agenda-descargar', 'nube-activar', 'agenda-cargar', 'agenda-excel', 'agenda-ics', 'nube-borrar')]
    T.v('«Borrar mi copia en la nube» va de último, lejos de Guardar y Cargar', y == sorted(y) and y[5] - y[4] > 60, y)
    pg.evaluate("document.getElementById('nube-activar').hidden=true"); T.v('sin el botón de la cuenta tampoco sale su explicación', pg.get_by_text('Opcional y gratis: la vuelves').is_hidden())
    pg.evaluate("window.__si=false; window.__preg=[]; window.confirm=t=>{window.__preg.push(t); return window.__si}")
    pg.click('#cfg-b-borrar'); pg.click('#agenda-borrar'); pg.wait_for_timeout(400)
    T.v('«Borrar lo escrito» pregunta antes y con «Cancelar» no borra nada', pg.evaluate("window.__preg.length") >= 1 and 'Eva' in (pg.evaluate("localStorage.getItem('rosinaAgenda')") or ''))
    pg.evaluate("window.__si=true"); pg.click('#agenda-borrar'); pg.wait_for_timeout(400)
    T.v('y con «Aceptar» (ya con copia guardada) sí borra', 'Eva' not in (pg.evaluate("localStorage.getItem('rosinaAgenda')") or '')); c.close()
    for q, card in (('calendario', '#calendario-sync'), ('drive', '#drive-sync')):
        c = ctx_(b, 390); pg = abrir(c, '', 300, config=False); pg.goto(BASE + '/agenda-rosina.html?%s=cancelado' % q); pg.wait_for_timeout(2500)
        T.v('al volver de Google (%s) queda abierta su tarjeta' % q, pg.locator(card).is_visible() and pg.locator('.calendario-sync:visible').count() == 1); c.close()
    for idi, tx in (('en', ['Backups of my planner', 'Print', 'Back to my planner']), ('pt', ['Cópias da minha agenda', 'Ajuda e privacidade', 'Voltar à minha agenda'])):
        c = ctx_(b, 390, idi); pg = abrir(c, '', 2200, config=False); pg.evaluate("window.lrAgendaConfig.abrir()"); pg.wait_for_timeout(500); x = pg.inner_text('#agenda-config')
        T.v(idi + ': renglones traducidos', all(s in x for s in tx) and 'Volver a mi' not in x, x[-200:]); c.close()
T.fin()
