/* Convierte los muñecos de la plantilla en «giros»: fotos ya dibujadas desde 36 lados, para «Arma tu muñeco».
   El cliente recibe SOLO imágenes: ni puntos por vuelta, ni la plantilla, ni el motor.
   Por cada modelo salen 4 hojas de luz (hilo gris claro para que se note el punto, con ojos y sombra) y 4 máscaras (qué zona va de qué color).
   La hoja h trae los lados h, h+4, h+8… así se puede girar desde que llega la primera.
   Uso: node hornear.js <salida> <modelo> [modelo…]   (sin modelos: los lista) */
const fs = require('fs'), path = require('path'), http = require('http'), D = path.join(__dirname, '..');
const LADO = 500, N = +process.env.LADOS || 36, HOJAS = 4;
const AN = ['perro', 'gato', 'oso', 'conejo'], PE = [].concat(...require('./muneca.js').PELOS.map(p => require('./muneca.js').ROPAS.map(r => 'persona-' + p + '-' + r)));
const [, , OUT, ...pide] = process.argv; if (!pide.length) { console.log(AN.concat(PE).join(' ')); process.exit(); }
// copia del visor con acceso a la escena y un modo «máscara» (colores planos, sin luz)
let H = fs.readFileSync(path.join(D, 'hilo3d.js'), 'utf8');
const cambia = (a, b) => { if (H.split(a).length !== 2) throw Error('cambió hilo3d.js: ' + a); H = H.replace(a, b); };
cambia("mostrarCaras: function (caras)", "interno: { r: r, escena: escena, grupo: grupo, piso: piso },\n      mostrarCaras: function (caras)");
const MUN = require('./muneca.js'), LISTA = {};
const motores = ['vendor/three.min.js', 'motor.js', 'plantilla.js', 'muneca3d.js', 'visor3d.js'].map(f => fs.readFileSync(path.join(process.env.FUENTE || D, f), 'utf8'));
(async () => {
  const { chromium } = require('playwright');
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  p.on('pageerror', e => { console.log('ERR', e.message); process.exitCode = 1; });
  await p.setContent('<canvas id="c" style="width:' + LADO + 'px;height:' + LADO + 'px"></canvas>');
  for (const c of motores.concat(H)) await p.addScriptTag({ content: c });
  fs.mkdirSync(OUT, { recursive: true });
  const per = pide.filter(k => k.startsWith('persona-'));
  if (per.length) { // la muñeca sale del diseñador de verdad: se abre su documento y se toma el muñeco armado
    const F = path.resolve(process.env.FUENTE || D), tipos = { js: 'text/javascript', html: 'text/html; charset=utf-8' }, docs = {}; per.forEach(k => { docs['d-' + k] = MUN(k.split('-')[1], k.split('-')[2]); });
    const srv = http.createServer((q, r) => { const f = path.join(F, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(F) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } let t = fs.readFileSync(f); if (f.endsWith('index.html')) t = '<!doctype html><script>localStorage.lrBiblioteca=' + JSON.stringify(JSON.stringify(docs)).replace(/</g, '\\u003c') + '</script>' + t; r.writeHead(200, { 'content-type': tipos[f.split('.').pop()] || 'application/octet-stream' }); r.end(t); });
    await new Promise(z => srv.listen(0, '127.0.0.1', z)); const w = await b.newPage(); await w.route('**fonts.g**', r => r.abort()); await w.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
    for (const k of per) { await w.click('[data-abre="d-' + k + '"]'); await w.waitForTimeout(250); LISTA[k] = await w.evaluate(() => JSON.stringify(listaVer())); await w.click('#ir-casa'); }
    await w.close(); srv.close();
  }
  for (const k of pide) {
    const t0 = Date.now();
    const zonas = await p.evaluate(({ k, N, L, HZ }) => {
      const P = LRPlantillas, mac = { pb4: 10, v4: 10 }, pr = k.split('-');
      const r = L ? null : P.perritoSentado(Object.assign({ alto: 20, especie: k, base: 'base', dos: 'dos' }, P.ESPECIES[k], { cara: true, lomo: true, pintas: true, orejasColor: 'dos', colaColor: 'dos' }), mac);
      const Z = pr[0] === 'persona' ? ['piel', 'pelo', 'camisa', 'abajo', 'zapatos'] : ['base', 'partes', 'manchas'];
      const zona = (c, pz) => c === 'dos' ? (/oreja|cola/.test(pz.parte + pz.papel) ? 'partes' : 'manchas') : c;
      if (L) window.arma = f => JSON.parse(L).map(p => { p.geo.q.forEach(q => { const z = HZ[String(q.c).toLowerCase()]; q.c = z ? f(z) : q.c; }); return p; });
      else window.arma = f => r.piezas.map((pz, i) => ({ key: pz.parte + i, papel: pz.papel, cantidad: pz.cantidad, geo: LRVisor3D.cuadritos(pz.res, c => f(zona(c, pz)), pz.detalles) }));
      if (!window.V) { window.V = LRHilo3D.crear(document.getElementById('c')); V.zoom(0.96); V.interno.r.toneMappingExposure = 0.95; } window.Z = Z;
      return Z;
    }, { k, N, L: LISTA[k] || null, HZ: MUN.HEX });
    const hacer = (q, set) => p.evaluate(({ q, set, LADO, N, HOJAS }) => {
      const I = V.interno, T = THREE, r = I.r;
      if (set < 0) { r.toneMapping = T.ACESFilmicToneMapping; r.outputEncoding = T.sRGBEncoding; I.piso.visible = true; r.shadowMap.enabled = true; V.mostrar(arma(() => '#b4b4b4')); }
      else {
        const ID = ['#ff0000', '#00ff00', '#0000ff'];
        r.toneMapping = T.NoToneMapping; r.outputEncoding = T.LinearEncoding; I.piso.visible = false;
        V.mostrar(arma(z => { const i = Z.indexOf(z); return i >= 0 && Math.floor(i / 3) === set ? ID[i % 3] : '#000000'; }));
        const puro = a => { for (let i = 0; i < a.length; i++) a[i] = a[i] > .25 ? 1 : 0; };
        I.grupo.children.forEach(m => {
          if (m.isInstancedMesh) { puro(m.instanceColor.array); m.instanceColor.needsUpdate = true; m.material = new T.MeshBasicMaterial(); }
          else if (m.material.vertexColors) { puro(m.geometry.attributes.color.array); m.geometry.attributes.color.needsUpdate = true; m.material = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }); }
          else if (m.material.transparent) m.visible = false; // el rubor va encima, no tapa
          else m.material = new T.MeshBasicMaterial({ color: 0 });
        });
      }
      const hojas = []; for (let h = 0; h < HOJAS; h++) { const c = document.createElement('canvas'); c.width = c.height = LADO * 3; hojas.push(c.getContext('2d')); }
      for (let i = 0; i < N; i++) {
        V.vista(-i * 2 * Math.PI / N, 0.12); if (set < 0) { r.shadowMap.autoUpdate = false; }
        const h = i % HOJAS, j = (i - h) / HOJAS; hojas[h].drawImage(document.getElementById('c'), (j % 3) * LADO, Math.floor(j / 3) * LADO, LADO, LADO);
      }
      if (set < 0) hojas.forEach(g => { g.globalCompositeOperation = 'destination-in'; const t = document.createElement('canvas'), m = t.getContext('2d'), F = 12; t.width = t.height = LADO * 3; // la sombra se desvanece en los bordes en vez de cortarse
        for (let k = 0; k <= F; k++) { m.fillStyle = 'rgba(0,0,0,' + 1 / (F - k + 1) + ')'; for (let j = 0; j < 9; j++) m.fillRect((j % 3) * LADO + k, Math.floor(j / 3) * LADO + k, LADO - 2 * k, LADO - 2 * k); }
        g.drawImage(t, 0, 0); });
      r.shadowMap.autoUpdate = true;
      return hojas.map(x => x.canvas.toDataURL('image/webp', q).split(',')[1]);
    }, { q, set, LADO, N, HOJAS });
    let peso = 0; const guarda = (n, d) => { const x = Buffer.from(d, 'base64'); peso += x.length; fs.writeFileSync(path.join(OUT, n), x); };
    (await hacer(0.8, -1)).forEach((d, h) => guarda(`${k}-luz${h}.webp`, d));
    for (let s = 0; s * 3 < zonas.length; s++) (await hacer(1, s)).forEach((d, h) => guarda(`${k}-z${s}${h}.webp`, d));
    console.log(k, Math.round(peso / 1024) + ' KB', Math.round((Date.now() - t0) / 1000) + ' s');
  }
  await b.close();
})();
