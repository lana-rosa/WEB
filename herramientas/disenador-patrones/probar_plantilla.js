// Prueba de la plantilla del perrito sentado: node herramientas/disenador-patrones/probar_plantilla.js
const P = require('./plantilla.js'); let fallas = 0;
const ok = (c, m) => { if (!c) { fallas++; console.log('FALLA:', m); } };
for (const alto of [12, 15, 20, 25, 30]) for (const hocico of ['corto', 'medio', 'largo']) for (const orejas of ['caidas', 'paradas']) for (const pb4 of [8, 10, 12]) {
  const r = P.perritoSentado({alto, hocico, orejas, base: 'BLANCO', dos: 'NEGRO', cara: true, lomo: true, pintas: true}, {pb4, v4: pb4});
  ok(r.piezas.length === 6, 'seis piezas');
  r.piezas.forEach(p => { ok(p.res.vueltas[0].n === 6, p.parte + ' empieza en 6'); if (p.res.resumen.cerrada) ok(p.res.vueltas.at(-1).n === 6, p.parte + ' cierra en 6'); });
  const tr = r.piezas.find(p => p.parte === 'patat').res; ok(!tr.resumen.cerrada && tr.vueltas.at(-1).n < Math.max(...tr.vueltas.map(v => v.n)), 'pata trasera abierta y con tobillo, ' + alto + ' cm');
}
// carita sin hocico ('plano', la del gato desde el 29-dic-2026): cierra, los ojos caen en la cara y ninguna vuelta crece más del doble
for (const especie of ['gato', 'conejo']) for (const alto of [10, 13, 15, 20, 30]) for (const m of [{pb4: 10, v4: 10}, {pb4: 6, v4: 4.5}]) {
  const r = P.animalSentado({alto, especie, ...P.ESPECIES[especie], hocico: 'plano', base: 'A', dos: 'B'}, m), c = r.piezas[0], v = c.res.vueltas;
  ok(c.nombre === 'Cabeza' && v[0].n === 6 && v.at(-1).n === 6 && v.every((x, i) => !i || (x.n <= 2 * v[i - 1].n && 2 * x.n >= v[i - 1].n)), 'cabeza sin hocico, ' + especie + ' ' + alto);
  ok(c.detalles.filter(d => d.tipo === 'ojo').length === 2 && !c.detalles.some(d => d.tipo === 'nariz') && /Nariz bordada/.test(r.armado.join()), 'cara sin hocico, ' + especie + ' ' + alto);
}
ok(P.ESPECIES.gato.hocico === 'plano' && P.ESPECIES.conejo.hocico === 'plano', 'el gato y el conejo empiezan sin hocico');
// las patas delanteras se cosen a la altura que alcanzan: ni en el aire ni fuera del cuerpo
for (const especie of ['perro', 'gato', 'oso', 'conejo']) for (const alto of [10, 13, 15, 20, 30]) for (const m of [{pb4: 10, v4: 10}, {pb4: 6, v4: 4.5}, {pb4: 12, v4: 12}]) {
  const r = P.animalSentado({alto, especie, ...P.ESPECIES[especie], base: 'A', dos: 'B'}, m), q = r.armado.map(l => /^Patas delanteras.*entre V(\d+) y V(\d+)/.exec(l)).find(Boolean), ns = k => r.piezas.find(p => p.parte === k).res.vueltas.map(v => v.n);
  const sube = l => { let y = 0, ra = 0; return l.map(n => { const R = n * 4 / m.pb4 / 2 / Math.PI, h = 4 / m.v4, d = R - ra; ra = R; return y += Math.sqrt(Math.max(0, h * h - d * d)); }); }, C = sube(ns('cuerpo')), L = sube(ns('patad')).pop();
  ok(+q[1] < +q[2] && +q[2] < C.length && C[q[1] - 1] <= L + 0.05 && (C[q[2] - 1] >= L * 0.97 || +q[2] === C.length - 1), 'altura de las patas delanteras, ' + [especie, alto, m.pb4, q[1], q[2], L.toFixed(1)]);
}
// a 20 cm con 25 × 25 debe dar la versión 3 que tejió Jennifer
const v3 = P.perritoSentado({alto: 20, hocico: 'medio', orejas: 'caidas', base: 'BLANCO', dos: 'NEGRO', cara: true, lomo: true, pintas: true}, {pb4: 10, v4: 10});
const cab = v3.piezas[0].res.vueltas.map(v => v.n);
ok(cab.slice(0, 12).join() === '6,12,18,24,30,36,36,36,36,36,36,36' && Math.max(...cab) === 72, 'cabeza igual a la v3: ' + cab.join());
ok(v3.armado[0].includes('V15 y V16'), 'ojos entre V15 y V16');
// vuelta por vuelta: cuerpo, patas, muslos, orejas y cola iguales al archivo de la versión 3 (referencia_v3.json)
{
  const ref = require('./referencia_v3.json').piezas;
  const r3 = P.perritoSentado({alto: 20, especie: 'perro', hocico: 'medio', orejas: 'caidas', cola: 'normal', base: 'BLANCO', dos: 'NEGRO', cara: true, lomo: true, pintas: true, orejasColor: 'dos', colaColor: 'punta'}, {pb4: 10, v4: 10});
  Object.entries(ref).forEach(([parte, filas]) => {
    const pz = r3.piezas.find(p => p.parte === parte), color = null;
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

// mapa de colores: los tramos del texto de cada vuelta caen exactamente sobre los colores punto por punto (v.col)
{
  const sale = t => { let x = t; for (;;) { const m = x.match(/\(([^()]*)\)\s*×(\d+)/); if (!m) break; x = x.replace(m[0], Array(+m[2]).fill(m[1]).join(', ')); }
    let n = 0; x.split(',').forEach(q => { q = q.trim(); let m; if ((m = q.match(/^(\d+) pb/))) n += +m[1]; else if ((m = q.match(/^(\d+) aum/))) n += 2 * m[1]; else if ((m = q.match(/^(\d+) dism/))) n += +m[1]; }); return n; };
  const r = P.perritoSentado({alto: 20, especie: 'perro', hocico: 'medio', orejas: 'caidas', cola: 'normal', base: 'BLANCO', dos: 'NEGRO', cara: true, lomo: true, pintas: true, orejasColor: 'dos', colaColor: 'dos'}, {pb4: 10, v4: 10});
  r.piezas.forEach(p => p.res.vueltas.forEach(v => {
    if (v.tramos.length < 2) return; let k = 0, bien = true;
    v.tramos.forEach(tr => { const mix = /aum \(/.test(tr.texto), n = mix ? 2 : sale(tr.texto); if (!mix && tr.color && v.col.slice(k, k + n).some(c => c !== tr.color)) bien = false; k += n; });
    ok(bien && k === v.n, 'mapa de colores ' + p.nombre + ' V' + v.v);
  }));
}

console.log(fallas ? fallas + ' fallas' : 'Todo bien (plantilla)'); process.exit(fallas ? 1 : 0);
