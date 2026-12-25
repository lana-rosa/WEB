// Prueba de la página unida. Carpeta servida: index.html (muestra.html), js/amigurumi.js, img/ (hornear.js) y mini/.
// Uso: node probar_unida.js <http://localhost:puerto/> <carpeta de fotos> [cel]   (PER= foto de una persona, DOS= foto de dos personas)
const { chromium } = require('playwright'), [, , URL0, OUT, cel] = process.argv; let mal = 0; const ok = (c, m) => { if (!c) { mal++; console.log('FALLA', m); } };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: cel ? { width: 390, height: 844 } : { width: 1280, height: 900 }, deviceScaleFactor: 2 }), pedidos = []; let peso = 0;
  p.setDefaultTimeout(8000); p.on('pageerror', e => { mal++; console.log('ERR', e.message); });
  p.on('response', async r => { pedidos.push(r.url()); if (r.status() >= 400 && !/favicon/.test(r.url())) { mal++; console.log(r.status(), r.url()); } else if (/^http/.test(r.url())) peso += +(r.headers()['content-length'] || 0); });
  p.on('request', q => { if (q.method() !== 'GET' || /^data:/.test(q.url()) && q.url().length > 5e5 || !/^(data|blob):/.test(q.url()) && !q.url().startsWith(URL0)) { mal++; console.log('SALE ALGO', q.method(), q.url().slice(0, 80)); } });
  const listo = async () => { await p.waitForFunction(() => document.getElementById('am-carga').hidden); await p.waitForLoadState('networkidle'); await p.waitForTimeout(60); };
  const huella = () => p.evaluate(() => { const c = document.getElementById('am-lienzo'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { s = (s * 31 + d[i] * 3 + d[i + 1] * 5 + d[i + 2]) % 1e9; n++; } return n + ':' + s; });
  const foto = n => p.screenshot({ path: `${OUT}/${cel || 'pc'}-${n}.png` }), texto = async () => decodeURIComponent(await p.getAttribute('#am-usar', 'href')), ancho = async n => ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'se sale de ancho: ' + n);
  const cambia = async (sel, m) => { const a = await huella(); await p.click(sel); await listo(); ok(await huella() !== a, 'no cambió: ' + (m || sel)); };
  await p.goto(URL0); await p.waitForFunction(() => document.getElementById('am-carga').hidden); console.log('peso hasta ver el primer muñeco:', Math.round(peso / 1024), 'KB'); await listo(); console.log('peso con el giro completo:', Math.round(peso / 1024), 'KB');
  ok(await p.locator('#am-op').innerHTML() === '', 'primero se escoge cómo empezar'); await foto('1-inicio'); await ancho('inicio');
  await p.click('#am-yo'); await listo(); ok(await p.locator('#am-lado-foto').isHidden(), 'sin foto'); await p.screenshot({ path: `${OUT}/${cel || 'pc'}-2-pagina.png`, fullPage: true });
  const L = await p.evaluate(() => LRListaMunecos), n0 = Object.keys(L.cabellos).length;
  for (const m of L.munecos) { // todas las parejas muñeco + cabello se dibujan y quedan en el pedido
    if (await p.getAttribute(`[data-muneco="${m.id}"]`, 'aria-pressed') !== 'true') await cambia(`[data-muneco="${m.id}"]`);
    const vis = await p.$$eval('[data-pelo]', x => x.map(e => e.dataset.pelo)); ok(vis.length && vis.every(c => L.cabellos[c].en.includes(m.capa) && !m.sin.includes(c)), 'cabellos de ' + m.id);
    let ant = ''; for (const c of vis) { await p.click(`[data-pelo="${c}"]`); await listo(); const h = await huella(); ok(h !== ant, m.id + ' ' + c); ant = h; const t = await texto(); ok(t.includes('cabello=' + c) && t.includes('ropa=' + m.id) && !/undefined|NaN/.test(t), 'código ' + m.id + ' ' + c); }
    for (const z of m.zonas) { await p.click(`[data-parte="${z[0]}"]`); const act = await p.getAttribute('.am-sw[aria-checked="true"]', 'data-hilo'); await cambia(`[data-hilo="${act === 'rojo' ? 'negro' : 'rojo'}"]`, m.id + ' zona ' + z[1]); await p.click(`[data-hilo="${act}"]`); }
  }
  await p.click('[data-muneco="lectora"]'); await listo(); await p.click('[data-pelo="trenzas"]'); await listo(); const h0 = await huella(); await cambia('#am-lado'); await cambia('#am-atras'); await p.click('#am-frente'); await listo(); ok(await huella() === h0, 'de frente vuelve igual');
  await p.click('#am-girar'); await p.waitForTimeout(400); ok(await p.textContent('#am-girar') === 'Parar', 'girar'); await p.click('#am-girar'); await p.click('#am-frente'); await p.evaluate(() => scrollTo(0, 0)); await foto('3-lectora'); await ancho('lectora');
  await p.click('[data-quien="mascota"]'); await listo(); for (const a of L.animales) { await p.click(`[data-animal="${a}"]`); await listo(); ok((await texto()).includes('figura=' + a), a); } await cambia('[data-manchas="uno"]'); ok(!/dos=/.test(await texto()), 'un color'); await cambia('[data-manchas="manchas"]'); await foto('4-mascota');
  await p.click('[data-quien="pareja"]'); await listo(); if (await p.getAttribute('[data-clase="persona"]', 'aria-pressed') !== 'true') await p.click('[data-clase="persona"]'); await listo();
  await p.click('[data-act="1"]'); await listo(); await p.click('[data-muneco="chaqueta"]'); await listo(); const t2 = await texto(); ok((t2.match(/\[LR3D/g) || []).length === 2 && /Muñeco 1/.test(t2) && /Muñeco 2/.test(t2), 'dos códigos'); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(80); await foto('5-pareja'); await ancho('pareja');
  await cambia('[data-clase="mascota"]', 'persona con mascota'); await foto('6-persona-mascota'); await p.click('[data-clase="persona"]'); await listo();
  if (process.env.DOS) { const t0 = await texto(); await p.setInputFiles('#am-archivo', process.env.DOS); await listo(); ok((await texto()).startsWith(t0), 'la pareja espera a que acomoden cada cara');
    for (const i of [0, 1]) { await p.click(`[data-act="${i}"]`); await p.evaluate(() => { const r = document.getElementById('am-zoom'); r.value = 150; r.dispatchEvent(new Event('input')); }); await p.evaluate(() => scrollTo(0, 0)); // y se arrastra hasta la cara
      const c = await p.locator('#am-foto').boundingBox(), k = c.width / 500, X = c.x + c.width / 2, Y = c.y + c.height / 2, pos = [[+process.env.DX0 || 0, +process.env.DY0 || 0], [+process.env.DX1 || 0, +process.env.DY1 || 0]][i]; await p.mouse.move(X, Y); await p.mouse.down(); await p.mouse.move(X + pos[0] * k, Y + pos[1] * k, { steps: 6 }); await p.mouse.up(); await listo(); }
    console.log((await texto()).match(/Colores: [^.]*/g).join(' | ')); await foto('7-foto-pareja'); await ancho('foto pareja'); ok(/Te envío la foto/.test(await texto()), 'menciona la foto'); }
  if (process.env.PER) {
    await p.click('[data-quien="persona"]'); await p.click('[data-muneco="vestido"]'); await p.setInputFiles('#am-archivo', process.env.PER); await listo(); console.log((await texto()).match(/Colores: [^.]*/)[0]); await foto('8-foto'); await ancho('foto');
    const t = await texto(); await p.click('[data-parte="zapatos"]'); await p.evaluate(() => scrollTo(0, 0)); const c = await p.locator('#am-foto').boundingBox(); await p.mouse.click(c.x + c.width / 2, c.y + c.height - 8); await p.waitForTimeout(80); ok(await texto() !== t, 'tocar la foto cambia el color');
    await p.click('#am-yo'); await listo(); ok(await p.locator('#am-lado-foto').isHidden() && !/Te envío la foto/.test(await texto()), 'soltar la foto');
  }
  ok(!pedidos.some(u => /motor|plantilla|visor3d|escrito|persona-lr|muneco-lr|three/.test(u)), 'no se entrega el patrón'); console.log(n0 + ' cabellos, ' + L.munecos.length + ' muñecos');
  if (cel) { await p.evaluate(() => document.querySelector('.am-sws').scrollIntoView({ block: 'end' })); await p.waitForTimeout(100); const v = await p.locator('.am-vista').boundingBox(), sw = await p.locator('.am-sws').boundingBox(); ok(v.y >= -1 && v.y + v.height <= sw.y, 'muñeco a la vista al escoger color'); await foto('9-colores');
    const cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await p.click('[data-quien="pareja"]'); await listo();
    const v0 = await p.evaluate(async () => { const c = document.getElementById('am-lienzo'); let n = 0, a = ''; const cx = c.getContext('2d'), o = cx.clearRect.bind(cx); cx.clearRect = (...x) => { n++; o(...x); }; document.getElementById('am-girar').click(); await new Promise(z => setTimeout(z, 3000)); document.getElementById('am-girar').click(); return n / 3; }); console.log('pareja girando en un celular lento, primera vuelta:', v0.toFixed(1), 'cuadros por segundo'); }
  console.log(cel || 'pc', mal ? mal + ' fallas' : 'Todo bien'); await b.close(); process.exit(mal ? 1 : 0);
})();
