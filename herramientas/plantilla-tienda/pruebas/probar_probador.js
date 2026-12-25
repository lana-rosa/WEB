/* Prueba del probador: node pruebas/probar_probador.js [carpeta-para-las-fotos]
   Elige un estilo, copia el resultado y revisa que preparar.py lo acepte tal cual. */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const RAIZ = path.dirname(__dirname), FOTOS = process.argv[2]; let mal = 0;
const ok = (n, v) => { console.log(v ? 'ok   ' : 'FALLA', n); if (!v) mal++; };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1360, height: 900 } }), err = [];
  p.on('pageerror', e => err.push(e.message));
  await p.route(u => u.protocol.startsWith('http'), r => { err.push('pide ' + r.request().url()); r.abort(); });
  await p.goto('file://' + path.join(RAIZ, 'probador.html')); await p.waitForTimeout(300);
  if (FOTOS) await p.screenshot({ path: path.join(FOTOS, 'probador.png') });
  const css = (q, x) => p.evaluate(([q, x]) => getComputedStyle(document.getElementById('tienda').shadowRoot.querySelector(q))[x], [q, x]);
  await p.getByRole('button', { name: 'Lavanda' }).click(); ok('cambia el color', (await css('.heroe .boton', 'backgroundColor')) === 'rgb(101, 72, 155)');
  await p.getByRole('button', { name: 'Recta' }).click(); ok('cambia la forma', (await css('.heroe .boton', 'borderRadius')) === '0px');
  await p.getByRole('button', { name: 'Manuscrita' }).click(); ok('cambia la letra', (await css('h1', 'fontFamily')).includes('manuscrita'));
  await p.locator('#NOMBRE_TIENDA').fill('Casa <img src=x> $& {{NIT}}'); ok('el nombre se ve como texto', (await p.locator('#tienda .marca').first().textContent()).trim() === 'Casa <img src=x> $& {{NIT}}');
  await p.locator('#NOMBRE_TIENDA').fill('Casa & Espuma');
  await p.getByRole('button', { name: 'Subir Categorías' }).click(); await p.locator('#s-encargos').uncheck();
  ok('ordena y quita secciones', (await p.locator('#txt').inputValue()).includes('SECCIONES = categorias, confianza, destacados, proceso, sobre, blog,'));
  await p.getByRole('button', { name: 'Computador' }).click();
  const h1 = () => p.locator('#tienda h1').textContent();
  await p.locator('#tienda nav').getByText('Blog').click(); ok('el menú lleva al blog', (await h1()).includes('calma') && await p.locator('#tienda .nota').count() === 3);
  await p.locator('#tienda .nota').first().click(); ok('se abre un artículo', await p.locator('#tienda .articulo h2').count() > 2);
  if (FOTOS) await p.screenshot({ path: path.join(FOTOS, 'probador-articulo.png') });
  for (const x of ['tienda', 'sobre', 'personaliza', 'aprende', 'precios']) { await p.locator('#ver').selectOption(x); ok('página ' + x, (await h1()).length > 5 && await p.evaluate(() => { const t = document.getElementById('tienda'); return !/\[\[|\{\{|Cargando/.test(t.shadowRoot.querySelector('.cuerpo').textContent) && t.scrollWidth <= t.clientWidth; })); }
  await p.locator('#p-precios').uncheck(); ok('al quitar una página sale del menú y vuelve al inicio', await p.locator('#ver').inputValue() === 'inicio' && await p.locator('#tienda a[href="/precios/"]').count() === 0 && (await p.locator('#txt').inputValue()).includes('PAGINAS = blog, sobre, personaliza, aprende\n'));
  await p.locator('#FOTO_PORTADA').setInputFiles(path.join(RAIZ, 'sitio/img/icono.svg')); await p.waitForTimeout(200); ok('muestra la foto de prueba', (await p.locator('#tienda .heroe img').getAttribute('src')).startsWith('data:'));
  await p.locator('#COLOR_PRINCIPAL').evaluate(x => { x.value = '#ffdd88'; x.oninput(); }); ok('avisa si el color se lee mal', await p.locator('#aviso').isVisible());
  await p.getByRole('button', { name: 'Mar', exact: true }).click(); ok('quita el aviso', !(await p.locator('#aviso').isVisible()));
  await p.getByRole('button', { name: 'Celular' }).click(); ok('la vista de celular usa el diseño de celular', (await css('.heroe .dos', 'gridTemplateColumns')).split(' ').length === 1);
  if (FOTOS) await p.screenshot({ path: path.join(FOTOS, 'probador-celular.png') });
  const txt = await p.locator('#txt').inputValue(); await p.reload(); ok('recuerda lo elegido', (await p.locator('#txt').inputValue()) === txt);
  let cfg = fs.readFileSync(path.join(__dirname, 'configuracion-ejemplo.txt'), 'utf8');
  cfg += '\n' + txt + '\n'; // se pega al final, como dice la guía
  ok('los textos de ejemplo no salen en el resultado', !/texto de ejemplo|Este texto es de ejemplo/.test(txt));
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'prob-')); fs.writeFileSync(path.join(d, 'c.txt'), cfg);
  execFileSync('python3', [path.join(RAIZ, 'preparar.py'), '--config', path.join(d, 'c.txt'), '--salida', path.join(d, 's')]);
  ok('el resultado sirve en la tienda', fs.readFileSync(path.join(d, 's/index.html'), 'utf8').includes('Casa &amp; Espuma') && fs.readFileSync(path.join(d, 's/css/tienda.css'), 'utf8').includes('--principal:#12637F'));
  fs.rmSync(d, { recursive: true });
  await p.setViewportSize({ width: 390, height: 850 }); ok('en el celular no se desplaza de lado', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.getByRole('button', { name: 'Ver cómo queda' }).click(); ok('en el celular se pasa a ver la tienda', await p.locator('#tienda .heroe').isVisible() && !(await p.locator('#pal').isVisible()));
  if (FOTOS) await p.screenshot({ path: path.join(FOTOS, 'probador-390.png') });
  ok('sin errores ni pedidos a internet ' + err, !err.length); await b.close(); console.log(mal ? `HAY ${mal} FALLAS` : 'TODO BIEN'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
