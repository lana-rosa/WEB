// Tocar un punto del 3D: su vuelta, su lugar y su renglón. Uso: node probar_toque.js <carpeta de preparar.sh>/disenador <carpeta de fotos> [cel]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), [, , DIR, OUT, cel] = process.argv; let mal = 0; const ok = (c, m) => { if (!c) { mal++; console.log('FALLA:', m); } };
(async () => {
  const srv = http.createServer((q, r) => fs.readFile(path.join(DIR, q.url.split('?')[0].replace(/\/$/, '/index.html')), (e, b) => { r.writeHead(e ? 404 : 200, { 'Content-Type': (/\.js/.test(q.url) ? 'text/javascript' : 'text/html') + '; charset=utf-8' }); r.end(!e && /\/$/.test(q.url) ? String(b).replace('const visor = ', 'Object.defineProperties(window, { E: { get: () => E }, activo: { get: () => activo } }); const visor = window.visor = ') : b); })).listen(0); // la página guarda sus variables adentro: aquí se asoman para la prueba
  const b = await chromium.launch(), p = await b.newPage({ viewport: cel ? { width: 390, height: 844 } : { width: 1280, height: 900 }, hasTouch: !!cel, deviceScaleFactor: 2, reducedMotion: 'reduce' }); p.setDefaultTimeout(8000);
  p.on('pageerror', e => { mal++; console.log('ERR', e.message); }); await p.route(/fonts\./, r => r.abort()); await p.goto('http://localhost:' + srv.address().port + '/'); await p.waitForTimeout(300);
  const lienzo = () => p.locator('.lienzo:visible').first(), toca = async (fx, fy) => { const c = await lienzo().boundingBox(), x = c.x + c.width * fx, y = c.y + c.height * fy; if (cel) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await p.waitForTimeout(150); };
  const dice = () => p.evaluate(() => document.getElementById('punto').hidden ? '' : document.getElementById('punto').innerText.replace(/\s+/g, ' ')), foto = n => p.screenshot({ path: `${OUT}/${cel || 'pc'}-${n}.png` });
  const num = t => +(/[VF](\d+) de/.exec(t) || [])[1];
  // una bola: la vuelta que dice es la del dibujo, en los dos modos de 3D
  await p.click('#h-nuevo'); await p.click('#nueva-pegada'); await p.fill('#te-pegado', 'V1: 6 pb\nV2: 6 aum\nV3: (1 pb, 1 aum) ×6\nV4: (2 pb, 1 aum) ×6\nV5 a V8: 24 pb\nV9: (3 pb, 1 piña de 5 pa) ×6\nV10 a V11: 24 pb\nV12: (2 pb, 1 dism) ×6\nV13: (1 pb, 1 dism) ×6'); await p.click('#te-pegar'); await p.waitForTimeout(300); await p.click('#ver-pieza'); await p.waitForTimeout(200);
  const modos = await p.evaluate(() => visor.hayHilo) ? ['hilo', 'liviano'] : ['liviano'], leido = {};
  for (const m of modos) {
    await p.evaluate(m => { visor.modo(m); visor.vista(0, 0.1); }, m); await p.waitForTimeout(200); let ult = 99; leido[m] = [];
    for (const fy of [0.3, 0.4, 0.5, 0.6, 0.7]) { await toca(0.5, fy); const t = await dice(), n = num(t); ok(n && n <= ult, `${m}: de arriba abajo baja la vuelta (${fy}: ${t})`); ult = n || ult; leido[m].push(n); const fila = (await p.textContent(`#vueltas [data-v="${n}"]`)).replace(/\s+/g, ' ').replace(/^V\d+\(\d+\)/, ''); ok(t.includes(fila.trim()), `${m}: el renglón es el del patrón: ${t} / ${fila}`); ok(await p.locator('#vueltas .tocada').count() === 1 && await p.getAttribute('#vueltas .tocada', 'data-v') === String(n), 'renglón marcado'); }
    // el punto que dice es el que se tejió: se compara con las operaciones de la vuelta
    ok(await p.evaluate(() => { const it = activo(), vs = it.res.vueltas, mar = visor.marcar; visor.marcar = () => {}; try { for (const v of vs) for (let i = 0; i < v.n; i++) { visor.alTocar({ key: it.key, v: v.v, i, q: 0, puntos: v.n }); const t = document.getElementById('punto').innerText; if (!t.includes(`Punto ${i + 1} de ${v.n}`)) return false; if (v.v === 9 && /piña de|: piña/.test(t.split('\n')[1]) !== (i % 4 === 3)) return false; if (v.v === 3 && /aumento/.test(t.split('\n')[1]) !== (i % 3 > 0)) return false; } return true; } finally { visor.marcar = mar; } }), m + ': cuenta y nombre de cada punto');
    await toca(0.5, 0.5); await foto('bola-' + m);
    await toca(0.03, 0.9); ok(await dice() === '', m + ': tocar fuera lo quita: ' + await dice());
    const c = await lienzo().boundingBox(); await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2); await p.mouse.down(); await p.mouse.move(c.x + c.width / 2 + 60, c.y + c.height / 2, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(100); ok(await dice() === '', m + ': arrastrar gira y no cuenta como toque');
  }
  if (modos.length > 1) ok(leido.liviano.filter(Boolean).length > 3, 'el liviano también reconoce los puntos: ' + JSON.stringify(leido));
  // al cambiar el patrón se quita
  await toca(0.5, 0.5); await p.click('[data-seg="escribir"]'); await p.fill('#te-texto', '12 pb'); await p.click('#te-poner'); await p.waitForTimeout(200); ok(await dice() === '', 'al tejer otra vuelta se quita');
  await p.click('[data-seg="leer"]'); await p.waitForTimeout(150);
  // pintar sigue pintando
  await p.evaluate(() => document.getElementById('pincel').click()); await toca(0.5, 0.5); ok(await dice() === '' && await p.evaluate(() => Object.keys(E.pintura || {}).length > 0), 'con el pincel pinta y no abre el dato'); await p.evaluate(() => document.getElementById('pincel').click());
  // filas
  await p.click('#ir-casa'); await p.click('#h-nuevo'); await p.click('#nueva-pegada'); await p.fill('#te-pegado', 'F1: 13 cad; 12 pb\nF2: 12 pb\nF3: 12 pb\nF4: 12 pb\nF5: 12 pb\nF6: 12 pb'); await p.click('#te-pegar'); await p.waitForTimeout(300); await p.click('#ver-pieza'); await p.waitForTimeout(200); await p.evaluate(() => visor.vista(0, 0.1)); await toca(0.5, 0.5); ok(/F\d de 6/.test(await dice()), 'filas: ' + await dice());
  // muñeco armado: dice la pieza y lleva a su renglón
  await p.click('#ir-casa'); await p.click('#h-nuevo'); await p.click('#n-ejemplo'); await p.waitForTimeout(500); if (modos.length > 1) await p.evaluate(() => visor.modo('hilo')); await p.evaluate(() => visor.vista(0, 0.1));
  let abierta = await p.evaluate(() => activo().nombre), otra = null; for (const [x, y] of [[0.5, 0.8], [0.5, 0.75], [0.5, 0.4], [0.5, 0.2], [0.42, 0.85]]) { await toca(x, y); const t = await dice(); if (t && !t.startsWith(abierta + ' ·')) { otra = t; break; } }
  ok(otra, 'se toca otra pieza'); if (otra) { await foto('muneco'); await p.click('#punto-ir'); await p.waitForTimeout(400); const n = num(otra); ok(otra.startsWith(await p.evaluate(() => activo().nombre)), 'abre la pieza tocada'); ok(await p.getAttribute('#vueltas .tocada', 'data-v') === String(n), 'marca su renglón'); ok(await dice() === otra, 'el dato sigue a la vista');
    ok(await p.evaluate(() => { const r = document.querySelector('#vueltas .tocada').getBoundingClientRect(), q = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!q && !!q.closest('.tocada'); }), 'el renglón queda a la vista, sin nada encima'); await foto('renglon'); }
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'se desborda'); await p.click('#punto-cerrar').catch(() => {}); ok(await dice() === '' && await p.locator('#vueltas .tocada').count() === 0, 'la × lo quita');
  console.log(cel || 'pc', JSON.stringify(leido), mal ? mal + ' fallas' : 'Todo bien'); await b.close(); srv.close(); process.exit(mal ? 1 : 0);
})();
