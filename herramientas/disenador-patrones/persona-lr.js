/* Muñeca propia de Lana Rosa (persona de «Arma tu muñeco»): cabeza grande, peluca de mechones con flequillo y ropa aparte.
   Cuatro tamaños con cuentas propias (10, 13, 15 y 20 cm) para macramé Miratex con aguja de 2,5 mm (10 × 10 en 4 cm).
   crear({ pelo, ropa, alto, gen, barba, hilos: { piel, pelo, camisa, abajo, zapatos, abrigo, lazo } }, LREscrito) -> { piezas, escritas, ajustes, armado, alto }
   gen: 'h' hombre o 'm' mujer (cambia la cara); sin gen, la cara la decide el cabello, como antes. barba: true la teje en la cabeza (hilos.barba o el del cabello).
   Las vueltas se escriben como patrón y las lee escrito.js, que comprueba las cuentas. Navegador: window.LRPersona; node: module.exports. */
(function (raiz) {
  'use strict';
  var T = { // cab: puntos de la cabeza; rec: vueltas derechas; cue: cuello; tr: tronco; ojo: [vuelta, mm, puntos entre ojos]
    10: { cab: 36, rec: 6, cue: 12, tr: 20, cad: 3, cam: 4, ojo: [11, 7, 7], pel: 30, f: 0.76, pie: ['3ch, 1sc,1w,1inc (6)', '6inc (12)', 12, 1, '3sc,3dec,3sc (9)', 9], pier: 4, br: [8, 6, 7, 3, 4] },
    13: { cab: 48, rec: 8, cue: 18, tr: 26, cad: 4, cam: 5, ojo: [15, 9, 9], pel: 36, f: 1, pie: ['4ch, 2sc,1w,1sc,1inc (8)', '1inc,1sc,3inc,1sc,2inc (14)', 14, 2, '4sc,3dec,4sc (11)', 11], pier: 5, br: [9, 6, 7, 4, 5] },
    15: { cab: 54, rec: 9, cue: 18, tr: 30, cad: 4, cam: 7, ojo: [17, 10, 10], pel: 42, f: 1.12, pie: ['5ch, 3sc,1w,2sc,1inc (10)', '1inc,2sc,3inc,2sc,2inc (16)', 16, 2, '5sc,3dec,5sc (13)', 13], pier: 7, br: [9, 7, 8, 5, 6] },
    20: { cab: 72, rec: 11, cue: 24, tr: 38, cad: 5, cam: 8, ojo: [22, 13, 13], pel: 54, f: 1.46, pie: ['6ch, 4sc,1w,3sc,1inc (12)', '1inc,3sc,3inc,3sc,2inc (18)', 18, 3, '6sc,3dec,6sc (15)', 15], pier: 9, br: [12, 8, 9, 6, 8] }
  };
  // los cuatro primeros son los de siempre; los demás usan los tipos de cabello del diseñador (raya al lado, coleta, trenza, moño)
  var PELOS = { corto: 'Corto', melena: 'A los hombros', largo: 'Largo', crespo: 'Crespo', rizado: 'Largo rizado', lado: 'Raya al lado', cola: 'Cola de caballo', coletas: 'Dos coletas', trenza: 'Una trenza', trenzas: 'Dos trenzas', mono: 'Moño recogido', monitos: 'Dos moñitos' },
    ATADO = { cola: [1, 20, 'coleta'], coletas: [2, 15, 'coleta'], trenza: [1, 12, 'trenza'], trenzas: [2, 12, 'trenza'] }, ROPAS = { pantalon: 'pantalón', falda: 'falda', vestido: 'vestido', camisa: 'camisa de botones y pantalón', bermuda: 'camiseta y pantaloneta', saco: 'chaqueta', traje: 'traje con corbatín', abrigo: 'abrigo largo', largo: 'vestido largo' },
    CON_VESTIDO = { vestido: 1, largo: 1 }, CON_ABRIGO = { saco: 1, traje: 1, abrigo: 1 };
  function anillo(hasta) { var L = ['Mr 6sc', '6inc (12)']; for (var k = 3; k * 6 <= hasta; k++) L.push('(' + (k - 2) + 'sc,1inc)*6 (' + k * 6 + ')'); return L; }
  function igual(n, veces) { var L = []; for (var i = 0; i < veces; i++) L.push(n + 'sc'); return L; }
  function reparte(a, b) { // de a puntos a b, con aumentos o disminuciones repartidos
    if (a === b) return a + 'sc';
    var d = Math.abs(b - a), gasta = b > a ? 1 : 2, x = Math.floor(a / d) - gasta, sobra = a - d * (x + gasta), op = b > a ? '1inc' : '1dec';
    return '(' + (x ? x + 'sc,' : '') + op + ')*' + d + (sobra ? ',' + sobra + 'sc' : '') + ' (' + b + ')';
  }
  function escribe(tramos) { var v = 0, t = []; tramos.forEach(function (x) { x[1].forEach(function (l) { t.push(++v + ': ' + (x[0] ? x[0] + ' ' : '') + l); }); }); return t.join('\n'); }
  function abierta(tr, largo, zona, orilla, recta) { // abrigo o chaqueta: de arriba hacia abajo, ida y vuelta, abierto adelante
    var a = 2 * Math.round(tr * 0.4), p = (recta ? [1.17, 1.33, 1.42, 1.5, 1.5] : [1.25, 1.5, 1.67, 1.83, 2]).map(function (x) { return 2 * Math.round(a * x / 2); }), k = Math.max(0, largo - 9), k1 = Math.ceil(k * 0.7);
    return [[zona, [a + 'sc', reparte(a, p[0]), reparte(p[0], p[1]), p[1] + 'sc', reparte(p[1], p[2])].concat(igual(p[2], k1), [reparte(p[2], p[3])], igual(p[3], k - k1 + 1), [reparte(p[3], p[4])])], [orilla, [p[4] + 'sc']]];
  }
  function barba(filas, c, hilo) { // puntos de la cabeza que van con el hilo del cabello: bigote, y barba de patilla a patilla
    var v = c.ojo[0], h = c.ojo[1] / 4;
    filas.forEach(function (f, j) { var V = j + 1, n = f.col.length; for (var i = 0; i < n; i++) {
      var a = Math.abs((i + 0.5) / n - 0.5) * 2 * Math.PI, u = Math.min(1, a / 1.25), desde = v + h * (1.3 - 1.1 * u * u);
      if ((a < 1.42 && V >= desde && V <= v + h * 3) || (V === Math.round(v + h * 0.72) && a < 0.3)) f.col[i] = hilo;
    } });
  }
  function crear(o, X) {
    var alto = [10, 13, 15, 20].sort(function (a, b) { return Math.abs(a - o.alto) - Math.abs(b - o.alto); })[0], c = T[alto], pelo = PELOS[o.pelo] ? o.pelo : 'corto', ropa = ROPAS[o.ropa] ? o.ropa : 'pantalon', H = Object.assign({ abrigo: o.hilos.abajo, lazo: o.hilos.zapatos }, o.hilos);
    var Z = { piel: 'zpiel', pelo: 'zpelo', camisa: 'zcamisa', abajo: 'zabajo', zapatos: 'zzapatos', abrigo: 'zabrigo', lazo: 'zlazo' }, vest = CON_VESTIDO[ropa], conFalda = vest || ropa === 'falda', hombre = o.gen === 'h' || (!o.gen && pelo === 'corto');
    var cab = anillo(c.cab).concat(igual(c.cab, c.rec)); for (var n = c.cab - 6; n >= c.cue; n -= 6) cab.push('(' + (n / 6 - 1) + 'sc,1dec)*6 (' + n + ')');
    var pierna = conFalda ? 'piel' : 'abajo', cadera = vest ? 'camisa' : 'abajo', corta = ropa === 'bermuda' ? Math.ceil(c.pier / 2) : 0;
    var medio = Math.round((c.tr + c.cue) / 2 + (c.tr - c.cue) / 4), tronco = [[cadera, igual(c.tr, c.cad)], ['camisa', igual(c.tr, c.cam).concat([reparte(c.tr, medio), reparte(medio, c.cue)])], ['piel', igual(c.cue, alto === 20 ? 3 : alto === 10 ? 1 : 2)]];
    var b = c.br, mano = b[0] === 12 ? ['Mr 6sc', '6inc (12)', '12sc', '12sc', reparte(12, b[1])] : ['Mr 6sc', '(1sc,1inc)*3 (9)', '9sc', reparte(9, b[1])];
    var brazo = [['piel', mano.concat(igual(b[1], b[3]))], ['camisa', [reparte(b[1], b[2])].concat(igual(b[2], b[4] - 1))]];
    var p = c.pie, pie = [['zapatos', [p[0], p[1]].concat(igual(p[2], p[3]), [p[4]])], [pierna, igual(p[5], c.pier - corta)]]; if (corta) pie.splice(1, 0, ['piel', igual(p[5], corta)]);
    var m = function (cuantos, largo, riz) { return Math.round(cuantos * c.f) + ' times: make ' + (Math.round(largo * c.f) + 1) + 'ch' + (riz ? ' (1sc,1inc)*4' : ''); };
    var mechas = { corto: [m(14, 7), m(9, 3), m(5, 7)], melena: [m(14, 14), m(9, 5), m(5, 14)], largo: [m(14, 24), m(9, 5), m(5, 24)], crespo: [m(14, 16, 1), m(7, 5, 1), m(5, 16, 1)], rizado: [m(14, 26, 1), m(7, 5, 1), m(5, 26, 1)], lado: [m(26, 15)] }[pelo] || [m(16, 11), m(9, 4), m(7, 11)]; // recogidos: mechones cortos que tapan la cabeza y el flequillo
    var atado = ATADO[pelo], nAta = atado ? Math.round(atado[1] * c.f) : 0;
    var t2 = Math.round(c.tr * 1.5), t3 = c.tr * 2, t4 = Math.round(c.tr * 2.5), e = Math.round(2 * c.f);
    var falda = [c.tr + 'sc', reparte(c.tr, t2)].concat(igual(t2, vest ? e : e - 1), [reparte(t2, t3)], igual(t3, e + 1), [reparte(t3, t4)], ropa === 'vestido' ? igual(t4, e) : ropa === 'largo' ? igual(t4, { 10: 5, 13: 8, 15: 12, 20: 17 }[alto]) : []);
    var L = [
      ['Cabeza', 'cabeza', [['piel', cab]], { cara: { v: c.ojo[0], mm: c.ojo[1], sep: c.ojo[2], tipo: hombre ? 'muneco' : 'muneca' } }],
      ['Cuerpo (se teje sobre las dos piernas)', 'cuerpo', tronco, ropa === 'camisa' ? { botones: 1 } : {}],
      ['Brazo', 'brazos', brazo, { par: 1, aj: { y: 0.8 } }],
      ['Pierna con zapato', 'piernas-largas', pie, { par: 1 }],
      ['Peluca', 'peluca', [['pelo', anillo(c.pel)]], { mechas: mechas, mas: (atado ? ', ' + atado[0] + ' x ' + nAta + ' ' + atado[2] : '') + (pelo === 'lado' ? ' al lado' : '') }]
    ];
    if (pelo === 'mono') { var gr = alto === 20 ? 30 : alto === 15 ? 24 : alto === 13 ? 18 : 12; L.push(['Moño recogido', 'chongo', [['pelo', anillo(gr).concat(igual(gr, 2), [reparte(gr, gr - 6)])]], {}]); }
    if (pelo === 'monitos') { var ch = alto === 20 ? 24 : alto === 10 ? 12 : 18; L.push(['Moñito', 'chongo', [['pelo', anillo(ch).concat(igual(ch, alto < 15 ? 1 : 2), [reparte(ch, ch - 6)])]], { par: 1 }]); }
    if (pelo === 'corto') L.push(['Oreja', 'orejas-lados', null, { par: 1, aj: { x: -0.1, y: -0.8 * c.f } }]);
    if (conFalda) L.push([ropa === 'falda' ? 'Falda' : 'Falda del vestido', 'ropa-cintura', [[ropa === 'falda' ? 'abajo' : 'camisa', falda]], { aj: { y: (ropa === 'falda' ? 1.4 : 1.9) * c.f } }]);
    if (CON_ABRIGO[ropa]) {
      var lar = Math.round((ropa === 'abrigo' ? 20 : 11.6) * c.f), mg = b[2] + 3, nm = Math.round((4 + b[3] + b[4]) * 0.8);
      L.push([ropa === 'abrigo' ? 'Abrigo largo' : 'Chaqueta', 'ropa-abierta', abierta(c.tr, lar, 'abrigo', 'abrigo', ropa !== 'abrigo'), { aj: { y: 0.45 * c.f } }]);
      L.push(['Manga', 'mangas', [['abrigo', igual(mg, nm - 2).concat([reparte(mg, mg + 2), (mg + 2) + 'sc'])]], { par: 1, aj: { y: 0.8 } }]);
    }
    if (ropa === 'traje' || ropa === 'largo') L.push([ropa === 'traje' ? 'Corbatín' : 'Lazo del vestido', 'lazo-cuello', [['lazo', igual(2 * Math.round(6.2 * c.f), Math.max(2, Math.round(3 * c.f)))]], {}]);
    var piezas = [], escritas = {}, ajustes = {}, junta = function (l) { var s = []; l.forEach(function (x) { if (s.length && s[s.length - 1][1] === x) s[s.length - 1][0]++; else s.push([1, x]); }); return s; };
    L.forEach(function (x, i) {
      var id = 'lr' + i, ex = x[3], zona = x[2] ? x[2][0][0] : 'piel', txt = x[2] ? escribe(x[2].map(function (t) { return [Z[t[0]], t[1]]; })) : 'V1: 6 pb';
      var filas = X.leerPatron(txt, H[zona], function (nom) { for (var k in Z) if (Z[k] === String(nom).toLowerCase()) return H[k]; return null; });
      txt.split('\n').forEach(function (l, j) { var q = /\((\d+)\)$/.exec(l) || /(\d+)sc$/.exec(l), n = filas[j] && (filas[j].n || filas[j].col.length); if (x[2] && q && +q[1] !== n) throw new Error(x[0] + ', V' + (j + 1) + ': debía dar ' + q[1] + ' y da ' + n); });
      if (o.barba && x[1] === 'cabeza') barba(filas, c, H.barba || H.pelo);
      var pz = { id: id, nombre: x[0], forma: 'bola', ancho: 6, alto: 6, color: H[zona], cantidad: ex.par ? 2 : 1, papel: x[1], cerrada: false, franjas: [], manchas: [] };
      if (ex.cara) pz.cara = ex.cara; if (ex.botones) { pz.bordado = 'botones'; pz.bordadoColor = '#ffffff'; } if (ex.mechas) pz.mechones = X.mechones(ex.mechas.join('\n')).mechones + ex.mas; if (ex.aj) ajustes[id] = ex.aj;
      piezas.push(pz);
      escritas[id] = { filas: filas.map(function (f) { var r = { o: junta(f.ops).map(function (y) { return y.join(' '); }).join(','), c: JSON.stringify(junta(f.col)) }; if (f.cad) r.k = f.cad; if (f.resto) r.r = f.resto; return r; }), cerrada: false, plana: false, nueva: true };
    });
    var vc = c.cad + c.cam + 2, mechon = m(1, 1) && mechas.map(function (z) { var q = /^(\d+) times: make (\d+)/.exec(z); return q[1] + ' de ' + q[2] + ' cadenetas'; });
    var armado = [
      'Teje las dos piernas. La primera va con el zapato: empieza en cadeneta y se teje por los dos lados. Rellena firme los pies.',
      'Une las piernas: la V1 del cuerpo tiene ' + c.tr + ' pb: ' + c.pie[5] + ' de cada pierna' + (c.tr > 2 * c.pie[5] ? ' y ' + (c.tr - 2 * c.pie[5] === 2 ? '1 cadeneta' : (c.tr - 2 * c.pie[5]) / 2 + ' cadenetas') + ' entre las dos, por delante y por detrás' : '') + '. Rellena mientras subes.',
      'Brazos: con poquito relleno, cosidos a los lados del cuerpo entre la V' + (vc - 2) + ' y la V' + (vc - 1) + (!conFalda ? '.' : ', por encima de la costura de la falda.'),
      'Ojos de ' + c.ojo[1] + ' mm entre la V' + (c.ojo[0] - 1) + ' y la V' + c.ojo[0] + ' de la cabeza, con ' + c.ojo[2] + ' puntos entre los dos. Ponlos antes de cerrar el relleno. Si es para un niño menor de 3 años, bórdalos.',
      'Cose la cabeza al cuello rellenándolo muy firme, para que no se vaya de lado.',
      'Peluca: después de la última vuelta (' + c.pel + ' pb) teje los mechones seguidos por el borde: ' + mechon.join('; ') + (/^(crespo|rizado)$/.test(pelo) ? '. De regreso alterna 1 pb y 1 aumento para que se enrosque' : '. De regreso, 1 pb en cada cadeneta desde la segunda') + '. Después de cada mechón haz 1 pd en el punto siguiente. ' + (pelo === 'lado' ? 'No lleva flequillo: abre la raya a un lado y peina los mechones hacia los dos lados. S' : 'Los cortos son el flequillo: van al frente, uno en cada punto. En los largos s') + 'alta ' + (c.pel - mechas.reduce(function (n, z) { return n + parseInt(z, 10); }, 0)) + ' puntos repartidos para completar la vuelta.',
      'Cose la peluca por el borde' + (pelo === 'lado' ? '' : ' con el flequillo encima de los ojos') + ' y asegura los mechones ' + (pelo === 'lado' ? '' : 'largos ') + 'con unas puntadas.'
    ];
    if (atado) armado.push((atado[2] === 'trenza' ? 'Trenza' : 'Coleta') + (atado[0] > 1 ? 's: haz dos iguales. Para cada una teje ' : ': teje ') + (atado[2] === 'trenza' ? '3' : '9') + ' mechones de ' + (nAta + 1) + ' cadenetas, con regreso de 1 pb desde la segunda. Únelos por una punta con el mismo hilo'
      + (atado[2] === 'trenza' ? ', trénzalos y amarra el final' : '') + '. ' + (atado[0] > 1 ? 'Cose una a cada lado de la cabeza, ' + (atado[2] === 'trenza' ? 'detrás del flequillo, a la altura de la mejilla.' : 'por encima de la altura de los ojos.') : 'Cósela atrás, ' + (atado[2] === 'trenza' ? 'sobre la nuca.' : 'en la parte alta de la cabeza.')));
    if (pelo === 'mono') armado.push('Moño recogido: poco relleno, cosido en la coronilla, un poquito hacia atrás.');
    if (pelo === 'monitos') armado.push('Moñitos: teje dos, con poco relleno. Cose uno a cada lado de la coronilla, a la misma altura.');
    if (pelo === 'corto') armado.push('Orejas: una a cada lado, a la altura de los ojos.');
    if (conFalda) armado.push((ropa === 'falda' ? 'Falda' : 'Falda del vestido') + ': se teje aparte desde la cintura y se cose alrededor del cuerpo, en la V' + (ropa === 'falda' ? vc - 4 : vc - 3) + ', antes de coser los brazos.');
    if (CON_ABRIGO[ropa]) armado.push((ropa === 'abrigo' ? 'Abrigo' : 'Chaqueta') + ': se teje de arriba hacia abajo, ida y vuelta, y se deja abierta adelante. Teje dos mangas en redondo, mete los brazos y cóselas al hombro.');
    if (ropa === 'traje' || ropa === 'largo') armado.push((ropa === 'traje' ? 'Corbatín' : 'Lazo') + ': se teje en redondo, se aplana, se amarra en la mitad con el mismo hilo y se cose en el cuello.');
    if (ropa === 'camisa') armado.push('Camisa: borda o cose dos botones blancos pequeños al frente.');
    if (o.barba) armado.push('Barba y bigote: van tejidos en la cabeza con el hilo del cabello; los puntos de cada color están en cada vuelta. El centro de la cara queda en la mitad de la vuelta.');
    armado.push('Borda la boca, las cejas' + (hombre ? '' : ', las pestañas') + ' y un poquito de rubor.', 'Medidas aproximadas: cambian si se teje más apretado o más flojo. Todavía no se ha tejido: haz primero la cabeza y mide.');
    return { piezas: piezas, escritas: escritas, ajustes: ajustes, armado: armado, alto: alto, titulo: ({ h: 'Hombre', m: 'Mujer' }[o.gen] || 'Persona') + ', cabello ' + PELOS[pelo].toLowerCase() + ', ' + (o.barba ? 'con barba, ' : '') + ROPAS[ropa] + ', ' + alto + ' cm' };
  }
  var api = { crear: crear, PELOS: PELOS, ROPAS: ROPAS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.LRPersona = api;
})(this);
