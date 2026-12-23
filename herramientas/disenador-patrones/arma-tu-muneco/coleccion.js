/* Siete muñecas propias de Lana Rosa: la persona de ../persona-lr.js (15 cm) con ropa, peinado y accesorios de diseño propio.
   Uso suelto: node coleccion.js revisa que todas las cuentas cuadren. Exporta { 'd-lr-…': documento del diseñador }. */
const path = require('path'), D = path.join(__dirname, '..'); global.window = global;
const M = require(path.join(D, 'motor.js')); global.LRMotor = global.LRMotor || M;
const X = require(path.join(D, 'escrito.js')), P = require(path.join(D, 'persona-lr.js')); require(path.join(D, 'catalogo.js'));
const CAT = global.LRCatalogo.filter(x => /Macram/.test(x.linea) && x.marca === 'Miratex');
const llano = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); // el lector entrega los colores sin tilde
const id = n => { const h = CAT.find(x => llano(x.nombre) === llano(n)); return h ? h.id : null; };
const junta = l => { const s = []; l.forEach(x => s.length && s[s.length - 1][1] === x ? s[s.length - 1][0]++ : s.push([1, x])); return s; };
const anillo = n => { let t = '1: Mr 6sc\n2: 6inc (12)'; for (let k = 3; k * 6 <= n; k++) t += `\n${k}: (${k - 2}sc,1inc)*6 (${k * 6})`; return t; };
const cuadros = (a, b, n) => `(${a} 2sc, ${b} 2sc)*${n}`;
const volante = (n, q, color, y) => ['Volante ' + n, 'ropa-pecho', `1: ${q}sc\n2: ${q}incdc (${2 * q})\n3: ${2 * q}sc`, color, { aj: { y } }];
const abrigo = (largo, orilla) => { // abierto adelante; 24 puntos en el cuello y 48 abajo
  let t = '1: 24sc\n2: (3sc,1inc)*6 (30)\n3: (4sc,1inc)*6 (36)\n4: 36sc\n5: (8sc,1inc)*4 (40)', v = 6;
  t += `\n6-${v + 3}: 40sc\n10: (9sc,1inc)*4 (44)\n11${largo > 13 ? '-' + (largo - 2) : ''}: 44sc\n${largo - 1}: (10sc,1inc)*4 (48)\n${largo}: ${orilla} 48sc`; return t; };
const manga = (color, orilla) => ['Manga', 'mangas', `1: 12sc\n2-7: 12sc\n8: (5sc,1inc)*2 (14)\n9: ${orilla} 14sc`, color, { par: 1, aj: { y: .8 } }];
const L = {
  lectora: { t: 'Lucía, la lectora', h: ['piel claro', 'café', 'blanco', 'azul pálido', 'fucsia oscuro'], pelo: 'melena', ropa: 'pantalon', gafas: '#c2185b',
    p: [['Abrigo largo', 'ropa-abierta', abrigo(17, 'amarillo mostaza'), 'lila', { aj: { y: .5 } }], manga('lila', 'amarillo mostaza'), ['Lazo del cuello', 'lazo-cuello', '1-4: 14sc', 'amarillo mostaza']],
    a: ['Abrigo: se teje de arriba hacia abajo, ida y vuelta, y se deja abierto adelante.', 'Gafas: alambre delgado forrado con hilo fucsia, cosido a los lados de la cabeza.'] },
  gala: { t: 'Violeta, vestido de volantes', h: ['café claro', 'negro', 'azul pálido', 'azul pálido', 'lila'], pelo: 'corto', ropa: 'vestido', sinFalda: 1, sinOreja: 1,
    p: [['Falda base', 'ropa-cintura', '1: 30sc\n2: (4sc,1inc)*6 (36)\n3-4: 36sc\n5: (5sc,1inc)*6 (42)\n6-8: 42sc\n9: (6sc,1inc)*6 (48)\n10-12: 48sc', 'lila', { aj: { y: 1.9 } }],
      volante(1, 36, 'azul pálido', -2.6), volante(2, 40, 'celeste claro', -3.9), volante(3, 44, 'lila', -5.2),
      ['Moño recogido', 'chongo', '1: Mr 6sc\n2: 6inc (12)\n3: (1sc,1inc)*6 (18)\n4: (2sc,1inc)*6 (24)\n5-6: 24sc\n7: (2sc,1dec)*6 (18)', 'negro'], ['Lazo del vestido', 'lazo-cuello', '1-3: 14sc', 'lila']],
    a: ['Volantes: se tejen aparte y se cosen sobre la falda base, de abajo hacia arriba.', 'Moño recogido: poco relleno, cosido en la coronilla.'] },
  rizos: { t: 'Mora, rizos y lazo', h: ['café claro', 'negro', 'amarillo mostaza', 'amarillo mostaza', 'turquesa azulado'], pelo: 'crespo', ropa: 'vestido', botones: '#ffffff',
    p: [['Lazo grande', 'lazo', '1-6: 40sc', 'turquesa azulado']], a: ['Lazo: se teje en redondo, se aplana y se amarra en la mitad con el mismo hilo. Va cosido en la coronilla.'] },
  cuadritos: { t: 'Manuela, falda de cuadritos', h: ['piel claro', 'naranja caramelo', 'blanco', 'blanco', 'verde oscuro'], pelo: 'largo', ropa: 'vestido', sinFalda: 1,
    p: [['Falda de cuadritos', 'ropa-cintura', '1: verde lima 30sc\n2: verde lima 30inc (60)\n' + [0, 1, 2, 3, 4].map(i => `${2 * i + 3}-${2 * i + 4}: ` + (i % 2 ? cuadros('verde oscuro', 'verde lima', 15) : cuadros('verde lima', 'blanco', 15))).join('\n') + '\n13: verde oscuro 60sc', 'verde lima', { aj: { y: 1.9 } }], ['Lazo del cuello', 'lazo-cuello', '1-3: 14sc', 'verde oscuro']],
    a: ['Cuadritos: cambia de color cada 2 puntos y de pareja de colores cada 2 vueltas.'] },
  pijama: { t: 'Nube, hora de dormir', h: ['piel claro', 'café caramelo', 'azul pálido', 'azul pálido', 'blanco'], pelo: 'melena', ropa: 'pantalon', botones: '#ffffff',
    p: [['Gorro de dormir', 'gorro-largo', (() => { let t = '1: Mr 6sc\n2: 6sc', v = 3; for (let n = 6; n < 60; n += 6) { t += `\n${v++}: (${n / 6 - 1 ? n / 6 - 1 + 'sc,' : ''}1inc)*6 (${n + 6})\n${v++}: ${n + 6}sc`; } return t + `\n${v}: 60sc\n${v + 1}: blanco 60sc`; })(), 'lila', { bor: 'pompon' }]],
    a: ['Gorro: se teje desde la punta y se pone sobre la peluca. El pompón va cosido en la punta.'] },
  viajera: { t: 'Antonia, la viajera', h: ['camel', 'café', 'verde oscuro', 'verde oscuro', 'café'], pelo: 'largo', ropa: 'vestido', botones: '#f2c14e',
    p: [['Boina', 'sombrero', anillo(66) + '\n12-13: 66sc\n14: (9sc,1dec)*6 (60)\n15: naranja 60sc', 'naranja'], ['Bolso cruzado', 'bolso', '1-6: 16sc', 'amarillo mostaza']],
    a: ['Boina: va puesta sobre la peluca. Bolso: aplánalo, cierra la base y cose una tira de cadenetas como correa.'] },
  chaqueta: { t: 'Tomás, chaqueta y corbatín', h: ['camel', 'negro', 'blanco', 'gris claro', 'café'], pelo: 'corto', ropa: 'pantalon', sinOreja: 1, ojos: 'muneco',
    p: [['Chaqueta', 'ropa-abierta', abrigo(13, 'azul índigo'), 'azul índigo', { aj: { y: .5 } }], manga('azul índigo', 'azul índigo'), ['Corbatín', 'lazo-cuello', '1-4: 14sc', 'naranja']],
    a: ['Chaqueta: se teje de arriba hacia abajo, ida y vuelta, y se deja abierta adelante.'] }
};
const docs = {}; let bien = 0;
for (const g in L) {
  const d = L[g], [piel, pelo, camisa, abajo, zapatos] = d.h.map(n => { if (!id(n)) throw new Error('Color: ' + n); return id(n); });
  const r = P.crear({ pelo: d.pelo, ropa: d.ropa, alto: 15, hilos: { piel, pelo, camisa, abajo, zapatos } }, X);
  const quita = p => (d.sinFalda && p.papel === 'ropa-cintura') || (d.sinOreja && p.papel === 'orejas-lados');
  const piezas = r.piezas.filter(p => !quita(p)), { escritas, ajustes } = r; r.piezas.filter(quita).forEach(p => { delete escritas[p.id]; delete ajustes[p.id]; });
  if (d.gafas) piezas[0].cara.gafas = d.gafas; if (d.sinOreja) piezas[0].cara.tipo = d.ojos || 'muneca'; if (d.botones) Object.assign(piezas[1], { bordado: 'botones', bordadoColor: d.botones });
  d.p.forEach(([nombre, papel, tx, color, ex = {}], i) => {
    const k = 'co' + i, f = X.leerPatron(tx, id(color), n => id(n));
    tx.split('\n').forEach(l => { const v = parseInt(l, 10) - 1, q = /\((\d+)\)$/.exec(l) || /(?:^|\s)(\d+)sc$/.exec(l); if (q && f[v] && +q[1] !== f[v].col.length) throw new Error(`${g}, ${nombre}: «${l}» da ${f[v].col.length}`); });
    piezas.push({ id: k, nombre, forma: 'bola', ancho: 6, alto: 6, color: id(color), cantidad: ex.par ? 2 : 1, papel, cerrada: false, franjas: [], manchas: [], ...(ex.bor ? { bordado: ex.bor, bordadoColor: '#ffffff' } : {}) });
    if (ex.aj) ajustes[k] = ex.aj;
    escritas[k] = { filas: f.map(x => ({ o: junta(x.ops).map(y => y.join(' ')).join(','), c: JSON.stringify(junta(x.col)), ...(x.cad ? { k: x.cad } : {}), ...(x.resto ? { r: x.resto } : {}) })), cerrada: false, plana: false, nueva: true };
  });
  bien += piezas.length;
  const armado = r.armado.filter(l => !((d.sinFalda && /^Falda/.test(l)) || (d.sinOreja && /^Orejas/.test(l)))), fin = armado.pop();
  docs['d-lr-' + g] = { titulo: d.t, nota: 'Diseño propio de Lana Rosa', mini: '', dice: piezas.length + ' piezas', actualizado: Date.now(), datos: JSON.stringify({ muestra: { pb4: 10, v4: 10 }, linea: 'Miratex|Hilo Macramé', piezas, activa: 0, progreso: {}, modo: 'libre', disenoId: 'd-lr-' + g, titulo: d.t, actualizado: 0, escritas, ajustes, armado: armado.concat(d.a, fin) }) };
}
module.exports = docs; if (require.main === module) console.log(Object.keys(docs).length + ' muñecas, ' + bien + ' piezas: las cuentas cuadran');
