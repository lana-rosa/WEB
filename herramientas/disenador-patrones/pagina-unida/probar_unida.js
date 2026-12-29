/* Prueba en pantalla de «Tu amigurumi en 3D» (el juego de vestir). Uso: node probar_unida.js <http://localhost:puerto/> [foto de cuerpo entero de una mujer con falda]
   Recorre todos los tamaños, prendas, cabellos y mascotas en 390 y 1280 puntos: nada se sale de la pantalla, todo carga y el mensaje sale limpio. */
const { chromium } = require('playwright'), [, , URL_, FOTO] = process.argv; let mal = 0; const ok = (v, t) => { if (!v) { mal++; console.log('MAL', t); } };
(async () => {
  const b = await chromium.launch();
  for (const w of [360, 390, 1280]) {
    const p = await b.newPage({ viewport: { width: w, height: 844 } }); p.on('pageerror', e => ok(0, e.message)); p.on('response', r => { if (r.status() > 399 && !/favicon/.test(r.url())) ok(0, r.url()); }); await p.goto(URL_);
    // la entrada con el logo y Rosina: cabe en la pantalla, tapa todo, se cierra con «Empezar» y el logo la vuelve a abrir
    if (await p.$('#portada')) { const ve = s => p.isVisible(s), cabe = await p.evaluate(() => { const r = document.getElementById('empezar').getBoundingClientRect(); return r.bottom <= innerHeight && document.getElementById('app').inert; }); ok(cabe, w + ' la entrada no cabe o no tapa'); await p.click('#empezar', { timeout: 5000 }); ok(!await ve('#portada'), 'la entrada no se cierra'); await p.click('#inicio', { timeout: 5000 }); ok(await ve('#portada'), 'el logo no vuelve al inicio'); await p.click('#empezar', { timeout: 5000 }); await p.click('#ayuda', { timeout: 5000 }); ok(await ve('#como'), 'no abre la ayuda'); await p.keyboard.press('Escape'); ok(!await ve('#como'), 'no cierra la ayuda'); }
    const va = async s => p.evaluate(s => document.querySelector(s).click(), s), espera = async t => { try { await p.waitForFunction(() => document.getElementById('am-carga').hidden, null, { timeout: 20000 }); } catch (e) { ok(0, 'no cargó ' + t); } ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'se sale de la pantalla ' + t); }, L = await p.evaluate(() => LRListaVestir);
    await va('#am-yo'); let n = 0;
    for (const t of L.tam) for (const [q, g] of [['mujer', 'm'], ['hombre', 'h']]) {
      await va(`[data-quien="${q}"]`); await va('[data-parte="tam"]'); await va(`[data-tam="${t}"]`);
      for (const [k] of L.pelos[g]) { await va('[data-parte="pelo"]'); await va(`[data-pelo="${k}"]`); await espera([w, t, g, k]); n++; }
      for (const a of ['0', ...L.arriba[g].map(x => x[0])]) for (const c of ['0', ...L.abajo[g].map(x => x[0])]) { await va('[data-parte="arriba"]'); await va(`[data-arriba="${a}"]`); await va('[data-parte="abajo"]'); await va(`[data-abajo="${c}"]`); await espera([w, t, g, a, c]); n++; }
      if (g === 'h') { await va('[data-parte="pelo"]'); await va('[data-barba="si"]'); await espera([w, t, 'barba']); await va('[data-barba="no"]'); }
    }
    await va('[data-quien="mascota"]'); for (const t of L.tam) { await va('[data-parte="tam"]'); await va(`[data-tam="${t}"]`); await va('[data-parte="dis"]'); for (const e in L.mascotas) { await va(`[data-esp="${e}"]`); for (const [d] of L.mascotas[e]) { await va(`[data-dis="${d}"]`); await espera([w, t, e, d]); n++; } } }
    await va('[data-quien="pareja"]'); for (const a of ['m', 'h', 'a']) for (const c of ['m', 'h', 'a']) { await va(`[data-clase="${a}"][data-cual="0"]`); await va(`[data-clase="${c}"][data-cual="1"]`); await espera([w, 'pareja', a, c]); n++; }
    // las partes y las flechas: todas a la vista (sin barra que se deslice), del tamaño de un dedo y cambian el muñeco
    for (const c of ['mujer', 'hombre', 'mascota', 'pareja']) { await va(`[data-quien="${c}"]`); await espera([w, 'partes', c]);
      const x = await p.evaluate(() => [...document.querySelectorAll('.am-tab')].map(b => { const r = b.getBoundingClientRect(), s = b.closest('.am-tabs'); return [b.dataset.parte, r.left >= 0 && r.right <= innerWidth, r.width >= 44 && r.height >= 44, s.scrollWidth <= s.clientWidth + 1 || getComputedStyle(s).display === 'contents', b.scrollWidth <= b.clientWidth + 1, r.left, r.top, r.right, r.bottom]; }));
      ok(x.length > 2 && x.every(y => y[1] && y[2] && y[3] && y[4]), w + ' partes escondidas o cortadas en ' + c + ': ' + JSON.stringify(x)); x.forEach((a, i) => x.slice(i + 1).forEach(z => ok(a[5] >= z[7] || z[5] >= a[7] || a[6] >= z[8] || z[6] >= a[8], w + ' se montan ' + a[0] + ' y ' + z[0] + ' en ' + c)));
      for (const [k] of x) { await va(`[data-parte="${k}"]`); ok(await p.evaluate(async () => { const i = document.querySelector('.am-rosina img'); if (!i) return !document.querySelector('[data-marca]'); await i.decode().catch(() => {}); return i.naturalWidth > 0; }), 'Rosina no sale en ' + c + ' ' + k); const lee = () => p.evaluate(() => document.querySelector('#am-elige p').textContent), a = await lee(); await va('[data-mueve="1"]'); const s = await lee(); await va('[data-mueve="-1"]'); ok(a !== s && a === await lee(), 'las flechas no cambian ' + c + ' ' + k + ': ' + a + ' / ' + s); } }
    await va('#am-usar'); await p.waitForSelector('#am-pedido:not([hidden])'); const m = await p.evaluate(() => [document.getElementById('am-msj').textContent, document.getElementById('am-wa').href]);
    ok(!/[^\x20-\x7e\náéíóúñÁÉÍÓÚÑ]/.test(m[0]), 'símbolos raros en el mensaje: ' + JSON.stringify(m[0].match(/[^\x20-\x7e\náéíóúñÁÉÍÓÚÑ]/g))); ok(!/undefined|null|NaN|abajo|arriba/.test(m[0].split('Referencia')[0]), 'palabras de más en el mensaje'); ok(decodeURIComponent(m[1].split('text=')[1]) === m[0], 'el enlace no lleva el mismo mensaje');
    { const men = () => p.evaluate(() => [document.getElementById('am-msj').textContent, decodeURIComponent(document.getElementById('am-wa').href.split('text=')[1])]); ok(!/Publicar/.test(m[0]) && !await p.$('[name="am-publica"]:checked'), 'la publicación viene contestada'); // opcional y sin marcar
      for (const [v, r] of [['si', /Sí, autorizo/], ['no', /No autorizo/]]) { await va(`[name="am-publica"][value="${v}"]`); const x = await men(); ok(r.test(x[0]) && x[0] === x[1], 'la respuesta ' + v + ' no llega al mensaje'); } }
    if (FOTO) { await va('[data-quien="mujer"]'); // sin autorización no se abre ni se carga nada
      await p.setInputFiles('#am-archivo', FOTO); await p.waitForTimeout(400); ok(!await p.$('#am-vimos') && await p.isHidden('#am-lado-foto'), 'cargó la foto sin autorización');
      await va('#am-con-foto'); ok(await p.isVisible('.am-permiso') && await p.isDisabled('#am-sigue') && !await p.isChecked('#am-acepta'), 'la autorización no sale o viene marcada'); await p.check('#am-acepta', { timeout: 5000 });
      const [fc] = await Promise.all([p.waitForEvent('filechooser', { timeout: 5000 }), p.click('#am-sigue', { timeout: 5000 })]); await fc.setFiles(FOTO); await p.waitForSelector('#am-vimos', { timeout: 15000 }).catch(() => {}); await espera('foto'); const v = await p.evaluate(() => document.getElementById('am-vimos').textContent); ok(/falda/.test(v), 'no vio la falda: ' + v); }
    console.log(w + ' puntos: ' + n + ' diseños revisados'); await p.close();
  }
  await b.close(); console.log(mal ? mal + ' fallas' : 'Todo bien'); process.exitCode = mal ? 1 : 0;
})();
