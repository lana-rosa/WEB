// Deshacer y rehacer cualquier cambio. Uso: node probar_pasos.js <carpeta de preparar.sh>/disenador <carpeta de fotos> [cel]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), [, , DIR, OUT, cel] = process.argv; let mal = 0; const ok = (c, m) => { if (!c) { mal++; console.log('FALLA:', m); } };
(async () => {
  const asoma = "Object.defineProperties(window, { E: { get: () => E }, foto: { get: () => fotoE }, pinta: { get: () => k => { E.pintura = E.pintura || {}; const c = E.linea && deLinea(E.linea)[3].id; E.pintura[activo().key] = Object.assign({}, E.pintura[activo().key], { ['3:' + k]: c }); todo(); } } }); const visor = window.visor = ";
  const srv = http.createServer((q, r) => fs.readFile(path.join(DIR, q.url.split('?')[0].replace(/\/$/, '/index.html')), (e, b) => { r.writeHead(e ? 404 : 200, { 'Content-Type': (/\.js/.test(q.url) ? 'text/javascript' : 'text/html') + '; charset=utf-8' }); r.end(!e && /\/$/.test(q.url) ? String(b).replace('const visor = ', asoma) : b); })).listen(0);
  const b = await chromium.launch(), p = await b.newPage({ viewport: cel ? { width: 390, height: 844 } : { width: 1280, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' }); p.setDefaultTimeout(8000);
  p.on('pageerror', e => { mal++; console.log('ERR', e.message); }); await p.route(/fonts\./, r => r.abort()); await p.addInitScript(() => localStorage.setItem('lrVista3D', 'liviano')); await p.goto('http://localhost:' + srv.address().port + '/'); await p.waitForTimeout(300);
  const clic = s => p.evaluate(s => document.querySelector(s).click(), s), pon = (id, v) => p.evaluate(([id, v]) => { const c = document.getElementById(id); if (c.type === 'checkbox') c.checked = v; else c.value = v; c.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]);
  const foto = () => p.evaluate(() => foto()), dice = () => p.textContent('#paso-dice'), lista = () => p.textContent('#vueltas'), puede = () => p.evaluate(() => [!document.getElementById('paso-atras').disabled, !document.getElementById('paso-adelante').disabled]);
  await p.click('#h-nuevo'); await p.click('#n-ejemplo'); await p.waitForTimeout(300); ok((await puede()).join() === 'false,false', 'al empezar no hay nada que deshacer');
  // cada cambio, su nombre, y de vuelta
  const cambios = [
    ['color', () => p.evaluate(() => { const c = document.getElementById('color'); c.selectedIndex = (c.selectedIndex + 3) % c.options.length; c.dispatchEvent(new Event('change', { bubbles: true })); }), /el color de Cabeza/],
    ['ancho', () => pon('ancho', 7), /las medidas de Cabeza/], ['nombre', () => pon('nombre', 'Cabezota'), /nombre de la pieza/], ['franja', () => clic('#mas-franja'), /las franjas/], ['mancha', () => clic('[data-quitar="manchas"]'), /las manchas/],
    ['título', () => pon('titulo', 'Panda'), /nombre del diseño/], ['muestra', () => pon('pb4', 9), /la muestra/], ['pieza', async () => { await clic('#mas-pieza'); await clic('#nueva'); }, /la pieza Pieza 5/], ['quitar', async () => { await clic('#borrar'); await clic('#borrar'); }, /la pieza/],
    ['cara', () => pon('ca-ojos', 12), /la cara|detalle/], ['pintar', () => p.evaluate(() => pinta(2)), /puntos pintados/], ['acomodar', () => clic('[data-aj="y"]'), /el acomodo/], ['avance', () => clic('#vueltas [data-v="4"]'), /vueltas marcadas/], ['desmarcar', () => clic('#deshacer'), /vueltas marcadas|último/],
    ['escribir', async () => { await clic('[data-seg="escribir"]'); await clic('#te-rapidos [data-te$=" pb"]'); }, /las vueltas/], ['destejer', async () => { await clic('#te-quitar'); }, /las vueltas/]
  ];
  const fotos = [await foto()], textos = [await lista()], nombres = [];
  for (const [n, hacer] of cambios) { await hacer(); await p.waitForTimeout(40); const f = await foto(); ok(f !== fotos[fotos.length - 1], 'hizo un cambio: ' + n); fotos.push(f); textos.push(await lista()); nombres.push(n); }
  const total = fotos.length - 1;
  for (let i = total - 1; i >= 0; i--) { await clic('#paso-atras'); const f = await foto(), d = await dice(); ok(f === fotos[i], 'deshacer ' + nombres[i]); ok(cambios[i][2].test(d) && /Se deshizo/.test(d), `dice qué deshizo (${nombres[i]}): ${d}`); if (i === 3) await p.screenshot({ path: `${OUT}/${cel || 'pc'}-deshacer.png` }); }
  ok((await puede()).join() === 'false,true', 'al llegar al comienzo no hay más'); ok(await lista() === textos[0], 'el patrón vuelve a decir lo del comienzo'); ok(await p.inputValue('#titulo') === 'Ejemplo' && await p.inputValue('#pb4') === '10', 'las casillas vuelven');
  for (let i = 1; i <= total; i++) { await clic('#paso-adelante'); ok(await foto() === fotos[i], 'rehacer ' + nombres[i - 1]); } ok((await puede()).join() === 'true,false', 'rehecho todo');
  // un cambio nuevo borra lo que se podía rehacer; mirar «Escribir» no es un cambio
  await clic('#paso-atras'); await pon('titulo', 'Otro'); ok((await puede()).join() === 'true,false', 'un cambio nuevo borra lo de rehacer');
  const f1 = await foto(); await clic('[data-i="1"]'); await clic('[data-seg="escribir"]'); await clic('[data-seg="leer"]'); ok(await foto() === f1, 'mirar «Escribir» no cuenta como cambio');
  // teclado: Ctrl+Z en la página deshace; dentro de una casilla, no
  await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Control+z'); ok(await p.inputValue('#titulo') !== 'Otro', 'Ctrl+Z'); await p.keyboard.press('Control+Shift+z'); ok(await p.inputValue('#titulo') === 'Otro', 'Ctrl+Mayús+Z'); const f2 = await foto(); await p.focus('#titulo'); await p.keyboard.press('Control+z'); ok(await foto() === f2, 'en una casilla manda la casilla');
  // lo deshecho queda guardado, y al abrir otro diseño la lista empieza de cero
  await p.evaluate(() => document.activeElement.blur()); await clic('#paso-atras'); const f3 = await foto(); await p.waitForTimeout(1000); await p.reload(); await p.waitForTimeout(400); await p.locator('#tarjetas .tarj .abre').first().click(); await p.waitForTimeout(300); ok(await foto() === f3, 'lo deshecho queda guardado'); ok((await puede()).join() === 'false,false', 'al abrir, la lista empieza de cero');
  // un trazo del pincel es un solo paso
  await clic('#pincel'); const c = await p.locator('.lienzo:visible').first().boundingBox(), f4 = await foto(); await p.mouse.move(c.x + c.width / 2 - 20, c.y + c.height / 2); await p.mouse.down(); await p.mouse.move(c.x + c.width / 2 + 20, c.y + c.height / 2, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(150); ok(await foto() !== f4, 'el pincel pinta'); await clic('#paso-atras'); ok(await foto() === f4, 'un trazo se deshace de una vez'); await clic('#pincel');
  // muñecos de plantilla
  for (const [boton, campo, v] of [['#a-plantilla', 't-alto', '18'], ['#a-persona', 'p-alto', '20'], ['#a-dino', 'd-alto', null]]) {
    await clic('#ir-casa'); await p.click('#h-nuevo'); if (!await p.locator(boton).isVisible()) { await p.keyboard.press('Escape'); continue; } await p.click(boton); await p.waitForTimeout(400); ok((await puede()).join() === 'false,false', boton + ': empieza sin pasos'); const a = await foto(), t = await lista(); if (v) await p.evaluate(([c, v]) => { const x = document.getElementById(c); if (x.tagName === 'SELECT') x.selectedIndex = (x.selectedIndex + 1) % x.options.length; else x.value = +x.value + 3; x.dispatchEvent(new Event('change', { bubbles: true })); }, [campo, v]); else continue;
    ok(await foto() !== a, boton + ': cambia'); await clic('#paso-atras'); ok(await foto() === a && await lista() === t && /el muñeco/.test(await dice()), boton + ': vuelve igual: ' + await dice());
  }
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'se desborda'); await clic('#tab-ficha'); ok(!await p.isVisible('#paso-atras'), 'en «Ficha y PDF» no salen');
  console.log(cel || 'pc', total, 'cambios', mal ? mal + ' fallas' : 'Todo bien'); await b.close(); srv.close(); process.exit(mal ? 1 : 0);
})();
