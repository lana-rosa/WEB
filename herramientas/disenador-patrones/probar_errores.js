// Todos los errores de un patrón pegado, juntos y con botón para arreglar. Uso: node probar_errores.js <carpeta de preparar.sh>/disenador <carpeta de fotos> [cel]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), [, , DIR, OUT, cel] = process.argv; let mal = 0; const ok = (c, m) => { if (!c) { mal++; console.log('FALLA:', m); } };
(async () => {
  const srv = http.createServer((q, r) => fs.readFile(path.join(DIR, q.url.split('?')[0].replace(/\/$/, '/index.html')), (e, b) => { r.writeHead(e ? 404 : 200, { 'Content-Type': (/\.js/.test(q.url) ? 'text/javascript' : 'text/html') + '; charset=utf-8' }); r.end(b); })).listen(0);
  const b = await chromium.launch(), p = await b.newPage({ viewport: cel ? { width: 390, height: 844 } : { width: 1280, height: 900 }, hasTouch: !!cel, deviceScaleFactor: 2, reducedMotion: 'reduce' }); p.setDefaultTimeout(8000);
  p.on('pageerror', e => { mal++; console.log('ERR', e.message); }); await p.route(/fonts\./, r => r.abort()); await p.goto('http://localhost:' + srv.address().port + '/'); await p.waitForTimeout(300);
  const foto = n => p.screenshot({ path: `${OUT}/${cel || 'pc'}-${n}.png` }), caja = () => p.innerText('#te-errores'), cuantos = () => p.locator('#te-errores li').count(), texto = () => p.inputValue('#te-pegado');
  const malo = 'V1 (6): 6 pb\nV2 (12): 5 aum\nV3 (18): (1 pb, 1 aum ×6\nV4 (24): (2 pb, 1 aum) ×7\nV5 a V8 (24): 24 pb\nV9 (18): (3 pb, 1 dism) ×6\nV10: 16 pb, 1 aum\nV11 (12): (1 pb, 1 dism) ×6';
  await p.click('#h-nuevo'); await p.click('#nueva-pegada'); await p.fill('#te-pegado', malo); await p.click('#te-pegar'); await p.waitForTimeout(200);
  ok(await cuantos() === 5, 'cinco errores: ' + await cuantos()); ok(/Hay 5 cosas/.test(await caja()) && /Arreglar las 4 seguras/.test(await caja()), await caja());
  const r = await p.locator('#te-errores').boundingBox(), v = p.viewportSize(); ok(r.y >= 0 && r.y < v.height * 0.75, 'la lista queda a la vista: ' + r.y); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sin desplazamiento de lado');
  const lz = await p.locator('.lienzo:visible').first().boundingBox(); if (cel) ok(r.y >= lz.y + lz.height - 1, 'el dibujo no tapa la lista'); await foto('1-lista');
  await p.locator('[data-err="ir"]').nth(1).click(); ok(await p.evaluate(() => { const c = document.getElementById('te-pegado'); return c.value.slice(c.selectionStart, c.selectionEnd); }) === 'V3 (18): (1 pb, 1 aum ×6', 'marca el renglón');
  await p.locator('[data-err="uno"]').first().click(); ok(/V2 \(12\): 6 aum/.test(await texto()) && await cuantos() === 4, 'arregla uno'); await p.click('[data-err="volver"]'); ok(await texto() === malo && await cuantos() === 5, 'deshace el arreglo');
  await p.click('[data-err="todo"]'); ok(await cuantos() === 1 && /V10: 16 pb, 1 aum/.test(await texto()), 'lo dudoso no se toca solo'); await foto('2-queda-una');
  await p.fill('#te-pegado', (await texto()).replace('V10: 16 pb, 1 aum', 'V10 (18): 18 pb')); await p.waitForTimeout(500); ok(/Ya cuadran/.test(await caja()), 'corregir a mano actualiza la lista: ' + await caja()); await foto('3-cuadra');
  await p.click('[data-err="ver"]'); await p.waitForTimeout(500); ok(await p.locator('#vueltas [data-v]').count() === 11 && await p.isHidden('#te-errores'), 'llega al 3D con 11 vueltas'); await foto('4-en-3d');
  await p.click('[data-seg="pegar"]'); await p.fill('#te-pegado', 'hola'); await p.click('#te-pegar'); ok(/No encontré vueltas/.test(await caja()), 'texto sin vueltas');
  await p.fill('#te-pegado', ''); await p.waitForTimeout(500); ok(await p.isHidden('#te-errores'), 'sin texto se quita');
  await p.fill('#te-pegado', 'F1: 13 cad; 12 pb\nF2: 11 pb\nF3: 12 pb'); await p.click('#te-pegar'); ok(/fila anterior/.test(await caja()) && /F2: 12 pb/.test(await caja()), 'en filas: ' + await caja());
  console.log(mal ? mal + ' fallas' : 'Todo bien ' + (cel || 'pc')); await b.close(); srv.close(); process.exit(mal ? 1 : 0);
})();
