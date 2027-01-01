/* Arma los archivos de la página PRIVADA (la de la feria) con las mismas imágenes de la web. Allá no caben más de 512 archivos: las capas de UNOS
   van completas en un solo archivo -a.js (los de la web, uno detrás de otro) y lista.js se lo dice a la página.
   Uso: node armar-privada.js <carpeta de salida>     index.html y los dibujos de marca/ se dejan como están en línea: allá son distintos. */
const fs = require('fs'), path = require('path'), W = path.join(__dirname, '../../../img/tu-amigurumi'), OUT = process.argv[2], UNOS = '-abrigo$|-short$|^[mh](13|20)|^(g|gv|gp|gs|vr|vc|b|bs|bo|bos|bi|bis|zs|zb|sm|sh|pm|ph)\\d|^(perro|gato|conejo|oso)(15|20)|^conejo13', uno = new RegExp(UNOS);
for (const d of ['img/p', 'mini', 'js']) fs.mkdirSync(path.join(OUT, d), { recursive: true }); const lee = f => fs.readFileSync(path.join(W, 'p', f)); let n = 0;
for (const f of fs.readdirSync(path.join(W, 'p'))) { const [, k, l] = /^(.+)-([ab])\.js$/.exec(f); if (uno.test(k) && l === 'b') continue; fs.writeFileSync(path.join(OUT, 'img/p', f), uno.test(k) ? Buffer.concat([lee(f), lee(k + '-b.js')]) : lee(f)); n++; }
for (const f of fs.readdirSync(path.join(W, 'mini'))) { fs.copyFileSync(path.join(W, 'mini', f), path.join(OUT, 'mini', f)); n++; }
for (const f of ['amigurumi.js', 'qr.js']) { fs.copyFileSync(path.join(__dirname, f), path.join(OUT, 'js', f)); n++; }
fs.writeFileSync(path.join(OUT, 'img/lista.js'), fs.readFileSync(path.join(W, 'lista.js'), 'utf8').replace(/};\s*$/, ',"unos":' + JSON.stringify(UNOS) + '};\n')); console.log(n + 1 + ' archivos, más index.html y marca/');
