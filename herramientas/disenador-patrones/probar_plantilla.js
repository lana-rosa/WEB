// Prueba de la plantilla del perrito sentado: node herramientas/disenador-patrones/probar_plantilla.js
const P = require('./plantilla.js'); let fallas = 0;
const ok = (c, m) => { if (!c) { fallas++; console.log('FALLA:', m); } };
for (const alto of [12, 15, 20, 25, 30]) for (const hocico of ['corto', 'medio', 'largo']) for (const orejas of ['caidas', 'paradas']) for (const pb4 of [8, 10, 12]) {
  const r = P.perritoSentado({alto, hocico, orejas, base: 'BLANCO', dos: 'NEGRO', cara: true, lomo: true, pintas: true}, {pb4, v4: pb4});
  ok(r.piezas.length === 6, 'seis piezas');
  r.piezas.forEach(p => { ok(p.res.vueltas[0].n === 6, p.parte + ' empieza en 6'); if (p.res.resumen.cerrada) ok(p.res.vueltas.at(-1).n === 6, p.parte + ' cierra en 6'); });
}
// a 20 cm con 25 × 25 debe dar la versión 3 que tejió Jennifer
const v3 = P.perritoSentado({alto: 20, hocico: 'medio', orejas: 'caidas', base: 'BLANCO', dos: 'NEGRO', cara: true, lomo: true, pintas: true}, {pb4: 10, v4: 10});
const cab = v3.piezas[0].res.vueltas.map(v => v.n);
ok(cab.slice(0, 12).join() === '6,12,18,24,30,36,36,36,36,36,36,36' && Math.max(...cab) === 72, 'cabeza igual a la v3: ' + cab.join());
ok(v3.armado[0].includes('V15 y V16'), 'ojos entre V15 y V16');
// vuelta por vuelta: cuerpo, patas, muslos, orejas y cola iguales al archivo de la versión 3 (referencia_v3.json)
{
  const ref = require('./referencia_v3.json').piezas;
  const r3 = P.perritoSentado({alto: 20, especie: 'perro', hocico: 'medio', orejas: 'caidas', cola: 'normal', base: 'BLANCO', dos: 'NEGRO', cara: true, lomo: true, pintas: true, orejasColor: 'dos', colaColor: 'dos'}, {pb4: 10, v4: 10});
  Object.entries(ref).forEach(([parte, filas]) => {
    const pz = r3.piezas.find(p => p.parte === parte), color = parte === 'cola' ? 'NEGRO' : null;
    const mias = pz.res.vueltas.map(v => v.tramos.map(b => (b.color ? b.color + ' ' : '') + b.texto).join(' · '));
    ok(mias.length === filas.length, parte + ': ' + mias.length + ' vueltas, la v3 tiene ' + filas.length);
    filas.forEach((f, i) => { const m = i === 0 ? mias[0].replace(/6 pb$/, '6 pb en am') : mias[i]; ok(m === f || (i === 1 && m.replace(' en am', '') === f), parte + ' V' + (i + 1) + ': «' + m + '» en vez de «' + f + '»'); });
  });
}
// dinosaurio de pie: a 30 cm con 6 × 4,5 da el patrón entregado; a otros tamaños y muestras, las cuentas cuadran
{
  const ref = require('./referencia_dino.json').piezas, col = {alto: 30, principal: 'VERDE', panza: 'AMARILLO CLARO', borde: 'VERDE LIMÓN', cresta: 'AMARILLO', blanco: 'BLANCO'};
  const d = P.dinosaurioDePie(col, {pb4: 6, v4: 4.5});
  Object.entries(ref).forEach(([parte, cuentas]) => { const pz = d.piezas.find(p => p.parte === parte); ok(pz && pz.res.vueltas.map(v => v.n).join() === cuentas.join(), 'dinosaurio ' + parte + ': ' + (pz ? pz.res.vueltas.map(v => v.n).join() : 'falta')); });
  for (const alto of [15, 20, 30, 40]) for (const pb4 of [6, 8, 10]) {
    let r; try { r = P.dinosaurioDePie(Object.assign({}, col, {alto}), {pb4, v4: pb4 * 0.75}); } catch (e) { ok(false, 'dinosaurio ' + alto + ' cm, ' + pb4 + ' pb: ' + e.message); continue; }
    r.piezas.forEach(p => { if (p.res.resumen.cerrada) ok(p.res.vueltas.at(-1).n === 6, 'dinosaurio ' + p.parte + ' cierra en 6'); });
  }
}
// persona de pie
{
  let f2 = 0;
  for (const alto of [12, 20, 30]) for (const ropa of ['pantalon', 'falda', 'vestido']) for (const peinado of ['corto', 'largo']) for (const pb4 of [8, 10, 12]) {
    const r = P.personaDePie({alto, piel: 'PIEL', pelo: 'PELO', camisa: 'CAMISA', abajo: 'ABAJO', zapatos: 'ZAPATOS', peinado, manga: 'corta', ropa}, {pb4, v4: pb4});
    if (!r.piezas.length || !r.armado.length) f2++;
    r.piezas.forEach(p => { if (p.res.resumen.cerrada && p.res.vueltas.at(-1).n !== 6) f2++; });
  }
  console.log(f2 ? f2 + ' fallas (persona)' : 'Todo bien (persona)'); if (f2) process.exit(1);
}

console.log(fallas ? fallas + ' fallas' : 'Todo bien (plantilla)'); process.exit(fallas ? 1 : 0);
