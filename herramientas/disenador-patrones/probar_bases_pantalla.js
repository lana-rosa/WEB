// Prueba en pantalla de las bases (cuerpos, figuras, ropa), del panel «Vestir el cuerpo base» y de «Patrones para aprender».
// Uso: node probar_bases_pantalla.js [pc|cel] <carpeta de preparar.sh>/disenador [biblioteca.json] [estudio.json] [parte: listas|hilos|vestir|mascotas|aprender]   FOTO=<prefijo> guarda capturas
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const cel = process.argv[2] === 'cel', DIR = process.argv[3], leer = (i, d) => process.argv[i] ? JSON.parse(fs.readFileSync(process.argv[i])) : d, U = 'data/users/u1';
const D = JSON.stringify({ piezas: [{ id: 'a', nombre: 'Cabeza', forma: 'bola', ancho: 8, alto: 8, color: 'Miratex|Hilo Macramé|87', cantidad: 1, papel: 'otra', cerrada: true, franjas: [], manchas: [] }], muestra: { pb4: 10, v4: 10 }, modo: 'libre', linea: 'Miratex|Hilo Macramé' });
const BIBL = leer(4, Object.fromEntries(Array.from({ length: 12 }, (_, i) => ['d-p' + i, { titulo: 'Diseño ' + i, nota: '', actualizado: 1700000000000 + i, datos: D }]))), VIVOS = Object.keys(BIBL).filter(k => BIBL[k].datos && !BIBL[k].borrado);
const EST = leer(5, Object.fromEntries(VIVOS.slice(4).map(k => [k, { e: 1, t: 1 }]))), nEst = VIVOS.filter(k => EST[k]).length, nMios = VIVOS.length - nEst;
const PARTE = process.argv[6] || '', va = x => !PARTE || PARTE === x;
let mal = 0; const ver = (t, ok, x) => { if (!ok) mal++; console.log(ok ? 'bien' : 'MAL ', t, x === undefined ? '' : x); };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(DIR, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { const h = /\.html$/.test(f); r.writeHead(e ? 404 : 200, { 'Content-Type': h ? 'text/html; charset=utf-8' : /\.js$/.test(f) ? 'text/javascript' : 'image/webp' }); r.end(h && b ? String(b).replace('<script>\n{\n', '<script>\n').replace(/\}\n<\/script>\s*$/, '</script>') : b); }); }).listen(0);
  const url = `http://localhost:${srv.address().port}/`, b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), nube = { [U + '/estudio']: { m: JSON.stringify(EST) } };
  Object.entries(BIBL).forEach(([k, v]) => { const x = { ...v }; if (x.mini) { x.miniV = x.miniV || x.actualizado; nube[U + '/lists/minis/' + k] = { m: x.mini, v: x.miniV }; delete x.mini; } nube[U + '/' + k] = x; }); const antes = JSON.stringify(Object.entries(nube).filter(([k]) => k.startsWith(U + '/d-')));
  async function aparato() {
    const c = await b.newContext({ viewport: cel ? { width: 390, height: 844 } : { width: 1280, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' }); await c.route(/fonts\.g/, r => r.abort());
    await c.exposeFunction('__lee', p => nube[p] || null); await c.exposeFunction('__todos', p => Object.keys(nube).filter(k => k.startsWith(p + '/') && !k.slice(p.length + 1).includes('/')).map(k => [k.slice(p.length + 1), nube[k]])); await c.exposeFunction('__pon', (p, v) => { nube[p] = v; });
    await c.addInitScript(() => { const s = (id, v) => ({ id, exists: !!v, data: () => v }), col = p => ({ doc: id => ({ get: async () => s(id, await window.__lee(p + '/' + id)), set: v => window.__pon(p + '/' + id, JSON.parse(JSON.stringify(v))) }), get: async () => ({ docs: (await window.__todos(p)).map(([i, v]) => s(i, v)) }), onSnapshot: f => { window.__todos(p).then(l => f({ metadata: {}, docs: l.map(x => s(...x)) })); } }); window.claude = { use: async n => n === 'db' ? { collection: col } : n === 'user' ? { id: async () => 'u1' } : null }; });
    const p = await c.newPage(); p.setDefaultTimeout(12000); p.on('pageerror', e => ver('error en la página', false, e.message)); await p.goto(url); await p.waitForTimeout(3000); return { c, p };
  }
  const A = await aparato(), p = A.p, foto = async (n, full) => process.env.FOTO && p.screenshot({ path: `${process.env.FOTO}-${cel ? 'cel' : 'pc'}-${n}.png`, fullPage: !!full });
  const ancho = async t => ver('sin desborde: ' + t, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)), n = (q, s = p) => s.locator(q).count(), mios = q => n('#tarjetas .tarj', q);
  const casa = () => p.evaluate(() => irCasa()).then(() => p.waitForTimeout(400)), est = () => p.evaluate(() => ({ t: E.titulo, n: E.piezas.length, m: E.muestra, base: E.base && JSON.parse(JSON.stringify(E.base)), e: JSON.stringify(E.escritas), tam: document.getElementById('tam-corto').textContent }));
  const abre = async k => { await p.locator(`[data-base="${k}"]`).click(); await p.waitForTimeout(1100); };
  if (va('listas')) {
  ver('arriba salen solo los suyos', await mios() === nMios, `${await mios()} de ${nMios}`); ver('seis cuerpos base', await n('[data-base]') === 6); await ancho('inicio'); await foto('1-inicio');
  ver('no se escribió ningún diseño al abrir', antes === JSON.stringify(Object.entries(nube).filter(([k]) => k.startsWith(U + '/d-'))));
  await p.locator('[data-ba="figuras"]').click(); ver('quince figuras', await n('[data-base]') === 15); await ancho('figuras'); await foto('2-figuras');
  await p.locator('[data-ba="ropa"]').click(); ver('veintiuna prendas', await n('[data-base]') === 21); await ancho('ropa'); await foto('3-ropa'); await p.locator('[data-sola="1"]').click(); ver('trece prendas sueltas', await n('[data-base]') === 13, await n('[data-base]'));
  ver('todas las fotos cargan', await p.evaluate(async () => { const l = [...document.querySelectorAll('#ba-tarjetas img')]; l.forEach(i => i.loading = 'eager'); await Promise.all(l.map(i => i.decode().catch(() => 0))); return l.every(i => i.naturalWidth); }));
  await abre('r-chaqueta'); const e = await est(); ver('chaqueta sola: cuerpo y manga', e.n === 2, e.t + ' · ' + e.tam); await foto('4-prenda-sola'); await ancho('prenda sola'); await casa();
  }
  // cuerpo base: hilo y tamaño
  let e; const hilos = await p.locator('#ba-hilo option:not([disabled])').evaluateAll(l => l.map(x => x.value)); ver('hilos con muestra', hilos.length >= 3, hilos.join(', '));
  if (va('hilos')) for (const h of hilos) { await p.locator('#ba-hilo').selectOption(h); const t = await p.locator('[data-batam]').allTextContents(); await p.locator('[data-batam]').last().click(); await abre('c-m'); e = await est(); const pide = parseInt(t[t.length - 1], 10), da = parseFloat((/unos ([\d,]+)/.exec(e.tam) || [0, '0'])[1].replace(',', '.')); ver(`mujer ${pide} cm en ${h}`, Math.abs(da - pide) <= pide * 0.12 + 0.5, `${t.join(' ')} · ${e.tam}`); await casa(); }
  if (va('vestir')) {
  await p.locator('#ba-hilo').selectOption(hilos[0]); await p.locator('[data-batam="15"]').click(); await abre('c-m'); e = await est(); const pelada = e.e; ver('panel de vestir a la vista', await p.locator('#panel-base').isVisible()); 
  // vestir
  const elige = async (id, v) => { await p.locator(id).selectOption(v); await p.waitForTimeout(900); }; await p.locator('#panel-base').scrollIntoViewIfNeeded();
  await elige('#b-pelo', 'melena'); await elige('#b-arriba', 'larga'); await elige('#b-abajo', 'falda'); await elige('#b-abrigo', 'chaqueta'); await elige('#b-cuello', 'bufanda'); e = await est(); ver('vestida', e.n > 6 && e.base.abrigo === 'chaqueta', e.t); await foto('5-vestir'); await ancho('vestir'); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300); await foto('6-vestida');
  await p.selectOption('#b-gorro', 'sombrero'); await p.selectOption('#b-gafas', 'cuadradas'); await p.waitForTimeout(900); ver('con gorro no ofrece coletas', !await n('#b-pelo option[value="coletas"]')); await p.selectOption('#b-gorro', ''); await p.selectOption('#b-gafas', ''); await p.waitForTimeout(900);
  await elige('#b-gen', 'h'); e = await est(); ver('pasa a hombre con ropa de hombre', e.base.gen === 'h' && e.base.arriba && e.base.arriba !== 'larga', e.t); await elige('#b-alto', '20'); e = await est(); ver('cambia a 20 cm', /20 cm/.test(e.t), e.t);
  await elige('#b-mat', hilos[hilos.length - 1]); e = await est(); ver('cambia de hilo y conserva la ropa', e.m.pb4 !== 10 && e.base.abrigo === 'chaqueta', e.tam);
  const pasos = 11; for (let i = 0; i < pasos; i++) { await p.evaluate(() => document.getElementById('paso-atras').click()); await p.waitForTimeout(250); } e = await est(); ver('deshacer todo vuelve al cuerpo pelado', e.e === pelada && e.base.pelo === '', e.t);
  await p.evaluate(() => document.getElementById('paso-adelante').click()); await p.waitForTimeout(400); ver('rehacer', (await est()).base.pelo === 'melena');
  await p.waitForTimeout(2500); await casa(); ver('lo nuevo queda en sus diseños', await mios() > nMios);
  // al volver a abrirlo sigue siendo base
  await p.locator('#tarjetas .tarj .abre').first().click(); await p.waitForTimeout(800); await p.evaluate(() => verVista('forma')); await p.waitForTimeout(400); ver('al reabrir, el panel sigue', await p.locator('#panel-base').isVisible() && (await est()).base.pelo === 'melena'); await casa();
  }
  if (va('mascotas')) {
  for (const k of ['perro', 'conejo', 'oso', 'gato']) { await abre('c-' + k); e = await est(); ver('mascota ' + k, /base/.test(e.t) && !await p.locator('#panel-base').isVisible(), e.t); await casa(); }
  await p.locator('[data-ba="figuras"]').click(); for (const k of ['circulo', 'ovalop', 'cuadrado', 'esfera', 'triangulo']) { await abre('f-' + k); e = await est(); ver('figura ' + k, e.n === 1 && Math.abs(parseFloat(/unos ([\d,]+)/.exec(e.tam)[1].replace(',', '.')) - 8) <= 1.5, e.t + ' · ' + e.tam); if (k === 'circulo') await foto('7-circulo'); await casa(); }
  }
  // patrones para aprender
  if (va('aprender')) {
  const m0 = await mios(); await p.locator('#h-estudio').scrollIntoViewIfNeeded(); await foto('8-al-estudio'); await p.locator('#h-estudio').click(); await p.waitForTimeout(500); ver('están todos los de aprender', await mios() === nEst, `${await mios()} de ${nEst}`); await p.evaluate(() => document.querySelector('.estante').scrollIntoView()); await foto('9-estudio'); await ancho('estudio');
  const k = await p.locator('#tarjetas .tarj').first().getAttribute('data-k'); await p.locator(`[data-mas="${k}"]`).click(); await p.locator(`[data-mover="${k}"]`).click(); await p.waitForTimeout(500); ver('uno pasa a los suyos', await mios() === nEst - 1);
  const B = await aparato(); ver('el otro aparato lo ve igual', await mios(B.p) === m0 + 1, `${await mios(B.p)} y ${m0 + 1}`); await B.c.close();
  await p.locator('#aviso button').click(); await p.waitForTimeout(500); ver('y se puede arrepentir', await mios() === nEst); await p.locator('#h-estudio').click(); await p.waitForTimeout(300); ver('volver a los suyos', await mios() === m0);
  }
  const ahora = Object.fromEntries(Object.entries(nube)), cambio = VIVOS.filter(x => ahora[U + '/' + x].datos !== BIBL[x].datos || ahora[U + '/' + x].titulo !== BIBL[x].titulo || ahora[U + '/' + x].borrado); ver('los diseños de antes, iguales', !cambio.length, cambio.join(', '));
  console.log(cel ? 'cel' : 'pc', mal ? mal + ' MAL' : 'todo bien'); await b.close(); srv.close(); process.exit(mal ? 1 : 0);
})().catch(e => { console.log('MAL', e.message.slice(0, 600)); process.exit(1); });
