/* Muñecos de las imágenes fijas de «Tu amigurumi en 3D» (1-ene-2027): la entrada «Diséñalo tú en 3D» (pareja.webp) y las tarjetas «¿A quién vas a tejer?» (marca/q-*.webp).
   Salen de la misma página, con las capas que ya están en la web: si cambia la cara o la ropa, se vuelve a correr y se sube el ?v= de cada imagen.
   Uso: node fotos-entrada.js <carpeta de salida>   (necesita playwright; la mascota no se toca) */
const fs = require('fs'), path = require('path'), http = require('http'), R = path.join(__dirname, '../../..'), OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const FOTOS = { // [clase, cabello, arriba, abajo, accesorios, calzado, barba, colores]
  'pareja': [1, 15, ['m', 'monitos', 'larga', 'corta', '0', 'botas', '', { zapatos: 'café caramelo' }], ['h', 'rizos', 'camisa', 'short', '0', 'sandalias', '', { zapatos: 'café caramelo' }]],
  'q-mujer': [0, 20, ['m', 'coletas', 'larga', 'falda', '0', '', '', { arriba: 'rosa' }]],
  'q-hombre': [0, 20, ['h', 'clasico', 'camisa', 'pantalon', '0', '', '', {}]],
  'q-pareja': [0, 20, ['m', 'rizado', 'larga', 'pantalon', '0', '', '', { arriba: 'amarillo mostaza' }], ['h', 'clasico', 'camisa', 'pantalon', '0', '', '', {}]]
};
const TIPO = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', woff2: 'font/woff2' };
const s = http.createServer((q, r) => { let f = path.join(R, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIPO[f.split('.').pop()] || 'application/octet-stream' });
  r.end(/tu-amigurumi\/amigurumi\.js$/.test(f) ? String(b).replace('  function pedir() {', '  window.LRF = { E: E, LISTA: LISTA, escena: escena, medidas: medidas, visibles: visibles, capas: capas, giro: giro, hay: hay, ladoListo: ladoListo };\n  function pedir() {') : b); }); });
s.listen(0, async () => {
  const b = await require('playwright').chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } }); p.on('pageerror', e => { console.log('ERR', e.message); process.exitCode = 1; });
  await p.route(u => u.hostname !== 'localhost', r => r.abort()); await p.goto(`http://localhost:${s.address().port}/tu-amigurumi/`);
  await p.evaluate(() => { document.querySelector('#empezar').click(); document.querySelector('[data-quien="pareja"]').click(); document.querySelector('#am-yo').click(); });
  if (process.argv[3] === 'claves') console.log(await p.evaluate(() => JSON.stringify([LRF.LISTA.pelos, LRF.LISTA.arriba, LRF.LISTA.abajo, LRF.E.figs], null, 0)));
  for (const k in FOTOS) {
    const [tapete, tam, ...fs2] = FOTOS[k]; await p.evaluate(([fs2, tam]) => { const E = LRF.E; E.quien = fs2.length > 1 ? 'pareja' : fs2[0][0] === 'm' ? 'mujer' : 'hombre';
      fs2.forEach((d, i) => { const f = E.figs[i], g = d[0]; f.clase = g; f.tam = String(tam); f.pelo[g] = d[1]; f.arriba[g] = d[2]; f.abajo[g] = d[3]; f.extra[g] = d[4]; f.zapato = d[5]; f.barba = d[6]; f.col = d[7]; f.lados = null; }); LRF.visibles().forEach(f => LRF.capas(f).forEach(c => LRF.giro(c))); }, [fs2, tam]);
    await p.waitForFunction(() => LRF.hay(0), null, { timeout: 20000 });
    const d = await p.evaluate(tapete => { const vs = LRF.visibles(), m = LRF.medidas(vs), c = document.createElement('canvas'); c.width = m.w; c.height = m.h; const x = c.getContext('2d', { willReadFrequently: true }); if (tapete || vs.length < 2) LRF.escena(x, vs, 0, m, tapete); else { const u = LRF.medidas([vs[0]]), t = document.createElement('canvas'); t.width = u.w; t.height = u.h; vs.forEach((f, i) => { LRF.escena(t.getContext('2d'), [f], 0, u, 0); x.drawImage(t, (m.w - u.w) / 2 + (i ? 118 : -118), 0); }); } // en la tarjeta, la pareja va más junta
      const g = x.getImageData(0, 0, m.w, m.h).data; let a = m.w, z = 0, t = m.h, u = 0; for (let y = 0; y < m.h; y++) for (let i = 0; i < m.w; i++) if (g[(y * m.w + i) * 4 + 3] > 8) { a = Math.min(a, i); z = Math.max(z, i); t = Math.min(t, y); u = Math.max(u, y); }
      const o = document.createElement('canvas'); o.width = z - a + 1; o.height = u - t + 1; o.getContext('2d').drawImage(c, -a, -t); return [o.width, o.height, o.toDataURL('image/webp', 0.88)]; }, tapete);
    fs.writeFileSync(path.join(OUT, k + '.webp'), Buffer.from(d[2].split(',')[1], 'base64')); console.log(k, d[0] + ' x ' + d[1]);
  }
  await b.close(); s.close();
});
