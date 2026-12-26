// Fotos del 3D de hilo: node foto_puntos.js <hoy|mate> <salida> <acercar> oso,perro,vestido
const { chromium } = require('playwright'), path = require('path');
const D = path.join(__dirname, '..'), [, , op, out, zoom, cuales] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 700, height: 700 }, deviceScaleFactor: 2 }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => /rror/.test(m.text()) && console.log(m.text().slice(0, 600)));
  await p.setContent('<body style="margin:0;background:linear-gradient(#fdf3f8,#efedfd)"><canvas id=c style="width:700px;height:700px;display:block">');
  for (const f of ['vendor/three.min.js', 'motor.js', 'plantilla.js', 'escrito.js', 'persona-lr.js', 'plantillas-lr.js', 'muneca3d.js', 'visor3d.js', 'propios/base-cabezona/cabezona.js', 'muneco-lr.js', 'hilo3d.js']) await p.addScriptTag({ path: path.join(D, f) });
  for (const k of cuales.split(',')) {
    const t = Date.now();
    await p.evaluate(({ k, op, zoom }) => {
      if (!window.V) { window.V = LRHilo3D.crear(document.getElementById('c'), op === 'mate' ? { aspecto: 'mate' } : undefined); V.zoom(+zoom || 1); }
      let CA; const an = { oso: ['#b9794a', '#6b3f28'], perro: ['#f4f1ec', '#26232a'], gato: ['#e8a5b8', '#8450a8'] };
      if (an[k]) { const P = LRPlantillas, [b1, d2] = an[k], r = P.perritoSentado(Object.assign({ alto: 20, especie: k, base: 'base', dos: 'dos' }, P.ESPECIES[k], { cara: true, lomo: true, pintas: true, orejasColor: 'dos', colaColor: 'dos' }), { pb4: 10, v4: 10 });
        CA = LRVisor3D.armar(r.piezas.map((z, i) => ({ key: z.parte + i, papel: z.papel, cantidad: z.cantidad, geo: LRVisor3D.cuadritos(z.res, c => c === 'base' ? b1 : c === 'dos' ? d2 : c, z.detalles) })));
      } else { const pl = LRMuneco.busca(k), z = {}, C = { piel: '#f1c9a5', camisa: '#E74E96', vestido: '#c2307a', medias: '#ffffff', zapatos: '#9EA2F9', abajo: '#3c4f9a' }; pl.zonas.forEach((x, i) => z[x[0]] = C[x[0]] || ['#e8b23a', '#5aa27a', '#d9534f', '#6b8fd6', '#f4f1ec'][i % 5]);
        CA = LRVisor3D.armar(LRMuneco.piezas({ plantilla: k, peinado: pl.pelo, alto: pl.tam[Math.min(1, pl.tam.length - 1)], pelo: '#6b4a2f', zonas: z }, x => x)); }
      V.mostrarCaras(CA); V.vista(-0.35, 0.15);
    }, { k, op, zoom });
    await p.screenshot({ path: `${out}-${k}.png` }); console.log(k, Date.now() - t, 'ms');
  }
  await b.close();
})();
