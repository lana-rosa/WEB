/* Muñeca propia de Lana Rosa para «Arma tu muñeco» (23-dic-2026): cabeza grande, peluca de mechones con flequillo,
   ropa aparte. Cuentas nuestras para macramé Miratex con aguja de 2,5 mm (10 × 10 en 4 cm).
   module.exports(pelo, ropa) -> documento del diseñador, con un color distinto por zona. Uso suelto: node muneca.js revisa las cuentas. */
const path = require('path'), D = process.env.FUENTE || path.join(__dirname, '..'); global.window = global;
const M = require(path.join(D, 'motor.js')); global.LRMotor = global.LRMotor || M; const X = require(path.join(D, 'escrito.js')); require(path.join(D, 'catalogo.js'));
const CAT = global.LRCatalogo.filter(x => /Macram/.test(x.linea) && x.marca === 'Miratex'), st = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const idc = n => (CAT.find(x => st(x.nombre) === st(n)) || {}).id, hexc = n => (CAT.find(x => st(x.nombre) === st(n)) || {}).hex;
const ZONA = { piel: 'piel claro', pelo: 'café', camisa: 'rosa fuerte', abajo: 'azul índigo', zapatos: 'blanco' };
const sube = (n, desde) => { let t = '1: Mr 6sc\n2: 6inc (12)'; for (let k = 3; k * 6 <= n; k++) t += `\n${k}: (${k - 2}sc,1inc)*6 (${k * 6})`; return t; };
const CABEZA = sube(48) + '\n9-16: 48sc\n17: (6sc,1dec)*6 (42)\n18: (5sc,1dec)*6 (36)\n19: (4sc,1dec)*6 (30)\n20: (3sc,1dec)*6 (24)\n21: (2sc,1dec)*6 (18)';
const PELO = {
  corto: '14 times: make 8ch\n9 times: make 4ch\n5 times: make 8ch',
  melena: '14 times: make 15ch\n9 times: make 6ch\n5 times: make 15ch',
  largo: '14 times: make 25ch\n9 times: make 6ch\n5 times: make 25ch',
  crespo: '14 times: make 17ch (1sc,1inc)*8\n7 times: make 6ch (1sc,1inc)*3\n5 times: make 17ch (1sc,1inc)*8'
};
const PIERNA = p => `1: zapatos 4ch, 2sc,1w,1sc,1inc (8)\n2: zapatos 1inc,1sc,3inc,1sc,2inc (14)\n3-4: zapatos 14sc\n5: zapatos 4sc,3dec,4sc (11)\n6-12: ${p} 11sc`;
const ROPA = {
  pantalon: { pierna: 'abajo', cadera: 'abajo', r: [] },
  falda: { pierna: 'piel', cadera: 'abajo', r: [['Falda', 'ropa-cintura', '1: 26sc\n2: (1sc,1inc)*13 (39)\n3: 39sc\n4: (2sc,1inc)*13 (52)\n5-7: 52sc\n8: (3sc,1inc)*13 (65)', 'abajo', { y: 1.4 }]] },
  vestido: { pierna: 'piel', cadera: 'camisa', r: [['Falda del vestido', 'ropa-cintura', '1: 26sc\n2: (1sc,1inc)*13 (39)\n3-4: 39sc\n5: (2sc,1inc)*13 (52)\n6-8: 52sc\n9: (3sc,1inc)*13 (65)\n10-11: 65sc', 'camisa', { y: 1.9 }]] }
};
module.exports = (pelo, ropa) => {
  const R = ROPA[ropa], piezas = [], escritas = {}, ajustes = {}, dl = l => { const o = []; l.forEach(x => o.length && o[o.length - 1][1] === x ? o[o.length - 1][0]++ : o.push([1, x])); return o; };
  const lista = [
    ['Cabeza', 'cabeza', CABEZA, 'piel', { cara: { v: 15, mm: 9, sep: 9, tipo: pelo === 'corto' ? 'muneco' : 'muneca' } }],
    ['Cuerpo', 'cuerpo', `1-4: ${R.cadera} 26sc\n5-9: camisa 26sc\n10: camisa (11sc,1dec)*2 (24)\n11: camisa (2sc,1dec)*6 (18)\n12-13: piel 18sc`, 'camisa'],
    ['Brazo', 'brazos', '1: piel Mr 6sc\n2: piel (1sc,1inc)*3 (9)\n3: piel 9sc\n4: piel (1sc,1dec)*3 (6)\n5-8: piel 6sc\n9-13: camisa 7sc'.replace('9-13: camisa 7sc', '9: camisa 5sc,1inc (7)\n10-13: camisa 7sc'), 'piel', { par: 1 }],
    ['Pierna', 'piernas-largas', PIERNA(R.pierna), 'zapatos', { par: 1 }],
    ['Peluca', 'peluca', sube(36) + '\n' + PELO[pelo], 'pelo'],
    ['Oreja', 'orejas-lados', 'V1: 6 pb', 'piel', { par: 1, aj: { x: -0.1, y: -0.8 } }]
  ].concat(R.r).filter(x => x[0] !== 'Oreja' || pelo === 'corto'); // con pelo largo las orejas quedan tapadas
  const cam = n => idc(ZONA[n] || n);
  for (const [nom, papel, tx0, color, ex = {}] of lista) {
    const id = 'm' + piezas.length, pl = X.mechones(tx0), l = X.leerPatron(pl.resto.replace(/\b(piel|pelo|camisa|abajo|zapatos)\b/g, z => ZONA[z]), cam(color), n => idc(n));
    pl.resto.split('\n').forEach(z => { const m = /^(\d+)(?:-(\d+))?:.*\((\d+)\)$/.exec(z.trim()); if (m) { const f = l[(m[2] || m[1]) - 1]; if ((f.n || f.col.length) !== +m[3]) throw Error(nom + ' ' + z + ' da ' + (f.n || f.col.length)); } });
    const p = { id, nombre: nom, forma: 'bola', ancho: 6, alto: 6, color: cam(color), cantidad: ex.par ? 2 : 1, papel, cerrada: false, franjas: [], manchas: [] };
    if (pl.mechones) p.mechones = pl.mechones; if (ex.cara) p.cara = ex.cara; if (ex.y || ex.aj) ajustes[id] = ex.aj || { y: ex.y };
    piezas.push(p); escritas[id] = { filas: l.map(f => ({ o: dl(f.ops).map(x => x.join(' ')).join(','), c: JSON.stringify(dl(f.col)), ...(f.cad ? { k: f.cad } : {}), ...(f.resto ? { r: f.resto } : {}) })), cerrada: false, plana: false, nueva: true };
  }
  const t = `Muñeca Lana Rosa (${pelo}, ${ropa})`;
  return { titulo: t, nota: 'Diseño propio de Lana Rosa', mini: '', dice: piezas.length + ' piezas', actualizado: 1, datos: JSON.stringify({ muestra: { pb4: 10, v4: 10 }, linea: 'Miratex|Hilo Macramé', piezas, activa: 0, progreso: {}, modo: 'libre', disenoId: 'd-x', titulo: t, actualizado: 0, escritas, ajustes }) };
};
module.exports.PELOS = Object.keys(PELO); module.exports.ROPAS = Object.keys(ROPA);
module.exports.HEX = Object.fromEntries(Object.keys(ZONA).map(z => [String(hexc(ZONA[z])).toLowerCase(), z]));
if (require.main === module) { for (const p in PELO) for (const r in ROPA) module.exports(p, r); console.log('12 muñecas: las cuentas cuadran', JSON.stringify(module.exports.HEX)); }
