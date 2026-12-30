"""«Gastos fijos, tarjetas y deudas» más corta (30-dic-2026): listas a la vista y formularios al tocar «Agregar…»."""
from agenda_util import *
import json
T = Prueba()
D = {'ag-duena': 'Sara', '_fin': {'movs': [], 'fijos': [{'id': 'a', 'n': 'Internet del taller', 'v': 70000, 'dia': 28, 't': 'g', 'c': 'Servicios', 'm': '', 'activo': True, 'desde': '2026-12', 'saltados': []}], 'deudas': [{'id': 'd', 'n': 'Máquina', 'cuota': 120000, 'cuotas': 12, 'pagadas': 4, 'dia': 10}], 'tarjetas': [{'id': 't', 'n': 'Visa', 'cupo': 2000000, 'saldo0': 300000, 'corte': 15, 'pago': 2}]}}
PAN = ('#ff-panel', '#fd-panel', '#ft-panel')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for ancho in (320, 390, 1280):
        n = '%d px: ' % ancho; fin = lambda: json.loads(pg.evaluate("localStorage.getItem('rosinaAgenda')"))['_fin']
        pg = abrir(contexto(b, ancho, 844, datos={'ag-duena': 'Sara'}, config_abierta=False), 'fin-fijos', 2200, config=False)
        alto = pg.evaluate("document.getElementById('fin-fijos').offsetHeight"); T.v(n + 'vacía mide menos de 1,6 pantallas', alto < 1.6 * 844, alto)
        T.v(n + 'vacía: tres botones y ningún formulario ni resumen en cero', all(pg.is_visible(x) for x in ('#ff-abrir', '#fd-abrir', '#ft-abrir')) and not any(pg.is_visible(x) for x in PAN + ('#ff-resumen', '#ft-resumen', '#ff-notas')))
        pg.click('#ff-notas-btn'); T.v(n + 'las explicaciones se abren con su botón', pg.is_visible('#ff-notas') and pg.locator('#ff-notas .tip-agenda').count() == 2); pg.click('#ff-notas-btn')
        pg.emulate_media(media='print'); T.v(n + 'al imprimir salen las explicaciones y no los formularios', pg.is_visible('#ff-notas') and not any(pg.is_visible(x) for x in PAN)); pg.emulate_media(media='screen'); pg.wait_for_timeout(200); pg.close()
        pg = abrir(contexto(b, ancho, 844, datos=D, config_abierta=False), 'fin-fijos', 2200, config=False); pg.on('dialog', lambda d: d.accept())
        T.v(n + 'con datos: se ven el resumen y las tres listas; con una tarjeta no se repite su resumen', pg.is_visible('#ff-resumen') and 'Internet' in pg.inner_text('#ff-lista') and 'Máquina' in pg.inner_text('#fd-lista') and 'Visa' in pg.inner_text('#ft-lista') and not pg.is_visible('#ft-resumen'))
        pg.click('#ff-abrir'); T.v(n + 'abrir: sale el formulario, se esconde el botón y el cursor queda en la primera casilla', pg.is_visible('#ff-panel') and not pg.is_visible('#ff-abrir') and pg.evaluate("document.activeElement.id") == 'ff-n')
        pg.click('#ff-guardar'); T.v(n + 'sin datos avisa y sigue abierto', pg.is_visible('#ff-panel') and 'Escribe' in pg.inner_text('#ff-msg'))
        pg.click('#ff-cancelar'); T.v(n + 'cancelar cierra sin guardar', not pg.is_visible('#ff-panel') and pg.is_visible('#ff-abrir') and len(fin()['fijos']) == 1)
        pg.click('#ff-abrir'); pg.fill('#ff-n', 'Arriendo'); pg.fill('#ff-v', '500000'); pg.fill('#ff-dia', '28'); pg.click('#ff-guardar'); pg.wait_for_timeout(400)
        T.v(n + 'guardar: queda en la lista, se cierra y avisa', len(fin()['fijos']) == 2 and 'Arriendo' in pg.inner_text('#ff-lista') and not pg.is_visible('#ff-panel') and 'Listo' in pg.inner_text('#ff-msg'))
        pg.click('#ff-lista [data-acc=editar][data-id=a]'); T.v(n + 'editar un pago abre con sus datos', pg.is_visible('#ff-panel') and pg.input_value('#ff-n') == 'Internet del taller' and pg.inner_text('#ff-guardar') == 'Guardar cambios')
        pg.fill('#ff-v', '80000'); pg.click('#ff-guardar'); pg.wait_for_timeout(300); f = fin()['fijos']; T.v(n + 'y guarda el cambio sin duplicar', len(f) == 2 and f[0]['v'] == 80000 and f[0]['id'] == 'a')
        pg.click('#fd-lista [data-acc=editar]'); ok = pg.is_visible('#fd-panel') and pg.input_value('#fd-n') == 'Máquina'; pg.click('#fd-cancelar'); T.v(n + 'editar una deuda', ok and fin()['deudas'][0]['pagadas'] == 4)
        pg.click('#fd-lista [data-acc=pagar]'); pg.wait_for_timeout(300); T.v(n + '«Pagué la cuota» sigue igual', fin()['deudas'][0]['pagadas'] == 5 and 'Cuota anotada' in pg.inner_text('#fd-msg'))
        pg.click('#ft-abrir'); ok = 'Nunca escribas el número' in pg.inner_text('#ft-panel'); pg.fill('#ft-n', 'Éxito'); pg.fill('#ft-cupo', '1000000'); pg.click('#ft-guardar'); pg.wait_for_timeout(300)
        T.v(n + 'agregar tarjeta: avisa no escribir el número, guarda y con dos sale el resumen', ok and len(fin()['tarjetas']) == 2 and pg.is_visible('#ft-resumen'))
        pg.click('#ff-abrir'); pg.click('#fin-fijos .amb-sw button[data-amb=p]'); pg.wait_for_timeout(300); T.v(n + 'al pasar a «Personal» se cierran los formularios', not any(pg.is_visible(x) for x in PAN))
        T.v(n + 'sin errores ni desbordes', not pg.errs and pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), pg.errs[:2]); pg.close()
    b.close()
T.fin()
