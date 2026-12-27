/* Hombres y mujeres por tamaño: qué cabellos caen sobre la ropa y necesitan su propio dibujo (lo usa hornear.js).
   apoyos() -> { cm: { modelo: { cabello: modelo cuya imagen sirve } } }; si dos modelos dejan el cabello igual, comparten imagen.
   Uso suelto: node tamanos.js muestra la lista y mide cada muñeco armado. */
const path = require('path'), D = path.join(__dirname, '..'); global.window = global; global.LRMotor = global.LRMotor || require(path.join(D, 'motor.js'));
require(path.join(D, 'plantilla.js')); global.LRMuneca = global.LRMuneca || require(path.join(D, 'muneca3d.js'));
const V = require(path.join(D, 'visor3d.js')), MU = require(path.join(D, 'muneco-lr.js')), MODELOS = MU.MODELOS, PELO = '#p';
const arma = (m, cm, peinado) => { const zonas = {}; m.zonas.forEach((z, i) => { zonas[z[0]] = '#1' + i; }); return V.armar(MU.piezas({ plantilla: m.id, peinado, alto: cm, pelo: PELO, zonas }, x => x)); };
const lejos = (a, b) => { let n = 0; a.forEach((f, i) => { if (f.p.some((q, j) => Math.hypot(...q.map((x, k) => x - b[i].p[j][k])) > 0.2)) n++; }); return n / a.length; }; // parte del cabello que se corre más de 2 mm
function apoyos() {
  const r = {}, base = MU.busca('m-pantalon'), LARGOS = ['largo', 'rizado', 'trenza', 'trenzas'];
  MODELOS[0].tam.forEach(cm => { r[cm] = {}; const libre = {}, ya = {}; LARGOS.forEach(c => { libre[c] = arma(base, cm, c).filter(f => f.c === PELO); ya[c] = []; });
    MODELOS.forEach(m => LARGOS.forEach(c => { if (m.sin.includes(c) || m === base) return; const p = arma(m, cm, c).filter(f => f.c === PELO); if (lejos(p, libre[c]) < 0.01) return;
      let u = ya[c].find(x => lejos(p, x.p) === 0); if (!u) ya[c].push(u = { id: m.id, p }); (r[cm][m.id] = r[cm][m.id] || {})[c] = u.id; })); });
  return r;
}
module.exports = { MODELOS, apoyos };
if (require.main === module) {
  const a = apoyos(); let mal = 0;
  MODELOS.forEach(m => m.tam.forEach(cm => { let y = 0; arma(m, cm, 'corto').forEach(f => { if (!f.tipo) f.p.forEach(q => { y = Math.max(y, q[1]); }); }); if (Math.abs(y - cm) > 0.8) { mal++; console.log('FALLA', m.id, cm, 'mide', y.toFixed(1)); } }));
  Object.keys(a).forEach(cm => console.log(cm + ' cm:', Object.entries(a[cm]).map(([m, c]) => m + ' ' + Object.keys(c).join('+')).join(', ')));
  console.log(MODELOS.length * 4 + ' muñecos medidos con cabello corto' + (mal ? ', ' + mal + ' fallas' : ': todos a menos de 8 mm de su tamaño')); process.exit(mal ? 1 : 0);
}
