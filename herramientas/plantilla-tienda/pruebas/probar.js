/* Prueba completa con datos inventados y sin internet (necesita Node y Playwright):
     node pruebas/probar.js [carpeta-para-las-fotos]
   Arma la página 3 veces (abierta, cerrada y con medición) y revisa celular y computador. */
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const RAIZ = path.dirname(__dirname), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'tienda-')), FOTOS = process.argv[2];
const base = fs.readFileSync(path.join(__dirname, 'configuracion-ejemplo.txt'), 'utf8');
const prod = (slug, nombre, categoria, precio, maximo, mas) => Object.assign({ slug, nombre, categoria, precio, maximo, descripcion: 'Texto de ejemplo.', foto: null, opiniones: [] }, mas);
const LISTA = [prod('ejemplo-1', 'Jabón <b>uno</b>', 'Jabones', 10000, 2, { ingredientes: 'Ejemplo', notificacion_sanitaria: 'NSO-EJEMPLO', peso_g: 100, opiniones: [{ nombre: 'Ana', estrellas: 5, texto: 'Texto <i>de</i> ejemplo' }, { nombre: 'Luz', estrellas: 4, texto: 'Otro' }] }),
  prod('ejemplo-2', 'Jabón dos', 'Jabones', 12000, 0), prod('ejemplo-3', 'Kit de ejemplo', 'Kits', 30000, 10)];
let mal = 0;
const ok = (n, v) => { console.log(v ? 'ok   ' : 'FALLA', n); if (!v) mal++; };
function armar(nombre, cambios) {
  let t = base; for (const k in cambios) t = t.replace(new RegExp('^' + k + ' =.*$', 'm'), k + ' = ' + cambios[k]);
  const cfg = path.join(TMP, nombre + '.txt'), dir = path.join(TMP, nombre); fs.writeFileSync(cfg, t);
  execFileSync('python3', [path.join(RAIZ, 'preparar.py'), '--config', cfg, '--salida', dir].concat(nombre === 'abierta' ? '--borradores' : [])); return dir;
}
function servir(dir) {
  const tipos = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
  return new Promise(r => { const s = http.createServer((q, a) => {
    let f = path.join(dir, decodeURIComponent(q.url.split(/[?#]/)[0])); if (f.endsWith('/')) f += 'index.html';
    if (!fs.existsSync(f)) { a.writeHead(404, { 'content-type': 'text/html' }); return a.end(fs.readFileSync(path.join(dir, '404.html'))); }
    a.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'text/plain' }); a.end(fs.readFileSync(f));
  }).listen(0, () => r(s)); });
}
(async () => {
  const nav = await chromium.launch();
  const abrir = async (dir, ancho, falla, pago) => {
    const s = await servir(dir), ctx = await nav.newContext({ viewport: { width: ancho, height: 850 }, deviceScaleFactor: FOTOS ? 2 : 1 });
    const pide = [], errores = [];
    await ctx.route(u => u.hostname !== 'localhost', r => { pide.push(r.request().url());
      if (r.request().url().endsWith('/functions/v1/pagos')) { const q = r.request(); return r.fulfill({ status: 200, json: q.method() === 'POST' ? pago(JSON.parse(q.postData())) : {}, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } }); }
      return r.request().url().includes('/rpc/obtener_tienda') ? r.fulfill({ status: falla ? 500 : 200, json: LISTA, headers: { 'access-control-allow-origin': '*' } }) : r.fulfill({ status: 200, body: '' }); });
    const p = await ctx.newPage(); p.on('pageerror', e => errores.push(e.message));
    return { p, pide, errores, url: 'http://localhost:' + s.address().port, fin: async () => { await ctx.close(); s.close(); } };
  };
  const rutas = ['/', '/tienda/', '/producto/?p=ejemplo-1', '/carrito/', '/preguntas-frecuentes/', '/contacto/', '/politicas/', '/blog/', '/blog/como-leer-los-ingredientes-de-un-jabon/', '/sobre/', '/personaliza/', '/aprende/', '/precios/', '/gracias/', '/no-existe'];
  const conpago = armar('conpago', { PAGO_EN_LINEA: 'sí', POLITICAS_REVISADAS: 'si' }), pagocerrada = armar('pagocerrada', { PAGO_EN_LINEA: 'si', TIENDA_ABIERTA: 'no' });
  const abierta = armar('abierta', {}), cerrada = armar('cerrada', { TIENDA_ABIERTA: 'no', POLITICAS_REVISADAS: 'si' }), medida = armar('medida', { GTM_ID: 'GTM-EJEMPLO' });
  const corta = armar('corta', { PAGINAS: '', ENVIOS: '', RECOGER: '', MEDIOS_PAGO: '', INSTAGRAM: '', FACEBOOK: '', TIKTOK: '', YOUTUBE: '', MAPA: '', SECCIONES: 'cierre, destacados', LETRA_TITULOS: 'clásica', FORMA: 'recta', OPINIONES: '', ANUNCIOS: '', FRASE_TIENDA: '<i>Hola</i> & más' });
  const sobras = d => fs.readdirSync(d, { recursive: true }).filter(f => /\.(html|txt|css|js)$/.test(f) && /<!--(SI|FIN|CADA|FINCADA):|\{\{[A-Z_0-9]+\}\}|\[\[[A-Z]/.test(fs.readFileSync(path.join(d, f), 'utf8')));
  for (const d of [abierta, cerrada, medida, corta]) ok('sin marcas sueltas en ' + path.basename(d) + ' ' + sobras(d), !sobras(d).length);
  const vistas = [390, 1280].map(async ancho => {
    const t = await abrir(abierta, ancho);
    for (const r of rutas) {
      await t.p.goto(t.url + r); await t.p.waitForLoadState('networkidle');
      ok(`${ancho} ${r} sin desplazamiento de lado`, await t.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      const rotos = await t.p.evaluate(async () => { const m = []; for (const a of document.querySelectorAll('img[src^="/"],a[href^="/"],link[href^="/"],script[src^="/"]')) { const u = new URL(a.href || a.src); const x = await fetch(u); if (!x.ok) m.push(u.pathname); else if (u.hash && a.tagName === 'A') { const d = new DOMParser().parseFromString(await x.text(), 'text/html'); if (!d.getElementById(u.hash.slice(1))) m.push(u.pathname + u.hash); } } return m; });
      ok(`${ancho} ${r} sin enlaces rotos ${rotos}`, !rotos.length);
      ok(`${ancho} ${r} un solo título principal`, await t.p.locator('h1').count() === 1);
      if (FOTOS) await t.p.screenshot({ path: path.join(FOTOS, ancho + '-' + (r.replace(/\W+/g, '') || 'inicio') + '.png'), fullPage: true });
    }
    ok(ancho + ' sin errores ' + t.errores, !t.errores.length);
    ok(ancho + ' solo pide datos a Supabase', t.pide.every(u => u.startsWith('https://ejemplo.supabase.co/')));
    await t.fin();
  });
  let t = await abrir(abierta, 390), p = t.p;
  await p.goto(t.url + '/tienda/'); await p.waitForSelector('.tarjeta');
  ok('el nombre no se interpreta como código', (await p.locator('.tarjeta h3').first().textContent()) === 'Jabón <b>uno</b>');
  ok('agotado no se puede agregar', await p.getByRole('button', { name: 'Agotado' }).first().isDisabled());
  await p.getByRole('button', { name: 'Kits' }).click(); ok('filtro por categoría', await p.locator('.tarjeta').count() === 1);
  ok('los cinco colores llegan a la página', await p.evaluate(() => ['principal', 'acento', 'suave', 'suave-2', 'texto'].every(x => /^#[0-9A-F]{6}$/i.test(getComputedStyle(document.documentElement).getPropertyValue('--' + x).trim()))));
  ok('menú del celular en la misma línea', await p.evaluate(() => { const y = q => document.querySelector(q).getBoundingClientRect().top; return Math.abs(y('.abrir-menu') - y('.iconos')) < 6; }));
  await p.getByRole('button', { name: 'Todos' }).click();
  const b = p.locator('.tarjeta .boton').first(); await b.click(); await b.click(); await b.click();
  ok('no deja pasar de lo disponible', (await p.locator('#contador').textContent()) === '2');
  ok('aviso «Agregado» con lo que llevas', (await p.locator('#agregado').textContent()).includes('llevas 2'));
  if (FOTOS) await p.screenshot({ path: path.join(FOTOS, '390-agregado.png') });
  await p.locator('.favorito').nth(2).click(); await p.locator('#mas-filtros summary').click(); await p.locator('#favoritos').check(); ok('favoritos: guarda y filtra', await p.locator('.tarjeta').count() === 1 && p.url().includes('favoritos=1'));
  await p.reload(); await p.waitForSelector('.tarjeta'); ok('favoritos y filtros siguen al recargar', await p.locator('.tarjeta').count() === 1 && await p.locator('.favorito[aria-pressed=true]').count() === 1);
  await p.getByRole('button', { name: 'Quitar filtros' }).click(); ok('quitar filtros', await p.locator('.tarjeta').count() === 3 && !p.url().includes('?'));
  await p.locator('#hasta').fill('11000'); ok('filtro por precio', await p.locator('.tarjeta').count() === 1); await p.locator('#hasta').fill(''); await p.locator('#disponibles').check(); ok('solo disponibles', await p.locator('.tarjeta').count() === 2);
  await p.goto(t.url + '/contacto/'); await p.locator('#abrir-busca').click(); await p.locator('#busca input').fill('kit'); await p.keyboard.press('Enter'); await p.waitForSelector('.tarjeta'); ok('buscar desde otra página', p.url().includes('/tienda/?buscar=kit') && await p.locator('.tarjeta').count() === 1);
  const pie = await p.locator('.pie').evaluate(x => [...x.querySelectorAll('a')].map(a => a.getAttribute('href')));
  ok('pie completo', ['https://www.instagram.com/ejemplo', 'https://www.facebook.com/ejemplo', 'https://www.tiktok.com/@ejemplo', 'https://www.youtube.com/@ejemplo', 'https://maps.google.com/?q=ejemplo', 'https://wa.me/570000000000', 'mailto:hola@ejemplo.com', '/politicas/', '/politicas/#datos', '/politicas/#cookies', '/tienda/', '/precios/', '/personaliza/', '/sobre/', '/blog/', '/aprende/', '/preguntas-frecuentes/', '/contacto/', '/#opiniones', '/carrito/'].every(x => pie.includes(x)) && /Tarjeta, PSE, Nequi[^]*© 20\d\d Jabones de Ejemplo/.test(await p.locator('.pie').textContent()));
  await p.goto(t.url + '/producto/?p=ejemplo-1'); await p.waitForSelector('.ficha dl');
  ok('opiniones del producto, como texto', await p.locator('#opiniones figure').count() === 2 && (await p.locator('#opiniones blockquote').first().textContent()) === 'Texto <i>de</i> ejemplo' && (await p.locator('.ficha .calificacion').textContent()).includes('2 opiniones'));
  ok('personalizar lleva el nombre del producto', (await p.locator('[data-personaliza]').getAttribute('href')).includes(encodeURIComponent('Jabón <b>uno</b>')));
  const ld = await p.evaluate(() => [...document.querySelectorAll('script[type="application/ld+json"]')].map(x => JSON.parse(x.textContent)));
  ok('ficha: datos para Google', ld[1] && ld[1]['@type'] === 'Product' && ld[1].offers.price === 10000 && ld[1].aggregateRating.ratingValue === 4.5);
  ok('ficha: un solo enlace canónico y propio', await p.evaluate(() => { const c = document.querySelectorAll('link[rel=canonical]'); return c.length === 1 && c[0].href === 'https://ejemplo.com/producto/?p=ejemplo-1'; }));
  await p.getByRole('button', { name: 'Comprar ahora' }).click(); await p.waitForSelector('#panel[open] .linea'); ok('comprar ahora abre el carrito sin sumar de más', (await p.locator('#contador').textContent()) === '2');
  if (FOTOS) await p.screenshot({ path: path.join(FOTOS, '390-panel.png') });
  await p.keyboard.press('Escape'); ok('Escape cierra el carrito', !(await p.locator('#panel').evaluate(x => x.open)));
  await p.getByRole('button', { name: 'Menú' }).click(); ok('menú del celular', await p.locator('nav').isVisible());
  await p.goto(t.url + '/tienda/?c=Kits'); await p.waitForSelector('.tarjeta'); ok('entrar por categoría', await p.locator('.tarjeta').count() === 1);
  await p.getByRole('button', { name: 'Todos' }).click(); await p.locator('#buscar').fill('jabon DOS'); ok('buscar sin tildes', await p.locator('.tarjeta').count() === 1);
  await p.locator('#buscar').fill(''); await p.locator('#ordenar').selectOption('mayor'); ok('ordenar por precio', (await p.locator('.tarjeta .precio').first().textContent()) === '$30.000');
  await p.goto(t.url + '/precios/'); await p.waitForSelector('.lista-precios'); ok('precios por categoría', await p.locator('.lista-precios').count() === 2 && (await p.locator('.lista-precios td').last().textContent()) === '$30.000');
  await p.goto(t.url + '/personaliza/'); await p.locator('[name=Cantidad]').fill('40'); await p.locator('[name=Fecha]').fill('2099-05-10'); await p.locator('[name=Idea]').fill('Lavanda & miel');
  const [sale] = await Promise.all([p.context().waitForEvent('page'), p.getByRole('button', { name: 'Enviar por WhatsApp' }).click()]); await sale.waitForLoadState();
  const enc = new URL(sale.url()).searchParams.get('text'); ok('el encargo llega escrito a WhatsApp', enc.includes('Cantidad: 40') && enc.includes('Fecha: 10/05/2099') && enc.includes('Idea: Lavanda & miel') && !enc.includes('Detalles')); await sale.close();
  await p.goto(t.url + '/blog/ideas-para-regalar-jabones/'); ok('artículo: listas, enlace y datos para Google', await p.locator('.articulo ol li').count() === 4 && await p.locator('.articulo a[href="/personaliza/"]').count() === 1 && await p.evaluate(() => JSON.parse(document.querySelectorAll('script[type="application/ld+json"]')[1].textContent)['@type'] === 'BlogPosting'));
  const mapa = fs.readFileSync(path.join(abierta, 'sitemap.xml'), 'utf8'); ok('mapa del sitio con artículos y páginas', ['/blog/ideas-para-regalar-jabones/', '/sobre/', '/precios/'].every(x => mapa.includes(x)));
  await p.goto(t.url + '/producto/?p=nada'); await p.waitForSelector('text=No encontramos'); ok('ficha inexistente', true);
  await p.goto(t.url + '/carrito/'); await p.waitForSelector('.linea');
  const enviar = p.getByRole('button', { name: 'Enviar pedido' }), pedir = async () => { const [w] = await Promise.all([p.context().waitForEvent('page'), enviar.click()]); await w.waitForLoadState(); const u = new URL(w.url()); await w.close(); return u; };
  await enviar.click(); ok('sin datos de entrega no se envía', await p.locator('#enviado').isHidden());
  await p.locator('[name=Nombre]').fill('Persona de ejemplo'); await p.locator('[name=Entrega]').selectOption({ index: 2 }); await p.locator('[name=Ciudad]').fill('Cali, Valle'); await p.locator('[name="Dirección"]').fill('Calle 1 # 2-3');
  ok('suma el envío', (await p.locator('#resumen .total').textContent()).includes('$38.000'));
  await enviar.click(); ok('sin aceptar las políticas no se envía', await p.locator('#enviado').isHidden());
  await p.locator('#es-regalo').check(); await p.locator('[name=Regalo]').fill('Con cariño'); await p.locator('#acepto').check();
  if (FOTOS) await p.screenshot({ path: path.join(FOTOS, '390-entrega.png'), fullPage: true });
  let wa = await pedir(), msj = wa.searchParams.get('text'); console.log(msj.replace(/^/gm, 'ok      | '));
  ok('mensaje de WhatsApp', wa.pathname === '/570000000000' && ['2 × Jabón <b>uno</b> ($20.000)', 'Subtotal: $20.000', 'Envío: $18.000', 'Total: $38.000', 'Nombre: Persona de ejemplo', 'Ciudad: Cali, Valle', 'Dirección: Calle 1 # 2-3', 'Tarjeta: Con cariño'].every(x => msj.includes(x)));
  ok('los datos de entrega no quedan guardados', !(await p.evaluate(() => JSON.stringify(localStorage) + JSON.stringify(sessionStorage))).includes('Cali') && t.pide.filter(u => u.includes('supabase')).every(u => !u.includes('Cali')));
  await p.locator('[name=Entrega]').selectOption({ index: 3 }); msj = (await pedir()).searchParams.get('text'); ok('recoger: gratis y sin dirección', msj.includes('Total: $20.000') && msj.includes('Recoger: En el centro') && !msj.includes('Dirección'));
  await p.setViewportSize({ width: 1280, height: 850 }); if (FOTOS) await p.screenshot({ path: path.join(FOTOS, '1280-entrega.png'), fullPage: true }); await p.setViewportSize({ width: 390, height: 850 });
  if (FOTOS) await p.screenshot({ path: path.join(FOTOS, '390-carrito-lleno.png'), fullPage: true });
  await p.evaluate(() => localStorage.setItem('carrito', JSON.stringify([{ slug: 'ejemplo-1', cantidad: 9 }, { slug: 'ya-no-existe', cantidad: 1 }]))); await p.reload();
  await p.waitForSelector('text=Ajustamos'); ok('ajusta el carrito a lo disponible', (await p.locator('#contador').textContent()) === '2');
  await p.getByRole('button', { name: 'Quitar uno' }).click(); await p.getByRole('button', { name: 'Quitar uno' }).click(); await p.waitForSelector('text=vacío'); ok('vaciar carrito y sin formulario', await p.locator('#entrega').isHidden());
  await p.evaluate(() => localStorage.setItem('carrito', JSON.stringify([{ slug: 'ejemplo-1', cantidad: 2 }, { slug: 'ejemplo-3', cantidad: 1 }]))); await p.reload(); await p.getByRole('button', { name: 'Quitar del carrito Kit' }).click(); ok('quitar un producto completo', await p.locator('.linea').count() === 1 && (await p.locator('#contador').textContent()) === '2');
  await p.locator('[name=Nombre]').fill('X'); await p.locator('[name=Entrega]').selectOption({ index: 3 }); await p.locator('#acepto').check(); await pedir(); await p.getByRole('button', { name: 'Ya lo envié' }).click(); await p.waitForURL('**/gracias/'); ok('gracias: carrito vacío', (await p.locator('#contador').textContent()) === '0');
  await p.goto(t.url + '/carrito/');
  await p.evaluate(() => localStorage.setItem('carrito', '{malo')); await p.reload(); await p.waitForSelector('text=vacío'); ok('carrito dañado no rompe la página', true);
  ok('sin medición no sale aviso', await p.locator('.cookies').count() === 0); await t.fin();
  t = await abrir(abierta, 390, true); await t.p.goto(t.url + '/tienda/'); await t.p.waitForSelector('text=No pudimos cargar'); ok('si la base no responde, lo dice', true); await t.fin();
  t = await abrir(cerrada, 390); p = t.p; await p.goto(t.url + '/tienda/'); await p.waitForSelector('.tarjeta');
  ok('cerrada: noindex, franja y sin comprar', await p.locator('meta[content=noindex]').count() === 1 && await p.locator('.franja').count() === 1 && await p.getByRole('button', { name: 'Pronto' }).count() === 3);
  ok('sin artículos publicados no hay blog', !fs.existsSync(path.join(cerrada, 'blog')) && await p.locator('a[href="/blog/"]').count() === 0);
  await p.goto(t.url + '/personaliza/'); ok('cerrada: sin formulario de encargos', await p.locator('#encargo,#entrega').count() === 0);
  await p.goto(t.url + '/carrito/'); ok('cerrada: carrito sin formulario de entrega', await p.locator('#entrega').count() === 0);
  await p.goto(t.url + '/politicas/'); ok('políticas revisadas: sin notas de borrador', await p.locator('.borrador').count() === 0); await t.fin();
  t = await abrir(corta, 1280); p = t.p; await p.goto(t.url + '/'); await p.waitForSelector('.tarjeta');
  ok('las secciones salen en el orden pedido', (await p.locator('.secciones>section').evaluateAll(x => x.map(y => y.id).join())) === 'cierre,s-destacados');
  ok('sin anuncios ni «Quiénes somos» si no se usan', await p.locator('.anuncios,a[href="/sobre/"],a[href="/blog/"]').count() === 0 && !fs.existsSync(path.join(corta, 'precios')));
  ok('sin redes, mapa ni pagos si están vacíos', await p.locator('.redes a').count() === 2 && !/Recibimos|Ver en Google/.test(await p.locator('.pie').textContent()));
  await p.evaluate(() => localStorage.setItem('carrito', JSON.stringify([{ slug: 'ejemplo-3', cantidad: 1 }]))); await p.goto(t.url + '/carrito/'); await p.waitForSelector('.linea'); ok('sin tarifas: envío por confirmar', (await p.locator('#resumen').textContent()).includes('Por confirmar') && await p.locator('[name=Entrega]').count() === 0 && await p.locator('[name=Ciudad]').isVisible());
  await p.goto(t.url + '/'); await p.waitForSelector('.tarjeta');
  ok('los textos no se vuelven código', (await p.locator('h1').textContent()).startsWith('<i>Hola</i> & más'));
  ok('cambia letra y forma', await p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].some(f => f.family === 'Titulos' && f.status === 'loaded') && getComputedStyle(document.querySelector('.boton')).borderRadius === '0px'; })); await t.fin();
  t = await abrir(medida, 390); p = t.p; const google = () => t.pide.some(u => u.includes('googletagmanager'));
  await p.goto(t.url + '/'); await p.waitForSelector('.cookies'); ok('antes de aceptar no se llama a Google', !google());
  if (FOTOS) await p.screenshot({ path: path.join(FOTOS, '390-cookies.png') });
  await p.getByRole('button', { name: 'Rechazar' }).click(); await p.reload(); await p.waitForLoadState('networkidle'); ok('rechazar: no se llama a Google ni se vuelve a preguntar', !google() && await p.locator('.cookies').count() === 0);
  await p.getByRole('button', { name: 'Configurar cookies' }).click(); await p.locator('#ck-a').check(); await p.getByRole('button', { name: 'Guardar', exact: true }).click(); await p.waitForTimeout(300); ok('al aceptar sí', google()); await t.fin();
  // Pago en línea, con la función «pagos» simulada
  let modo = 'produccion', estado = 'pendiente', recibido, respuesta = { url: 'https://checkout.wompi.co/p/?reference=P7-abc', referencia: 'P7-abc' };
  const simula = b => b.accion === 'estado' ? { modo } : b.accion === 'consultar' ? (b.referencia === 'P7-abc' ? { numero: 7, total: 38000, pago: estado, recoge: false, prueba: false } : { error: 'No' }) : (recibido = b, respuesta);
  const llenar = async p => { await p.goto(t.url + '/tienda/'); await p.evaluate(() => localStorage.setItem('carrito', '[{"slug":"ejemplo-1","cantidad":2}]')); await p.goto(t.url + '/carrito/'); await p.waitForSelector('.linea'); };
  t = await abrir(conpago, 390, false, simula); p = t.p; await llenar(p); await p.waitForSelector('#en-linea:not([hidden])');
  const boton = p.locator('#pagar'); await p.locator('[name=Nombre]').fill('Ana'); await p.locator('[name=Entrega]').selectOption({ index: 2 }); await p.locator('[name=Ciudad]').fill('Cali'); await p.locator('[name="Dirección"]').fill('Calle 1 # 2-3'); await p.locator('#acepto').check();
  ok('pago: el botón dice el total', (await boton.textContent()) === 'Pagar $38.000');
  await boton.click(); ok('pago: pide celular y correo', !recibido && await p.locator('[name=Celular]:invalid').count() === 1);
  const [w2] = await Promise.all([p.context().waitForEvent('page'), p.locator('#por-whatsapp').click()]); await w2.close(); ok('pago: por WhatsApp no los exige', !recibido);
  await p.locator('[name=Celular]').fill('300 000 0000'); await p.locator('[name=Correo]').fill('ana@ejemplo.com');
  if (FOTOS) { await p.screenshot({ path: path.join(FOTOS, '390-pago.png'), fullPage: true }); await p.setViewportSize({ width: 1280, height: 850 }); await p.screenshot({ path: path.join(FOTOS, '1280-pago.png'), fullPage: true }); await p.setViewportSize({ width: 390, height: 850 }); }
  const buena = respuesta; respuesta = { error: 'Ya no hay suficientes: Jabón' }; await boton.click(); await p.waitForSelector('#aviso-pago:not([hidden])'); ok('pago: si falla lo dice y deja intentar', (await p.locator('#aviso-pago').textContent()).includes('Ya no hay') && await boton.isEnabled());
  respuesta = { url: 'https://otro.ejemplo/', referencia: 'x' }; await boton.click(); await p.waitForSelector('text=No pudimos abrir'); ok('pago: solo abre Wompi', p.url().startsWith(t.url)); respuesta = buena;
  await p.locator('[name=Correo]').press('Enter'); await p.waitForURL('https://checkout.wompi.co/**');
  ok('pago: manda productos y total, no precios', recibido.total === 38000 && recibido.zona === 'Resto de Colombia' && recibido.acepta === true && JSON.stringify(recibido.productos) === '[{"slug":"ejemplo-1","cantidad":2}]');
  await p.goto(t.url + '/gracias/?pedido=P7-abc&id=1'); await p.waitForSelector('text=en revisión'); ok('gracias: mientras no confirma, el carrito sigue', (await p.locator('#contador').textContent()) === '2');
  estado = 'pagado'; await p.waitForSelector('text=Recibimos tu pago', { timeout: 6000 }); ok('gracias: se actualiza sola y vacía el carrito', (await p.locator('#contador').textContent()) === '0' && (await p.locator('#pago-detalle').textContent()).includes('n.º 7') && await p.locator('#por-mensaje').isHidden());
  ok('gracias: cabe en el celular', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); if (FOTOS) await p.screenshot({ path: path.join(FOTOS, '390-pagado.png'), fullPage: true });
  await llenar(p); await p.goto(t.url + '/gracias/?pedido=P7-abc'); await p.waitForSelector('text=Recibimos tu pago'); ok('gracias: volver a abrirla no borra un carrito nuevo', (await p.locator('#contador').textContent()) === '2');
  estado = 'rechazado'; await p.reload(); await p.waitForSelector('text=El pago no pasó'); ok('gracias: rechazado', await p.locator('#pago-sigue').isHidden());
  await p.goto(t.url + '/gracias/?pedido=inventado'); await p.waitForSelector('text=No encontramos ese pedido'); ok('gracias: referencia inventada', true);
  await p.goto(t.url + '/politicas/'); ok('políticas: explican el pago en línea', /Si pagas en línea/.test(await p.locator('#datos').textContent()) && await p.locator('.borrador').count() === 0);
  ok('pago: sin errores', !t.errores.length); await t.fin();
  modo = 'pruebas'; t = await abrir(conpago, 390, false, simula); p = t.p; await llenar(p); await p.waitForLoadState('networkidle'); ok('llaves de prueba: el público no ve el botón', await p.locator('#en-linea').isHidden());
  await p.goto(t.url + '/carrito/?probar-pago'); await p.waitForSelector('#en-linea:not([hidden])'); ok('llaves de prueba: la dueña sí, y dice que es prueba', (await p.locator('#en-linea h2').textContent()).includes('prueba')); await t.fin();
  t = await abrir(pagocerrada, 390, false, simula); p = t.p; await llenar(p); ok('cerrada con pago: sin formulario', await p.locator('#entrega').isHidden());
  await p.goto(t.url + '/carrito/?probar-pago'); await p.waitForSelector('#en-linea:not([hidden])'); ok('cerrada con pago: la dueña puede probar', true); await t.fin();
  const tar = JSON.parse(fs.readFileSync(path.join(conpago, 'tarifas.json'))); ok('tarifas.json', tar.pago && tar.abierta && tar.recoger === true && tar.envios[1].precio === 18000 && /^[0-9a-f]{12}$/.test(tar.politicas));
  let freno = ''; try { armar('mala', { PAGO_EN_LINEA: 'si' }); } catch (e) { freno = String(e.stdout); } ok('no deja cobrar con políticas en borrador', freno.includes('POLITICAS_REVISADAS'));
  await Promise.all(vistas); await nav.close(); fs.rmSync(TMP, { recursive: true }); console.log(mal ? `HAY ${mal} FALLAS` : 'TODO BIEN'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
