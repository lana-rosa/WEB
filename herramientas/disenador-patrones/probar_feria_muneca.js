// Plantillas y cabellos de «Tu amigurumi en 3D». Servir la carpeta que deja en-linea/preparar.sh y correr:
//   node probar_feria_muneca.js <puerto> <carpeta de fotos> [cel]   (Rosina va simulada: no se envía nada)
const { chromium } = require('playwright'), [, , port, OUT, cel] = process.argv; let mal = 0; const ok = (c, m) => { if (!c) { mal++; console.log('FALLA', m); } };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), p = await b.newPage({ reducedMotion: 'reduce', viewport: cel ? { width: 390, height: 844 } : { width: 1280, height: 900 }, deviceScaleFactor: 2 });
  p.setDefaultTimeout(12000); p.on('pageerror', e => { mal++; console.log('ERR', e.message); }); p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) { mal++; console.log(r.status(), r.url()); } });
  await p.route('**fonts.g**', r => r.abort());
  await p.route('**/index.html', async r => { const x = await r.fetch(); r.fulfill({ response: x, headers: { ...x.headers(), 'content-type': 'text/html; charset=utf-8' } }); }); // en línea la página ya sale con esa codificación
  await p.addInitScript(() => { window.claude = { use: async n => n === 'sample' ? { limits: async () => ({ images: true }), json: async t => { window.PIDE = t; return window.RESP; } } : null }; });
  await p.goto('http://localhost:' + port + '/index.html');
  const wa = async () => decodeURIComponent(await p.getAttribute('#pedir', 'href')), toca = s => p.evaluate(s => document.querySelector(s).click(), s);
  const foto = async n => { await p.evaluate(() => { document.activeElement.blur(); document.querySelectorAll('.tira').forEach(t => { t.scrollLeft = 0; }); }); await p.locator('.escena').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${OUT}/am3d-${cel || 'pc'}-${n}.png`, fullPage: !cel }); };
  ok(await p.locator('#escoge').isHidden(), 'con mascota no salen las muñecas');
  await p.click('#tipo-persona'); await p.evaluate(() => { document.querySelector('details').open = true; }); ok(await p.locator('#escoge').isVisible(), 'tarjetas');
  const pls = await p.$$eval('#plantillas button', l => l.map(x => x.dataset.plantilla)), pes = await p.$$eval('#cabellos button', l => l.map(x => x.dataset.cabello)); ok(pls.length === 12 && pes.length === 12, pls.length + ' y ' + pes.length);
  await p.waitForFunction(() => { document.querySelectorAll('.tira img').forEach(i => { i.loading = 'eager'; }); return [...document.querySelectorAll('.tira img')].every(i => i.complete && i.naturalWidth); });
  // todas las parejas: que se armen sin error, con pelo del color escogido (solo cuentas, sin dibujar)
  if (!cel) { const n = await p.evaluate(() => { let n = 0; const malas = []; LRMuneco.PLANTILLAS.forEach(q => q.tam.forEach(alto => Object.keys(LRMuneco.PELOS).forEach(peinado => { if (q.sin.includes(peinado)) return; const z = {}; q.zonas.forEach((x, i) => { z[x[0]] = '#0000' + (10 + i); }); const c = LRVisor3D.armar(LRMuneco.piezas({ plantilla: q.id, peinado, alto, pelo: '#ff0000', zonas: z }, i => i)); n++;
    const falta = ['#ff0000'].concat(Object.values(z)).filter(k => !c.some(f => f.c === k)), raro = c.some(f => f.p.some(a => a.some(v => !isFinite(v)))), piso = Math.min(...c.filter(f => f.c === '#ff0000').flatMap(f => f.p.map(a => a[1]))); if (falta.length || raro || piso < 0) malas.push([q.id, peinado, alto, falta.join(), raro, piso].join(' ')); }))); return { n, malas }; }); ok(!n.malas.length, n.malas.slice(0, 5).join(' | ')); console.log(n.n + ' combinaciones armadas'); }
  await toca('[data-cabello="trenzas"]'); ok(/dos trenzas/.test(await wa()), 'trenzas en el pedido'); await foto('vestido-trenzas'); if (cel) { await p.locator('#plantillas').scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, 330)); await p.screenshot({ path: `${OUT}/am3d-cel-tarjetas.png` }); }
  await toca('[data-plantilla="viajera"]'); ok(/Antonia/.test(await wa()) && /dos trenzas/.test(await wa()), 'la plantilla conserva el cabello'); ok(await p.isDisabled('[data-cabello="mono"]'), 'con boina no hay moño'); ok(/15 cm/.test(await p.textContent('#sello')), 'tamaño');
  await p.selectOption('[data-zona="pelo"]', { label: 'Negro' }); await p.selectOption('[data-zona="naranja"]', { label: 'Rojo' }); ok(/boina: rojo/.test(await wa()) && /color negro/.test(await wa()), 'colores: ' + await wa()); await foto('viajera');
  await toca('[data-plantilla="cabezona"]'); ok(/11 cm/.test(await p.textContent('#sello')) && /color negro/.test(await wa()), 'cabezona conserva el pelo'); await toca('[data-cabello="monitos"]'); await foto('cabezona');
  await toca('[data-plantilla="sencilla"]'); ok(await p.locator('#p-manga').isVisible() && await p.locator('#zona-cabellos').isHidden(), 'sencilla con sus campos'); await p.selectOption('#p-alto', '30'); ok(/30 cm/.test(await p.textContent('#sello')), '30 cm'); await p.selectOption('#p-ropa', 'falda'); ok(/falda/.test(await wa()), 'falda sencilla');
  await toca('[data-plantilla="pantalon"]'); ok(/15 cm/.test(await p.textContent('#sello')), 'vuelve a 15'); await p.selectOption('#p-alto', '20'); ok(/20 cm/.test(await wa()), '20 cm');
  // Rosina (simulada) escoge plantilla y cabello
  await p.evaluate(() => { window.RESP = { tipo: 'persona', nota: '¡Qué lindos crespos!', piel: '#A9774F', pelo: '#232023', camisa: '#F5D130', abajo: '#33357A', zapatos: '#FFFFFF', peinado: 'crespo', ropa: 'falda', manga: 'corta' }; });
  await p.setInputFiles('#foto', { name: 'f.png', mimeType: 'image/png', buffer: await p.locator('.top h1').screenshot() }); await p.waitForFunction(() => !document.getElementById('crear').disabled); await p.click('#crear'); await p.waitForFunction(() => /crespos/.test(document.getElementById('rosina').textContent));
  const t = await wa(); ok(/Blusa y falda/.test(t) && /crespo/.test(t) && /color negro/.test(t) && /amarillo/.test(t), 'Rosina: ' + t); ok(/monitos/.test(await p.evaluate(() => window.PIDE)), 'Rosina conoce los cabellos'); await foto('rosina');
  const l = p.locator('#lienzo-foto'); await l.scrollIntoViewIfNeeded(); await l.click({ position: { x: 5, y: 5 } }); ok(await p.locator('[data-usar="abajo"]').count() === 1, 'tocar la foto ofrece las partes'); await toca('[data-usar="camisa"]');
  await p.click('#tipo-pareja'); ok(/pareja/.test(await wa()) && (await wa()).split('modelo').length === 3, 'pareja: ' + await wa()); await p.click('#sel-1'); await toca('[data-plantilla="chaqueta"]'); ok(/Tomás/.test(await wa()), 'la segunda cambia sola: ' + await wa()); await foto('pareja');
  await p.click('#sel-0'); ok(await p.getAttribute('[data-plantilla="falda"]', 'aria-pressed') === 'true', 'la primera sigue igual');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'ancho');
  console.log('muñecas', cel || 'pc', mal ? mal + ' fallas' : 'Todo bien'); await b.close(); process.exit(mal ? 1 : 0);
})();
