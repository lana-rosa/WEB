/* Prueba en pantalla de «Tu amigurumi en 3D» (el juego de vestir). Uso: node probar_unida.js <http://localhost:puerto/> [foto de cuerpo entero de una mujer con falda]
   Recorre todos los tamaños, prendas, cabellos y mascotas en 390 y 1280 puntos: nada se sale de la pantalla, todo carga y el mensaje sale limpio. */
const { chromium } = require('playwright'), [, , URL_, FOTO] = process.argv; let mal = 0; const ok = (v, t) => { if (!v) { mal++; console.log('MAL', t); } };
(async () => {
  const b = await chromium.launch();
  for (const w of [390, 1280]) {
    const p = await b.newPage({ viewport: { width: w, height: 844 } }); p.on('pageerror', e => ok(0, e.message)); p.on('response', r => { if (r.status() > 399 && !/favicon/.test(r.url())) ok(0, r.url()); }); await p.goto(URL_);
    const va = async s => p.evaluate(s => document.querySelector(s).click(), s), espera = async t => { try { await p.waitForFunction(() => document.getElementById('am-carga').hidden, null, { timeout: 20000 }); } catch (e) { ok(0, 'no cargó ' + t); } ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'se sale de la pantalla ' + t); }, L = await p.evaluate(() => LRListaVestir);
    await va('#am-yo'); let n = 0;
    for (const t of L.tam) for (const [q, g] of [['mujer', 'm'], ['hombre', 'h']]) {
      await va(`[data-quien="${q}"]`); await va(`[data-tam="${t}"]`);
      for (const [k] of L.pelos[g]) { await va('[data-parte="pelo"]'); await va(`[data-pelo="${k}"]`); await espera([w, t, g, k]); n++; }
      for (const a of ['0', ...L.arriba[g].map(x => x[0])]) for (const c of ['0', ...L.abajo[g].map(x => x[0])]) { await va('[data-parte="arriba"]'); await va(`[data-arriba="${a}"]`); await va('[data-parte="abajo"]'); await va(`[data-abajo="${c}"]`); await espera([w, t, g, a, c]); n++; }
      if (g === 'h') { await va('[data-parte="pelo"]'); await va('[data-barba="si"]'); await espera([w, t, 'barba']); await va('[data-barba="no"]'); }
    }
    await va('[data-quien="mascota"]'); for (const t of L.tam) { await va(`[data-tam="${t}"]`); for (const e in L.mascotas) { await va(`[data-esp="${e}"]`); for (const [d] of L.mascotas[e]) { await va(`[data-dis="${d}"]`); await espera([w, t, e, d]); n++; } } }
    await va('[data-quien="pareja"]'); for (const a of ['m', 'h', 'a']) for (const c of ['m', 'h', 'a']) { await va(`[data-clase="${a}"][data-cual="0"]`); await va(`[data-clase="${c}"][data-cual="1"]`); await espera([w, 'pareja', a, c]); n++; }
    await va('#am-usar'); await p.waitForSelector('#am-pedido:not([hidden])'); const m = await p.evaluate(() => [document.getElementById('am-msj').textContent, document.getElementById('am-wa').href]);
    ok(!/[^\x20-\x7e\náéíóúñÁÉÍÓÚÑ]/.test(m[0]), 'símbolos raros en el mensaje: ' + JSON.stringify(m[0].match(/[^\x20-\x7e\náéíóúñÁÉÍÓÚÑ]/g))); ok(!/undefined|null|NaN|abajo|arriba/.test(m[0].split('Referencia')[0]), 'palabras de más en el mensaje'); ok(decodeURIComponent(m[1].split('text=')[1]) === m[0], 'el enlace no lleva el mismo mensaje');
    if (FOTO) { await va('[data-quien="mujer"]'); await p.setInputFiles('#am-archivo', FOTO); await espera('foto'); const v = await p.evaluate(() => document.getElementById('am-vimos').textContent); ok(/falda/.test(v), 'no vio la falda: ' + v); }
    console.log(w + ' puntos: ' + n + ' diseños revisados'); await p.close();
  }
  await b.close(); console.log(mal ? mal + ' fallas' : 'Todo bien'); process.exitCode = mal ? 1 : 0;
})();
