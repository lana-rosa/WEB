/* Lleva un muñeco del diseñador a «3D Builds» de Claude (tamaño real en mm, una pieza por parte).
   La forma sale de las MISMAS cuentas del patrón: cada vuelta es un anillo con sus puntos, y el relieve
   marca un bulto por punto. No inventa medidas: usa la muestra (pb4 = puntos en 4 cm, v4 = vueltas en 4 cm).
   Uso: node exportar_3d.js <carpeta project de 3D Builds>   (hoy: dinosaurio de 30 cm en chenille) */
const fs = require('fs'), path = require('path');
global.window = global; const M = require('./motor.js'); global.LRMotor = global.LRMotor || M;
const PL = require('./plantilla.js'); const vz = require('./visor3d.js'); const VZ = (vz && vz.armar) ? vz : global.LRVisor3D;
const destino = process.argv[2]; if (!destino) { console.error('Falta la carpeta de destino'); process.exit(1); }
fs.mkdirSync(destino, { recursive: true });

const muestra = { pb4: 6, v4: 4.5 };
const HEX = { VERDE: '#2f8f3f', 'VERDE LIMÓN': '#8bc34a', 'AMARILLO CLARO': '#f3e98a', AMARILLO: '#f5c518', BLANCO: '#fdfbf6' };
const r = PL.dinosaurioDePie({ alto: 30, principal: 'VERDE', panza: 'AMARILLO CLARO', borde: 'VERDE LIMÓN', cresta: 'AMARILLO', blanco: 'BLANCO' }, muestra);
const piezas = r.piezas.map(p => ({ key: p.parte, papel: p.papel, geo: VZ.cuadritos(p.res, c => HEX[c] || '#cccccc', p.detalles), detalles: p.detalles, res: p.res }));
const caras = VZ.armar(piezas);

// --- vectores
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => a.map(x => x * k);
const crz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nor = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
const mix = (a, b, u) => a.map((x, i) => x * (1 - u) + b[i] * u);
const mm = p => [p[0] * 10, -p[2] * 10, p[1] * 10]; // el diseñador usa cm con Y arriba; 3D Builds, mm con Z arriba

// --- separa las caras en piezas sueltas (cada vez que la vuelta vuelve a empezar) y arma sus anillos
const cuP = piezas.find(p => p.papel === 'dino-pierna').res.vueltas.map(v => v.n), vTalon = cuP.lastIndexOf(Math.max(...cuP)) + 1;
const sueltas = []; let act = null;
caras.filter(c => !c.tipo).forEach(c => {
  const papelC = (piezas.find(p => p.key === c.key) || {}).papel, sigue = act && act.key === c.key && c.i === 0 && papelC === 'dino-pierna' && !piezas.some(p => p.papel === 'dino-dedo') && c.v === vTalon && act.v < vTalon; // el pie y la pierna van en dos mallas que se juntan en el talón
  if (!act || act.key !== c.key || (c.i === 0 && c.v < act.v) || sigue) sueltas.push(act = { key: c.key, bandas: [], v: 0, sigue });
  if (c.i === 0) act.bandas.push({ v: c.v, q: [] });
  act.v = c.v; act.bandas[act.bandas.length - 1].q.push(c.p);
});
const enAnillo = (pts, t) => { const n = pts.length, x = ((t % 1) + 1) % 1 * n, i = Math.floor(x) % n; return mix(pts[i], pts[(i + 1) % n], x - Math.floor(x)); };
sueltas.forEach(s => {
  s.an = s.bandas.map(b => b.q.map(p => p[0])); s.an.push(s.bandas[s.bandas.length - 1].q.map(p => p[3]));
  s.n = s.bandas.map(b => b.q.length);
  s.per = s.an.map(a => a.reduce((x, p, i) => x + Math.hypot(...sub(p, a[(i + 1) % a.length])), 0));
  // punto de la superficie lisa: k = vuelta con decimales, t = lugar en la vuelta (0,5 = frente)
  s.pos = (k, t) => {
    const K = s.an.length - 1, i = Math.max(0, Math.min(K - 1, Math.floor(k))), u = k - i, g = j => enAnillo(s.an[Math.max(0, Math.min(K, j))], t);
    const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
    return b.map((_, x) => 0.5 * (2 * b[x] + (c[x] - a[x]) * u + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * u * u + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * u * u * u));
  };
  s.nor = (k, t) => { const K = s.an.length - 1, e = 0.08, k0 = Math.max(0.02, k - e), k1 = Math.min(K - 0.02, k + e); return nor(crz(sub(s.pos(k, t + 0.004), s.pos(k, t - 0.004)), sub(s.pos(k1, t), s.pos(k0, t)))); };
  // hacia afuera: se comprueba contra el centro del anillo del medio
  const km = (s.an.length - 1) / 2, ce = mul(s.an[Math.round(km)].reduce(add, [0, 0, 0]), 1 / s.an[Math.round(km)].length), pp = s.pos(Math.round(km), 0.2);
  const d = sub(pp, ce), nn = s.nor(Math.round(km), 0.2); s.signo = d[0] * nn[0] + d[1] * nn[1] + d[2] * nn[2] < 0 ? -1 : 1;
});

// --- mallas
const bulto = (u, n, t) => { const f = x => 1 - Math.pow(Math.abs(2 * (x - Math.floor(x)) - 1), 2.6); return f(u) * f(n * t + 0.35 * u); }; // un punto bajo gordito
const TRI = {}; const tri = (cap, a, b, c) => { (TRI[cap] = TRI[cap] || []).push([a, b, c]); };
function rejilla(cap, filas, polo0, polo1, volteo) { // filas de puntos cerradas + tapas
  const t3 = (a, b, c) => volteo ? tri(cap, a, c, b) : tri(cap, a, b, c), m = filas[0].length;
  for (let i = 0; i < m; i++) { const j = (i + 1) % m;
    t3(polo0, filas[0][j], filas[0][i]); t3(polo1, filas[filas.length - 1][i], filas[filas.length - 1][j]);
    for (let k = 0; k + 1 < filas.length; k++) { const a = filas[k][i], b = filas[k][j], c = filas[k + 1][j], d = filas[k + 1][i]; t3(a, b, c); t3(a, c, d); } }
}
const promedio = f => mul(f.reduce(add, [0, 0, 0]), 1 / f.length);
function tejido(cap, s, porV, porP, A, domo) { // domo (cm): redondea el extremo abierto (talón, base de la cola que se aplasta contra el cuerpo)
  const K = s.an.length - 1, cols = Math.max(...s.n) * porP, filas = [];
  for (let k = 0; k < K; k++) for (let j = 0; j < porV; j++) {
    const kk = k + (j + 0.5) / porV, f = []; if (kk > K - 0.03) continue;
    for (let i = 0; i < cols; i++) { const t = i / cols, h = A * Math.min(1, kk * 0.7, (K - kk) * 0.7) * (bulto(kk - k, s.n[k], t) - 0.5); f.push(add(s.pos(kk, t), mul(s.nor(kk, t), s.signo * h))); }
    filas.push(f);
  }
  let punta = promedio(s.an[K]);
  if (domo) { const eje = nor(sub(punta, promedio(s.an[K - 1]))), c = punta, ult = filas[filas.length - 1]; for (let j = 1; j < 6; j++) { const a = Math.PI / 2 * j / 6; filas.push(ult.map(p => add(add(c, mul(sub(p, c), Math.cos(a))), mul(eje, domo * Math.sin(a))))); } punta = add(c, mul(eje, domo)); }
  rejilla(cap, filas, promedio(s.an[0]), punta, s.signo < 0);
}
function elipsoide(cap, c, rx, ry, rz) { const f = []; for (let k = 1; k < 16; k++) { const a = Math.PI * k / 16, q = []; for (let i = 0; i < 32; i++) { const b = 2 * Math.PI * i / 32; q.push(add(c, [rx * Math.sin(a) * Math.cos(b), ry * -Math.cos(a), rz * -Math.sin(a) * Math.sin(b)])); } f.push(q); } rejilla(cap, f, add(c, [0, -ry, 0]), add(c, [0, ry, 0]), false); }
function hebra(cap, pts, d) { // bordado: un cordoncito por los puntos
  const P = []; for (let i = 0; i + 1 < pts.length; i++) for (let j = 0; j < 3; j++) P.push(mix(pts[i], pts[i + 1], j / 3)); P.push(pts[pts.length - 1]);
  const f = P.map((p, i) => { const T = nor(sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])), X = nor(crz(T, Math.abs(T[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0])), Y = crz(T, X), q = []; for (let k = 0; k < 10; k++) { const a = 2 * Math.PI * k / 10; q.push(add(p, add(mul(X, d / 2 * Math.cos(a)), mul(Y, d / 2 * Math.sin(a))))); } return q; });
  rejilla(cap, f, P[0], P[P.length - 1], false);
}

// --- piezas tejidas
const cc = piezas.find(p => p.papel === 'dino-cabezacuerpo'), pz = piezas.find(p => p.papel === 'dino-panza'), cuenta = {}, lista = {};
const nombreDe = { [cc.key]: 'cuerpo', [piezas.find(p => p.papel === 'dino-cola').key]: 'cola' };
sueltas.forEach(s => {
  const papel = (piezas.find(p => p.key === s.key) || {}).papel || s.key, c = cuenta[papel] = (cuenta[papel] || 0) + (s.sigue ? 0 : 1); let cap;
  if (nombreDe[s.key]) cap = nombreDe[s.key]; else if (papel === 'dino-pierna') cap = c === 1 ? 'pierna_derecha' : 'pierna_izquierda';
  else if (papel === 'dino-dedo') cap = c <= 3 ? 'deditos_derechos' : 'deditos_izquierdos'; else if (papel === 'dino-brazo') cap = c === 1 ? 'brazo_cintura' : 'brazo_arriba'; else if (papel === 'dino-cresta' || s.key === 'cresta') cap = 'cresta'; else cap = 'hojitas';
  (lista[cap] = lista[cap] || []).push(s);
  const chica = cap === 'cresta' || cap === 'hojitas'; tejido(cap, s, chica ? 3 : 4, chica ? 3 : 4, cap === 'cresta' ? 0.07 : chica ? 0.12 : 0.16, cap === 'cola' ? 2.2 : papel === 'dino-pierna' && !s.sigue && !lista.deditos_derechos && !piezas.some(p => p.papel === 'dino-dedo') ? 1.3 : 0);
});

// --- panza: pieza aparte, ovalada, con sus 6 vueltas (4 amarillo claro + 2 de borde), apoyada en la barriga
const B = lista.cuerpo[0], Z = cc.geo.zonas, dimP = (pz.detalles || []).find(d => d.tipo === 'panza');
const nP = pz.res.vueltas.map(v => v.n), R = nP.length;
// largo real sobre la barriga (no por alto de vuelta): se mide el camino del frente, desde debajo del mentón
const camino = [0], PASO = 0.05, k0P = Z.vCf + 0.2; for (let k = k0P; k + PASO < B.an.length - 1.01; k += PASO) camino.push(camino[camino.length - 1] + Math.hypot(...sub(B.pos(k + PASO, 0.5), B.pos(k, 0.5))));
const kEn = s => { let i = 1; while (i < camino.length - 1 && camino[i] < s) i++; return k0P + PASO * (i - 1 + Math.min(1, Math.max(0, (s - camino[i - 1]) / (camino[i] - camino[i - 1])))); };
const largoP = Math.min(dimP.largo, camino[camino.length - 1] - 0.3);
console.log('panza: mide', dimP.largo, 'x', dimP.ancho, 'cm; del mentón al centro de la base hay', camino[camino.length - 1].toFixed(1), 'cm; hasta la V' + Z.vBf, camino[Math.round((Z.vBf - k0P) / PASO)].toFixed(1), 'cm; cosida desde la V' + (Z.vCf + 1) + ' termina en la vuelta', kEn(largoP).toFixed(1));
const perim = k => { const i = Math.floor(k), u = k - i; return B.per[i] * (1 - u) + B.per[Math.min(B.per.length - 1, i + 1)] * u; };
function parche(cap, v0, v1) {
  const m = 176, arr = [], ab = [], pt = (ro, a, h) => { const k = kEn(largoP / 2 * (1 + ro * Math.sin(a))), t = 0.5 + dimP.ancho / 2 * ro * Math.cos(a) / perim(k); return add(B.pos(k, t), mul(B.nor(k, t), B.signo * h)); };
  for (let k = v0; k < v1; k++) for (let j = 0; j < 5; j++) { const u = (j + 0.5) / 5, ro = (k + u) / R, f = [], g = []; for (let i = 0; i < m; i++) { const a = 2 * Math.PI * i / m; f.push(pt(ro, a, 0.22 + 0.2 * bulto(u, nP[k], i / m))); g.push(pt(ro, a, -0.05)); } arr.push(f); ab.push(g); }
  if (v0 === 0) { // disco: arriba del centro al borde y vuelve por debajo
    rejilla(cap, arr.concat(ab.slice().reverse()), pt(0, 0, 0.3), pt(0, 0, -0.05), false);
  } else { // anillo cerrado
    const L = arr.concat(ab.slice().reverse()); for (let k = 0; k < L.length; k++) { const F = L[k], G = L[(k + 1) % L.length]; for (let i = 0; i < m; i++) { const j = (i + 1) % m; tri(cap, F[i], F[j], G[j]); tri(cap, F[i], G[j], G[i]); } }
  }
}
const nB = dimP.bordes || 2; parche('panza', 0, R - nB); parche('panza_borde', R - nB, R);

// --- ojos y bordados
let nb = 0; caras.filter(c => c.tipo === 'bola').forEach(c => { const cap = ['ojos_blanco', 'ojos_cafe', 'ojos_brillo'][nb++ % 3]; elipsoide(cap, c.p[0], c.r * (c.ancho || 1), c.r, c.r * (c.prof || 1)); });
caras.filter(c => c.tipo === 'curva').forEach(c => hebra(c.c === '#0d3d16' ? 'deditos_bordados' : c.c === '#1f5a33' ? 'eses_bordadas' : 'cara_bordada', c.p, Math.max(0.2, c.w)));

// --- volumen con signo: si una pieza quedó al revés, se voltea entera
const INFO = {
  cuerpo: ['Cabeza, cuello y cuerpo', HEX.VERDE], panza: ['Panza', HEX['AMARILLO CLARO']], panza_borde: ['Borde de la panza', HEX['VERDE LIMÓN']],
  pierna_derecha: ['Pierna derecha', HEX.VERDE], pierna_izquierda: ['Pierna izquierda', HEX.VERDE], brazo_cintura: ['Brazo en la cintura', HEX.VERDE], brazo_arriba: ['Brazo levantado', HEX.VERDE],
  cola: ['Cola', HEX.VERDE], cresta: ['Cresta (una tira)', HEX.AMARILLO], deditos_derechos: ['Deditos del pie derecho (3)', HEX.VERDE], deditos_izquierdos: ['Deditos del pie izquierdo (3)', HEX.VERDE], hojitas: ['Hojitas de la cola (7)', HEX.AMARILLO],
  ojos_blanco: ['Círculos de los ojos (2)', HEX.BLANCO], ojos_cafe: ['Ojos de seguridad (2)', '#6b4226'], ojos_brillo: ['Brillo de los ojos', '#ffffff'], cara_bordada: ['Sonrisa, medialunas y pecas', HEX.AMARILLO], eses_bordadas: ['Eses bordadas', '#2f6f45'], deditos_bordados: ['Deditos bordados', '#1c5a28'] };
// planta plana: el patrón lleva un óvalo de cartón o plástico en cada pie
['pierna_derecha', 'pierna_izquierda'].forEach(k => { let m = Infinity; TRI[k].forEach(t => t.forEach(p => { m = Math.min(m, p[1]); })); m += 0.5; TRI[k] = TRI[k].map(t => t.map(p => [p[0], Math.max(p[1], m), p[2]])); });
let piso = Infinity; Object.values(TRI).forEach(T => T.forEach(t => t.forEach(p => { if (p[1] < piso) piso = p[1]; })));
const altoDe = {}; const caja = [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]], partes = Object.keys(INFO).filter(k => TRI[k]); let masa = 0, cdm = [0, 0, 0];
partes.forEach(cap => {
  const T = TRI[cap].map(t => t.map(p => mm([p[0], p[1] - piso, p[2]]))); let vol = 0, c = [0, 0, 0];
  T.forEach(([a, b, d]) => { const w = crz(b, d), x = (a[0] * w[0] + a[1] * w[1] + a[2] * w[2]) / 6; vol += x; c = add(c, mul(add(add(a, b), d), x / 4)); });
  if (vol < 0) T.forEach(t => t.reverse()); masa += Math.abs(vol); cdm = add(cdm, mul(c, Math.sign(vol)));
  T.forEach(t => t.forEach(p => p.forEach((x, i) => { caja[0][i] = Math.min(caja[0][i], x); caja[1][i] = Math.max(caja[1][i], x); })));
  altoDe[cap] = Math.max(...T.map(t => Math.max(t[0][2], t[1][2], t[2][2])));
  const buf = Buffer.alloc(84 + 50 * T.length); buf.writeUInt32LE(T.length, 80);
  T.forEach((t, i) => { let o = 84 + 50 * i; nor(crz(sub(t[1], t[0]), sub(t[2], t[0]))).concat(...t).forEach(x => { buf.writeFloatLE(Math.fround(Math.round(x * 1000) / 1000), o); o += 4; }); });
  fs.writeFileSync(path.join(destino, 'malla_' + cap + '.stl.txt'), buf.toString('base64'));
  const tejida = !/ojos_(cafe|brillo)|bordad/.test(cap), oper = /ojos_(cafe|brillo)/.test(cap) ? 'bought' : tejida ? 'made by "crochet"' : 'made by "embroidery"';
  fs.writeFileSync(path.join(destino, cap + '.part.txt'), `partdown 2\npart "${INFO[cap][0]}" {\n  material "${tejida || /bordad/.test(cap) ? 'Chenille y relleno' : 'Acrylic'}" (density: ${tejida || /bordad/.test(cap) ? 80 : 1180} kg/m3)\n  color "${INFO[cap][1]}"\n  ${oper}\n\n  // La forma sale de las vueltas del patrón; se rehace desde el diseñador, no a mano.\n  forma = import("malla_${cap}.stl")\n  frame base = place(origin: [0, 0, 0], z: [0, 0, 1], x: [1, 0, 0])\n}\n`);
  console.log(cap.padEnd(18), String(T.length).padStart(7), 'triángulos', (Math.abs(vol) / 1000).toFixed(1).padStart(8), 'cm3');
});
fs.writeFileSync(path.join(destino, 'main.asm.txt'), `partdown 2\nassembly "Dinosaurio de 30 cm" {\n${partes.map(c => `  use ${c} = part("${c}.part")`).join('\n')}\n\n  // Cada pieza ya viene en su lugar; las uniones solo la dejan cosida ahí.\n${partes.map(c => `  joint cose_${c} = fixed(world, ${c}.base, same_way: true)`).join('\n')}\n}\n`);
console.log('cresta: recorrido', (caras.largoCresta || 0).toFixed(1), 'cm; la tira del patrón mide', ((piezas.find(p => p.papel === 'dino-cresta').detalles[0].puntos) * 4 / muestra.pb4).toFixed(1));
console.log('tamaño (mm): ancho', (caja[1][0] - caja[0][0]).toFixed(0), 'fondo', (caja[1][1] - caja[0][1]).toFixed(0), 'alto', caja[1][2].toFixed(0), '| sin cresta', altoDe.cuerpo.toFixed(0), '| centro de masa', mul(cdm, 1 / masa).map(x => x.toFixed(0)).join(', '));
