"""Gráficas con el color de su sección (1-ene-2027). Uso: python3 probar_agenda_graficas_color.py [390|1280]
Comprueba: cada gráfica usa los colores --gr-… de su sección (claro, oscuro y color propio), entra = verde y sale = rojo, las tarjetas de Inicio llevan el color de su sección,
los colores se distinguen entre sí, la leyenda coincide con el dibujo y no queda ninguno de los rosados y lilas de antes."""
import re, sys, datetime
from agenda_util import *
W = int(sys.argv[1]) if len(sys.argv) > 1 else 390
h = datetime.date.today(); f = lambda n: (h + datetime.timedelta(days=n)).strftime('%d/%m/%Y')
D = {'ag-f1-proyecto': 'Chal', 'ag-f1-estado': 'Terminado', 'ag-f2-proyecto': 'Gorro', 'ag-f2-estado': 'Tejiendo', 'ag-f3-proyecto': 'Manta', 'ag-f3-estado': 'Por empezar', 'ag-f3-fecha': f(9),
     'ag-l1-marca': 'Alize', 'ag-l1-ovillos': '5', 'ag-c1-material': 'Lana', 'ag-c1-comprado': True, 'ag-c2-material': 'Ojos', 'ag-dr1-fecha': f(0), 'ag-dr1-animo': '😊 Feliz',
     '_fin': {'movs': [{'id': '1', 't': 'i', 'f': h.isoformat(), 'v': 500000, 'c': 'Ventas', 'm': 'Efectivo', 'neg': True}, {'id': '2', 't': 'g', 'f': h.isoformat(), 'v': 200000, 'c': 'Materiales', 'm': 'Efectivo', 'neg': True}], 'migrado': True}}
for i, e in enumerate(['Cotizado', 'Pedido confirmado', 'En proceso', 'Terminado', 'Despachado', 'Entregado'], 1): D.update({'ag-p%d-cliente' % i: 'C%d' % i, 'ag-p%d-estado' % i: e, 'ag-p%d-totalcompra' % i: '$ 50.000', 'ag-p%d-entrega' % i: f(2 + 7 * (i % 3))})
VIEJOS = ['200, 27, 109', '231, 78, 150', '158, 162, 249', '108, 112, 232', '63, 127, 212', '79, 138, 91', '79, 122, 87', '110, 148, 112', '251, 228, 239', '244, 230, 236']
ABRE = """async i => { document.querySelectorAll('.pestana')[i].click(); await new Promise(r => setTimeout(r, 350)); [...document.querySelectorAll('.vs-mas')].filter(b => b.offsetParent && /gr[aá]ficas/i.test(b.textContent) && b.getAttribute('aria-expanded') !== 'true').forEach(b => b.click()); await new Promise(r => setTimeout(r, 300)); }"""
LEE = """() => { const z = document.getElementById('agenda'), d = document.createElement('i'); const val = (n, en) => { (en || z).appendChild(d); d.style.color = 'var(' + n + ')'; const c = getComputedStyle(d).color; d.remove(); return c; };
  const V = en => { const o = {}; ['a','b','c','bien','mal','ojo','fondo','p1','p2','p3','p4','p5'].forEach(k => o[k] = val('--gr-' + k, en)); return o; }, usados = new Set();
  const cartas = [...z.querySelectorAll('.pn-card')].filter(e => e.offsetParent && !e.classList.contains('vs-hoja')).map(k => { const s = new Set(); k.querySelectorAll('svg rect, svg circle, svg polygon, .ct-rel, .ct-pista, .pn-barras b, .gr-leyenda i, .pn-leyenda i').forEach(e => { const c = getComputedStyle(e), q = e.closest('svg') ? [c.fill, c.stroke] : [c.backgroundColor]; q.forEach(x => x && x !== 'none' && !/^rgba.*, 0\\)/.test(x) && s.add(x)); });
    const L = [...k.querySelectorAll('.gr-leyenda i, .pn-leyenda i')].map(e => getComputedStyle(e).backgroundColor), G = [...k.querySelectorAll('svg circle')].map(e => getComputedStyle(e).stroke);
    return { t: k.querySelector('h4, h3, h5') ? k.querySelector('h4, h3, h5').textContent : '', c: [...s], v: V(k), L, G }; }); return { v: V(), cartas }; }"""
T = Prueba()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM)
    for modo, tema in (('claro', ''), ('oscuro', ''), ('claro', 'esmeralda')):
        c = contexto(b, W, 844, datos=D, config_abierta=False); c.add_init_script("localStorage.setItem('lrAgendaModo','%s')" % modo); pg = abrir(c, '', 1400, config=False); n = modo + (' con color propio' if tema else '')
        if tema: pg.evaluate("t => { const r = document.documentElement; r.dataset.tema = t; }", tema)
        R = []
        for i in range(5): pg.evaluate(ABRE, i); R.append(pg.evaluate(LEE))
        tar = {k['t']: k for r in R[1:] for k in r['cartas']}; ini = R[0]['cartas']
        def usa(titulo, *cl):
            k = next((x for t, x in tar.items() if t.startswith(titulo)), None); T.v('%s: «%s» usa %s' % (n, titulo, ', '.join(cl)), k and all(k['v'][q] in k['c'] for q in cl), k)
        usa('Tus proyectos', 'a', 'b', 'c'); usa('Tu lana', 'a', 'fondo'); usa('Tus compras', 'a', 'ojo'); usa('Tus ventas', 'a'); usa('Tus pedidos', 'p1', 'p2', 'p3', 'p4', 'p5'); usa('Lo que entra', 'bien', 'mal'); usa('Tus próximas fechas', 'b', 'c'); usa('Tu diario', 'a')
        for k in list(tar.values()) + ini:
            if k['L'] and k['G'] and k['t'] in ('Tus proyectos', 'Tus compras', 'Tus pedidos', 'Mis proyectos'): T.v('%s: en «%s» la leyenda coincide con el dibujo' % (n, k['t']), set(k['L']) <= set(k['G']), (k['L'], k['G']))
            if not tema: T.v('%s: «%s» sin los rosados y lilas de antes' % (n, k['t']), not [x for x in k['c'] if any(v in x for v in VIEJOS)], k['c'])
        pr = [k for k in ini if k['t'].startswith('Mis proyectos')][0]; ve = [k for k in ini if k['t'].startswith('Ventas')][0]
        T.v(n + ': en Inicio, proyectos y ventas llevan el color de su sección', pr['v']['a'] == R[1]['v']['a'] and ve['v']['a'] == R[3]['v']['a'] and pr['v']['a'] in pr['c'] and ve['v']['a'] in ve['c'], (pr, ve))
        va = [r['v']['a'] for r in R]; T.v(n + (': todas usan el color propio' if tema else ': cada sección tiene el suyo'), len(set(va)) == (1 if tema else 5), va)
        P5 = [R[3]['v'][q] for q in ('p1', 'p2', 'p3', 'p4', 'p5')]; T.v(n + ': los pasos de un pedido son distintos', len(set(P5)) == 5, P5)
        T.v(n + ': la frase de Fechas sirve de día y de noche', 'la primera barra es la de esta semana' in pg.inner_text('#agenda') and 'barra rosa' not in pg.inner_text('#agenda'))
        pg.evaluate("window.lrIrAHoja('fin-resumen')"); pg.wait_for_timeout(300); pg.evaluate("[...document.querySelectorAll('.hoja-agenda.abierta .bj-abrir')].find(b => /Gr[aá]ficas/.test(b.textContent)).click()"); pg.wait_for_timeout(400)
        q = pg.evaluate("[...document.querySelectorAll('#fin-barras svg path')].map(e => getComputedStyle(e).fill)"); T.v(n + ': ventas y gastos del Resumen en verde y rojo', {R[3]['v']['bien'], R[3]['v']['mal']} == set(q), q)
        T.v(n + ': sin errores ni desborde', not pg.errs and pg.evaluate("document.documentElement.scrollWidth <= innerWidth"), pg.errs[:2]); c.close()
    b.close()
T.fin()
