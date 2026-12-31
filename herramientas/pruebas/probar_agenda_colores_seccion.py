"""Un color por sección (31-dic-2026). Uso: python3 probar_agenda_colores_seccion.py [390|1280]
Comprueba: cada sección tiene su color en menú, banda, título y botones; los pares de letra y fondo llegan a 4,5:1 (claro y oscuro); no quedan
rosados de Inicio dentro de otras secciones; quien eligió un color propio lo ve en todas; y ningún css de la agenda vuelve a escribir un rosado fijo."""
import re, sys, os
from agenda_util import *
W = int(sys.argv[1]) if len(sys.argv) > 1 else 390
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
FG = {'claro': ['#C81B6D', '#B0440F', '#0B6F64', '#6438B0', '#8A5300'], 'oscuro': [None, '#F7B48F', '#7FDCCF', '#C3A9F5', '#F2CE6B']}
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def lum(c):
    v = [x / 255 for x in c]; v = [x / 12.92 if x <= .03928 else ((x + .055) / 1.055) ** 2.4 for x in v]; return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]
def con(a, b): a, b = sorted((lum(a), lum(b)), reverse=True); return (a + .05) / (b + .05)
def num(s): return tuple(int(float(x)) for x in re.findall(r'[\d.]+', s)[:3])
T = Prueba()
for f in 'fichas diseno panel editorial frambuesa panel-vida movil tarjetas'.split():
    t = re.sub(r'/\*.*?\*/', '', open('%s/css/agenda-%s.css' % (RAIZ, f)).read(), flags=re.S)
    malos = [m[1].strip()[:60] for m in re.finditer(r'([^{}]*)\{([^{}]*)\}', t) if re.search(r'(?<!, )#(C81B6D|A8155A|F5C2DB|F7C6DE)\b', re.sub(r'--[\w-]+:[^;]*', '', m[2]), re.I) and re.search('#agenda|hoja|vs-|pd-', m[1]) and not re.search(r'\.k1|\.mal', m[1])]   # k1: tarjeta de Inicio; mal: aviso
    T.v('%s: sin rosado fijo dentro de la agenda' % f, not malos, malos[:4])
LEE = """async i => { document.querySelectorAll('.pestana')[i].click(); await new Promise(r => setTimeout(r, 350)); const z = document.getElementById('agenda'), c = e => e && getComputedStyle(e), p = document.querySelectorAll('.pestana')[i];
  const vb = c(z.querySelector('.vs-cab')), vt = c(z.querySelector('.vs-cab h2')), vh = c(z.querySelector('.vs-hoja')), s = n => c(z).getPropertyValue(n).trim();
  return { sec: z.dataset.sec, fg: s('--sec-fg'), bg: s('--sec-bg'), suave: s('--sec-suave'), boton: s('--sec-boton'), rosa: s('--rosa-boton'), pf: c(p).getPropertyValue('--p-fg').trim(), pb: c(p).backgroundColor,
    banda: i && vb.backgroundColor, tit: i && vt.color, hoja: i && vh.backgroundColor }; }"""
ROSAS = """() => { const m = new Set(); document.querySelectorAll('.hoja-agenda.abierta *').forEach(e => { if (!e.offsetParent || e.closest('svg, .fin-leg, .dib-barra, .prenda-svg')) return; const s = getComputedStyle(e);
  for (const k of ['color', 'backgroundColor', 'borderTopColor']) if (/rgb\\((200, 27, 109|224, 30, 121|231, 78, 150|251, 228, 239|254, 242, 247|245, 194, 219|242, 143, 192|168, 21, 90)\\)/.test(s[k]) && !(k === 'borderTopColor' && s.borderTopWidth === '0px')) m.add(k + ' ' + e.tagName + '.' + e.className); }); return [...m]; }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for modo in ('claro', 'oscuro'):
        c = contexto(b, W, 844, datos={'ag-duena': 'Ana'}, config_abierta=False); c.add_init_script("localStorage.setItem('lrAgendaModo','%s')" % modo); pg = abrir(c, '', 1500, config=False); vistos = set()
        for i in range(5):
            r = pg.evaluate(LEE, i); pg.wait_for_timeout(120); n = '%s sección %d: ' % (modo, i); fg = FG[modo][i]
            T.v(n + 'marca y color', r['sec'] == str(i) and (not fg or r['fg'].upper() == fg) and r['fg'] not in vistos, r); vistos.add(r['fg'])
            T.v(n + 'el menú usa el mismo color', r['pf'].upper() == r['fg'].upper() or i == 0, r)
            for q in ('bg', 'suave'): T.v(n + 'letra sobre ' + q + ' ≥ 4,5', con(rgb(r['fg']), rgb(r[q])) >= 4.5, con(rgb(r['fg']), rgb(r[q])))
            T.v(n + 'letra blanca del botón ≥ 4,5', con((255, 255, 255), rgb(r['boton'])) >= 4.5, r['boton'])
            if i: T.v(n + 'banda, título y tarjetas', num(r['banda']) == rgb(r['bg']) and num(r['tit']) == rgb(r['fg']) and num(r['hoja']) == rgb(r['suave']), r)
        if modo == 'claro':
            for h in pg.evaluate("[...document.querySelectorAll('.hoja-agenda[id]')].map(e => e.id)"):
                pg.evaluate("h => window.lrIrAHoja(h)", h); pg.wait_for_timeout(200)
                if pg.evaluate("document.getElementById('agenda').dataset.sec") != '0': q = pg.evaluate(ROSAS); T.v(h + ': sin rosados de Inicio', not q, q[:5])
                T.v(h + ': no se corre de lado', pg.evaluate("document.documentElement.scrollWidth <= innerWidth"))
        T.v(modo + ': sin errores', not pg.errs, pg.errs[:2]); c.close()
    # color propio
    c = contexto(b, W, 844, config_abierta=False); c.add_init_script("localStorage.setItem('lrAgendaModo','claro')"); pg = abrir(c, '', 1200, config=False)
    pg.evaluate("window.lrAgendaConfig.abrir(true)"); pg.click('#ac-rueda', position={'x': 30, 'y': 60}); pg.wait_for_timeout(200); pg.evaluate("window.lrAgendaConfig.cerrar()")
    propio = pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--rosa-texto').trim()")
    for i in range(5): r = pg.evaluate(LEE, i); T.v('color propio en la sección %d' % i, r['fg'] == propio and r['pf'] == propio, (propio, r))
    pg.evaluate("window.lrAgendaConfig.abrir(true)"); T.v('el botón dice «Volver a los colores de la agenda»', 'Volver a los colores de la agenda' in pg.inner_text('#ac-reset')); pg.click('#ac-reset'); pg.evaluate("window.lrAgendaConfig.cerrar()")
    T.v('al volver, cada sección recupera su color', [pg.evaluate(LEE, i)['fg'].upper() for i in range(5)] == FG['claro'])
    b.close()
T.fin()
