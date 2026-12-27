/* Dibuja por CAPAS los muñecos de la página unida («Tu amigurumi en 3D» + «Arma tu muñeco»): por un lado cada muñeco sin pelo y por
   otro cada cabello. La página los junta punto por punto según cuál queda más adelante, así cualquier cabello sirve en cualquier
   muñeco y una plantilla nueva no obliga a dibujar todas las parejas. El cliente recibe SOLO imágenes: ni cuentas, ni patrón, ni motor.
   Las muñecas salen de ../muneco-lr.js (cuerpo base, patrones propios y cabezona) y los animales de ../plantilla.js.
   Por modelo, 4 hojas «luz» y 4 por cada grupo «z»: tres canales por imagen, primero las zonas de color y al final la profundidad.
   La hoja h trae los lados h, h+4, h+8… para poder girar desde que llega la primera.
   Uso: node hornear.js <salida> [modelo…]   («todo» = todos; sin modelos: solo escribe lista.js)
   Modelos: perro gato oso conejo · las plantillas de muneco-lr.js · pelo-<cabello> (cuerpo base) · cpelo-<cabello> (cabezona) · pelo-<cabello>-<muñeco> (apoyado en su ropa; solo los de CAEN)
   Hombres y mujeres, un dibujo por tamaño: <modelo>-<cm> · pelo<cm>-<cabello> · pelo<cm>-<cabello>-<modelo> (cabello apoyado en su ropa). «tamanos» = todos ellos.
   Aquí la cara completa va con el muñeco y las orejas del cabello corto van con el cabello; después se empacan con empacar.js. */
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '..');
global.window = global; const MU = require(path.join(D, 'muneco-lr.js'));
const LADO = 500, N = 36, HOJAS = 4, AN = ['perro', 'gato', 'oso', 'conejo'], PELOS = Object.keys(MU.PELOS);
const TODO = AN.concat(MU.PLANTILLAS.map(p => p.id), PELOS.map(p => 'pelo-' + p), PELOS.map(p => 'cpelo-' + p));
const CAEN = ['trenzas', 'trenza', 'largo', 'rizado', 'crespo']; // cabellos que llegan a la ropa: se dibujan apoyados en la de cada muñeco que lo necesite
const JUNTOS = [].concat(...MU.PLANTILLAS.filter(p => p.id !== 'cabezona' && p.id !== 'pantalon').map(p => CAEN.filter(c => !p.sin.includes(c)).map(c => `pelo-${c}-${p.id}`))); TODO.push(...JUNTOS); // sus 4 hojas van en una sola imagen: la página publicada admite hasta 512 archivos
const { MODELOS, apoyos } = require('./tamanos.js'), AP = apoyos(), TAMANOS = [];
MODELOS[0].tam.forEach(t => { MODELOS.forEach(m => TAMANOS.push(m.id + '-' + t)); PELOS.forEach(p => TAMANOS.push(`pelo${t}-${p}`)); Object.values(AP[t]).forEach(x => Object.entries(x).forEach(([p, id]) => { const k = `pelo${t}-${p}-${id}`; if (!TAMANOS.includes(k)) TAMANOS.push(k); })); });
TODO.push(...TAMANOS);
const [, , OUT, ...args] = process.argv; if (!OUT) { console.log(TODO.join(' ')); process.exit(); }
fs.mkdirSync(OUT, { recursive: true });
const pide = args[0] === 'todo' ? TODO : args[0] === 'tamanos' ? TAMANOS : args; pide.forEach(k => { if (!TODO.includes(k)) throw Error('No conozco ' + k); });
// lista.js: lo que ya tiene imágenes en la carpeta, sin cuentas
function lista() {
  const hay = k => fs.existsSync(path.join(OUT, k + '-luz.webp')) || [0, 1, 2, 3].every(h => fs.existsSync(path.join(OUT, `${k}-luz${h}.webp`)));
  const m = MU.PLANTILLAS.filter(p => hay(p.id)).map(p => ({ id: p.id, t: p.t, tam: p.tam, pelo: p.pelo, colorPelo: p.colorPelo, sin: p.sin, capa: p.id === 'cabezona' ? 'cpelo-' : 'pelo-', zonas: p.zonas, aparte: CAEN.filter(c => hay(`pelo-${c}-${p.id}`)) }));
  const c = {}; PELOS.forEach(p => { const en = ['pelo-', 'cpelo-'].filter(x => hay(x + p)); if (en.length) c[p] = { t: MU.PELOS[p], en }; });
  fs.writeFileSync(path.join(OUT, 'lista.js'), '/* Lo escribe hornear.js; no se edita a mano. */\nwindow.LRListaMunecos = ' + JSON.stringify({ animales: AN.filter(hay), munecos: m, cabellos: c, modelos: MODELOS.map(p => ({ id: p.id, gen: p.gen, t: p.t, ropa: p.ropa, tam: p.tam.filter(t => hay(p.id + '-' + t)), pelo: p.pelo, colorPelo: p.colorPelo, sin: p.sin, zonas: p.zonas, apoyo: Object.fromEntries(p.tam.map(t => [t, AP[t][p.id] || {}])) })).filter(p => p.tam.length) }) + ';\n');
}
let H = fs.readFileSync(path.join(D, 'hilo3d.js'), 'utf8');
const cambia = (a, b) => { if (H.split(a).length !== 2) throw Error('cambió hilo3d.js: ' + a); H = H.replace(a, b); };
cambia('mostrarCaras: function (caras)', 'interno: { r: r, escena: escena, grupo: grupo, piso: piso, cam: cam, centro: centro, radio: function () { return radio; } },\n      mostrarCaras: function (caras)');
cambia('caja.getCenter(centro);', 'if (raiz.CAJA) caja.set(new THREE.Vector3().fromArray(raiz.CAJA[0]), new THREE.Vector3().fromArray(raiz.CAJA[1]));\n      caja.getCenter(centro);'); // todas las capas con el mismo encuadre
cambia('var sup = mate ? quads.map(', 'var sup = mate ? quads.concat(raiz.APOYO || []).map('); // cejas y pestañas van con el cabello, pero se apoyan en la cabeza
(async () => {
  if (!pide.length) return lista();
  const { chromium } = require('playwright'), b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); p.on('pageerror', e => { console.log('ERR', e.message); process.exitCode = 1; });
  await p.setContent(`<canvas id="c" style="width:${LADO}px;height:${LADO}px"></canvas>`);
  for (const f of ['vendor/three.min.js', 'motor.js', 'plantilla.js', 'escrito.js', 'persona-lr.js', 'plantillas-lr.js', 'muneca3d.js', 'visor3d.js', 'propios/base-cabezona/cabezona.js', 'muneco-lr.js']) await p.addScriptTag({ path: path.join(D, f) });
  await p.addScriptTag({ content: H });
  for (const k of pide) {
    const t0 = Date.now();
    const n = await p.evaluate(({ k, AN }) => {
      const hexDe = i => '#1' + i + 'e0f' + i, PELO = '#2be0fb', CEJAS = ['#1d1a1c', '#3b2618', '#7a4a2c']; // un color de marca por zona
      window.TAPA = null; window.CAJA = null;
      if (AN.includes(k)) {
        const P = LRPlantillas, r = P.perritoSentado(Object.assign({ alto: 20, especie: k, base: 'base', dos: 'dos' }, P.ESPECIES[k], { cara: true, lomo: true, pintas: true, orejasColor: 'dos', colaColor: 'dos' }), { pb4: 10, v4: 10 });
        const z = (c, pz) => c === 'base' ? hexDe(0) : c === 'dos' ? hexDe(/oreja|cola/.test(pz.parte + pz.papel) ? 1 : 2) : c;
        window.CA = LRVisor3D.armar(r.piezas.map((pz, i) => ({ key: pz.parte + i, papel: pz.papel, cantidad: pz.cantidad, geo: LRVisor3D.cuadritos(pz.res, c => z(c, pz), pz.detalles) }))); window.ZO = [0, 1, 2].map(hexDe); window.FONDO = false;
      } else {
        const g = k.match(/^pelo(\d+)-([^-]+)-?(.*)/) || k.match(/^([hm]-.+)-(\d+)$/);
        if (g) { // hombre o mujer en su tamaño
          const pelo = /^pelo/.test(k), cm = +(pelo ? g[1] : g[2]), id = pelo ? g[3] || 'm-pantalon' : g[1], pl = LRMuneco.busca(id), zonas = {}; pl.zonas.forEach((z, i) => { zonas[z[0]] = hexDe(i); });
          const pz = LRMuneco.piezas({ plantilla: id, peinado: pelo ? g[2] : pl.pelo, alto: cm, pelo: PELO, zonas }, x => x), todas = LRVisor3D.armar(pz), de = x => (pz.find(q => q.papel === x) || {}).key, oreja = de('orejas-lados'), cabeza = de('cabeza');
          const conPelo = f => String(f.c).toLowerCase() === PELO || (!!oreja && f.key === oreja), e = cm / 15;
          window.CAJA = [[-5.5 * e, 0, -5.5 * e], [5.5 * e, 18.8 * e, 5.5 * e]]; window.CA = todas.filter(f => conPelo(f) === pelo); window.FONDO = !pelo;
          if (pelo) window.TAPA = todas.filter(f => !f.tipo && f.key === cabeza);
          window.ZO = pelo ? [PELO, hexDe(0)] : pl.zonas.map((z, i) => hexDe(i));
          const usa = new Set(CA.map(f => f.c)), falta = ZO.filter((z, i) => !usa.has(z) && !(pelo && i)); if (falta.length) throw Error(k + ': zona sin usar ' + falta);
        } else {
        const m = k.match(/^(c?)pelo-([^-]*)-?(.*)/), id = m ? (m[1] ? 'cabezona' : m[3] || 'pantalon') : k, pl = LRMuneco.busca(id), cab = id === 'cabezona', zonas = {}; pl.zonas.forEach((z, i) => { zonas[z[0]] = hexDe(i); });
        const pz = LRMuneco.piezas({ plantilla: id, peinado: m ? m[2] : pl.pelo, alto: cab ? 11 : 15, pelo: PELO, zonas }, x => x), todas = LRVisor3D.armar(pz);
        const esPelo = f => String(f.c).toLowerCase() === PELO || (!cab && f.tipo === 'curva' && CEJAS.includes(f.c)); // cejas y pestañas van con el cabello, como en el patrón
        const cabeza = cab ? null : pz.filter(x => x.papel === 'cabeza')[0].key;
        window.CAJA = cab ? [[-4.2, 0, -4.2], [4.2, 12.4, 4.2]] : [[-5.5, 0, -5.5], [5.5, 18.8, 5.5]];
        window.CA = todas.filter(f => esPelo(f) === !!m); window.FONDO = !m;
        if (m) window.TAPA = todas.filter(f => !f.tipo && !esPelo(f) && (cab ? f.c === hexDe(0) : f.key === cabeza)); // la cabeza tapa el pelo de atrás
        window.ZO = m ? [PELO] : pl.zonas.map((z, i) => hexDe(i));
        const usa = new Set(CA.map(f => f.c)), falta = ZO.filter(z => !usa.has(z)); if (falta.length) throw Error(k + ': zona sin usar ' + falta);
        }
      }
      if (!window.V) { window.V = LRHilo3D.crear(document.getElementById('c'), { aspecto: 'mate' }); }
      window.APOYO = window.TAPA;
      const zq = AN.includes(k) ? 0.96 : 1.12; V.zoom(zq / (window.ZQ || 1)); window.ZQ = zq; // las muñecas dejan más aire alrededor
      return ZO.length;
    }, { k, AN });
    const prof = !AN.includes(k), junto = JUNTOS.includes(k), hojas = await p.evaluate(({ n, prof, junto, LADO, N, HOJAS }) => {
      const I = V.interno, T = THREE, r = I.r, ID = ['#ff0000', '#00ff00', '#0000ff'], canal = n + (prof ? 1 : 0), G = Math.ceil(canal / 3), lz = document.getElementById('c');
      const nueva = () => { const l = []; for (let h = 0; h < HOJAS; h++) { const c = document.createElement('canvas'); c.width = c.height = LADO * 3; l.push(c.getContext('2d', { willReadFrequently: true })); } return l; };
      const pinta = modo => { // 'luz', número de grupo de zonas, o 'd' (profundidad)
        const luz = modo === 'luz'; r.toneMapping = T.NoToneMapping; r.outputEncoding = luz ? T.sRGBEncoding : T.LinearEncoding; I.piso.visible = luz && (!prof || FONDO);
        const color = f => { const i = ZO.indexOf(f.c), z = i >= 0; return Object.assign({}, f, { c: luz ? (z ? '#b4b4b4' : f.c) : z && Math.floor(i / 3) === modo ? ID[i % 3] : '#000000' }); };
        if (window.TA) { I.escena.remove(window.TA); window.TA = null; }
        if (TAPA) { // la cabeza se dibuja primero y sin color: solo tapa (y da sombra)
          V.mostrarCaras(TAPA); const t = window.TA = new T.Group(); t.position.copy(I.grupo.position); I.grupo.children.splice(0).forEach(m => { m.parent = null; m.material = m.material.clone(); m.material.colorWrite = false; m.renderOrder = -1; t.add(m); }); I.escena.add(t);
        }
        V.mostrarCaras((luz ? CA : CA.filter(f => f.tipo !== 'rubor' || f.solido)).map(color)); // el rubor tiñe los puntos: no debe tocar las hojas de zonas
        const puro = a => { for (let i = 0; i < a.length; i++) a[i] = a[i] > .25 ? 1 : 0; };
        const D0 = I.cam.position.distanceTo(I.centro), R = I.radio() * 1.25, mat = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { a: { value: D0 - R }, l: { value: 2 * R } }, vertexShader: 'varying float z;void main(){vec4 q=vec4(position,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nq=modelViewMatrix*q;z=-q.z;gl_Position=projectionMatrix*q;}', fragmentShader: 'varying float z;uniform float a;uniform float l;void main(){gl_FragColor=vec4(vec3(clamp((z-a)/l,0.,1.)),1.);}' });
        if (!luz) I.grupo.children.forEach(m => {
          if (m.material.transparent) m.visible = false; else if (modo === 'd') m.material = mat;
          else if (m.isInstancedMesh) { puro(m.instanceColor.array); m.instanceColor.needsUpdate = true; m.material = new T.MeshBasicMaterial(); }
          else if (m.material.vertexColors) { puro(m.geometry.attributes.color.array); m.geometry.attributes.color.needsUpdate = true; m.material = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }); }
          else m.material = new T.MeshBasicMaterial({ color: m.material.color.g > .5 && m.material.color.r < .3 ? 0x00ff00 : m.material.color.r > .5 && m.material.color.g < .1 ? 0xff0000 : 0 });
        });
        const l = nueva(); r.shadowMap.enabled = luz; r.shadowMap.autoUpdate = true;
        for (let i = 0; i < N; i++) { V.vista(-i * 2 * Math.PI / N, 0.12); r.shadowMap.autoUpdate = false; const h = i % HOJAS, j = (i - h) / HOJAS; l[h].drawImage(lz, (j % 3) * LADO, Math.floor(j / 3) * LADO, LADO, LADO); }
        r.shadowMap.autoUpdate = true; return l;
      };
      const una = l => { const t = LADO * 3, c = document.createElement('canvas'); c.width = c.height = t * 2; const x = c.getContext('2d'); l.forEach((y, h) => x.drawImage(y.canvas, h % 2 * t, (h >> 1) * t)); return x; }; // las 4 hojas en una: 0 1 / 2 3
      const sal = {}, dato = (l, q) => (junto ? [una(l)] : l).map(x => x.canvas.toDataURL('image/webp', q).split(',')[1]), luz = pinta('luz');
      if (FONDO || !prof) luz.forEach(g => { g.globalCompositeOperation = 'destination-in'; const t = document.createElement('canvas'), m = t.getContext('2d'), F = 12; t.width = t.height = LADO * 3; // la sombra se desvanece en los bordes
        for (let k = 0; k <= F; k++) { m.fillStyle = 'rgba(0,0,0,' + 1 / (F - k + 1) + ')'; for (let j = 0; j < 9; j++) m.fillRect((j % 3) * LADO + k, Math.floor(j / 3) * LADO + k, LADO - 2 * k, LADO - 2 * k); } g.drawImage(t, 0, 0); });
      sal.luz = dato(luz, 0.8); const d = prof ? pinta('d') : null;
      for (let g = 0; g < G; g++) {
        const z = g * 3 < n ? pinta(g) : nueva();
        z.forEach((x, h) => { const im = x.getImageData(0, 0, LADO * 3, LADO * 3), a = im.data, e = d && g === G - 1 ? d[h].getImageData(0, 0, LADO * 3, LADO * 3).data : null, c = n % 3;
          for (let i = 0; i < a.length; i += 4) { const o = a[i + 3] / 255; for (let q = 0; q < 3; q++) a[i + q] = Math.round(a[i + q] * o); a[i + 3] = 255; if (e) a[i + c] = e[i + 3] > 40 ? e[i] & 254 : 0; }
          x.putImageData(im, 0, 0); });
        sal['z' + g] = dato(z, 1); // sin pérdida
      }
      return sal;
    }, { n, prof, junto, LADO, N, HOJAS });
    let peso = 0; const pp = [], G = Object.keys(hojas).length - 2; for (const g in hojas) { let s = 0; const hs = hojas[g].map((d, h) => path.join(OUT, `${k}-${g}${junto ? '' : h}.webp`)); hojas[g].forEach((d, h) => fs.writeFileSync(hs[h], Buffer.from(d, 'base64')));
      if (g !== 'luz') require('child_process').execFileSync('python3', [path.join(__dirname, 'apretar.py'), prof && g === 'z' + G ? n % 3 : -1, ...hs]); hs.forEach(x => { s += fs.statSync(x).size; }); peso += s; pp.push(g + ' ' + Math.round(s / 1024)); }
    console.log(k, Math.round(peso / 1024) + ' KB (' + pp.join(', ') + ')', Math.round((Date.now() - t0) / 1000) + ' s');
  }
  await b.close(); lista();
})();
