"""Aviso de datos delicados de la clienta (14-dic-2026, punto 16 de herramientas/legal/BORRADORES-FASE-1.md): antes de guardar el primer dato de salud
(una medida del cuerpo o las alergias) sale un aviso; los gustos no lo piden. Con FOTOS=/ruta/ guarda capturas. Uso: python3 probar_agenda_aviso_salud.py"""
import json, os
from agenda_util import *
T = Prueba(); FOT = os.environ.get('FOTOS', '')
DATOS = {'ag-duena': 'Sara', 'ag-cl1-nombre': 'Ana Gómez'}
g = lambda pg: json.loads(pg.evaluate("localStorage.getItem('rosinaAgenda')") or '{}').get('_clientaPerfil', {})
P = '#tabla-clientas tr.ficha[data-fila="1"] td.cl-perfil'
def abrir_perfil(ctx, espera=2300):
    pg = abrir(ctx, 'mis-clientas', espera, config=False)
    pg.evaluate("document.querySelectorAll('#tabla-clientas tr.ficha .ficha-cab').forEach(b => { if (b.getAttribute('aria-expanded') !== 'true') b.click(); }); document.querySelectorAll('#tabla-clientas tr.abierta:not(.con-mas) .pd-mas button').forEach(b => b.click())"); pg.wait_for_timeout(600)
    pg.click(P + ' summary'); pg.wait_for_timeout(300); return pg
n = lambda pg: pg.locator('.voz-aviso').count()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for ancho, alto in ((1280, 900), (390, 844)):
        tag = '%d px: ' % ancho; ctx = contexto(b, ancho, alto, datos=DATOS, config_abierta=False); pg = abrir_perfil(ctx)
        T.v(tag + 'sigue el recordatorio fijo del permiso y aún no hay aviso', 'solo si tu clienta te dio permiso' in pg.inner_text(P) and n(pg) == 0)
        pg.focus('#cl-p-1-busto'); pg.wait_for_timeout(300)
        t = pg.inner_text('.voz-aviso') if n(pg) else ''
        T.v(tag + 'al entrar a una medida sale el aviso con el texto exacto', n(pg) == 1 and all(f in t for f in ('Las medidas corporales son datos personales y las alergias o condiciones de salud son datos sensibles.', 'solicita autorización explícita y recuerda que tu clienta puede decidir no proporcionarlos.', 'Protege la información y consérvala solo durante el tiempo necesario')) and 'Datos delicados de tus clientas' in t, t[:100])
        T.v(tag + 'es ventana accesible con «Ahora no» y «Entendido»', pg.evaluate("(()=>{const d=document.querySelector('.voz-aviso');return d.getAttribute('role')==='dialog'&&[...d.querySelectorAll('button')].map(x=>x.textContent).join('|')==='Ahora no|Entendido'})()"))
        T.v(tag + 'cabe en la pantalla, sin desplazamiento horizontal', pg.evaluate("(()=>{const r=document.querySelector('.voz-aviso .mc-caja').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&document.documentElement.scrollWidth<=innerWidth})()"))
        if FOT: pg.screenshot(path=FOT + 'aviso-salud-%d.png' % ancho)
        pg.click('.voz-aviso .boton-secundario'); pg.wait_for_timeout(300)
        pg.keyboard.type('90'); pg.wait_for_timeout(700)
        T.v(tag + '«Ahora no»: se cierra, el campo queda vacío y no se guarda nada', n(pg) == 0 and pg.input_value('#cl-p-1-busto') == '', (n(pg), pg.input_value('#cl-p-1-busto')))
        if n(pg): pg.click('.voz-aviso .boton-secundario'); pg.wait_for_timeout(300)
        T.v(tag + 'nada de salud quedó guardado', 'busto' not in g(pg).get('c1', {}), g(pg))
        pg.evaluate("localStorage.removeItem('lrClientaSaludAviso')"); pg.focus('#cl-p-1-cintura'); pg.wait_for_timeout(300)
        T.v(tag + 'si no aceptó, vuelve a salir', n(pg) == 1)
        pg.click('.voz-aviso .boton-primario'); pg.wait_for_timeout(300)
        T.v(tag + '«Entendido» cierra y se recuerda en este aparato', n(pg) == 0 and pg.evaluate("localStorage.getItem('lrClientaSaludAviso')") == '1')
        pg.fill('#cl-p-1-cintura', '74'); pg.wait_for_timeout(900)
        T.v(tag + 'después de aceptar se guarda la medida', g(pg).get('c1', {}).get('cintura') == '74', g(pg))
        pg.focus('#cl-p-1-alergias'); pg.fill('#cl-p-1-gusta', 'rosado'); pg.wait_for_timeout(700)
        T.v(tag + 'ya aceptado, no vuelve a salir (alergias ni gustos)', n(pg) == 0)
        T.v(tag + 'sin errores de JavaScript', not pg.errs, pg.errs); ctx.close()
    ctx = contexto(b, 1280, 900, datos=DATOS, config_abierta=False); pg = abrir_perfil(ctx)
    pg.evaluate("(()=>{const i=document.getElementById('cl-p-1-alergias');i.value='lana';i.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg.wait_for_timeout(500)
    T.v('respaldo: un dato escrito sin pasar por el foco abre el aviso y aún no se guarda', n(pg) == 1 and 'alergias' not in g(pg).get('c1', {}), g(pg))
    pg.click('.voz-aviso .boton-primario'); pg.wait_for_timeout(700)
    T.v('respaldo: al aceptar se guarda lo escrito', g(pg).get('c1', {}).get('alergias') == 'lana', g(pg)); ctx.close()
    for idi, claves in (('en', ('Sensitive data about your clients', 'Not now', 'Got it')), ('pt', ('Dados sensíveis das suas clientes', 'Agora não', 'Entendi'))):
        ctx = contexto(b, 1280, 900, datos=DATOS, config_abierta=False); ctx.add_init_script("localStorage.setItem('lrAgendaIdioma','%s')" % idi)
        pg = abrir_perfil(ctx, 2600); pg.focus('#cl-p-1-busto'); pg.wait_for_timeout(700); t = pg.inner_text('.voz-aviso') if n(pg) else ''
        T.v('en %s el aviso sale traducido' % idi, all(c in t for c in claves) and 'datos sensibles' not in t, t[:140]); ctx.close()
    b.close()
T.fin()
