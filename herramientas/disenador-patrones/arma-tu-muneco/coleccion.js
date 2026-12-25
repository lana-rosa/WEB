/* Las siete muñecas propias (../plantillas-lr.js) como documentos del diseñador, tal como están en «Mis diseños».
   Uso suelto: node coleccion.js revisa que todas las cuentas cuadren, también con cada peinado que admite. Exporta { 'd-lr-…': documento }. */
const path = require('path'), D = path.join(__dirname, '..'); global.window = global;
const M = require(path.join(D, 'motor.js')); global.LRMotor = global.LRMotor || M;
const X = require(path.join(D, 'escrito.js')), PE = require(path.join(D, 'persona-lr.js')), PL = require(path.join(D, 'plantillas-lr.js')); require(path.join(D, 'catalogo.js'));
const CAT = global.LRCatalogo.filter(x => /Macram/.test(x.linea) && x.marca === 'Miratex');
const id = n => { const h = CAT.find(x => PL.llano(x.nombre) === PL.llano(n)); return h ? h.id : null; };
const docs = {}; let bien = 0;
for (const g in PL.LISTA) {
  const r = PL.crear(g, X, id); bien += r.piezas.length;
  docs['d-lr-' + g] = { titulo: r.titulo, nota: 'Diseño propio de Lana Rosa', mini: '', dice: r.piezas.length + ' piezas', actualizado: Date.now(), datos: JSON.stringify({ muestra: { pb4: 10, v4: 10 }, linea: 'Miratex|Hilo Macramé', piezas: r.piezas, activa: 0, progreso: {}, modo: 'libre', disenoId: 'd-lr-' + g, titulo: r.titulo, actualizado: 0, escritas: r.escritas, ajustes: r.ajustes, armado: r.armado }) };
}
module.exports = docs;
if (require.main === module) {
  let n = 0; for (const g in PL.LISTA) for (const p in PE.PELOS) if (!PL.LISTA[g].arma.sin.includes(p)) { PL.crear(g, X, id, { pelo: p }); n++; }
  console.log(Object.keys(docs).length + ' muñecas, ' + bien + ' piezas y ' + n + ' combinaciones con peinado: las cuentas cuadran');
}
