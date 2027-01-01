"""«Más datos» en las hojas sencillas: títulos de 16 px, «Añadir a Google Calendar» dentro de su botón casillas con el mismo recuadro de las de arriba y flecha de la lista de hojas visible en modo oscuro (30-dic-2026)."""
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from agenda_util import *
T = Prueba()
D = {'ag-cl1-nombre': 'Ana', 'ag-pd1-cliente': 'Ana', 'ag-pd1-pedido': 'Oso', 'ag-p1-cliente': 'Ana', 'ag-f1-proyecto': 'Manta', 'ag-ct1-producto': 'Oso', 'ag-fe1-ocasion': 'Cumpleaños', 'ag-fe1-para': 'Mamá', 'ag-cl1-notas': 'Le gustan los colores pastel, los bolsos grandes y las entregas por la mañana, siempre con una nota escrita a mano.'}
H = ['mis-clientas', 'control-pedidos', 'contactos', 'proyectos-fila', 'fechas-especiales', 'catalogo-precios', 'inventario-lanas', 'lista-compras', 'mis-agujas', 'coleccion-patrones']
J = """h => { const t = document.querySelector('#' + h + ' tr.ficha.abierta'); if (!t) return null;
  const v = [...t.querySelectorAll('td[data-label]')].filter(d => d.checkVisibility() && !d.matches('.ficha-cab-td, .celda-check') && getComputedStyle(d, '::before').display !== 'none' && !/^(none|"")$/.test(getComputedStyle(d, '::before').content));
  const b = [...t.querySelectorAll('.boton-cal')].filter(e => e.checkVisibility());
  const caj = [...t.querySelectorAll('td[data-label]:not(.pd-basico) > textarea, td[data-label]:not(.pd-basico) > select')].filter(e => e.checkVisibility());
  const sinCaja = caj.filter(e => { const s = getComputedStyle(e), saldo = e.closest('td').dataset.col === 'saldo' || e.readOnly === true; return e.offsetHeight < 49.5 || ['Top', 'Right', 'Bottom', 'Left'].some(x => parseFloat(s['border' + x + 'Width']) < 1) || saldo !== (s.borderTopColor === 'rgba(0, 0, 0, 0)') || (e.matches('.fc-campo') && parseFloat(s.paddingRight) < 50) || e.scrollHeight > e.clientHeight + 2; }).map(e => e.closest('td').dataset.col);
  return { caj: caj.length, sinCaja, n: v.length, malos: v.filter(d => { const s = getComputedStyle(d, '::before'); return parseFloat(s.fontSize) < 15.5 || s.textTransform !== 'none'; }).map(d => d.dataset.col),
    cal: b.length, lejos: b.filter(e => innerWidth > 1000 && e.getBoundingClientRect().left - t.getBoundingClientRect().left > 40).length, mal: b.filter(e => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().height < 43.5).map(e => [e.clientWidth, e.scrollWidth, e.offsetHeight]) } }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for w in (320, 390, 768, 1280):
        c = contexto(b, w, 900, datos=D, config_abierta=False); pg = abrir(c, H[0], 1800, config=False); cal = cajas = 0
        for h in H:
            n = '%d px, %s: ' % (w, h); pg.evaluate("h=>lrIrAHoja(h)", h); pg.wait_for_timeout(350)
            if h == 'mis-agujas' and pg.locator('#ag-fechas-ver').is_visible(): pg.click('#ag-fechas-ver'); pg.wait_for_timeout(300)   # esa lista empieza plegada
            if not pg.locator('#%s tr.ficha.abierta' % h).count() or not pg.locator('#%s tr.ficha.abierta' % h).first.is_visible():
                ag = pg.locator('#%s .pd-agregar' % h)
                if ag.count() and ag.first.is_visible(): ag.first.click(); pg.wait_for_timeout(300)
            m = pg.locator('#%s tr.ficha.abierta .pd-mas button' % h)
            if m.count(): m.first.click(); pg.wait_for_timeout(200)
            r = pg.evaluate(J, h); T.v(n + 'los títulos se leen bien', r and r['n'] >= 2 and not r['malos'], r)
            if r: cajas += r['caj']; T.v(n + 'las casillas de «Más datos» llevan recuadro completo y su texto cabe', not r['sinCaja'], r['sinCaja'])
            if r: cal += r['cal']; T.v(n + 'el botón de Google Calendar contiene su texto', not r['mal'] and not r['lejos'], r)
            T.v(n + 'nada se sale', pg.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        T.v('%d px: se midió el botón de Google en varias hojas y sin errores' % w, cal >= 3 and cajas >= 25 and not pg.errs, (cal, cajas, pg.errs[:2])); c.close()
    for modo, tono in (('oscuro', '%23EEE8EB'), ('claro', '%233b2a30')):
        c = contexto(b, 390, 844, datos=D, config_abierta=False); c.add_init_script("localStorage.lrAgendaModo='%s'" % modo); pg = abrir(c, 'mis-clientas', 1800, config=False); x = pg.evaluate("getComputedStyle(document.querySelector('.selector-hoja select')).backgroundImage"); T.v(modo + ': la flecha de la lista contrasta', tono.lower() in x.lower(), x[:260]); c.close()
    b.close()
T.fin()
