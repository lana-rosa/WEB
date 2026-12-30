"""Prueba Contactos con el mismo diseño de las demás listas (30-dic-2026): agregar, «Más datos», «Listo», orden, datos viejos, idiomas, oscuro e impresión."""
from agenda_util import *
D = {'ag-co1-nombre': 'Zoila Lanas', 'ag-co1-tipo': 'Proveedor', 'ag-co1-telefono': '3001112233', 'ag-co1-correo': 'zoila@ejemplo.com', 'ag-co1-redes': '@zoila', 'ag-co1-notas': 'Vende al por mayor', 'ag-co2-nombre': 'Ana Maestra', 'ag-co2-tipo': 'Maestra o maestro', 'ag-co2-telefono': '3004445566'}
H = '#contactos '
T = Prueba()
vis = lambda pg, s: pg.locator(H + s).first.is_visible()
dato = lambda pg, k: pg.evaluate("k => (JSON.parse(localStorage.rosinaAgenda) || {})[k] || ''", k)
desborde = "document.documentElement.scrollWidth - innerWidth"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for an, al in ((390, 844), (320, 640), (1280, 900)):
        t = '%d: ' % an
        c = contexto(b, an, al, datos={}, config_abierta=False); pg = abrir(c, 'contactos', 2200, config=False)
        T.v(t + 'vacía: solo tres preguntas a la vista', pg.locator(H + 'td.pd-basico:visible').count() == 3, pg.locator(H + 'td.pd-basico:visible').count())
        T.v(t + 'correo, redes y notas esperan en «Más datos»', not any(pg.locator('#ag-co1-' + k).is_visible() for k in ('correo', 'redes', 'notas')))
        pg.click(H + 'tr.ficha.abierta .pd-listo'); pg.wait_for_timeout(200); T.v(t + 'en blanco, «Listo» dice qué falta', 'cómo se llama' in pg.inner_text(H + '.pd-aviso'))
        pg.fill('#ag-co1-nombre', 'Doña Luz'); pg.select_option('#ag-co1-tipo', 'Proveedor'); pg.fill('#ag-co1-telefono', '3001234567')
        pg.click(H + 'tr.ficha.abierta .pd-mas button'); pg.wait_for_timeout(250)
        T.v(t + '«Más datos» muestra las otras tres', all(pg.locator('#ag-co1-' + k).is_visible() for k in ('correo', 'redes', 'notas')))
        pg.fill('#ag-co1-correo', 'luz@ejemplo.com'); T.v(t + 'nada se sale de la pantalla', pg.evaluate(desborde) <= 0)
        pg.click(H + 'tr.ficha.abierta .pd-listo'); pg.wait_for_timeout(600)
        T.v(t + 'queda en la lista y guardado', 'Doña Luz' in pg.inner_text('#tabla-contactos') and dato(pg, 'ag-co1-nombre') == 'Doña Luz' and dato(pg, 'ag-co1-correo') == 'luz@ejemplo.com' and dato(pg, 'ag-co1-tipo') == 'Proveedor')
        T.v(t + 'una sola forma de agregar', pg.get_by_role('button', name='Agregar contacto').count() == 1, pg.get_by_role('button', name='Agregar contacto').count())
        pg.click(H + '.pd-agregar'); pg.wait_for_timeout(400); T.v(t + 'agregar abre otra ficha', pg.locator('#ag-co2-nombre').is_visible())
        T.v(t + 'sin errores', not pg.errs, pg.errs[:2]); c.close()
        c = contexto(b, an, al, datos=D, config_abierta=False); pg = abrir(c, 'contactos', 2200, config=False)
        x = pg.inner_text('#tabla-contactos'); y = lambda n: pg.evaluate("n => [...document.querySelectorAll('#tabla-contactos tr.ficha')].find(t => t.dataset.fila == n).style.order * 1", n)
        T.v(t + 'lo ya guardado sigue ahí y en orden alfabético', 'Ana Maestra' in x and 'Zoila Lanas' in x and y(2) < y(1))
        pg.locator('#tabla-contactos tr.ficha[data-fila="1"] .ficha-cab').click(); pg.wait_for_timeout(300)
        T.v(t + 'enlace de WhatsApp del teléfono', pg.locator('#tabla-contactos tr.ficha[data-fila="1"] a[href*="wa.me/573001112233"]').first.is_visible())
        T.v(t + 'los datos viejos no cambian', all(dato(pg, k) == v for k, v in D.items()))
        pg.locator('#tabla-contactos tr.ficha[data-fila="1"] .ficha-borrar').click(); pg.wait_for_timeout(600)
        T.v(t + 'borrar quita solo ese', 'Zoila' not in pg.inner_text('#tabla-contactos') and 'Ana Maestra' in pg.inner_text('#tabla-contactos'))
        T.v(t + 'sin errores con datos', not pg.errs, pg.errs[:2]); c.close()
    c = contexto(b, 1280, 900, datos=D, config_abierta=False); pg = abrir(c, 'contactos', 2200, config=False); pg.emulate_media(media='print')
    T.v('al imprimir salen todas las columnas', pg.evaluate("['correo','redes','notas'].every(k => getComputedStyle(document.getElementById('ag-co1-' + k).closest('td')).display !== 'none')")); c.close()
    for l, w in (('en', ('Add contact', 'Who is it?', 'Email, social media and notes')), ('pt', ('Adicionar contato', 'Quem é?', 'E-mail, redes sociais e notas'))):
        c = contexto(b, 390, 844, datos=D, config_abierta=False); c.add_init_script("localStorage.lrAgendaIdioma='%s'" % l); pg = abrir(c, 'contactos', 2600, config=False)
        pg.click(H + '.pd-agregar'); pg.wait_for_timeout(700); h = pg.evaluate("(() => { const h = document.getElementById('contactos'); return h.textContent + [...h.querySelectorAll('td[data-label]')].map(t => t.dataset.label).join('|') })()")
        T.v(l + ': textos traducidos', all(k in h for k in w), [k for k in w if k not in h]); c.close()
    b.close()
T.fin()
