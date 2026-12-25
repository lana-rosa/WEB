// Prueba de «Arma tu muñeco». Uso: node probar_arma.js <http://localhost:puerto/> <carpeta de fotos> [cel]   (PER= y CAN= dan una foto de persona y una de perro para probar la subida)
const { chromium } = require('playwright'), [, , URL0, OUT, cel] = process.argv; let mal = 0; const ok = (c, m) => { if (!c) { mal++; console.log('FALLA', m); } };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: cel ? { width: 390, height: 844 } : { width: 1280, height: 900 }, deviceScaleFactor: cel ? 2 : 1 }), pedidos = [];
  p.setDefaultTimeout(8000); p.on('pageerror', e => { mal++; console.log('ERR', e.message); }); p.on('response', r => { pedidos.push(r.url()); if (r.status() >= 400 && !/favicon/.test(r.url())) { mal++; console.log(r.status(), r.url()); } });
  const listo = async () => { await p.waitForFunction(() => document.getElementById('am-carga').hidden); await p.waitForLoadState('networkidle'); };
  const huella = () => p.evaluate(() => { const c = document.getElementById('am-lienzo'), d = c.getContext('2d').getImageData(0, 0, 500, 500).data; let s = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { s = (s * 31 + d[i] * 3 + d[i + 1] * 5 + d[i + 2]) % 1e9; n++; } return n + ':' + s; });
  const foto = n => p.locator('#am-lienzo').screenshot({ path: `${OUT}/arma-${cel || 'pc'}-${n}.png` }), texto = async () => decodeURIComponent(await p.getAttribute('#am-usar', 'href'));
  p.on('request', q => { if (q.method() !== 'GET' || /^data:/.test(q.url()) && q.url().length > 5e5) { mal++; console.log('SALE ALGO', q.method(), q.url().slice(0, 80)); } });
  await p.goto(URL0); await listo(); await foto('muneca'); ok(await p.locator('#am-lado-foto').isHidden(), 'sin foto al empezar'); await p.click('[data-fig="perro"]'); await listo(); await p.screenshot({ path: `${OUT}/arma-${cel || 'pc'}-pagina.png`, fullPage: true });
  const h0 = await huella(); ok(parseInt(h0) > 20000, 'se dibuja');
  await p.click('#am-lado'); await p.waitForTimeout(60); const h1 = await huella(); ok(h1 !== h0, 'lado'); await foto('perro-lado');
  await p.click('#am-atras'); await p.waitForTimeout(60); ok(await huella() !== h1, 'atrás'); await foto('perro-atras');
  await p.click('#am-frente'); await p.waitForTimeout(60); ok(await huella() === h0, 'frente vuelve igual');
  const bx = await p.locator('#am-lienzo').boundingBox(); await p.mouse.move(bx.x + 150, bx.y + 100); await p.mouse.down(); await p.mouse.move(bx.x + 200, bx.y + 100, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(60); ok(await huella() !== h0, 'arrastrar');
  await p.focus('#am-lienzo'); for (let i = 0; i < 3; i++) await p.keyboard.press('ArrowLeft'); await p.click('#am-girar'); await p.waitForTimeout(300); ok(await p.textContent('#am-girar') === 'Parar', 'girar'); await p.click('#am-girar'); await p.click('#am-frente');
  await p.click('[data-parte="dos"]'); await p.click('[data-hilo="negro"]'); await p.waitForTimeout(60); ok(await huella() !== h0, 'color'); ok(/segundo color: negro/.test(await texto()) && /dos=negro/.test(await texto()), 'pedido color'); ok(await p.evaluate(() => document.activeElement.dataset.hilo) === 'negro', 'foco');
  await foto('perro-negro'); await p.click('[data-manchas="uno"]'); ok(!/dos=/.test(await texto()), 'un color');
  await p.click('[data-tam="20"]'); ok(/20 cm/.test(await texto()) && /tam=20/.test(await texto()), 'tamaño');
  for (const f of ['gato', 'oso', 'conejo']) { await p.click(`[data-fig="${f}"]`); await listo(); await foto(f); }
  await p.click('[data-fig="persona"]'); await listo(); await foto('persona-melena-vestido'); await p.click('[data-pelo="corto"]'); await p.click('[data-ropa="pantalon"]'); await listo(); await foto('persona-corto-pantalon'); await p.click('[data-pelo="crespo"]'); await listo(); await foto('persona-crespo-pantalon');
  await p.click('[data-pelo="largo"]'); for (const r of ['falda', 'vestido']) { await p.click(`[data-ropa="${r}"]`); await listo(); await foto('persona-largo-' + r); }
  ok(!/pantalón o falda/.test(await texto()), 'vestido sin abajo'); ok(/wa\.me\/573205072801/.test(await p.getAttribute('#am-usar', 'href')), 'whatsapp');
  if (process.env.PER) {
    ok(!/Te envío la foto/.test(await texto()), 'sin foto no la menciona');
    await p.setInputFiles('#am-archivo', process.env.PER); await p.waitForFunction(() => !document.getElementById('am-lado-foto').hidden); await listo(); ok(/Te envío la foto/.test(await texto()), 'menciona la foto');
    const pon = (x, y, z) => p.evaluate(([x, y, z]) => { const r = document.getElementById('am-zoom'); r.value = z; r.dispatchEvent(new Event('input')); r.dispatchEvent(new Event('change')); }, [x, y, z]); await pon(0, 0, 115);
    const caja = await p.locator('#am-foto').boundingBox(), arr = async (dx, dy) => { const c = await p.locator('#am-foto').boundingBox(); await p.mouse.move(c.x + 80, c.y + 80); await p.mouse.down(); await p.mouse.move(c.x + 80 + dx, c.y + 80 + dy, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(80); };
    await arr(0, +process.env.PERY || 0); const t = await texto(); console.log(t.match(/Colores: [^.]*/)[0]); await p.screenshot({ path: `${OUT}/arma-${cel || 'pc'}-foto-persona.png` });
    await p.click('[data-parte="camisa"]'); const c = await p.locator('#am-foto').boundingBox(); await p.mouse.click(c.x + 6, c.y + 6); await p.waitForTimeout(80); ok(await texto() !== t, 'tocar la foto cambia el color');
    await p.click('[data-fig="perro"]'); await listo(); await p.setInputFiles('#am-archivo', process.env.CAN); await listo(); await p.waitForTimeout(150); console.log((await texto()).match(/Diseño armado.*?Código/)[0]); await p.screenshot({ path: `${OUT}/arma-${cel || 'pc'}-foto-perro.png` });
  }
  ok(!pedidos.some(u => /motor|plantilla|visor3d|modelos|three/.test(u)), 'no se entrega el patrón');
  if (cel) { await p.locator('[data-tam="20"]').scrollIntoViewIfNeeded(); await p.evaluate(() => document.querySelector('.am-sws').scrollIntoView({ block: 'end' })); await p.waitForTimeout(100); const v = await p.locator('.am-vista').boundingBox(), sw = await p.locator('.am-sws').boundingBox(); ok(v.y >= -1 && v.y + v.height <= sw.y, 'muñeco a la vista al escoger color'); await p.screenshot({ path: `${OUT}/arma-cel-colores.png` }); }
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'ancho');
  console.log(cel || 'pc', mal ? mal + ' fallas' : 'Todo bien'); await b.close(); process.exit(mal ? 1 : 0);
})();
