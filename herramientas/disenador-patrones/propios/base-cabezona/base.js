/* Base cabezona de Lana Rosa, versión 1 (diseño propio). Cuentas, comprobación y dibujo 3D.
   Muestra: macramé Miratex, aguja 2,5 mm, 10 pb x 10 vueltas = 4 cm.
   node base.js            comprueba las cuentas y da las medidas
   node base.js <carpeta>  además hace las fotos 3D (frente, lado, atrás, base) y la hoja para tejer */
'use strict';
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '..', '..');
const X = require(path.join(D, 'escrito.js')), M = require(path.join(D, 'motor.js')), V3 = require(path.join(D, 'visor3d.js'));
const HEX = { PIEL: '#F3D2B8', VESTIDO: '#E8488A', MEDIAS: '#FFFFFF', ZAPATOS: '#8E62E8', CABELLO: '#6F4A33' }, m = { pb4: 10, v4: 10 };
// [vueltas, color, texto, puntos, nota]
const PIEZAS = {
  muneca: { nombre: 'Cabeza y cuerpo, en una sola pieza', cerrada: true, v: [
    [1, 'PIEL', '6 pb en anillo mágico', 6], [1, 'PIEL', '6 aum', 12], [1, 'PIEL', '(1 pb, 1 aum) x6', 18], [1, 'PIEL', '1 pb, 1 aum, (2 pb, 1 aum) x5, 1 pb', 24],
    [1, 'PIEL', '(3 pb, 1 aum) x6', 30], [1, 'PIEL', '2 pb, 1 aum, (4 pb, 1 aum) x5, 2 pb', 36], [1, 'PIEL', '(5 pb, 1 aum) x6', 42], [1, 'PIEL', '3 pb, 1 aum, (6 pb, 1 aum) x5, 3 pb', 48],
    [8, 'PIEL', '48 pb', 48, 'Para medir con la regla: al terminar la V16, aplana la cabeza sin relleno. Debe medir unos 9,6 cm de lado a lado. Si pasa de 10 cm, usa una aguja más delgada; si da menos de 9 cm, una más gruesa.'], [1, 'PIEL', '(6 pb, 1 dism) x6', 42], [1, 'PIEL', '2 pb, 1 dism, (5 pb, 1 dism) x5, 3 pb', 36], [1, 'PIEL', '(4 pb, 1 dism) x6', 30],
    [1, 'PIEL', '1 pb, 1 dism, (3 pb, 1 dism) x5, 2 pb', 24], [1, 'PIEL', '24 pb', 24, 'Este es el cuello. Pon los ojos y rellena la cabeza muy firme antes de seguir.'],
    [1, 'VESTIDO', '(3 pb, 1 aum) x6', 30, 'Solo en la hebra de adelante.'], [1, 'VESTIDO', '2 pb, 1 aum, (4 pb, 1 aum) x5, 2 pb', 36], [2, 'VESTIDO', '36 pb', 36], [1, 'VESTIDO', '(5 pb, 1 aum) x6', 42], [2, 'VESTIDO', '42 pb', 42],
    [1, 'MEDIAS', '42 pb', 42, 'Solo en la hebra de atrás. Las hebras de adelante quedan libres para el volante.'], [2, 'MEDIAS', '42 pb', 42],
    [1, 'ZAPATOS', '42 pb', 42], [1, 'ZAPATOS', '(6 pb, 1 aum) x6', 48, 'Solo en la hebra de adelante.'], [1, 'ZAPATOS', '(6 pb, 1 dism) x6', 42, 'Solo en la hebra de atrás. Aquí se marca el filo.'],
    [1, 'ZAPATOS', '(5 pb, 1 dism) x6', 36], [1, 'ZAPATOS', '(4 pb, 1 dism) x6', 30, 'Rellena el cuerpo: firme arriba y poquito abajo, para que la base quede plana.'],
    [1, 'ZAPATOS', '(3 pb, 1 dism) x6', 24], [1, 'ZAPATOS', '(2 pb, 1 dism) x6', 18], [1, 'ZAPATOS', '(1 pb, 1 dism) x6', 12], [1, 'ZAPATOS', '6 dism', 6]] },
  brazo: { nombre: 'Brazos (2)', par: 2, v: [
    [1, 'PIEL', '6 pb en anillo mágico', 6], [1, 'PIEL', '(1 pb, 1 aum) x3', 9], [1, 'PIEL', '8 pb, 1 pa', 9, 'El punto alto es el pulgar: empújalo hacia afuera.'], [1, 'PIEL', '7 pb, 1 dism', 8],
    [3, 'VESTIDO', '8 pb', 8], [1, 'VESTIDO', '(2 pb, 1 dism) x2', 6]] },
  gorrito: { nombre: 'Cabello', v: [
    [1, 'CABELLO', '6 pb en anillo mágico', 6], [1, 'CABELLO', '6 aum', 12], [1, 'CABELLO', '(1 pb, 1 aum) x6', 18], [1, 'CABELLO', '1 pb, 1 aum, (2 pb, 1 aum) x5, 1 pb', 24],
    [1, 'CABELLO', '(3 pb, 1 aum) x6', 30], [1, 'CABELLO', '2 pb, 1 aum, (4 pb, 1 aum) x5, 2 pb', 36], [1, 'CABELLO', '(5 pb, 1 aum) x6', 42], [1, 'CABELLO', '3 pb, 1 aum, (6 pb, 1 aum) x5, 3 pb', 48], [1, 'CABELLO', '(7 pb, 1 aum) x6', 54], [4, 'CABELLO', '54 pb', 54]] },
  mono: { nombre: 'Moñitos (2)', par: 2, v: [
    [1, 'CABELLO', '6 pb en anillo mágico', 6], [1, 'CABELLO', '6 aum', 12], [1, 'CABELLO', '(3 pb, 1 aum) x3', 15], [1, 'CABELLO', '15 pb', 15], [1, 'CABELLO', '(3 pb, 1 dism) x3', 12]] }
};
// piezas que salen de otra: [vueltas, texto, puntos]; se cuentan aparte
const VOLANTE = [[1, '(2 pb, 1 aum) x14', 56], [1, '56 pb', 56]], ATRAS = { filas: 5, puntos: 36 };
const res = {}; let total = 0;
for (const k in PIEZAS) {
  const p = PIEZAS[k]; let n = 0, t = [];
  p.v.forEach(x => { x.de = n + 1; for (let i = 0; i < x[0]; i++) t.push('V' + (++n) + ' (' + x[3] + '): ' + x[2] + ' = ' + x[3]); x.a = n; });
  const L = X.leerPatron(t.join('\n'), 'x', () => 'x'); let i = 0;
  p.v.forEach(x => { for (let j = 0; j < x[0]; j++) { L[i].col = L[i].col.map(() => x[1]); total += L[i].n * (p.par || 1); i++; } });
  res[k] = M.desdeVueltas({ nombre: k, cerrada: !!p.cerrada, vueltas: L }, m);
}
{ const r = X.leerVuelta(VOLANTE[0][1], 42, 'x', () => 'x'); if (r.n !== 56) throw Error('volante'); total += 56 * 2 + ATRAS.filas * ATRAS.puntos; }
const cu = f => HEX[f], G = Math.PI / 180, g = V3.cuadritos(res.muneca, cu, [], 'relleno'), an = g.anillos, H = g.alto;
const caras = [], FILO = 33;
// desde el filo la base es plana: cada vuelta es un aro del disco, con el radio que dan sus puntos
const yFilo = an[FILO].y, voltea = p => {
  if (p[1] <= yFilo + 1e-6) return [p[0], H - p[1], p[2]];
  let k = FILO; while (k < an.length - 2 && an[k + 1].y < p[1]) k++;
  const f = Math.min(1, (p[1] - an[k].y) / ((an[k + 1].y - an[k].y) || 1)), R = i => i >= an.length - 1 ? 0 : an[FILO].r * res.muneca.vueltas[Math.min(i, 40) - 1].n / 42;
  const r0 = Math.hypot(p[0], p[2]) || 1, r = R(k) + (R(k + 1) - R(k)) * f; return [p[0] / r0 * r, H - yFilo - 0.02 * (k + f - FILO), p[2] / r0 * r];
};
const enM = (s, t, sale) => { // punto sobre la muñeca: s = vuelta (con decimales), t = lugar en la vuelta (0,5 = frente)
  const k = Math.min(an.length - 2, Math.floor(s)), f = s - k, r = an[k].r + (an[k + 1].r - an[k].r) * f, y = an[k].y + (an[k + 1].y - an[k].y) * f, a0 = an[Math.max(0, k - 1)], a1 = an[Math.min(an.length - 1, k + 2)];
  const dr = a1.r - a0.r, dy = a1.y - a0.y, l = Math.hypot(dr, dy) || 1, a = 2 * Math.PI * (t - 0.5), R = r + sale * dy / l; return [R * Math.sin(a), H - (y - sale * dr / l), R * Math.cos(a)];
};
g.q.forEach(q => caras.push({ p: q.p.map(voltea), n: q.v > FILO ? [0, -1, 0] : [q.n[0], -q.n[1], q.n[2]], c: q.c, v: q.v, i: q.i }));
const banda = (n, f0, f1, c, v, t0 = 0, t1 = 1) => { for (let i = 0; i < n; i++) { const a = t0 + (t1 - t0) * i / n, b = t0 + (t1 - t0) * (i + 1) / n, md = 2 * Math.PI * ((a + b) / 2 - 0.5); caras.push({ p: [f0(a), f0(b), f1(b), f1(a)], n: [Math.sin(md), 0.2, Math.cos(md)], c, v, i }); } };
// cabello: el gorrito sigue la cabeza por encima; atrás baja en filas
const sale = 0.2, paso = 0.97; let nv = 0;
res.gorrito.vueltas.forEach((v, k) => banda(v.n, t => enM(k * paso, t, sale), t => enM((k + 1) * paso, t, sale), HEX.CABELLO, 100 + ++nv));
for (let f = 0; f < ATRAS.filas; f++) banda(ATRAS.puntos, t => enM((13 + f) * paso, t, sale), t => enM((14 + f) * paso, t, sale), HEX.CABELLO, 120 + f, 2 / 3, 4 / 3);
// volante, desde las hebras libres de la V28
{ const r0 = enM(28, 0.5, 0)[2], y0 = enM(28, 0.5, 0)[1], o = f => t => { const a = 2 * Math.PI * (t - 0.5), r = r0 + 0.12 + 0.72 * f + 0.16 * f * Math.cos(14 * a); return [r * Math.sin(a), y0 - 1.0 * f, r * Math.cos(a)]; };
  for (let f = 0; f < 2; f++) banda(56, o(f / 3), o((f + 1) / 3), HEX.VESTIDO, 140 + f); }
const pon = (gg, tr) => gg.q.forEach(q => { const p = q.p.map(tr), n0 = tr([q.p[0][0] + q.n[0], q.p[0][1] + q.n[1], q.p[0][2] + q.n[2]]); caras.push({ p, n: n0.map((a, i) => a - p[0][i]), c: q.c, v: q.v, i: q.i }); });
const gb = V3.cuadritos(res.brazo, cu, [], 'relleno'), gm = V3.cuadritos(res.mono, cu, [], 'relleno'), hombro = enM(23.3, 0.75, 0.25);
[-1, 1].forEach(s => {
  pon(gb, q => { const L = gb.alto, u = q[1] / L, a = s * 24 * G, x = q[0] * (u > 0.75 ? 1 - (u - 0.75) * 2.4 : 1), y = q[1] - L; return [s * hombro[0] + x * Math.cos(a) - y * Math.sin(a), hombro[1] + x * Math.sin(a) + y * Math.cos(a), q[2]]; });
  caras.push({ tipo: 'x' });
  const c = enM(4.6, 0.75, 0.1), a = -s * 40 * G; pon(gm, q => { const y = gm.alto - q[1]; return [s * c[0] + q[0] * Math.cos(a) - y * Math.sin(a), c[1] + q[0] * Math.sin(a) + y * Math.cos(a), q[2]]; });
});
const OJO = 15, fr = (p, r, c, x) => caras.push(Object.assign({ tipo: 'bola', p: [p], r, c }, x));
[20, 28].forEach(i => { const t = i / 48, p = enM(OJO, t, 0.1); fr(p, 0.45, '#151316', { prof: 0.7 }); fr(enM(OJO - 0.45, t - 0.008, 0.42), 0.1, '#ffffff');
  const r = enM(OJO + 1.7, t + (i < 24 ? -0.025 : 0.025), 0.16), q = enM(OJO + 1.7, t + (i < 24 ? -0.025 : 0.025), 1.16); caras.push({ tipo: 'rubor', p: [r], n: q.map((a, j) => a - r[j]), r: 0.42, c: '#F28FC0' }); });
caras.push({ tipo: 'curva', w: 0.09, c: '#B8456F', p: [-2, -1, 0, 1, 2].map(j => enM(OJO + 1.55 + 0.32 * (1 - j * j / 4), 0.5 + j * 0.011, 0.17)) });
const lista = caras.filter(c => c.tipo !== 'x'), ys = lista.flatMap(c => c.p.map(p => p[1])), an2 = k => an[k].r * 2;
const medidas = { alto: +(Math.max(...ys) - Math.min(...ys)).toFixed(1), sinMonos: +(yFilo + 0.3).toFixed(1), cabeza: +(Math.max(...an.slice(0, 21).map(a => a.r)) * 2).toFixed(1), base: +(an2(33)).toFixed(1), puntos: total };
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
