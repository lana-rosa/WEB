/* Base cabezona de Lana Rosa, versión 1 (diseño propio). Cuentas, comprobación y dibujo 3D.
   Muestra: macramé Miratex, aguja 2,5 mm, 10 pb x 10 vueltas = 4 cm.
   node base.js            comprueba las cuentas y da las medidas
   node base.js <carpeta>  además hace las fotos 3D (frente, lado, atrás, base) y la hoja para tejer */
'use strict';
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '..', '..');
const C = require('./cabezona.js'), { PIEZAS, VOLANTE, ATRAS, HEX } = C, { lista, medidas } = C.armar();
module.exports = {  PIEZAS, VOLANTE, ATRAS, HEX, medidas, lista };
if (require.main === module) {
  console.log('Cuentas bien.', JSON.stringify(medidas));
  const OUT = process.argv[2]; if (OUT) (async () => {
    const b = await require('playwright').chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 760, height: 860 } });
    p.on('pageerror', e => { console.log('ERR', e.message); process.exitCode = 1; });
    await p.setContent('<body style="margin:0;background:#FEF2F7"><canvas id=c style="width:760px;height:860px;display:block"></canvas>');
    for (const f of ['vendor/three.min.js', 'motor.js', 'visor3d.js', 'hilo3d.js']) await p.addScriptTag({ path: path.join(D, f) });
    await p.evaluate(l => { window.V = LRHilo3D.crear(document.getElementById('c')); V.mostrarCaras(l); V.zoom(1.12); }, lista);
    fs.mkdirSync(OUT, { recursive: true });
    for (const [n, y, q] of [['frente', 0, 0.08], ['tres-cuartos', 0.6, 0.12], ['lado', Math.PI / 2, 0.08], ['atras', Math.PI, 0.1], ['base', 0.5, -0.75]]) { await p.evaluate(([y, q]) => V.vista(y, q), [y, q]); await p.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 86 }); }
    await b.close(); if (fs.existsSync(path.join(__dirname, 'hoja.js'))) await require('./hoja.js')(OUT);
  })();
}
