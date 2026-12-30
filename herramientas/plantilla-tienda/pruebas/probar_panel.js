/* Prueba del panel con ingreso, base y fotos de verdad, en este computador y con datos inventados (necesita Docker, Node y Playwright):
     bash pruebas/base_local.sh && node pruebas/probar_panel.js [carpeta-para-las-fotos] ; bash pruebas/base_local.sh fin */
const { chromium } = require('playwright');
const { execFileSync, spawn } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), crypto = require('crypto');
const RAIZ = path.dirname(__dirname), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'panel-')), FOTOS = process.argv[2];
const JWT = 'clave-inventada-solo-para-pruebas-0123456789', BASE = 'https://ejemplo.supabase.co', PUERTOS = { auth: 5701, rest: 5702, storage: 5703 };
let mal = 0; const ok = (n, v) => { console.log(v ? 'ok   ' : 'FALLA', n); if (!v) mal++; };
const b64 = x => Buffer.from(x).toString('base64url');
const firmar = d => { const t = b64('{"alg":"HS256","typ":"JWT"}') + '.' + b64(JSON.stringify({ iss: 'supabase', exp: 4102444800, ...d })); return t + '.' + crypto.createHmac('sha256', JWT).update(t).digest('base64url'); };
const ANON = firmar({ role: 'anon' }), SERVICIO = firmar({ role: 'service_role' });
const sql = q => execFileSync('docker', ['exec', '-i', '-e', 'PGPASSWORD=prueba', 'tienda-prueba-db', 'psql', '-h', '127.0.0.1', '-v', 'ON_ERROR_STOP=1', '-qAt', '-U', 'postgres', 'postgres'], { input: q, encoding: 'utf8' }).trim();
// Hace de puerta de entrada de Supabase: reparte cada dirección a su servicio
async function supabase(ruta, op = {}) {
  const [, serv] = ruta.split('/'), h = { ...op.headers }; if (!h.authorization) h.authorization = 'Bearer ' + ANON;
  for (const k of ['host', 'content-length', 'accept-encoding']) delete h[k];
  return fetch('http://localhost:' + PUERTOS[serv] + ruta.replace(/^\/\w+\/v1/, ''), { method: op.method || 'POST', headers: h, body: op.body });
}
const llamar = async (tok, ruta, cuerpo, metodo = 'POST') => { const r = await supabase(ruta, { method: metodo, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tok }, body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo) }); const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = t; } return { s: r.status, j }; };
function totp(secreto, mas = 0) {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; let bits = ''; for (const c of secreto.replace(/=+$/, '')) bits += A.indexOf(c).toString(2).padStart(5, '0');
  const k = Buffer.from(bits.match(/.{8}/g).map(x => parseInt(x, 2))), t = Buffer.alloc(8); t.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000) + mas));
  const h = crypto.createHmac('sha1', k).update(t).digest(), o = h[19] & 15; return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, '0');
}
const crear = async correo => (await llamar(SERVICIO, '/auth/v1/admin/users', { email: correo, password: 'Clave-larga-123', email_confirm: true })).j.id;
const clave = async correo => (await llamar(ANON, '/auth/v1/token?grant_type=password', { email: correo, password: 'Clave-larga-123' })).j;
async function dosPasos(correo) {
  const t = (await clave(correo)).access_token, f = (await llamar(t, '/auth/v1/factors', { factor_type: 'totp', friendly_name: 'x' })).j;
  const c = (await llamar(t, `/auth/v1/factors/${f.id}/challenge`, {})).j;
  return (await llamar(t, `/auth/v1/factors/${f.id}/verify`, { challenge_id: c.id, code: totp(f.totp.secret) })).j.access_token;
}
const foto = { name: 'IMG 1.png', mimeType: 'image/png', buffer: null };

(async () => {
  sql(`delete from public.productos; delete from auth.users; insert into public.productos (nombre, slug, categoria, descripcion, precio, existencias, publicado, orden) values
    ('Jabón de avena y miel', 'avena', 'Jabones', 'Suave, para piel seca.', 18000, 12, true, 1), ('Jabón de carbón', 'carbon', 'Jabones', '', 19000, 2, true, 2),
    ('Jabón de <b>rosas</b>', 'rosas', 'Jabones', '', 18000, 0, true, 3), ('Kit para regalar', 'kit', 'Kits', '', 52000, 6, false, 4);`);
  const [duena, otra, terc] = await Promise.all(['duena@ejemplo.com', 'otra@ejemplo.com', 'tercera@ejemplo.com'].map(crear));
  sql(`insert into public.administradoras (id) select id from auth.users where email in ('duena@ejemplo.com', 'tercera@ejemplo.com');`);

  /* ---- La base: visitante, cuenta sin permiso, administradora sin el código, administradora ---- */
  ok('nadie puede crear una cuenta', (await llamar(ANON, '/auth/v1/signup', { email: 'x@ejemplo.com', password: 'Clave-larga-123' })).s >= 400);
  const roles = { visitante: ANON, 'cuenta sin permiso (con dos pasos)': await dosPasos('otra@ejemplo.com'), 'administradora sin el código': (await clave('duena@ejemplo.com')).access_token };
  const admin = await dosPasos('tercera@ejemplo.com'), prod = { nombre: 'Intruso', precio: 1, publicado: true };
  const subir = (tok, nombre, metodo = 'POST') => supabase('/storage/v1/object/fotos-productos/' + nombre, { method: metodo, headers: { authorization: 'Bearer ' + tok, 'content-type': 'image/png' }, body: Buffer.from('iVBORw0KGgo=', 'base64') });
  ok('administradora: sube una foto', (await subir(admin, 'prueba.png')).ok);
  // Aunque alguien haya dejado abierta la carpeta con otro permiso, sigue cerrada
  sql(`create policy "abierta por error" on storage.objects for all to public using (true) with check (true);`);
  for (const [quien, tok] of Object.entries(roles)) {
    ok(quien + ': no ve los productos del panel', (await llamar(tok, '/rest/v1/rpc/panel_productos', {})).s >= 401);
    ok(quien + ': no guarda productos', (await llamar(tok, '/rest/v1/rpc/panel_guardar_producto', { p: prod })).s >= 401);
    for (const t of ['productos', 'administradoras', 'pedidos', 'opiniones']) ok(quien + ': no lee la tabla ' + t, (await llamar(tok, '/rest/v1/' + t, undefined, 'GET')).s >= 401);
    ok(quien + ': no se agrega a la lista', (await llamar(tok, '/rest/v1/administradoras', { id: otra })).s >= 401);
    ok(quien + ': no sube fotos', !(await subir(tok, 'intruso.png')).ok);
    ok(quien + ': no cambia fotos', !(await subir(tok, 'prueba.png', 'PUT')).ok);
    await llamar(tok, '/storage/v1/object/fotos-productos', { prefixes: ['prueba.png'] }, 'DELETE');
    ok(quien + ': no borra fotos', sql(`select count(*) from storage.objects where name = 'prueba.png'`) === '1');
    const l = await llamar(tok, '/storage/v1/object/list/fotos-productos', { prefix: '' }); ok(quien + ': no lista las fotos', !Array.isArray(l.j) || !l.j.length);
  }
  sql(`drop policy "abierta por error" on storage.objects;`);
  ok('la cuenta sin permiso lo sabe', (await llamar(roles['cuenta sin permiso (con dos pasos)'], '/rest/v1/rpc/panel_quien', {})).j.administradora === false);
  ok('ni la administradora cambia la lista desde la página', (await llamar(admin, '/rest/v1/administradoras', { id: otra })).s >= 401);
  ok('la foto se ve sin cuenta', (await fetch('http://localhost:5703/object/public/fotos-productos/prueba.png')).ok);
  ok('administradora: borra una foto', (await llamar(admin, '/storage/v1/object/fotos-productos', { prefixes: ['prueba.png'] }, 'DELETE')).j.length === 1);

  const guardar = p => llamar(admin, '/rest/v1/rpc/panel_guardar_producto', { p }), id = sql(`select id from public.productos where slug = 'carbon'`), hay = () => sql(`select existencias from public.productos where slug = 'carbon'`);
  const nuevo = crypto.randomUUID(), a = await guardar({ nuevo, nombre: 'Jabón de Ñame & Coco', precio: 9000, existencias: 1 });
  ok('crea con el enlace sin tildes y oculto', a.j.slug === 'jabon-de-name-coco' && a.j.publicado === false);
  ok('repetir el envío no lo crea dos veces', (await guardar({ nuevo, nombre: 'Jabón de Ñame & Coco', precio: 9000, existencias: 1 })).s === 200 && sql(`select count(*) from public.productos where nombre like '%Ñame%'`) === '1');
  ok('dos con el mismo nombre: enlaces distintos', (await guardar({ nombre: 'Jabón de Ñame & Coco', precio: 9000 })).j.slug === 'jabon-de-name-coco-2');
  sql(`update public.productos set existencias = 1 where slug = 'carbon'`); // una venta mientras ella edita
  const choque = await guardar({ id, existencias: 10, existencias_vistas: 2, precio: 1 });
  ok('si hubo una venta mientras editaba, avisa y no cambia nada', choque.s === 400 && /ahora hay 1/.test(choque.j.message) && hay() === '1' && sql(`select precio from public.productos where slug = 'carbon'`) === '19000');
  ok('cambiar solo el precio no toca las existencias', (await guardar({ id, precio: 20000 })).s === 200 && hay() === '1');
  ok('no acepta precio cero ni existencias negativas', (await guardar({ id, precio: 0 })).s === 400 && (await guardar({ id, existencias: -1, existencias_vistas: 1 })).s === 400);
  ok('un producto borrado no revive', (await guardar({ id: crypto.randomUUID(), nombre: 'x', precio: 5 })).s === 400);
  sql(`delete from public.productos where nombre like '%Ñame%'; update public.productos set existencias = 2, precio = 19000 where slug = 'carbon'; delete from public.administradoras where id = '${terc}'`);
  ok('al sacarla de la lista deja de entrar de una vez', (await llamar(admin, '/rest/v1/rpc/panel_productos', {})).s >= 401);

  /* ---- La página ---- */
  const cfg = path.join(__dirname, 'configuracion-ejemplo.txt'), dir = path.join(TMP, 'sitio');
  execFileSync('python3', [path.join(RAIZ, 'preparar.py'), '--config', cfg, '--salida', dir]);
  ok('el panel no está en el mapa del sitio ni enlazado', !/panel\.htm/.test(fs.readFileSync(path.join(dir, 'sitemap.xml'), 'utf8') + fs.readFileSync(path.join(dir, 'index.html'), 'utf8') + fs.readFileSync(path.join(dir, 'robots.txt'), 'utf8')));
  const tipos = { '.html': 'text/html', '.htm': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
  const s = await new Promise(r => { const s = http.createServer((q, a) => { const f = path.join(dir, q.url.split('?')[0]); if (!fs.existsSync(f)) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'text/plain' }); a.end(fs.readFileSync(f)); }).listen(0, () => r(s)); });
  const nav = await chromium.launch(), url = 'http://localhost:' + s.address().port + '/panel.htm', errores = [];
  const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: FOTOS ? 2 : 1 }), pide = []; let corte = false;
  await ctx.route(u => u.hostname !== 'localhost', async r => {
    const q = r.request(), u = new URL(q.url()); pide.push(u.origin); const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    if (u.origin !== BASE || corte) return r.abort(); if (q.method() === 'OPTIONS') return r.fulfill({ status: 200, headers: cors });
    const x = await supabase(u.pathname + u.search, { method: q.method(), headers: q.headers(), body: q.postDataBuffer() || undefined });
    r.fulfill({ status: x.status, headers: { ...cors, 'content-type': x.headers.get('content-type') || 'text/plain' }, body: Buffer.from(await x.arrayBuffer()) });
  });
  const p = await ctx.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', e => errores.push(e.message)); p.on('console', m => { if (/Content Security/.test(m.text())) errores.push(m.text()); });
  const captura = async n => { ok(n + ': sin desplazamiento de lado', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); if (FOTOS) await p.screenshot({ path: path.join(FOTOS, n + '.png') }); };
  const ingresar = async (correo, c = 'Clave-larga-123') => { await p.fill('#correo', correo); await p.fill('#clave', c); await p.click('[type=submit]'); };
  await p.goto(url); await p.waitForSelector('#correo'); await captura('1-entrar');
  await ingresar('duena@ejemplo.com', 'mala'); await p.waitForSelector('.error:has-text("no coinciden")'); ok('contraseña mala: lo dice', true);
  await ingresar('otra@ejemplo.com'); await p.waitForSelector('.error:has-text("no tiene permiso")'); ok('cuenta sin permiso: no pasa', await p.locator('#codigo').count() === 0);
  await ingresar('duena@ejemplo.com'); await p.waitForSelector('.clave'); await captura('2-dos-pasos');
  const secreto = await p.textContent('.clave');
  await p.fill('#codigo', '000000'); await p.click('[type=submit]'); await p.waitForSelector('.error:has-text("no sirve")'); ok('código malo: lo dice', true);
  await p.fill('#codigo', totp(secreto)); await p.click('[type=submit]'); await p.waitForSelector('.fila'); await captura('3-productos');
  ok('los nombres no se interpretan como código', await p.locator('.fila strong', { hasText: '<b>rosas</b>' }).count() === 1);
  ok('en el aparato solo queda la sesión, y solo en esta pestaña', await p.evaluate(() => !localStorage.length && Object.keys(sessionStorage).join() === 'panel' && !/Jab/.test(sessionStorage.panel)));
  await p.click('.filtros button:has-text("Agotados")'); ok('filtra los agotados', await p.locator('.fila').count() === 1); await p.click('.filtros button:has-text("Todos")');
  await p.fill('[type=search]', 'carbon'); ok('busca sin tildes', await p.locator('.fila').count() === 1); await p.fill('[type=search]', '');

  sql(`update public.productos set nombre = 'Jabón de rosas' where slug = 'rosas'`);
  // Una foto de verdad, grande, hecha en el navegador
  const pinta = c => p.evaluate(c => new Promise(r => { const k = document.createElement('canvas'); k.width = 2400; k.height = 2000; const d = k.getContext('2d'); d.fillStyle = c[0]; d.fillRect(0, 0, 2400, 2000); d.fillStyle = 'rgba(0,0,0,.15)'; d.beginPath(); d.ellipse(1200, 1490, 800, 90, 0, 0, 7); d.fill(); d.fillStyle = c[1]; d.beginPath(); d.roundRect(450, 650, 1500, 820, 220); d.fill(); d.strokeStyle = 'rgba(255,255,255,.7)'; d.lineWidth = 26; d.beginPath(); d.roundRect(720, 850, 960, 420, 180); d.stroke(); k.toBlob(b => { const l = new FileReader(); l.onload = () => r(l.result.split(',')[1]); l.readAsDataURL(b); }); }), c).then(x => ({ ...foto, buffer: Buffer.from(x, 'base64') }));
  const cuantas = () => sql(`select count(*) from storage.objects`);
  await p.click('.boton:has-text("Nuevo")'); await p.click('[type=submit]'); await p.waitForSelector('.error:has-text("nombre")'); ok('sin nombre no guarda', true);
  await p.fill('#nombre', 'Jabón de lavanda'); await p.fill('#precio', '$ 21.500'); await p.fill('#existencias', '4'); await p.click('[aria-label="Uno más"]'); await p.check('[name=publicado]');
  await p.setInputFiles('.fotos input >> nth=0', await pinta(['#efeaf6', '#a892c9'])); await p.waitForSelector('.fotos img');
  corte = true; await p.click('[type=submit]'); await p.waitForSelector('.error:has-text("conexión")'); ok('sin internet: avisa y no pierde lo escrito', await p.inputValue('#nombre') === 'Jabón de lavanda'); corte = false;
  await p.click('[type=submit]'); await p.waitForSelector('.fila:has-text("lavanda")');
  const fila = JSON.parse(sql(`select to_jsonb(p) from public.productos p where slug = 'jabon-de-lavanda'`));
  ok('crea el producto completo', fila.precio === 21500 && fila.existencias === 5 && fila.publicado && /^jabon-de-lavanda-\w{8}\.webp$/.test(fila.foto));
  const t = await llamar(ANON, '/rest/v1/rpc/obtener_tienda', {}); ok('sale en la tienda', t.j.some(x => x.slug === 'jabon-de-lavanda'));
  ok('la foto quedó liviana', Number(sql(`select metadata->>'size' from storage.objects limit 1`)) < 300000);
  for (const [n, c] of [['avena', ['#f6eee0', '#d9b27c']], ['carbón', ['#e9ebec', '#4a4f55']], ['rosas', ['#fbeaec', '#dc97a5']]]) {
    await p.click(`.fila:has-text("${n}")`); await p.setInputFiles('.fotos input >> nth=0', await pinta(c)); await p.waitForSelector('.fotos img[src^=blob]'); await p.click('[type=submit]'); await p.waitForSelector('.lista');
  }
  if (FOTOS) { await p.waitForFunction(() => [...document.images].every(i => i.complete)); await p.waitForSelector("#aviso", { state: "hidden" }); } await captura('3-productos');
  ok('las fotos se ven', await p.evaluate(() => [...document.querySelectorAll('img.miniatura')].filter(i => i.naturalWidth).length === 4));
  await p.click('.fila:has-text("avena")'); await captura('4-editar'); if (FOTOS) { await p.setViewportSize({ width: 390, height: 1230 }); await p.screenshot({ path: path.join(FOTOS, '4-editar-completa.png') }); await p.setViewportSize({ width: 390, height: 844 }); }
  const antes = cuantas(); await p.setInputFiles('.fotos input >> nth=0', await pinta(['#eef5e6', '#8fae6b'])); await p.waitForSelector('.fotos img[src^=blob]');
  await p.click('.enlace:has-text("Marcar agotado")'); await p.click('[type=submit]'); await p.waitForSelector('.fila:has-text("avena"):has-text("Agotado")'); ok('marca agotado', sql(`select existencias from public.productos where slug = 'avena'`) === '0');
  await p.waitForTimeout(500); ok('la foto cambiada no deja la vieja guardada', cuantas() === antes);
  await p.click('.fila:has-text("carbón")'); await p.fill('#precio', '1'); await p.goBack(); await p.waitForSelector('dialog[open]'); await p.click('#pregunta-no'); ok('«atrás» no pierde lo escrito', await p.inputValue('#precio') === '1');
  await p.goBack(); await p.click('#pregunta-si'); await p.waitForSelector('.lista'); ok('salir sin guardar no cambia nada', sql(`select precio from public.productos where slug = 'carbon'`) === '19000');
  await p.click('.fila:has-text("carbón")'); sql(`update public.productos set existencias = 1 where slug = 'carbon'`); await p.fill('#existencias', '9'); await p.click('[type=submit]'); await p.waitForSelector('.error:has-text("ahora hay 1")');
  await p.click('[type=submit]'); await p.waitForSelector('.lista'); ok('venta durante la edición: avisa, y a la segunda guarda', hay() === '9');
  await p.click('.fila:has-text("carbón")'); await p.uncheck('[name=publicado]'); await p.click('[type=submit]'); await p.waitForSelector('.fila:has-text("carbón"):has-text("Oculto")');
  ok('oculta de la tienda', !(await llamar(ANON, '/rest/v1/rpc/obtener_tienda', {})).j.some(x => x.slug === 'carbon'));
  await p.reload(); await p.waitForSelector('.fila'); ok('al recargar sigue adentro', true);
  // La sesión por vencer se renueva sola; con una hora sin uso se cierra
  await p.evaluate(() => { const x = JSON.parse(sessionStorage.panel); x.vence = 0; sessionStorage.panel = JSON.stringify(x); }); await p.reload(); await p.waitForSelector('.fila'); ok('renueva la sesión y conserva los dos pasos', true);
  await p.evaluate(() => { const x = JSON.parse(sessionStorage.panel); x.uso -= 3700000; sessionStorage.panel = JSON.stringify(x); }); await p.reload(); await p.waitForSelector('#correo'); ok('una hora sin uso cierra la sesión', await p.evaluate(() => !sessionStorage.length));
  await ingresar('duena@ejemplo.com'); await p.waitForSelector('#codigo'); await p.fill('#codigo', totp(secreto, 1)); await p.click('[type=submit]'); await p.waitForSelector('.fila'); ok('la segunda vez solo pide el código', true);
  await p.setViewportSize({ width: 1280, height: 850 }); await captura('5-computador'); await p.setViewportSize({ width: 390, height: 844 });
  await p.click('#salir'); await p.waitForSelector('#correo'); ok('al salir no queda nada en pantalla ni guardado', await p.evaluate(() => !sessionStorage.length && !/lavanda/.test(document.body.innerText)));
  await p.goBack().catch(() => {}); ok('«atrás» después de salir no muestra nada', !/lavanda/.test(await p.evaluate(() => document.body.innerText)));
  ok('solo habla con Supabase', pide.every(x => x === BASE)); ok('sin errores ' + errores, !errores.length);
  await nav.close(); s.close(); fs.rmSync(TMP, { recursive: true });
  console.log(mal ? mal + ' FALLAS' : 'TODO BIEN'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
