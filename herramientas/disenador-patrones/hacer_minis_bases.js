/* Fotos pequeñas de las bases del diseñador (mini/b-*.webp), sacadas de la misma página: macramé, 15 cm los cuerpos y 8 cm las figuras.
   Uso: node hacer_minis_bases.js <carpeta de preparar.sh>/disenador [texto] [carpeta de salida] [hilo] [alto]   (solo las que empiezan por ese texto) */
const fs = require('fs'), path = require('path'), http = require('http'), [, , DIR, SOLO = '', OUT = path.join(__dirname, 'mini'), MAT, ALTO] = process.argv;
(async () => {
  const srv = http.createServer((q, r) => fs.readFile(path.join(DIR, q.url.split('?')[0].replace(/\/$/, '/index.html')), (e, b) => { r.writeHead(e ? 404 : 200, { 'Content-Type': /\.js/.test(q.url) ? 'text/javascript' : 'text/html; charset=utf-8' }); r.end(!e && /\/$|index/.test(q.url) ? String(b).replace('<script>\n{\n', '<script>\n').replace(/\}\n<\/script>\s*$/, '</script>') : b); })).listen(0);
  const b = await require('playwright').chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  p.on('pageerror', e => { console.log('ERR', e.message); process.exitCode = 1; }); await p.route(/fonts\./, r => r.abort()); await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForTimeout(500);
  if (MAT) await p.evaluate(([m, a]) => { ba.mat = m; ba.alto = +a || 15; verBases(); }, [MAT, ALTO]);
  const l = await p.evaluate(() => ['cuerpos', 'figuras', 'ropa'].flatMap(q => { ba.que = q; verBases(); return [...document.querySelectorAll('[data-base]')].map(x => x.dataset.base); })); let t = 0; fs.mkdirSync(OUT, { recursive: true });
  for (const k of l.filter(k => k.startsWith(SOLO))) {
    await p.evaluate(k => { ba.sola = false; empezarBase(k); }, k); await p.waitForTimeout(700);
    const m = await p.evaluate(() => { const c = document.querySelector('canvas.lienzo:not([hidden])'), o = document.createElement('canvas'), L = Math.min(c.width, c.height) * 0.94; o.width = o.height = 240; const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, (c.width - L) / 2, (c.height - L) / 2, L, L, 0, 0, 240, 240); return [o.toDataURL('image/webp', 0.82).split(',')[1], E.titulo, document.getElementById('tam-corto').textContent]; });
    const x = Buffer.from(m[0], 'base64'); t += x.length; fs.writeFileSync(path.join(OUT, 'b-' + k + '.webp'), x); console.log(k, '·', m[1], '·', m[2]);
  }
  console.log(Math.round(t / 1024) + ' KB'); await b.close(); srv.close();
})();
