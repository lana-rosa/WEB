/* Plantillas propias de Lana Rosa: patrones hechos sobre el cuerpo base (../persona-lr.js, 15 cm) con ropa y accesorios.
   Es la lista de donde salen las plantillas de «Arma tu muñeco»: para sumar una, agrega aquí su patrón y su línea «arma»
   (pelo: peinado con que empieza; zonas: nombre de cada hilo, sin contar piel ni pelo; sin: peinados que no le caben).
   crear(clave, X, id, { pelo, cambios: { hilo original: hilo nuevo } }) -> { piezas, escritas, ajustes, armado, titulo }
   id(nombre) da el hilo del catálogo. Sin opciones sale el diseño original. Navegador: window.LRPlantillasLR; node: module.exports. */
(function (raiz) {
  'use strict';
  var P = typeof module !== 'undefined' && module.exports ? require('./persona-lr.js') : raiz.LRPersona;
  var GORRO = ['cola', 'coletas', 'mono', 'monitos']; // con gorro o boina no hay lugar para un recogido alto
  var junta = l => { var s = []; l.forEach(x => s.length && s[s.length - 1][1] === x ? s[s.length - 1][0]++ : s.push([1, x])); return s; };
  var anillo = n => { let t = '1: Mr 6sc\n2: 6inc (12)'; for (let k = 3; k * 6 <= n; k++) t += `\n${k}: (${k - 2}sc,1inc)*6 (${k * 6})`; return t; };
  var cuadros = (a, b, n) => `(${a} 2sc, ${b} 2sc)*${n}`;
  var volante = (n, q, color, y) => ['Volante ' + n, 'ropa-pecho', `1: ${q}sc\n2: ${q}incdc (${2 * q})\n3: ${2 * q}sc`, color, { aj: { y } }];
  var abrigo = (largo, orilla) => { // abierto adelante; 24 puntos en el cuello y 48 abajo
    let t = '1: 24sc\n2: (3sc,1inc)*6 (30)\n3: (4sc,1inc)*6 (36)\n4: 36sc\n5: (8sc,1inc)*4 (40)', v = 6;
    t += `\n6-${v + 3}: 40sc\n10: (9sc,1inc)*4 (44)\n11${largo > 13 ? '-' + (largo - 2) : ''}: 44sc\n${largo - 1}: (10sc,1inc)*4 (48)\n${largo}: ${orilla} 48sc`; return t; };
  var manga = (color, orilla) => ['Manga', 'mangas', `1: 12sc\n2-7: 12sc\n8: (5sc,1inc)*2 (14)\n9: ${orilla} 14sc`, color, { par: 1, aj: { y: .8 } }];
  var L = {
    lectora: { arma: { pelo: 'melena', zonas: { 'blanco': 'Camisa', 'azul pálido': 'Pantalón', 'fucsia oscuro': 'Zapatos', 'lila': 'Abrigo', 'amarillo mostaza': 'Lazo y orillas' }, sin: [] },
      t: 'Lucía, la lectora', h: ['piel claro', 'café', 'blanco', 'azul pálido', 'fucsia oscuro'], pelo: 'melena', ropa: 'pantalon', gafas: '#c2185b',
      p: [['Abrigo largo', 'ropa-abierta', abrigo(17, 'amarillo mostaza'), 'lila', { aj: { y: .5 } }], manga('lila', 'amarillo mostaza'), ['Lazo del cuello', 'lazo-cuello', '1-4: 14sc', 'amarillo mostaza']],
      a: ['Abrigo: se teje de arriba hacia abajo, ida y vuelta, y se deja abierto adelante.', 'Gafas: alambre delgado forrado con hilo fucsia, cosido a los lados de la cabeza.'] },
    gala: { arma: { pelo: 'mono', zonas: { 'azul pálido': 'Vestido y primer volante', 'celeste claro': 'Segundo volante', 'lila': 'Falda, lazo y zapatos' }, sin: [] },
      t: 'Violeta, vestido de volantes', h: ['café claro', 'negro', 'azul pálido', 'azul pálido', 'lila'], pelo: 'corto', ropa: 'vestido', sinFalda: 1, sinOreja: 1,
      p: [['Falda base', 'ropa-cintura', '1: 30sc\n2: (4sc,1inc)*6 (36)\n3-4: 36sc\n5: (5sc,1inc)*6 (42)\n6-8: 42sc\n9: (6sc,1inc)*6 (48)\n10-12: 48sc', 'lila', { aj: { y: 1.9 } }],
        volante(1, 36, 'azul pálido', -2.6), volante(2, 40, 'celeste claro', -3.9), volante(3, 44, 'lila', -5.2),
        ['Moño recogido', 'chongo', '1: Mr 6sc\n2: 6inc (12)\n3: (1sc,1inc)*6 (18)\n4: (2sc,1inc)*6 (24)\n5-6: 24sc\n7: (2sc,1dec)*6 (18)', 'negro'], ['Lazo del vestido', 'lazo-cuello', '1-3: 14sc', 'lila']],
      a: ['Volantes: se tejen aparte y se cosen sobre la falda base, de abajo hacia arriba.', 'Moño recogido: poco relleno, cosido en la coronilla.'] },
    rizos: { arma: { pelo: 'crespo', zonas: { 'amarillo mostaza': 'Vestido', 'turquesa azulado': 'Lazo y zapatos' }, sin: ['mono', 'monitos'] },
      t: 'Mora, rizos y lazo', h: ['café claro', 'negro', 'amarillo mostaza', 'amarillo mostaza', 'turquesa azulado'], pelo: 'crespo', ropa: 'vestido', botones: '#ffffff',
      p: [['Lazo grande', 'lazo', '1-6: 40sc', 'turquesa azulado']], a: ['Lazo: se teje en redondo, se aplana y se amarra en la mitad con el mismo hilo. Va cosido en la coronilla.'] },
    cuadritos: { arma: { pelo: 'largo', zonas: { 'blanco': 'Blusa y cuadros claros', 'verde lima': 'Cuadros medios', 'verde oscuro': 'Cuadros oscuros, lazo y zapatos' }, sin: [] },
      t: 'Manuela, falda de cuadritos', h: ['piel claro', 'naranja caramelo', 'blanco', 'blanco', 'verde oscuro'], pelo: 'largo', ropa: 'vestido', sinFalda: 1,
      p: [['Falda de cuadritos', 'ropa-cintura', '1: verde lima 30sc\n2: verde lima 30inc (60)\n' + [0, 1, 2, 3, 4].map(i => `${2 * i + 3}-${2 * i + 4}: ` + (i % 2 ? cuadros('verde oscuro', 'verde lima', 15) : cuadros('verde lima', 'blanco', 15))).join('\n') + '\n13: verde oscuro 60sc', 'verde lima', { aj: { y: 1.9 } }], ['Lazo del cuello', 'lazo-cuello', '1-3: 14sc', 'verde oscuro']],
      a: ['Cuadritos: cambia de color cada 2 puntos y de pareja de colores cada 2 vueltas.'] },
    pijama: { arma: { pelo: 'melena', zonas: { 'azul pálido': 'Pijama', 'lila': 'Gorro', 'blanco': 'Zapatos y orilla' }, sin: GORRO },
      t: 'Nube, hora de dormir', h: ['piel claro', 'café caramelo', 'azul pálido', 'azul pálido', 'blanco'], pelo: 'melena', ropa: 'pantalon', botones: '#ffffff',
      p: [['Gorro de dormir', 'gorro-largo', (() => { let t = '1: Mr 6sc\n2: 6sc', v = 3; for (let n = 6; n < 60; n += 6) { t += `\n${v++}: (${n / 6 - 1 ? n / 6 - 1 + 'sc,' : ''}1inc)*6 (${n + 6})\n${v++}: ${n + 6}sc`; } return t + `\n${v}: 60sc\n${v + 1}: blanco 60sc`; })(), 'lila', { bor: 'pompon' }]],
      a: ['Gorro: se teje desde la punta y se pone sobre la peluca. El pompón va cosido en la punta.'] },
    viajera: { arma: { pelo: 'largo', zonas: { 'verde oscuro': 'Vestido', 'naranja': 'Boina', 'amarillo mostaza': 'Bolso', 'café': 'Zapatos' }, sin: GORRO },
      t: 'Antonia, la viajera', h: ['camel', 'café', 'verde oscuro', 'verde oscuro', 'café'], pelo: 'largo', ropa: 'vestido', botones: '#f2c14e',
      p: [['Boina', 'sombrero', anillo(66) + '\n12-13: 66sc\n14: (9sc,1dec)*6 (60)\n15: naranja 60sc', 'naranja'], ['Bolso cruzado', 'bolso', '1-6: 16sc', 'amarillo mostaza']],
      a: ['Boina: va puesta sobre la peluca. Bolso: aplánalo, cierra la base y cose una tira de cadenetas como correa.'] },
    chaqueta: { arma: { pelo: 'corto', zonas: { 'blanco': 'Camisa', 'gris claro': 'Pantalón', 'azul índigo': 'Chaqueta', 'naranja': 'Corbatín', 'café': 'Zapatos' }, sin: [] },
      t: 'Tomás, chaqueta y corbatín', h: ['camel', 'negro', 'blanco', 'gris claro', 'café'], pelo: 'corto', ropa: 'pantalon', sinOreja: 1, ojos: 'muneco',
      p: [['Chaqueta', 'ropa-abierta', abrigo(13, 'azul índigo'), 'azul índigo', { aj: { y: .5 } }], manga('azul índigo', 'azul índigo'), ['Corbatín', 'lazo-cuello', '1-4: 14sc', 'naranja']],
      a: ['Chaqueta: se teje de arriba hacia abajo, ida y vuelta, y se deja abierta adelante.'] }
  };
  function crear(g, X, id, o) {
    o = o || {}; var d = L[g], cambia = o.cambios || {}, libre = !!o.pelo;
    if (!d) throw new Error('No conozco la plantilla ' + g);
    var de = function (n) { var h = id(cambia[n] || n); if (!h) throw new Error('Color: ' + (cambia[n] || n)); return h; };
    var r = P.crear({ pelo: o.pelo || d.pelo, ropa: d.ropa, alto: 15, hilos: { piel: de(d.h[0]), pelo: o.hiloPelo || de(d.h[1]), camisa: de(d.h[2]), abajo: de(d.h[3]), zapatos: de(d.h[4]) } }, X);
    var sinOreja = d.sinOreja && !libre, extra = d.p.filter(function (x) { return !(libre && x[1] === 'chongo'); }); // el moño recogido ahora es un peinado
    var quita = function (p) { return (d.sinFalda && p.papel === 'ropa-cintura') || (sinOreja && p.papel === 'orejas-lados'); };
    var piezas = r.piezas.filter(function (p) { return !quita(p); }), escritas = r.escritas, ajustes = r.ajustes; r.piezas.filter(quita).forEach(function (p) { delete escritas[p.id]; delete ajustes[p.id]; });
    if (d.gafas) piezas[0].cara.gafas = d.gafas; if (sinOreja) piezas[0].cara.tipo = d.ojos || 'muneca'; if (d.botones) Object.assign(piezas[1], { bordado: 'botones', bordadoColor: d.botones });
    extra.forEach(function (x, i) {
      var nombre = x[0], papel = x[1], tx = x[2], color = x[3], ex = x[4] || {}, k = 'co' + i, f = X.leerPatron(tx, de(color), function (n) { var o2 = original(n); return o2 ? de(o2) : id(n); });
      tx.split('\n').forEach(function (l) { var v = parseInt(l, 10) - 1, q = /\((\d+)\)$/.exec(l) || /(?:^|\s)(\d+)sc$/.exec(l); if (q && f[v] && +q[1] !== f[v].col.length) throw new Error(g + ', ' + nombre + ': «' + l + '» da ' + f[v].col.length); });
      piezas.push(Object.assign({ id: k, nombre: nombre, forma: 'bola', ancho: 6, alto: 6, color: de(color), cantidad: ex.par ? 2 : 1, papel: papel, cerrada: false, franjas: [], manchas: [] }, ex.bor ? { bordado: ex.bor, bordadoColor: '#ffffff' } : {}));
      if (ex.aj) ajustes[k] = ex.aj;
      escritas[k] = { filas: f.map(function (y) { return Object.assign({ o: junta(y.ops).map(function (z) { return z.join(' '); }).join(','), c: JSON.stringify(junta(y.col)) }, y.cad ? { k: y.cad } : {}, y.resto ? { r: y.resto } : {}); }), cerrada: false, plana: false, nueva: true };
    });
    var armado = r.armado.filter(function (l) { return !((d.sinFalda && /^Falda/.test(l)) || (sinOreja && /^Orejas/.test(l))); }), fin = armado.pop();
    return { piezas: piezas, escritas: escritas, ajustes: ajustes, armado: armado.concat(d.a.filter(function (l) { return !(libre && /^Moño recogido/.test(l)); }), fin), titulo: d.t };
  }
  // el lector entrega los colores sin tilde: aquí se vuelve al nombre con que está escrito en «zonas»
  var llano = function (t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  var NOMBRES = {}; Object.keys(L).forEach(function (g) { L[g].h.concat(Object.keys(L[g].arma.zonas)).forEach(function (n) { NOMBRES[llano(n)] = n; }); });
  function original(n) { return NOMBRES[llano(n)]; }
  var api = { crear: crear, LISTA: L, llano: llano };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.LRPlantillasLR = api;
})(this);
