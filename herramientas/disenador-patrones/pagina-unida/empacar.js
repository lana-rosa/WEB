/* Junta las imágenes de cada capa (hornear.js) en dos archivos, porque la página publicada admite hasta 512 y sueltas serían más de mil.
   p/<capa>-a.js trae la hoja 0 (lo primero que se ve) y p/<capa>-b.js las otras tres. Marca lista.js con «paquetes».
   Uso: node empacar.js <carpeta de imágenes> <carpeta de salida> */
const fs = require('fs'), path = require('path'), [, , IMG, OUT] = process.argv; fs.mkdirSync(path.join(OUT, 'p'), { recursive: true });
const capas = {}; fs.readdirSync(IMG).forEach(f => { const m = f.match(/^(.+)-(luz|z\d)(\d)\.webp$/); if (m) (capas[m[1]] = capas[m[1]] || []).push([m[2] + m[3], +m[3], f]); });
let peso = 0; for (const k in capas) for (const [l, va] of [['a', h => h === 0], ['b', h => h > 0]]) {
  const o = {}; capas[k].filter(x => va(x[1])).forEach(x => { o[x[0]] = fs.readFileSync(path.join(IMG, x[2])).toString('base64'); });
  const t = `LRCapa(${JSON.stringify(k)},${JSON.stringify(o)});\n`; peso += t.length; fs.writeFileSync(path.join(OUT, 'p', `${k}-${l}.js`), t);
}
const lista = fs.readFileSync(path.join(IMG, 'lista.js'), 'utf8').replace(/window\.LRListaMunecos\.paquetes.*\n/, ''); fs.writeFileSync(path.join(OUT, 'lista.js'), lista + 'window.LRListaMunecos.paquetes = 1;\n');
fs.readdirSync(IMG).filter(f => /-(luz|z0)\.webp$/.test(f)).forEach(f => fs.copyFileSync(path.join(IMG, f), path.join(OUT, f))); // los cabellos con sus 4 hojas en una imagen van tal cual
console.log(Object.keys(capas).length + ' capas, ' + Math.round(peso / 1048576) + ' MB');
