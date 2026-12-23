/* La persona de «Arma tu muñeco» como documento del diseñador, con un color distinto por zona (lo usa hornear.js).
   Las cuentas están en ../persona-lr.js. Uso suelto: node muneca.js revisa las 36 combinaciones. */
const path = require('path'), D = path.join(__dirname, '..'); global.window = global;
const M = require(path.join(D, 'motor.js')); global.LRMotor = global.LRMotor || M; const X = require(path.join(D, 'escrito.js')), P = require(path.join(D, 'persona-lr.js')); require(path.join(D, 'catalogo.js'));
const CAT = global.LRCatalogo.filter(x => /Macram/.test(x.linea) && x.marca === 'Miratex'), de = n => CAT.find(x => x.nombre.toLowerCase() === n);
const ZONA = { piel: 'piel claro', pelo: 'café', camisa: 'rosa fuerte', abajo: 'azul índigo', zapatos: 'blanco' }, hilos = Object.fromEntries(Object.keys(ZONA).map(z => [z, de(ZONA[z]).id]));
module.exports = (pelo, ropa, alto = 15) => {
  const r = P.crear({ pelo, ropa, alto, hilos }, X);
  return { titulo: r.titulo, nota: 'Diseño propio de Lana Rosa', mini: '', dice: r.piezas.length + ' piezas', actualizado: 1, datos: JSON.stringify({ muestra: { pb4: 10, v4: 10 }, linea: 'Miratex|Hilo Macramé', piezas: r.piezas, activa: 0, progreso: {}, modo: 'libre', disenoId: 'd-x', titulo: r.titulo, actualizado: 0, escritas: r.escritas, ajustes: r.ajustes, armado: r.armado }) };
};
module.exports.PELOS = Object.keys(P.PELOS); module.exports.ROPAS = Object.keys(P.ROPAS);
module.exports.HEX = Object.fromEntries(Object.keys(ZONA).map(z => [de(ZONA[z]).hex.toLowerCase(), z]));
if (require.main === module) { let n = 0; for (const p of module.exports.PELOS) for (const r of module.exports.ROPAS) for (const a of [13, 15, 20]) { module.exports(p, r, a); n++; } console.log(n + ' personas: las cuentas cuadran'); }
