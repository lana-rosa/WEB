// Puntos con relieve y hebra trasera o delantera en pantalla. Uso: node probar_relieve.js <carpeta de preparar.sh>/disenador <carpeta de fotos> [cel]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), [, , DIR, OUT, cel] = process.argv; let mal = 0; const ok = (c, m) => { if (!c) { mal++; console.log('FALLA:', m); } };
const PEGA = 'V1: 6 pb\nV2: 6 aum\nV3: (1 pb, 1 aum) ×6\nV4 a V5: 18 pb';
(async () => {
  const srv = http.createServer((q, r) => fs.readFile(path.join(DIR, q.url.split('?')[0].replace(/\/$/, '/index.html')), (e, b) => { r.writeHead(e ? 404 : 200, { 'Content-Type': (/\.js/.test(q.url) ? 'text/javascript' : 'text/html') + '; charset=utf-8' }); r.end(b); })).listen(0);
  const b = await chromium.launch(), p = await b.newPage({ viewport: cel ? { width: 390, height: 844 } : { width: 1280, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' }); p.setDefaultTimeout(8000);
  p.on('pageerror', e => { mal++; console.log('ERR', e.message); }); await p.route(/fonts\./, r => r.abort()); await p.goto('http://localhost:' + srv.address().port + '/'); await p.waitForTimeout(300);
  const texto = v => p.textContent(`#vueltas [data-v="${v}"]`), pon = async t => { await p.fill('#te-texto', t); await p.click('#te-poner'); await p.waitForTimeout(120); }, gramos = async () => { await p.click('#tab-hilos'); const t = await p.textContent('#hilos'); await p.click('#tab-patron'); return +(/unos (\d+) m/.exec(t) || /(\d+) m/.exec(t) || [])[1]; };
  await p.click('#h-nuevo'); await p.click('#nueva-pegada'); await p.fill('#te-pegado', PEGA); await p.click('#te-pegar'); await p.waitForTimeout(400); const g0 = await gramos();
  await p.click('[data-seg="escribir"]');
  // los botones arman la vuelta sin escribir comas
  await p.fill('#te-texto', '17 pb'); await p.click('[data-esp="1 piña de 5 pa"]'); ok(await p.inputValue('#te-texto') === '17 pb, 1 piña de 5 pa', 'botón piña: ' + await p.inputValue('#te-texto')); ok(/Bien: quedan 18/.test(await p.textContent('#te-cuenta')), 'cuenta con piña');
  await p.fill('#te-texto', ''); await p.click('[data-esp="en HT:"]'); await p.keyboard.type('18 pb'); ok(await p.inputValue('#te-texto') === 'en HT: 18 pb', 'botón HT: ' + await p.inputValue('#te-texto')); await p.click('#te-poner'); await p.waitForTimeout(120); ok(/en HT: 18 pb/.test(await texto(6)), 'V6 en HT');
  await pon('(2 pb, 1 piña de 5 pa) ×6'); await pon('en HD: 9 pb, en las dos hebras: 9 pb'); await pon('6 puff, 12 pb'); await pon('(1 pb, salta 1, 3 pa en el mismo punto) x6'); ok(/6 puffs, 12 pb/.test(await texto(9)) && /3 pa en el mismo punto/.test(await texto(10)), 'textos: ' + await texto(9) + await texto(10));
  await p.click('#vueltas [data-v="7"]'); ok(await p.inputValue('#te-texto') === '(2 pb, 1 piña de 5 pa) ×6', 'corregir trae la vuelta: ' + await p.inputValue('#te-texto')); await p.click('#te-poner'); await p.waitForTimeout(150); ok(await p.locator('#vueltas [data-v]').count() === 10, 'corregir sin cambiar no desteje');
  ok(await gramos() > g0 * 1.8, 'las piñas gastan más hilo'); const antes = await p.textContent('#vueltas');
  await p.waitForTimeout(900); await p.reload(); await p.waitForTimeout(500); if (await p.evaluate(() => document.body.classList.contains('casa'))) await p.locator('#tarjetas .tarj .abre').first().click(); await p.waitForTimeout(400); ok(await p.textContent('#vueltas') === antes, 'se guarda y se abre igual');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'se desborda'); await p.screenshot({ path: `${OUT}/${cel || 'pc'}-relieve.png` });
  // en filas
  await p.click('#ir-casa'); await p.click('#h-nuevo'); await p.click('#nueva-pegada'); await p.fill('#te-pegado', 'F1: 13 cad; 12 pb\nF2: 12 pb\nF3: (3 pb, 1 piña de 5 pa) ×3\nF4: 12 pb\nF5: en HT: 12 pb\nF6: 12 pb\nF7: 12 pb'); await p.click('#te-pegar'); await p.waitForTimeout(500); ok(await p.locator('#vueltas [data-v]').count() === 7, 'filas'); await p.screenshot({ path: `${OUT}/${cel || 'pc'}-filas.png` });
  console.log(cel || 'pc', mal ? mal + ' fallas' : 'Todo bien'); await b.close(); srv.close(); process.exit(mal ? 1 : 0);
})();
