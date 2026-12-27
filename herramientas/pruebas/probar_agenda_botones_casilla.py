"""«Color» y «Dictar» (27-dic-2026): al escribir no tapan la pregunta ni otra casilla, en todas las hojas, en celular y computador.
   Uso: con un servidor en la raíz (python3 -m http.server 8765), python3 herramientas/pruebas/probar_agenda_botones_casilla.py [ancho]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from agenda_util import *
T = Prueba(); SOLO = int(sys.argv[1]) if len(sys.argv) > 1 else 0
# Mide lo que queda debajo de cada botón de una forma distinta a la del programa: compara con el texto de la pregunta dibujado en una copia real
MEDIR = r"""async id => {
  const esp = n => new Promise(r => setTimeout(r, n)), mal = [], hoja = document.getElementById(id); let vistos = 0;
  hoja.querySelectorAll('.pd-mas button[aria-expanded=false], .ficha-cab[aria-expanded=false]').forEach((b, i) => { if (i < 3) b.click(); });
  hoja.querySelectorAll('.pd-mas button[aria-expanded=false]').forEach((b, i) => { if (i < 2) b.click(); }); await esp(250);
  const campos = [...hoja.querySelectorAll('[data-guardar]')].filter(e => e.type !== 'checkbox' && !e.readOnly && !e.disabled && e.getClientRects().length && !e.closest('[hidden]'));
  const paso = Math.max(1, Math.floor(campos.length / 14));
  for (let i = 0; i < campos.length; i += paso) {
    const el = campos[i]; el.scrollIntoView({block: 'center', behavior: 'instant'}); el.focus({preventScroll: true}); await esp(45); if (document.activeElement !== el) continue;
    const td = el.closest('td'), chips = [...document.querySelectorAll('.color-chip, .voz-chip')].filter(c => !c.hidden); if (!chips.length) continue; vistos++;
    let q = null; if (td) { const c = getComputedStyle(td, '::before'); const m = /^"(.*)"$/.exec(c.content); if (m && m[1].trim() && c.display !== 'none') { const s = document.createElement('span'); s.textContent = m[1]; s.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:${c.font};letter-spacing:${c.letterSpacing};text-transform:${c.textTransform}`; td.appendChild(s); const t = td.getBoundingClientRect(); q = {l: t.left + parseFloat(getComputedStyle(td).paddingLeft), t: t.top, b: el.getBoundingClientRect().top}; q.r = q.l + s.getBoundingClientRect().width; s.remove(); } }
    for (const c of chips) { const r = c.getBoundingClientRect(), choca = o => o.l < r.right - 1 && o.r > r.left + 1 && o.t < r.bottom - 3 && o.b > r.top + 3;
      if (r.left < 0 || r.right > innerWidth) mal.push(el.id + ': fuera de la pantalla');
      if (q && choca(q)) mal.push(el.id + ': tapa la pregunta');
      const otro = [...hoja.querySelectorAll('input:not([type=checkbox]), textarea, select')].find(o => { if (o === el || !o.checkVisibility()) return false; const x = o.getBoundingClientRect(); return choca({l: x.left, r: x.right, t: x.top, b: x.bottom}); });
      if (otro) mal.push(el.id + ': tapa ' + (otro.id || otro.className));
      if (chips.length > 1) { const a = chips[0].getBoundingClientRect(), z = chips[1].getBoundingClientRect(); if (a.left < z.right && a.right > z.left) mal.push(el.id + ': uno encima del otro'); }
      const e = el.getBoundingClientRect(); if (choca({l: e.left, r: e.right, t: e.top, b: e.bottom}) && e.right - parseFloat(getComputedStyle(el).paddingRight) > r.left + 1) mal.push(el.id + ': tapa lo escrito'); } }
  if (document.activeElement) document.activeElement.blur(); return [vistos, mal]; }"""
D = {'ag-p1-cliente': 'Ana', 'ag-p1-pedido': 'Osito', 'ag-f1-proyecto': 'Chal', 'ag-l1-marca': 'Alize', 'ag-t1-nombre': 'Luz'}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROMIUM, args=['--no-sandbox'])
    for w, h, l in ((360, 740, 'en'), (390, 844, 'es'), (1280, 800, 'es')):
        if SOLO and w != SOLO: continue
        ctx = contexto(b, w, h, datos=D, config_abierta=False, has_touch=w < 900, is_mobile=w < 900)
        if l == 'en': ctx.add_init_script("localStorage.setItem('lrAgendaIdioma','en')")
        pg = abrir(ctx, 'control-pedidos', 1500, config=False); total = 0; malos = []
        for i in pg.evaluate("[...document.querySelectorAll('.hoja-agenda')].map(h => h.id)"):
            pg.evaluate("i => lrIrAHoja(i)", i); pg.wait_for_timeout(120)
            if not pg.evaluate("i => document.getElementById(i).getClientRects().length > 0", i): continue
            n, m = pg.evaluate(MEDIR, i); total += n; malos += [i + ' › ' + x for x in m]
        T.v('%d %s: en ninguna de las %d casillas revisadas tapan algo' % (w, l, total), total > 60 and not malos, [len(malos)] + malos[:14])
        pg.evaluate("lrIrAHoja('inventario-lanas')"); pg.wait_for_timeout(300); pg.evaluate("document.querySelectorAll('#tabla-lanas .ficha-cab[aria-expanded=false]').forEach((x, i) => i || x.click())"); pg.wait_for_timeout(300); pg.click('#ag-l1-ovillos', timeout=5000); pg.wait_for_timeout(400)
        T.v('%d: «Dictar» solo en computador' % w, pg.locator('.voz-chip:visible').count() == (1 if w > 900 else 0))
        pg.click('.color-chip'); pg.wait_for_timeout(200); T.v('%d: «Color» abre los colores' % w, pg.locator('#barra-agenda.abierta').is_visible()); pg.click('#barra-agenda [data-color="#5B5FC7"]'); pg.wait_for_timeout(200)
        T.v('%d: y pinta la casilla' % w, pg.evaluate("getComputedStyle(document.getElementById('ag-l1-ovillos')).color") == 'rgb(91, 95, 199)')
        pg.keyboard.press('Escape'); pg.evaluate("document.activeElement.blur()"); pg.wait_for_timeout(500)
        T.v('%d: al salir se esconden y la casilla recupera su espacio' % w, pg.locator('.color-chip:visible, .voz-chip:visible').count() == 0 and pg.evaluate("[...document.querySelectorAll('[data-guardar]')].every(e => !e.style.paddingRight)"))
        T.v('%d: sin errores ni desplazamiento horizontal' % w, not pg.errs and pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), pg.errs[:2]); ctx.close()
    b.close()
T.fin()
