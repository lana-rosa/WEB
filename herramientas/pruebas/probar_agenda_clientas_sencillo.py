"""Mis clientas sencilla (26-dic-2026): lista alfabética, dos casillas, «Más datos» y «Listo»; el aviso de datos delicados sigue igual.
   Uso: con un servidor en la raíz (python3 -m http.server 8765), python3 herramientas/pruebas/probar_agenda_clientas_sencillo.py"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from agenda_util import *
T = Prueba()
D = {'ag-cl1-nombre': 'María', 'ag-cl1-whatsapp': '300 123 4567', 'ag-cl1-cumpleanos': '5 de enero', 'ag-cl2-nombre': 'ángela', 'ag-cl3-nombre': 'Luz', 'ag-cl3-notas': 'Prefiere turquesa',
     '_clientaPerfil': {'c1': {'gusta': 'Lila'}, 'c3': {'gusta': 'Verde'}}, 'ag-p1-cliente': 'María', 'ag-p1-pedido': 'Osito', 'ag-p1-estado': 'En proceso', 'ag-p1-totalcompra': '$85.000'}
LISTA = "[...document.querySelectorAll('#tabla-clientas tr.ficha')].filter(t => t.offsetParent).map(t => [t.getBoundingClientRect(), t]).sort((a,b) => a[0].top - b[0].top || a[0].left - b[0].left).map(x => x[1].querySelector('.ficha-titulo').textContent)"
CASILLAS = "n => [...document.querySelectorAll('#tabla-clientas tr[data-fila=\"'+n+'\"] [data-guardar]')].filter(e => e.offsetParent).map(e => e.id.split('-').pop())"
def datos(pg): return json.loads(pg.evaluate("localStorage.getItem('rosinaAgenda')"))
fila = lambda n: '#tabla-clientas tr[data-fila="%d"] ' % n
H = '#mis-clientas '
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    for w, h in ((390, 844), (1280, 800)):
        t = '%d: ' % w
        pg = abrir(contexto(b, w, h, datos=D, config_abierta=False), 'mis-clientas', 1500, config=False)
        T.v(t + 'la lista sale en orden alfabético', pg.evaluate(LISTA) == ['ángela', 'Luz', 'María'], pg.evaluate(LISTA))
        ys = pg.evaluate("['.sub-pestanas','.pd-agregar','#tabla-clientas'].map(s => document.querySelector('#mis-clientas ' + s).getBoundingClientRect().top)"); T.v(t + 'arriba las pestañas, luego «Agregar clienta» y la lista', ys == sorted(ys), ys)
        T.v(t + 'las dos pestañas caben en un renglón', pg.evaluate("new Set([...document.querySelectorAll('#mis-clientas .sub-pestana')].map(e => e.getBoundingClientRect().top)).size") == 1)
        pg.click(H + '.pd-agregar'); pg.wait_for_timeout(500)
        T.v(t + 'una clienta nueva pide solo nombre y WhatsApp, y sale de primera', pg.evaluate(CASILLAS, 4) == ['nombre', 'whatsapp'] and pg.evaluate(LISTA)[0] == 'Clienta nueva', [pg.evaluate(CASILLAS, 4), pg.evaluate(LISTA)])
        pg.evaluate("document.querySelector('#mis-clientas .pd-agregar').click()"); pg.wait_for_timeout(400); T.v(t + 'tocar «Agregar» dos veces no deja fichas repetidas', pg.evaluate(LISTA).count('Clienta nueva') == 1, pg.evaluate(LISTA))
        pg.click(H + 'tr.abierta .pd-listo'); pg.wait_for_timeout(400); T.v(t + '«Listo» sin escribir no deja nada guardado', pg.evaluate(LISTA) == ['ángela', 'Luz', 'María'] and not datos(pg).get('ag-cl4-desde'), [pg.evaluate(LISTA), datos(pg).get('ag-cl4-desde')])
        pg.click(H + '.pd-agregar'); pg.wait_for_timeout(400); pg.fill('#ag-cl4-nombre', 'Berta'); pg.fill('#ag-cl4-whatsapp', '3105550000'); pg.wait_for_timeout(500)
        T.v(t + 'mientras se escribe la ficha no cambia de sitio', pg.evaluate(LISTA)[0] == 'Berta')
        T.v(t + 'el WhatsApp trae su enlace a la vista', pg.locator(fila(4) + '.wa-link').is_visible())
        pg.click(fila(4) + '.pd-listo'); pg.wait_for_timeout(500)
        d = datos(pg); T.v(t + '«Listo» cierra, avisa y la acomoda; se guarda con «desde» de hoy', pg.evaluate(LISTA) == ['ángela', 'Berta', 'Luz', 'María'] and pg.inner_text(H + '.pd-aviso') == 'Clienta guardada.' and d['ag-cl4-nombre'] == 'Berta' and bool(d.get('ag-cl4-desde')), pg.evaluate(LISTA))
        pg.click(fila(1) + '.ficha-cab'); pg.wait_for_timeout(500); T.v(t + 'al abrir, el historial y las medidas están guardados tras «Más datos»', not pg.locator(fila(1) + 'td.cl-historial').is_visible() and not pg.locator(fila(1) + 'td.cl-perfil').is_visible())
        pg.click(fila(1) + '.pd-mas button'); pg.wait_for_timeout(300); T.v(t + 'y salen al tocarlo, con cumpleaños, notas y Google Calendar', all(pg.locator(fila(1) + s).is_visible() for s in ('td.cl-historial', 'td.cl-perfil', '#ag-cl1-cumpleanos', '#ag-cl1-notas', '.boton-cal')) and '85.000' in pg.inner_text(fila(1) + 'td.cl-historial'))
        pg.click(fila(1) + '.cl-p-sum'); pg.wait_for_timeout(200); pg.click('#cl-p-1-alergias'); pg.wait_for_timeout(500)
        T.v(t + 'el aviso de datos delicados sigue saliendo antes de guardar', pg.get_by_text('Datos delicados de tus clientas').first.is_visible()); pg.get_by_role('button', name='Ahora no').first.click(); pg.wait_for_timeout(300)
        T.v(t + 'y con «Ahora no» no se guarda', 'alergias' not in datos(pg)['_clientaPerfil']['c1'])
        T.v(t + 'sin desplazamiento horizontal', pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"))
        pg.click(fila(1) + '.ficha-borrar'); pg.wait_for_timeout(600); d = datos(pg)
        T.v(t + 'borrar quita solo a esa clienta y sus gustos no pasan a otra', pg.evaluate(LISTA) == ['ángela', 'Berta', 'Luz'] and d['_clientaPerfil'] == {'c2': {'gusta': 'Verde'}} and pg.input_value('#ag-cl2-nombre') == 'Luz', [pg.evaluate(LISTA), d['_clientaPerfil']])
        pg.click('#buscar-lupa'); pg.fill('#buscar-agenda', 'turquesa'); pg.wait_for_timeout(500); pg.click('.bus-res >> nth=0'); pg.wait_for_timeout(700)
        T.v(t + 'el buscador abre «Más datos» si el resultado está ahí', pg.locator('#ag-cl2-notas').is_visible())
        T.v(t + 'sin errores', not pg.errs, pg.errs[:2]); pg.context.close()
    pg = abrir(contexto(b, 390, 844, config_abierta=False), 'mis-clientas', 1200, config=False); pg.click(H + '.pd-listo')
    T.v('agenda nueva: «Listo» vacío explica qué falta', pg.inner_text(H + '.pd-aviso') == 'Escribe cómo se llama.'); b.close()
T.fin()
