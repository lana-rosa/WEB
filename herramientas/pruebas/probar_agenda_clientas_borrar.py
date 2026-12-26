"""Al eliminar una clienta se borran también sus medidas, alergias y notas (12-dic-2026, chat 1; promesa de la política 6.2).
La prueba lee la agenda COMPLETA por `lrDibStore` (completos y serializar), como lo hacen las copias, la cuenta y Drive.
Uso: /usr/bin/python3 probar_agenda_clientas_borrar.py (con el sitio en LR_BASE o http://localhost:8765)"""
import json
from agenda_util import *
DATOS = {'ag-duena': 'Sara', 'ag-cl1-nombre': 'Ana Gómez', 'ag-cl2-nombre': 'Beto Ruiz', 'ag-cl3-nombre': 'Carla Paz',
         '_clientaPerfil': {'c1': {'busto': '92', 'alergias': 'lana de oveja', 'notas': 'nota de Ana'},
                            'c2': {'busto': '100', 'alergias': 'acrílico', 'notas': 'nota de Beto'},
                            'c3': {'cintura': '70', 'alergias': 'mohair', 'notas': 'nota de Carla'}}}
T = Prueba()
COMPLETA = "window.lrDibStore.completos(JSON.parse(localStorage.getItem('rosinaAgenda')))"
def borrar(pg, fila):
    pg.evaluate("document.querySelectorAll('#tabla-clientas tr.ficha .ficha-cab').forEach(b => { if (b.getAttribute('aria-expanded') === 'true') b.click(); })"); pg.wait_for_timeout(300)
    pg.click('#tabla-clientas tr.ficha[data-fila="%d"] .ficha-cab' % fila); pg.wait_for_timeout(300); pg.click('#tabla-clientas tr.abierta .pd-mas button')
    pg.click('#tabla-clientas tr.abierta .ficha-borrar'); pg.wait_for_timeout(1500)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    pg = abrir(contexto(b, 1280, 1000, datos=DATOS, config_abierta=False), 'mis-clientas', 2300, config=False)
    T.v('lrDibStore está cargado', pg.evaluate("!!window.lrDibStore && typeof window.lrDibStore.completos === 'function'"))
    borrar(pg, 2)   # se borra a Beto (renglón del medio)
    d = pg.evaluate(COMPLETA)
    copia = pg.evaluate("(async () => window.lrDibStore.serializar(await " + COMPLETA + "))()")
    T.v('Beto ya no está en la agenda completa', 'Beto' not in copia and d['ag-cl2-nombre'] == 'Carla Paz', d.get('ag-cl2-nombre'))
    T.v('sus medidas, alergia y nota no quedan en ninguna parte de la copia', 'acrílico' not in copia and 'nota de Beto' not in copia and '"100"' not in copia)
    T.v('Carla subió al renglón 2 con SUS datos (no con los de Beto)', d['_clientaPerfil'].get('c2') == DATOS['_clientaPerfil']['c3'], d['_clientaPerfil'])
    T.v('Ana conserva los suyos y no queda un renglón 3 huérfano', d['_clientaPerfil'].get('c1') == DATOS['_clientaPerfil']['c1'] and 'c3' not in d['_clientaPerfil'], d['_clientaPerfil'])
    pg.reload(); pg.wait_for_timeout(2300)
    d2 = pg.evaluate(COMPLETA)
    T.v('al recargar sigue igual', d2['_clientaPerfil'] == d['_clientaPerfil'] and d2['ag-cl2-nombre'] == 'Carla Paz')
    borrar(pg, 1)   # se borra a Ana
    copia = pg.evaluate("(async () => window.lrDibStore.serializar(await " + COMPLETA + "))()"); d = pg.evaluate(COMPLETA)
    T.v('al borrar a Ana desaparecen sus datos y Carla queda en el renglón 1 con los suyos', 'lana de oveja' not in copia and 'nota de Ana' not in copia and d['ag-cl1-nombre'] == 'Carla Paz' and d['_clientaPerfil'] == {'c1': DATOS['_clientaPerfil']['c3']}, d['_clientaPerfil'])
    borrar(pg, 1)   # se borra a la última
    copia = pg.evaluate("(async () => window.lrDibStore.serializar(await " + COMPLETA + "))()"); d = pg.evaluate(COMPLETA)
    T.v('al borrar a la última no queda ningún dato de salud en la agenda', not d['_clientaPerfil'] and 'mohair' not in copia and 'nota de Carla' not in copia, d['_clientaPerfil'])
    T.v('sin errores de JavaScript', not pg.errs, pg.errs)
    b.close()
T.fin()
