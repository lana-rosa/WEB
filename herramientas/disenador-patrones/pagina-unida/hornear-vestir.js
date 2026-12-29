/* Dibuja por CAPAS el juego de vestir de «Tu amigurumi en 3D» (28-dic-2026): cuerpo con ropa, cabello, barba y mascotas, en 13, 15 y 20 cm.
   La página las junta punto por punto y las tiñe con el color del hilo; el cliente recibe SOLO imágenes: ni cuentas, ni patrón, ni motor.
   Todos los tamaños van a la MISMA escala (PX puntos de pantalla por cuadro de 20 cm): al cambiar de tamaño cambia el muñeco, no el punto.
   Capas: <m|h><cm>-<arriba|0>-<abajo|0> · p<m|h><cm>-<cabello> · b<cm> (barba) · <mascota><cm>-<diseño>
   Uso: node hornear-vestir.js <salida> [capa… | todo | parte/total | minis]   (sin capas: solo lista.js). Después, empacar.js.
   Los muñecos con nombre y las ropas de antes se dibujaban con hornear.js: siguen en el repositorio, solo que la página ya no los ofrece. */
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '..'); global.window = global;
const CU = require(path.join(D, 'cuerpo-lr.js')), PLA = require(path.join(D, 'plantilla.js')), PX = 600, N = 36, HOJAS = 4, TAM = CU.TAM;
const ALTAS = { 'conejo-largas': 1.36, 'conejo-tonos': 1.36, 'conejo-enano': 1.2 }; // las orejas largas necesitan un cuadro más alto, a la misma escala
const TODO = []; TAM.forEach(t => { ['m', 'h'].forEach(g => { [0, ...Object.keys(CU.ARRIBA[g])].forEach(a => [0, ...Object.keys(CU.ABAJO[g])].forEach(b => TODO.push(`${g}${t}-${a}-${b}`))); Object.keys(CU.PELOS[g]).forEach(p => TODO.push(`p${g}${t}-${p}`)); }); TODO.push('b' + t); for (const e in PLA.DISENOS) for (const d in PLA.DISENOS[e]) TODO.push(`${e}${t}-${d}`); });
const [, , OUT, ...args] = process.argv; if (!OUT) { console.log(TODO.length + ' capas: ' + TODO.join(' ')); process.exit(); } fs.mkdirSync(OUT, { recursive: true });
const parte = /^(\d+)\/(\d+)$/.exec(args[0] || ''), falta = k => !fs.existsSync(path.join(OUT, k + '-z0' + (HOJAS - 1) + '.webp')), pide = args[0] === 'minis' ? [] : args[0] === 'todo' ? TODO : parte ? TODO.filter((k, i) => i % +parte[2] === +parte[1] && falta(k)) : args; pide.forEach(k => { if (!TODO.includes(k)) throw Error('No conozco ' + k); });
const PISO = {}, fp = path.join(OUT, 'piso'); fs.mkdirSync(fp, { recursive: true }); const pisos = () => fs.readdirSync(fp).forEach(f => { PISO[f] = +fs.readFileSync(path.join(fp, f)); }); // línea del piso según el lado del cuadro
function lista() { pisos();
  const m = {}; for (const e in PLA.DISENOS) m[e] = Object.entries(PLA.DISENOS[e]).map(([k, d]) => [k, d[0], d[2], d[3], d[2] === d[3] ? 1 : 2, ALTAS[e + '-' + k] || 1]); const nom = o => ({ m: Object.entries(o.m), h: Object.entries(o.h) });
  fs.writeFileSync(path.join(OUT, 'lista.js'), '/* Lo escribe hornear-vestir.js; no se edita a mano. */\nwindow.LRListaVestir = ' + JSON.stringify({ tam: TAM, px: PX, piso: PISO, pelos: nom(CU.PELOS), arriba: nom(CU.ARRIBA), abajo: nom(CU.ABAJO), mascotas: m }) + ';\n');
}
let H = fs.readFileSync(path.join(D, 'hilo3d.js'), 'utf8'); const cambia = (a, b) => { if (H.split(a).length !== 2) throw Error('cambió hilo3d.js: ' + a); H = H.replace(a, b); };
cambia('mostrarCaras: function (caras)', 'interno: { r: r, escena: escena, grupo: grupo, piso: piso, cam: cam, centro: centro, radio: function () { return radio; } },\n      mostrarCaras: function (caras)');
cambia('caja.getCenter(centro);', 'if (raiz.CAJA) caja.set(new THREE.Vector3().fromArray(raiz.CAJA[0]), new THREE.Vector3().fromArray(raiz.CAJA[1]));\n      caja.getCenter(centro);');
cambia('var sup = mate ? quads.map(', 'var sup = mate ? quads.concat(raiz.TAPA || []).map('); // la sonrisa va con la barba, pero se apoya en la cabeza
(async () => {
  if (!args.length) return lista(); const { chromium } = require('playwright'), b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const pagina = async lado => { const p = await b.newPage(); p.on('pageerror', e => { console.log('ERR', e.message); process.exitCode = 1; }); await p.setContent(`<canvas id="c" style="width:${lado}px;height:${lado}px"></canvas>`);
    for (const f of ['vendor/three.min.js', 'catalogo.js', 'motor.js', 'plantilla.js', 'escrito.js', 'persona-lr.js', 'cuerpo-lr.js', 'plantillas-lr.js', 'muneca3d.js', 'cuerpo3d.js', 'visor3d.js', 'propios/base-cabezona/cabezona.js', 'muneco-lr.js']) await p.addScriptTag({ path: path.join(D, f) });
    await p.addScriptTag({ content: H }); await p.evaluate(() => { window.V = LRHilo3D.crear(document.getElementById('c'), { aspecto: 'mate' }); V.zoom(1.12);
      window.mascota = (e, d, t, c1, c2) => { const P = LRPlantillas, r = P.perritoSentado(Object.assign({ alto: t, especie: e, base: 'BASE', dos: 'DOS' }, P.ESPECIES[e], P.DISENOS[e][d][1]), { pb4: 10, v4: 10 }), z = c => c === 'BASE' ? c1 : c === 'DOS' ? c2 : c; return LRVisor3D.armar(r.piezas.map((pz, i) => ({ key: pz.parte + i, papel: pz.papel, cantidad: pz.cantidad, geo: LRVisor3D.cuadritos(pz.res, z, pz.detalles) }))); }; }); return p; };
  if (args[0] === 'minis') { // dibujitos de las tarjetas: cabello de cerca, cada prenda puesta y cada mascota
    const p = await pagina(300), L = []; for (const g of ['m', 'h']) { Object.keys(CU.PELOS[g]).forEach(k => L.push(['p' + g + '-' + k, g, k, '', ''])); Object.keys(CU.ARRIBA[g]).forEach(k => L.push(['a' + g + '-' + k, g, '', k, ''])); Object.keys(CU.ABAJO[g]).forEach(k => L.push(['b' + g + '-' + k, g, '', '', k])); L.push(['a' + g + '-0', g, '', '', '']); } for (const e in PLA.DISENOS) Object.keys(PLA.DISENOS[e]).forEach(k => L.push([e + '-' + k, e, k]));
    fs.mkdirSync(path.join(OUT, 'mini'), { recursive: true }); for (const x of L) { const d = await p.evaluate(x => { const hx = n => LRCatalogo.find(h => h.marca + '|' + h.linea === 'Miratex|Hilo Macramé' && h.nombre.toLowerCase() === n).hex; window.TAPA = null; let ca; const pelo = x[0][0] === 'p' && x.length > 3;
        if (x.length < 4) { const q = LRPlantillas.DISENOS[x[1]][x[2]]; ca = mascota(x[1], x[2], 13, hx(q[2]), hx(q[3])); window.CAJA = null; }
        else { const h = x[1] === 'h'; ca = LRVisor3D.armar(LRMuneco.vestir({ gen: x[1], peinado: x[2], arriba: x[3], abajo: x[4], alto: 13, hilos: { piel: '#F3D2B8', pelo: pelo ? '#7a4a2c' : '#F3D2B8', arriba: h ? '#1FA3B0' : '#E8478B', abajo: '#4a63b8', zapatos: '#FBFAF6' } }, c => c)); if (!pelo) { const alto = f => { const l = [f.p, f.a, f.pts && f.pts[0]].filter(Boolean).flat(2); return l.length ? (Array.isArray(f.p) && Array.isArray(f.p[0]) ? Math.min(...f.p.map(q => q[1])) : (f.p || f.a || f.pts[0])[1]) : 0; }; ca = ca.filter(f => !/^lr[04]$/.test(f.key) && !(f.tipo && alto(f) > 7.4)); } window.CAJA = pelo ? [[-3.7, 5.6, -3.7], [3.7, 14.6, 3.7]] : [[-3.4, 0, -3.4], [3.4, 7.6, 3.4]]; }
        V.zoom((x.length < 4 ? 1.02 : 0.86) / (window.ZQ || 1.12)); window.ZQ = x.length < 4 ? 1.02 : 0.86; V.interno.piso.visible = false; V.mostrarCaras(ca); V.vista(/cola|coletas|trenza|mono/.test(x[2]) ? 0.75 : 0.35, 0.12); const c = document.createElement('canvas'); c.width = c.height = 176; const y = c.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(document.getElementById('c'), 0, 0, 176, 176); return c.toDataURL('image/webp', 0.86).split(',')[1]; }, x); fs.writeFileSync(path.join(OUT, 'mini', x[0] + '.webp'), Buffer.from(d, 'base64')); }
    console.log(L.length + ' dibujitos'); await b.close(); return lista(); }
  const pg = {}; for (const k of pide) {
    const t0 = Date.now(), m = /^([a-z]+?)(\d+)-?([^-]*)-?(.*)$/.exec(k), t = +m[2], fa = ALTAS[m[1] + '-' + m[3]] || 1, LADO = Math.round(PX * t / 20 * fa), animal = !!PLA.DISENOS[m[1]], p = pg[LADO] || (pg[LADO] = await pagina(LADO));
    const { n, piso } = await p.evaluate(({ que, t, a, b2, fa, animal }) => {
      const Z = i => '#1' + i + 'e0f' + i, PELO = '#2be0fb', e = t / 15 * fa; window.TAPA = null; window.CAJA = [[-5.5 * e, 0, -5.5 * e], [5.5 * e, 18.8 * e, 5.5 * e]]; window.FONDO = true;
      if (animal) { window.CA = mascota(que, a, t, Z(0), Z(1)); window.ZO = CA.some(f => f.c === Z(1)) ? [Z(0), Z(1)] : [Z(0)]; }
      else { const pelo = que[0] === 'p', barba = que === 'b', g = barba ? 'h' : pelo ? que[1] : que, pz = LRMuneco.vestir({ gen: g, peinado: pelo ? a : '', arriba: pelo || a === '0' ? '' : a, abajo: pelo ? (/^(largo|rizado)$/.test(a) ? 'corta' : '') : b2 === '0' ? '' : b2, alto: t, barba: barba, hilos: { piel: Z(0), pelo: PELO, arriba: Z(1), abajo: Z(2), zapatos: Z(3) } }, c => c), todas = LRVisor3D.armar(pz);
        if (pelo || barba) { const cab = pz.find(q => q.papel === 'cabeza').key; window.FONDO = false; window.CA = todas.filter(f => f.c === PELO || (barba && f.key === cab && f.tipo === 'curva' && f.color === '#c8585a') || (barba && f.tipo === 'curva' && f.c === '#c8585a')); window.TAPA = todas.filter(f => !f.tipo && f.key === cab && f.c !== PELO); window.ZO = [PELO]; }
        else { window.CA = todas; window.ZO = [0, 1, 2, 3].map(Z); } }
      V.mostrarCaras(CA); V.vista(0, 0.12); const v = new THREE.Vector3(0, 0, 0).project(V.interno.cam); return { n: ZO.length, piso: null };
    }, { que: m[1], t, a: m[3], b2: m[4], fa, animal });
    const hojas = await p.evaluate(({ n, prof, LADO, N, HOJAS }) => {
      const I = V.interno, T = THREE, r = I.r, ID = ['#ff0000', '#00ff00', '#0000ff'], G = Math.ceil((n + (prof ? 1 : 0)) / 3), lz = document.getElementById('c');
      const nueva = () => { const l = []; for (let h = 0; h < HOJAS; h++) { const c = document.createElement('canvas'); c.width = c.height = LADO * 3; l.push(c.getContext('2d', { willReadFrequently: true })); } return l; };
      const pinta = modo => { const luz = modo === 'luz'; r.toneMapping = T.NoToneMapping; r.outputEncoding = luz ? T.sRGBEncoding : T.LinearEncoding; I.piso.visible = luz && FONDO;
        const color = f => { const i = ZO.indexOf(f.c), z = i >= 0; return Object.assign({}, f, { c: luz ? (z ? '#b4b4b4' : f.c) : z && Math.floor(i / 3) === modo ? ID[i % 3] : '#000000' }); };
        if (window.TA) { I.escena.remove(window.TA); window.TA = null; }
        if (TAPA) { const tp = TAPA; V.mostrarCaras(tp); const g = window.TA = new T.Group(); g.position.copy(I.grupo.position); I.grupo.children.splice(0).forEach(m => { m.parent = null; m.material = m.material.clone(); m.material.colorWrite = false; m.renderOrder = -1; g.add(m); }); I.escena.add(g); }
        V.mostrarCaras((luz ? CA : CA.filter(f => f.tipo !== 'rubor' || f.solido)).map(color)); const puro = a => { for (let i = 0; i < a.length; i++) a[i] = a[i] > .25 ? 1 : 0; };
        const D0 = I.cam.position.distanceTo(I.centro), R = I.radio() * 1.25, mat = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { a: { value: D0 - R }, l: { value: 2 * R } }, vertexShader: 'varying float z;void main(){vec4 q=vec4(position,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nq=modelViewMatrix*q;z=-q.z;gl_Position=projectionMatrix*q;}', fragmentShader: 'varying float z;uniform float a;uniform float l;void main(){gl_FragColor=vec4(vec3(clamp((z-a)/l,0.,1.)),1.);}' });
        if (!luz) I.grupo.children.forEach(m => { if (m.material.transparent) m.visible = false; else if (modo === 'd') m.material = mat;
          else if (m.isInstancedMesh) { puro(m.instanceColor.array); m.instanceColor.needsUpdate = true; m.material = new T.MeshBasicMaterial(); }
          else if (m.material.vertexColors) { puro(m.geometry.attributes.color.array); m.geometry.attributes.color.needsUpdate = true; m.material = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }); }
          else m.material = new T.MeshBasicMaterial({ color: m.material.color.g > .5 && m.material.color.r < .3 ? 0x00ff00 : m.material.color.r > .5 && m.material.color.g < .1 ? 0xff0000 : 0 }); });
        const l = nueva(); r.shadowMap.enabled = luz; r.shadowMap.autoUpdate = true;
        for (let i = 0; i < N; i++) { V.vista(-i * 2 * Math.PI / N, 0.12); r.shadowMap.autoUpdate = false; const h = i % HOJAS, j = (i - h) / HOJAS; l[h].drawImage(lz, (j % 3) * LADO, Math.floor(j / 3) * LADO, LADO, LADO); } r.shadowMap.autoUpdate = true; return l; };
      const sal = {}, dato = (l, q) => l.map(x => x.canvas.toDataURL('image/webp', q).split(',')[1]), luz = pinta('luz'), v = new T.Vector3(0, -I.centro.y, 0); let borde = 0;
      luz.forEach(g => { const d = g.getImageData(0, 0, LADO * 3, LADO * 3).data, W = LADO * 3; for (let i = 3, q = 0; i < d.length; i += 4, q++) { const x = q % W % LADO, y = (q / W | 0) % LADO; if (d[i] > 200 && (x < 2 || y < 2 || x > LADO - 3 || y > LADO - 3)) borde++; } });
      if (FONDO) luz.forEach(g => { g.globalCompositeOperation = 'destination-in'; const t = document.createElement('canvas'), m = t.getContext('2d'), F = 12; t.width = t.height = LADO * 3; for (let k = 0; k <= F; k++) { m.fillStyle = 'rgba(0,0,0,' + 1 / (F - k + 1) + ')'; for (let j = 0; j < 9; j++) m.fillRect((j % 3) * LADO + k, Math.floor(j / 3) * LADO + k, LADO - 2 * k, LADO - 2 * k); } g.drawImage(t, 0, 0); });
      sal.luz = dato(luz, 0.8); const d = prof ? pinta('d') : null;
      for (let g = 0; g < G; g++) { const z = g * 3 < n ? pinta(g) : nueva(); z.forEach((x, h) => { const im = x.getImageData(0, 0, LADO * 3, LADO * 3), a = im.data, e = d && g === G - 1 ? d[h].getImageData(0, 0, LADO * 3, LADO * 3).data : null, c = n % 3;
          for (let i = 0; i < a.length; i += 4) { const o = a[i + 3] / 255; for (let q = 0; q < 3; q++) a[i + q] = Math.round(a[i + q] * o); a[i + 3] = 255; if (e) a[i + c] = e[i + 3] > 40 ? e[i] & 254 : 0; } x.putImageData(im, 0, 0); }); sal['z' + g] = dato(z, 1); }
      V.vista(0, 0.12); const cen = new T.Vector3(I.grupo.position.x, I.piso.position.y, I.grupo.position.z).project(I.cam); return { sal, borde, piso: (1 - cen.y) / 2 };
    }, { n, prof: !animal, LADO, N, HOJAS });
    if (hojas.borde) { console.log('SE SALE DEL CUADRO', k, hojas.borde); process.exitCode = 1; } fs.writeFileSync(path.join(fp, String(LADO)), hojas.piso.toFixed(4));
    let peso = 0; const s = hojas.sal, G = Object.keys(s).length - 2; for (const g in s) { const hs = s[g].map((d, h) => path.join(OUT, `${k}-${g}${h}.webp`)); s[g].forEach((d, h) => fs.writeFileSync(hs[h], Buffer.from(d, 'base64'))); if (g !== 'luz') require('child_process').execFileSync('python3', [path.join(__dirname, 'apretar.py'), !animal && g === 'z' + G ? n % 3 : -1, ...hs]); hs.forEach(x => { peso += fs.statSync(x).size; }); }
    console.log(k, LADO, Math.round(peso / 1024) + ' KB', Math.round((Date.now() - t0) / 1000) + ' s', 'piso', hojas.piso.toFixed(3));
  }
  await b.close(); lista();
})();
