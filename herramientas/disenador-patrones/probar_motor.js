// Prueba del motor: node herramientas/disenador-patrones/probar_motor.js
const M = require('./motor.js'); const m = {pb4: 10, v4: 10}; let fallas = 0;
const ok = (c, msg) => { if (!c) { fallas++; console.log('FALLA:', msg); } };
const casos = [
  {forma: 'bola', ancho: 8, alto: 8}, {forma: 'bola', ancho: 3, alto: 3}, {forma: 'huevo', ancho: 8, alto: 10},
  {forma: 'pera', ancho: 9, alto: 11, ancho2: 4.5}, {forma: 'cilindro', ancho: 2.4, alto: 8},
  {forma: 'cono', ancho: 4, alto: 4}, {forma: 'oreja', ancho: 4, alto: 5, ancho2: 3}];
for (const p of casos) {
  const r = M.generar(Object.assign({color: 'BLANCO', manchas: [{color: 'NEGRO', desde: 3, hasta: 6, puntos: 5, centro: 'mitad'}]}, p), m);
  ok(r.vueltas[0].n === 6, p.forma + ': empieza en 6');
  if (r.resumen.cerrada) ok(r.vueltas[r.vueltas.length - 1].n === 6, p.forma + ': cierra en 6');
  ok(Math.abs(r.resumen.anchoReal - p.ancho) / p.ancho < 0.15, p.forma + ': ancho ' + r.resumen.anchoReal.toFixed(1) + ' vs ' + p.ancho);
  r.vueltas.forEach((v, i) => { if (i) ok(v.n <= 2 * r.vueltas[i - 1].n && v.n * 2 >= r.vueltas[i - 1].n, p.forma + ' V' + v.v + ': salto muy grande'); });
  // regla de cierre: cada punto se cierra en el color del de arriba
  ok(r.vueltas.slice(0, -1).every(v => v.cierre.length === v.n), p.forma + ': cierres completos');
}
console.log(fallas ? fallas + ' fallas' : 'Todo bien (' + casos.length + ' formas)');
process.exit(fallas ? 1 : 0);
