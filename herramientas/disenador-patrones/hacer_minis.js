/* Fotos pequeñas de las plantillas (p-*) y los cabellos (c-*) para «Tu amigurumi en 3D», sacadas del mismo 3D.
   Uso: node hacer_minis.js   [texto]   (escribe en mini/, solo las que empiezan por ese texto; correrlo al sumar una plantilla o un cabello) */
const fs = require('fs'), path = require('path'), D = __dirname, OUT = path.join(D, 'mini');
(async () => {
  const b = await require('playwright').chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), p = await b.newPage({ deviceScaleFactor: 2 });
  p.on('pageerror', e => { console.log('ERR', e.message); process.exitCode = 1; });
  await p.setContent('<canvas id="c" style="width:192px;height:192px"></canvas>');
  for (const f of ['catalogo.js', 'motor.js', 'escrito.js', 'persona-lr.js', 'plantillas-lr.js', 'vendor/three.min.js', 'muneca3d.js', 'visor3d.js', 'propios/base-cabezona/cabezona.js', 'muneco-lr.js', 'plantilla.js', 'hilo3d.js']) await p.addScriptTag({ path: path.join(D, f) });
  const fotos = await p.evaluate(solo => {
    const H = LRCatalogo.filter(h => h.marca + '|' + h.linea === 'Miratex|Hilo Macramé'), id = n => H.find(h => h.nombre.toLowerCase() === n).id, hex = i => H.find(h => h.id === i).hex, r = {};
    const V = LRHilo3D.crear(document.getElementById('c'), { aspecto: 'mate' }); V.zoom(1.2);
    const foto = (k, caras, y) => { if (!k.startsWith(solo)) return; V.mostrar(caras); V.vista(y, 0.1); const c = document.createElement('canvas'); c.width = c.height = 192; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(document.getElementById('c'), 0, 0, 192, 192); r[k] = c.toDataURL('image/webp', 0.82).split(',')[1]; };
    const una = (q, peinado) => { const z = {}; q.zonas.forEach(x => z[x[0]] = id(x[2])); return LRMuneco.piezas({ plantilla: q.id, peinado, alto: 15, pelo: id(q.colorPelo), zonas: z }, hex); };
    LRMuneco.PLANTILLAS.concat(LRMuneco.MODELOS).forEach(q => foto('p-' + q.id, una(q, q.pelo), -0.3));
    Object.keys(LRMuneco.PELOS).forEach(k => foto('c-' + k, una(LRMuneco.busca('vestido'), k).filter(p => /^(cabeza|peluca|chongo|orejas-lados|cuerpo|piernas-largas)$/.test(p.papel)), /^(cola|trenza)$/.test(k) ? 2.5 : -0.45));
    const c = { piel: 'piel claro', pelo: 'café', camisa: 'rosa', abajo: 'azul índigo', zapatos: 'blanco' }, m = {}; Object.keys(c).forEach(k => m[k.toUpperCase()] = hex(id(c[k])));
    foto('p-sencilla', LRPlantillas.personaDePie({ alto: 20, peinado: 'corto', ropa: 'pantalon', manga: 'corta', piel: 'PIEL', pelo: 'PELO', camisa: 'CAMISA', abajo: 'ABAJO', zapatos: 'ZAPATOS' }, { pb4: 10, v4: 10 }).piezas.map(z => ({ key: z.parte, papel: z.papel, geo: LRVisor3D.cuadritos(z.res, x => m[x] || '#cccccc', z.detalles) })), -0.3);
    return r;
  }, process.argv[2] || '');
  fs.mkdirSync(OUT, { recursive: true }); let t = 0; for (const k in fotos) { const x = Buffer.from(fotos[k], 'base64'); t += x.length; fs.writeFileSync(path.join(OUT, k + '.webp'), x); }
  console.log(Object.keys(fotos).length + ' fotos, ' + Math.round(t / 1024) + ' KB'); await b.close();
})();
