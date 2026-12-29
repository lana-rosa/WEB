// Puntos nuevos y muestrario «Puntos». Uso: node probar_puntos.js [<carpeta de preparar.sh>/disenador <carpeta de fotos> [cel]] (sin carpetas, solo las cuentas y los textos)
const M = require('./motor.js'), X = require('./escrito.js'), P = require('./puntos.js'), [, , DIR, OUT, cel] = process.argv; let mal = 0; const ok = (c, m) => { if (!c) { mal++; console.log('FALLA:', m); } };
// 1) cada punto nuevo se lee, cuenta bien y su texto se vuelve a leer igual
for (const [t, n, dice] of [
  ['(1 pa en RD, 1 pa en RT) x6', 12, '(1 pa en RD, 1 pa en RT) ×6'], ['en RD: 12 pa', 12, '12 pa en RD'], ['en relieve por detrás: 12 pa', 12, '12 pa en RT'], ['6 cruzados', 12, '6 cruzados'], ['12 pa cruzados', 12, '6 cruzados'],
  ['(1 pa, 1 cad, salta 1) x6', 12, '(1 pa, 1 calado) ×6'], ['12 pb cangrejo', 12, '12 pb cangrejo'], ['(1 pb, 1 pb con picot) x6', 12, '(1 pb, 1 pb con picot) ×6'], ['(2 pa, 2 pa juntos) x3', 9, '(2 pa, 1 dism de pa) ×3'],
  ['12 pat', 12, '12 pat'], ['Rnd 2: (1 fpdc, 1 bpdc) x6', 12, '(1 pa en RD, 1 pa en RT) ×6'], ['en HT: 6 pb, en RD: 6 pa', 12, 'en HT: 6 pb, en las dos hebras: 6 pa en RD'],
  ['4 pb, 4 cad, salta 4, 4 pb', 12, '4 pb, 4 cad, salta 4, 4 pb'] // la esquina de siempre no cambia
]) { try { const v1 = X.leerVuelta('12 pb', null, 'BLANCO'), r = X.leerVuelta(t, 12, 'BLANCO'), s = M.desdeVueltas({ nombre: 'a', vueltas: [v1, r] }, { pb4: 10, v4: 10 }).vueltas[1].tramos[0].texto, r2 = X.leerVuelta(s, 12, 'BLANCO'); ok(r.n === n && r.ops.reduce((a, o) => a + (o === 'cad' ? 1 : M.sale(o)), 0) === n, `${t}: quedan ${r.n}`); ok(s === dice, `${t} → ${s}`); ok(JSON.stringify([r.ops, r.heb]) === JSON.stringify([r2.ops, r2.heb]), t + ': no se lee igual'); } catch (e) { ok(false, t + ': ' + e.message); } }
for (const t of ['1 picot, 11 pb', '3 pa juntos, 9 pa', '5 pa cruzados, 7 pa']) { let e = ''; try { X.leerVuelta(t, 12, 'B'); } catch (x) { e = x.message; } ok(e.length > 20, t + ': debe explicar qué hacer'); }
// 2) el muestrario
P.revisar().forEach(x => ok(false, x)); const con = P.lista.filter(p => P.muestra(p)); con.forEach(p => { try { X.leerPatron(P.muestra(p), 'B', null, true); } catch (e) { ok(false, p.n + ': ' + e.message); } });
P.lista.filter(p => p.v).forEach(p => { try { X.leerVuelta(p.v, p.id === 'olas' ? 16 : 12, 'B'); } catch (e) { ok(false, p.n + ': ' + e.message); } });
console.log(P.lista.length + ' puntos, ' + con.length + ' con muestra 3D' + (mal ? '' : ': cuentas y textos bien'));
if (!DIR) process.exit(mal ? 1 : 0);
// 3) la pantalla
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
(async () => {
  const srv = http.createServer((q, r) => fs.readFile(path.join(DIR, q.url.split('?')[0].replace(/\/$/, '/index.html')), (e, b) => { r.writeHead(e ? 404 : 200, { 'Content-Type': (/\.js/.test(q.url) ? 'text/javascript' : 'text/html') + '; charset=utf-8' }); r.end(b); })).listen(0);
  const b = await chromium.launch(), p = await b.newPage({ viewport: cel ? { width: 390, height: 844 } : { width: 1280, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' }); p.setDefaultTimeout(8000);
  p.on('pageerror', e => { mal++; console.log('ERR', e.message); }); await p.route(/fonts\./, r => r.abort()); await p.goto('http://localhost:' + srv.address().port + '/'); await p.waitForTimeout(300);
  const foto = n => p.screenshot({ path: `${OUT}/${cel || 'pc'}-${n}.png` }), cabe = m => p.evaluate(() => { const d = document.getElementById('dlg-puntos'); return document.documentElement.scrollWidth <= innerWidth && (!d.open || d.scrollWidth <= d.clientWidth); }).then(x => ok(x, m + ': se desborda'));
  await p.click('#h-puntos'); await p.waitForTimeout(400); ok(await p.locator('[data-pt]').count() === P.lista.length, 'salen todos'); await cabe('lista'); await foto('lista');
  await p.click('[data-pg="Relieve"]'); ok(await p.locator('[data-pt]').count() === P.lista.filter(x => x.g === 'Relieve').length, 'filtro por clase'); await p.click('[data-pg=""]');
  for (const id of ['trenza', 'redaba', 'flor']) { await p.click(`[data-pt="${id}"]`); await p.waitForTimeout(150); await cabe(id); await foto('punto-' + id); await p.click('#pt-atras'); }
  // todos los puntos se abren sin errores ni desborde, y el dibujo no sale vacío
  for (const q of P.lista) { await p.click(`[data-pt="${q.id}"]`); await cabe(q.id); ok(await p.evaluate(() => ['pt-foto', 'pt-dia'].every(id => { const c = document.getElementById(id), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, s = new Set(); for (let i = 0; i < d.length; i += 404) s.add(d[i] >> 4); return s.size > 2; })), q.id + ': dibujo vacío'); if (process.env.TODOS) await foto('p-' + q.id); await p.click('#pt-atras'); }
  // cada muestra abre como diseño aparte, sin tocar las otras
  let n = 0; for (const q of con) { if (n) { await p.click('#ir-casa'); await p.click('#h-puntos'); } await p.click(`[data-pt="${q.id}"]`); await p.click('#pt-3d'); await p.waitForTimeout(350); n++; const filas = P.muestra(q).split('\n').length; ok(await p.locator('#vueltas [data-v]').count() === filas, q.n + ': filas'); const l = p.locator('.lienzo:visible').first(); await l.screenshot({ path: `${OUT}/${cel || 'pc'}-3d-${q.id}.png` }); }
  await p.click('#ir-casa'); await p.waitForTimeout(200); ok(await p.locator('#tarjetas .tarj').count() === con.length, 'un diseño por muestra: ' + await p.locator('#tarjetas .tarj').count());
  // desde «Escribir»: el punto entra en la vuelta
  await p.click('#h-nuevo'); await p.click('#nueva-pegada'); await p.fill('#te-pegado', 'V1: 6 pb\nV2: 6 aum\nV3: (1 pb, 1 aum) ×6\nV4: (2 pb, 1 aum) ×6\nV5 a V6: 24 pb'); await p.click('#te-pegar'); await p.waitForTimeout(300); await p.click('[data-seg="escribir"]');
  await p.click('#te-puntos'); await p.click('[data-pt="elastico"]'); await p.click('#pt-usar'); ok(/en RD/.test(await p.inputValue('#te-texto')), 'ponerlo en mi vuelta: ' + await p.inputValue('#te-texto'));
  const pon = async t => { await p.fill('#te-texto', t); await p.click('#te-poner'); await p.waitForTimeout(120); }; for (const t of ['24 pa', '(1 pa en RD, 1 pa en RT) ×12', '(1 pa en RD, 1 pa en RT) ×12', '24 pb', '12 cruzados', '24 pb', '(1 pa, 1 cad, salta 1) ×12', '24 pb', '(2 pb, 1 pb con picot) ×8', '24 pb cangrejo']) await pon(t);
  ok(await p.locator('#vueltas [data-v]').count() === 16, 'se tejieron: ' + await p.textContent('#te-cuenta')); const antes = await p.textContent('#vueltas'); await p.waitForTimeout(500); await foto('redondo');
  await p.click('[data-seg="leer"]'); await p.waitForTimeout(900); await p.reload(); await p.waitForTimeout(500); if (await p.evaluate(() => document.body.classList.contains('casa'))) await p.locator('#tarjetas .tarj .abre').first().click(); await p.waitForTimeout(400); ok(await p.textContent('#vueltas') === antes, 'se guarda y se abre igual');
  await p.locator('.lienzo:visible').first().screenshot({ path: `${OUT}/${cel || 'pc'}-3d-redondo.png` });
  console.log(cel || 'pc', mal ? mal + ' fallas' : 'Todo bien'); await b.close(); srv.close(); process.exit(mal ? 1 : 0);
})();
