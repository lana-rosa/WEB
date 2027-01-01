/* Bases para empezar un diseño (29-dic-2026, pedido de Jennifer): cuerpos base por tamaño y tipo de hilo, figuras básicas y ropa.
   Aquí van las CUENTAS; el cuerpo lo escribe cuerpo-lr.js, el dibujo de las prendas sueltas está en prendas3d.js y la pantalla, en index.html.
   cuentas(alto, m) -> la tabla que pide LRCuerpo.crear para cualquier tamaño y muestra m = {pb4, v4}. En macramé y 13, 15 o 20 cm son las de siempre; las demás se
   calculan en proporción a la de 15 cm: nada de esto está tejido.
   persona(b, m, X) -> {piezas, escritas, ajustes, armado, alto, titulo}.  b = {gen, pelo, arriba, abajo, abrigo, gorro, cuello, lazo, barba, boca, alto, hilos}  (boca: '' = sin boca; si no está, la lleva: así son los diseños de antes)
   prenda(clave, b, m, X) -> lo mismo, solo con las piezas de esa prenda.  figura(clave, cm, m, color, X) -> {pieza, escrita}
   Navegador: window.LRBases; node: module.exports. */
(function (raiz) {
  'use strict';
  var nodo = typeof module !== 'undefined' && module.exports, C = nodo ? require('./cuerpo-lr.js') : raiz.LRCuerpo, U = C.util, R = Math.round, max = Math.max;
  var TAMANOS = [8, 10, 13, 15, 20, 25, 30, 40];
  var rep = function (n, k) { var l = []; while (k-- > 0) l.push(n + 'sc'); return l; }, par = function (x) { return 2 * R(x / 2); };
  var igualMacrame = function (m) { return Math.abs(m.pb4 - 10) < 0.01 && Math.abs(m.v4 - 10) < 0.01; };
  function escala(alto, m) { return { x: alto / 15 * m.pb4 / 10, y: alto / 15 * m.v4 / 10 }; }
  // Tamaños que se pueden tejer con ese hilo: con muy pocos puntos no sale la cara y con demasiados ya no es un amigurumi
  function tamanos(m) { return TAMANOS.filter(function (a) { var k = escala(a, m); return k.x > 0.79 && k.y > 0.55 && k.x < 2.7; }); }
  function remuestra(l, n, k) { var r = []; for (var i = 0; i < n; i++) { var x = n > 1 ? i * (l.length - 1) / (n - 1) : 0, j = Math.min(l.length - 2, Math.floor(x)); r.push((l[j] + (l[j + 1] - l[j]) * (x - j)) * k); } return r; }
  var OJOS = [5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 24, 28, 30];
  function cuentas(alto, m) {
    if (igualMacrame(m) && C.T[alto]) return C.T[alto];
    var k = escala(alto, m), af = (k.x > k.y * 1.15 ? 0.94 : 0.995), x = k.x * af, y = k.y * af, c = {}, b = C.T[15]; // af: medido en el 3D, para que el muñeco armado dé el alto que se pide
    c.cab = max(36, 6 * R(8 * x)); c.cue = max(12, 6 * R(3 * x)); c.can = max(1, R(1.2 * y)); c.rv = m.v4 / m.pb4;
    var inc = max(1, R(1.1 * x)), entre = par(10 * x); c.ca = [(c.cab - 2 * inc - entre) / 2, inc, entre];
    c.ncue = max(1, R(1.2 * y));
    c.ojo = [OJOS.reduce(function (a, z) { var q = 10 * alto / 13; return Math.abs(z - q) < Math.abs(a - q) ? z : a; }), R(8 * x)];
    var i, n, fin = max(7, R(14 * x)), np = max(3, R(8 * y)); c.zapato = U.zapato(max(1, R(3 * x)), max(1, R((16 * x - 4) / 6 + 0.2)), max(1, R(3 * y)), fin, max(1, R(2 * y))); c.pier = rep(fin, np).map(function () { return fin; }); c.v4 = m.v4;
    fin = c.pier[np - 1]; var nt = max(5, R(11 * y)); c.tor = remuestra(b.tor, nt, x).map(par); c.cad = max(2, R(3 * y));
    c.tor = c.tor.map(function (z, j) { return j < c.cad ? 2 * fin : Math.min(z, 2 * fin); }); c.tor[nt - 1] = c.cue; for (i = nt - 2; i >= 0; i--) c.tor[i] = Math.min(max(c.tor[i], c.tor[i + 1]), Math.floor(c.tor[i + 1] * 1.4 / 2) * 2);
    for (i = 0; i < c.cad; i++) c.tor[i] = 2 * fin; if (c.tor[c.cad] < 1.4 * fin) c.tor[c.cad] = par(1.4 * fin);
    var ma = max(6, 3 * R(3 * x)), ant = max(5, R(8 * x)), bra = max(ant, R(8 * x)); ant = Math.min(ant, ma);
    c.br = [ma, ant, bra, max(2, R(4 * y)), max(2, R(3 * y))]; c.mano = ['Mr 6sc']; for (n = 6; n < ma;) { i = Math.min(ma, n + 6); c.mano.push(U.reparte(n, i)); n = i; } c.mano = c.mano.concat(rep(ma, max(1, R(1.4 * y))), [U.reparte(ma, ant)]);
    c.fc = max(4, R(7 * y)); c.fl = max(6, R(12 * y)); c.oreja = ['Mr 6sc']; for (n = 6; n < max(9, 3 * R(3 * x));) { i = Math.min(max(9, 3 * R(3 * x)), n + 6); c.oreja.push(U.reparte(n, i)); n = i; }
    c.gr = 6 * R(4 * x); c.ch = max(12, 6 * R(4 * x)); return c;
  }

  // ---------- ropa ----------
  // en: dónde va (llave de la base); gen: para quién; suelta: se teje aparte y se puede quitar
  var PRENDAS = {
    sisa: { t: 'Blusa manga sisa', en: 'arriba', gen: 'm' }, mcorta: { t: 'Blusa manga corta', en: 'arriba', gen: 'm' }, mmedia: { t: 'Blusa manga a medio brazo', en: 'arriba', gen: 'm' }, larga: { t: 'Blusa manga larga', en: 'arriba', gen: 'm' }, blusa: { t: 'Camisa de mujer', en: 'arriba', val: 'camisa', gen: 'm' },
    camiseta: { t: 'Camiseta', en: 'arriba', gen: 'h' }, camisa: { t: 'Camisa de hombre', en: 'arriba', gen: 'h' },
    corta: { t: 'Falda corta', en: 'abajo', gen: 'm', suelta: true }, falda: { t: 'Falda larga', en: 'abajo', gen: 'm', suelta: true }, pantalon: { t: 'Pantalón', en: 'abajo' }, pantaloneta: { t: 'Pantaloneta', en: 'abajo', gen: 'h' }, short: { t: 'Short', en: 'abajo' },
    cerrados: { t: 'Zapatos cerrados', en: 'calzado' }, sandalias: { t: 'Sandalias', en: 'calzado' }, botas: { t: 'Botas largas', en: 'calzado' },
    vestido: { t: 'Vestido largo', en: 'vestido', gen: 'm' }, vestidocorto: { t: 'Vestido corto', en: 'vestido', gen: 'm' },
    chaqueta: { t: 'Chaqueta', en: 'abrigo', suelta: true }, abrigo: { t: 'Abrigo largo', en: 'abrigo', suelta: true }, chaleco: { t: 'Chaleco', en: 'abrigo', suelta: true },
    gorro: { t: 'Gorro con doblez', en: 'gorro', val: 'si', suelta: true }, gorra: { t: 'Gorra con visera', en: 'gorro', suelta: true }, pescador: { t: 'Sombrero pescador', en: 'gorro', suelta: true }, sombrero: { t: 'Sombrero de ala con cinta', en: 'gorro', suelta: true }, redondas: { t: 'Gafas redondas', en: 'gafas', suelta: true }, cuadradas: { t: 'Gafas cuadradas', en: 'gafas', suelta: true }, redondasalambre: { t: 'Gafas redondas de alambre', en: 'gafas' }, cuadradasalambre: { t: 'Gafas cuadradas de alambre', en: 'gafas' }, bufanda: { t: 'Bufanda', en: 'cuello', suelta: true }, corbatin: { t: 'Corbatín', en: 'cuello', gen: 'h', suelta: true }, lazo: { t: 'Moño para el cabello', en: 'lazo', gen: 'm', suelta: true }
  };
  var CALZADO = { cerrados: 'Zapatos cerrados', sandalias: 'Sandalias', botas: 'Botas largas' };
  var ABRIGO = { '': 'Sin abrigo', chaqueta: 'Chaqueta', abrigo: 'Abrigo largo', chaleco: 'Chaleco' }, CUELLO = { '': 'Nada', bufanda: 'Bufanda', corbatin: 'Corbatín' };
  var SIN_GORRO = ['cola', 'coletas', 'mono', 'monitos', 'copete']; // cabellos que no caben debajo del gorro
  // Gorro y sombreros (31-dic-2026): la copa se cuenta para que tape la cabeza con el cabello y llegue encima de las cejas; después, el doblez o el ala
  var GAFAS = { '': 'Nada', redondas: 'Gafas redondas', cuadradas: 'Gafas cuadradas', redondasalambre: 'Gafas redondas de alambre', cuadradasalambre: 'Gafas cuadradas de alambre' }, GORRO = { '': 'Nada', si: 'Gorro con doblez', gorra: 'Gorra con visera', pescador: 'Sombrero pescador', sombrero: 'Sombrero de ala con cinta' };
  function altura(Z, w, h) { // alto de la copa con los aumentos repartidos, igual que en prendas3d.js
    var A = [0].concat(Z.map(function (z) { return z * w / 2 / Math.PI; })), y = 0, k; for (var o = 0; o < 3; o++) { var S = A.slice(); for (k = 1; k < A.length - 1; k++) A[k] = (S[k - 1] + 2 * S[k] + S[k + 1]) / 4; }
    for (k = 1; k < A.length; k++) y += 0.97 * Math.sqrt(max(h * h * 0.03, h * h - Math.pow(A[k] - A[k - 1], 2))); return y;
  }
  function sombrero(L, b, m, c, H) {
    var w = 4 / m.pb4, h = 4 / m.v4, f = c.cab / (48 * m.pb4 / 10), tau = 2 * Math.PI, que = GORRO[b.gorro] && b.gorro ? b.gorro : 'si', V = [], Z = [], n = 0, N, k;
    var baja = function (a, z) { var d = (z - a) * w / tau; return Math.sqrt(max(h * h * 0.03, h * h - d * d)); }, pon = function (z) { V.push(V.length ? U.reparte(n, z) : 'Mr 6sc'); Z.push(z); n = z; };
    N = C.util.cabeza(c).l.map(function (l) { return +(/\((\d+)\)$/.exec(l) || /(\d+)sc$/.exec(l))[1]; }); // puntos de la cabeza en cada vuelta
    var ala = que === 'gorra' ? 0 : max(2, R({ si: 1.15, pescador: 1.7, sombrero: 1.6 }[que] * f / h)), raya = max(3, Math.round(C.util.cabeza(c).ojo - (c.ojo[0] / 20 + { si: 0.42, gorra: 0.75, pescador: 1.2, sombrero: 0.7 }[que] * f) / h)), hondo = 0; for (k = 1; k < raya; k++) hondo += baja(N[k - 1], N[k]);
    var pelo = !b.pelo ? 0.15 : /crespo|rizos|rizado/.test(b.pelo) ? 1.05 : b.pelo === 'clasico' ? 0.7 : 0.55, aire = { si: 0.95, gorra: 0.8, pescador: 0.8, sombrero: 0.95 }[que] * f, g = max(18, 6 * Math.round((N[raya - 1] * w / tau + pelo * f) * tau / w / 6)), llega = hondo + pelo * f * 0.8 + aire;
    // perfil de la copa: arco redondo (el pescador, de tapa plana y lados casi rectos); se mide por fuera, vuelta por vuelta
    var ex = { si: 2, gorra: 2.25, pescador: 4.2, sombrero: 2.7 }[que], Rg = g * w / tau, arco = [[0, 0, 0]], q, x, z; for (k = 1; k <= 200; k++) { q = k / 200 * Math.PI / 2; x = Rg * Math.pow(Math.sin(q), 2 / ex) * (que === 'pescador' ? 0.8 + 0.2 * (1 - Math.pow(Math.cos(q), 2 / ex)) : 1); z = llega * (1 - Math.pow(Math.max(0, Math.cos(q)), 2 / ex)); var u = arco[k - 1]; arco.push([x, z, u[2] + Math.hypot(x - u[0], z - u[1])]); }
    var largo = arco[200][2], nv = max(4, R(largo / h)); for (k = 1; k <= nv; k++) { q = 0; while (q < 200 && arco[q][2] < k / nv * largo - 1e-9) q++; pon(k === nv ? max(n, Math.min(g, n + 6)) : max(n, k < 3 ? 6 * k : Math.min(n + 6, g, 6 * Math.round(arco[q][0] * tau / w / 6)))); }
    while (n < g) pon(n + 6); while (altura(Z, w, h) < llega - h * 0.5) pon(n); var copa = V.length, mas = max(3, Math.round((que === 'pescador' ? 0.56 : 0.93) * h * tau / w));
    for (k = 0; k < ala; k++) pon(que === 'si' || k === ala - 1 && que === 'sombrero' ? n : n + mas);
    var nota = que === 'gorra' ? 'Gorra: el centro de la vuelta va al frente. Va encima del cabello.' : que === 'si' ? 'Gorro: dobla hacia afuera las últimas ' + ala + ' vueltas. Va encima del cabello.' : que === 'pescador' ? 'Sombrero pescador: el ala empieza en la V' + (copa + 1) + '; teje esa vuelta solo en la hebra de adelante para que doble. Va encima del cabello.' : 'Sombrero: el ala empieza en la V' + (copa + 1) + '; teje esa vuelta solo en la hebra de adelante. La cinta va alrededor de la copa, junto al ala.';
    L.push([GORRO[que], que === 'si' ? 'gorro-puesto' : 'sombrero-' + (que === 'sombrero' ? 'ala' : que), V, H.gorro, { aj: { ala: ala, aire: aire + pelo * f * 0.8, pelo: pelo * f } }, nota + ' Pruébalo antes de rematar: si queda justo, agrega 6 puntos.']);
    if (que === 'gorra') { var nv0 = par(g * 0.36), nf = max(3, R(1.55 * f / h)), W = [nv0 + 'sc']; for (k = 1; k < nf; k++) { W.push(U.reparte(nv0, nv0 - 2)); nv0 -= 2; } L.push(['Visera de la gorra', 'sombrero-visera', W, H.gorro, { ida: 1 }, 'Visera: téjela en filas de ida y vuelta y cósela al borde de la gorra, centrada al frente. Para que quede firme, haz dos iguales y cóselas una sobre otra.']); }
    if (que === 'sombrero') L.push(['Cinta del sombrero', 'sombrero-cinta', rep(g + 2, max(1, R(0.75 * f / h))), H.cinta || H.gorro, { cad: 1 }, 'Cinta: cósela alrededor de la copa.']);
  }
  function puntos(l) { return +(/\((\d+)\)$/.exec(l) || /(\d+)sc$/.exec(l))[1]; } // los que quedan en esa vuelta
  function sueltas(b, m) { // piezas aparte: [nombre, papel, filas, hilo, extras, nota de armado]
    var c = cuentas(b.alto, m), k = escala(b.alto, m), L = [], H = b.hilos, tr = c.tor[0];
    var nz = c.zapato.length, fin = puntos(c.zapato[nz - 1]), su = c.zapato.filter(function (l) { return /inc/.test(l); }).length + 1;
    if (b.calzado === 'botas') { var nc = max(2, R(c.pier.length * 0.55)), bc = fin + 2; L.push(['Caña de la bota', 'bota-cana', rep(bc, nc - 1).concat([U.reparte(bc, bc + 2)]), H.zapatos, { par: 1, cad: 1, aj: { desde: nz - 1 } }, 'Botas largas: teje dos cañas en redondo. Mete cada pierna en su caña antes de unir las piernas y cósela al borde del zapato, en la V' + nz + '. Quedan por fuera del pantalón.']); }
    if (b.calzado === 'sandalias') {
      var nt = max(6, R(puntos(c.zapato[su - 1]) * 0.42)); L.push(['Tira del empeine', 'sandalia-tira', rep(nt, m.v4 > 7 ? 2 : 1), H.zapatos, { par: 1, ida: 1, aj: { suela: su, desde: nz } }, 'Sandalias: la tira del empeine cruza el pie de lado a lado, cerca de la punta. Cósela al borde de la suela, en la V' + su + '.']);
      L.push(['Tira del tobillo', 'sandalia-tobillo', [fin + 2 + 'sc'], H.zapatos, { par: 1, cad: 1, aj: { desde: nz } }, 'Tira del tobillo: va alrededor de la pierna, en la V' + (nz + 1) + '. Dale unas puntadas atrás para que no se suba.']);
    }
    if (b.abrigo) {
      var largo = max(5, R((b.abrigo === 'abrigo' ? 15 : 9) * k.y)), a = par(tr * 0.8), p = [1.17, 1.33, 1.42, 1.5].map(function (z) { return par(a * z); }), sube = Math.min(5, largo - 2), V = [a + 'sc', U.reparte(a, p[0]), U.reparte(p[0], p[1])];
      if (sube > 3) V.push(p[1] + 'sc'); V.push(U.reparte(p[1], p[2])); while (V.length < largo - 2) V.push(p[2] + 'sc'); V.push(U.reparte(p[2], p[3]), p[3] + 'sc');
      L.push([ABRIGO[b.abrigo], 'ropa-abierta', V, H.abrigo, { ida: 1 }, ABRIGO[b.abrigo] + ': se teje de arriba hacia abajo, en filas de ida y vuelta, y queda abierto adelante. Pónselo antes de coser los brazos.' + (b.abrigo === 'chaleco' ? ' No lleva mangas: cose los brazos encima.' : '')]);
      if (b.abrigo !== 'chaleco') { var mg = c.br[2] + max(2, R(3 * k.x)), nm = max(5, R((c.br[3] + c.br[4]) * 0.95)), pu = mg + max(1, R(2 * k.x)); L.push(['Manga', 'mangas', rep(mg, nm - 2).concat([U.reparte(mg, pu), pu + 'sc']), H.abrigo, { par: 1, cad: 1 }, 'Mangas: se tejen aparte, en redondo. Mete cada brazo en su manga y cóselos juntos al hombro.']); }
    }
    if (b.gorro) sombrero(L, b, m, c, H);
    if (b.gafas && !/alambre$/.test(b.gafas)) { var wg = 4 / m.pb4, ro = c.ojo[0] / 20, na = 2 * R((ro * 1.62 + 0.06) * Math.PI / wg); var cua = b.gafas === 'cuadradas'; if (cua) na += 2; L.push(['Aro de las gafas', 'gafas', [na + 'sc'], H.gafas, { par: 1, cad: 1, aj: { cuadrada: cua } }, 'Gafas' + (cua ? ' cuadradas: marca las cuatro esquinas de cada aro al coserlo o con el alambre. Los' : ': los') + ' dos aros se unen con 2 cadenetas sobre la nariz, y a cada lado salen ' + max(4, R(c.cab / 5.5)) + ' cadenetas hasta la oreja. Para que queden firmes, téjelas sobre un alambre delgado forrado; si es para un niño menor de 3 años, sin alambre y bien cosidas.']); }
    if (b.cuello === 'bufanda') { var nb = par(52 * k.x); L.push(['Bufanda', 'bufanda', rep(nb, max(3, R(4 * k.y))), H.cuello, { ida: 1 }, 'Bufanda: es una tira a lo largo. Dale la vuelta al cuello y cruza las puntas adelante.']); }
    if (b.cuello === 'corbatin') L.push(['Corbatín', 'lazo-cuello', rep(par(16 * k.x), max(3, R(4 * k.y))), H.cuello, { cad: 1 }, 'Corbatín: se teje en redondo, se aplana, se amarra en la mitad con el mismo hilo y se cose en el cuello.']);
    if (b.lazo) L.push(['Moño para el cabello', 'lazo', rep(par(30 * k.x), max(4, R(5 * k.y))), H.lazo, { cad: 1 }, 'Moño: se teje en redondo, se aplana y se amarra en la mitad con el mismo hilo. Cóselo sobre el cabello, a un lado.']);
    return L;
  }
  var junta = function (l) { var s = []; l.forEach(function (x) { if (s.length && s[s.length - 1][1] === x) s[s.length - 1][0]++; else s.push([1, x]); }); return s; };
  var guarda = function (f) { var r = { o: junta(f.ops).map(function (y) { return y.join(' '); }).join(','), c: JSON.stringify(junta(f.col)) }; if (f.cad && !f.fila) r.k = f.cad; if (f.resto) r.r = f.resto; return r; };
  function lee(nombre, lineas, hilo, X, ida) { // escrito.js comprueba las cuentas; aquí, que dé el total que se escribió
    var filas = X.leerPatron(lineas.map(function (l, i) { return (lineas.length > 1 ? '' : 'V') + (i + 1) + ': ' + l; }).join('\n'), hilo, function () { return null; }, !!ida);
    lineas.forEach(function (l, j) { var q = /\((\d+)\)$/.exec(l) || /^(\d+)sc$/.exec(l); if (q && +q[1] !== filas[j].col.length) throw new Error(nombre + ', V' + (j + 1) + ': debía dar ' + q[1] + ' y da ' + filas[j].col.length); });
    return filas.map(guarda);
  }
  function suma(r, L, X) {
    L.forEach(function (x, i) {
      var id = 'pr' + i, ex = x[4]; r.piezas.push({ id: id, nombre: x[0], forma: 'bola', ancho: 6, alto: 6, color: x[3], cantidad: ex.par ? 2 : 1, papel: x[1], cerrada: false, franjas: [], manchas: [] });
      r.escritas[id] = Object.assign({ filas: lee(x[0], x[2], x[3], X, ex.ida), cerrada: false, plana: false, nueva: true }, ex.ida ? { ida: true } : {}); if (ex.aj) r.ajustes[id] = ex.aj;
      r.armado.push((ex.cad ? 'Empieza con ' + parseInt(x[2][0], 10) + ' cadenetas cerradas en círculo. ' : '') + x[5]);
    }); return r;
  }
  function persona(b, m, X) {
    var r = C.crear(Object.assign({}, b, { cuentas: cuentas(b.alto, m) }), X), fin = r.armado.splice(-2); suma(r, sueltas(b, m), X); r.armado = r.armado.concat(fin);
    var mas = [b.abrigo && ABRIGO[b.abrigo], b.gorro && (GORRO[b.gorro] || 'gorro'), b.gafas && (GAFAS[b.gafas] || 'gafas'), b.calzado && b.calzado !== 'cerrados' && CALZADO[b.calzado], b.cuello && CUELLO[b.cuello], b.lazo && 'moño'].filter(Boolean).join(', ').toLowerCase();
    if (/alambre$/.test(b.gafas || '')) r.armado.splice(-2, 0, 'Gafas de alambre, sin hilo: con alambre delgado de bisutería forma dos aros ' + (/^cuadradas/.test(b.gafas) ? 'cuadrados, con las esquinas redondeadas,' : 'redondos') + ' de unos ' + String(Math.round(2 * (cuentas(b.alto, m).ojo[0] / 20 * 1.62 + 0.06) * 10) / 10).replace('.', ',') + ' cm, unidos por un puente sobre la nariz, y dos patas hasta la oreja. Mete las puntas en la cabeza, sin que quede ninguna afuera. No las uses si es para un niño menor de 3 años: para ellos, las gafas van tejidas y bien cosidas.');
    if (mas) r.titulo = r.titulo.replace(/, (\S+ cm)$/, ', ' + mas + ', $1'); return r;
  }
  function deEntrada(gen, h) { // el cuerpo base en calzones (hilos.interior lo pone index.html: blanco o el más claro de esa línea); h(nombre) da el hilo
    return { gen: gen, pelo: '', arriba: '', abajo: '', abrigo: '', gorro: '', gafas: '', calzado: '', cuello: '', lazo: '', barba: false, boca: '', hilos: { piel: h('piel claro'), pelo: h('café'), arriba: h(gen === 'h' ? 'turquesa azulado' : 'rosa'), abajo: h('azul índigo'), zapatos: h('blanco'), abrigo: h('amarillo mostaza'), gorro: h('lila'), cinta: h('café'), gafas: h('negro'), alambre: 'dorado', cuello: h('rojo carmín'), lazo: h('fucsia oscuro') } };
  }
  function ponerPrenda(b, clave, h) { // viste la base con esa prenda; h, para el muñeco de muestra: además lo peina y le pone lo que haga falta para que se vea
    var p = PRENDAS[clave]; if (p.gen) b.gen = p.gen;
    if (h) { b.pelo = b.gen === 'h' ? 'clasico' : p.en === 'gorro' ? 'largo' : 'melena'; if (p.en !== 'arriba' && p.en !== 'vestido') b.arriba = b.gen === 'h' ? 'camiseta' : 'sisa'; if (p.en !== 'abajo' && p.en !== 'vestido') b.abajo = p.en === 'calzado' ? 'short' : 'pantalon'; if (p.en !== 'arriba') b.hilos.arriba = h('blanco'); if (p.en === 'abajo' || p.en === 'vestido' || p.en === 'calzado') b.hilos.zapatos = h('café'); }
    if (p.en === 'vestido') { b.arriba = b.vestido = 'sisa'; b.abajo = clave === 'vestidocorto' ? 'corta' : 'falda'; if (h) b.hilos.arriba = h('fucsia oscuro'); b.hilos.abajo = b.hilos.arriba; } else b[p.en] = p.val || (p.en === 'lazo' ? 'si' : clave); return b;
  }
  function prenda(clave, b, m, X) { // solo la prenda, para un muñeco que ya está tejido
    var p = PRENDAS[clave], r = { piezas: [], escritas: {}, ajustes: {}, armado: [], alto: b.alto }; b = Object.assign({}, b, { arriba: '', abajo: '', abrigo: '', gorro: '', gafas: '', calzado: '', cuello: '', lazo: '' }); ponerPrenda(b, clave);
    if (p.en === 'abajo') { var t = persona(b, m, X); t.piezas.forEach(function (q) { if (q.papel === 'ropa-cintura') { r.piezas.push(q); r.escritas[q.id] = t.escritas[q.id]; } }); r.armado = t.armado.filter(function (l) { return /^Falda/.test(l); }); }
    else suma(r, sueltas(b, m), X);
    r.armado.push('Medidas aproximadas: están calculadas para el cuerpo base de ' + b.alto + ' cm. Todavía no se ha tejido: pruébala en el muñeco antes de rematar.'); r.titulo = p.t + ' para muñeco de ' + b.alto + ' cm'; return r;
  }

  // ---------- figuras básicas ----------
  // f: forma del motor y [ancho, alto] para 1 cm de tamaño; t: qué mide el tamaño. Las planas que no hace el motor se escriben en «lineas»
  var FIGURAS = {
    circulo: { t: 'Círculo', f: 'circulo', m: [1, 0], mide: 'de ancho', plana: 1 }, ovalop: { t: 'Óvalo plano', mide: 'de largo', plana: 1 }, cuadrado: { t: 'Cuadrado', mide: 'de lado', plana: 1 }, rectangulo: { t: 'Rectángulo', mide: 'de largo', plana: 1 }, triangulo: { t: 'Triángulo', mide: 'de base', plana: 1 },
    esfera: { t: 'Esfera', f: 'bola', m: [1, 1], mide: 'de ancho' }, media: { t: 'Media esfera', f: 'media', m: [1, 0.5], mide: 'de ancho' }, ovalo: { t: 'Óvalo relleno', f: 'bola', m: [0.66, 1], mide: 'de alto' }, huevo: { t: 'Huevo', f: 'huevo', m: [0.76, 1], mide: 'de alto' }, pera: { t: 'Pera', f: 'pera', m: [0.78, 1, 0.36], mide: 'de alto' }, gota: { t: 'Gota', f: 'gota', m: [0.62, 1], mide: 'de alto' },
    cilindro: { t: 'Cilindro', f: 'cilindro', m: [0.32, 1], mide: 'de largo' }, tarro: { t: 'Tarro', f: 'lata', m: [0.8, 1], mide: 'de alto' }, salchicha: { t: 'Salchicha', f: 'capsula', m: [0.32, 1], mide: 'de largo' }, cono: { t: 'Cono', f: 'cono', m: [0.7, 1], mide: 'de alto' }
  };
  var TAM_FIG = [3, 5, 8, 10, 15];
  function figura(clave, cm, m, color, X) {
    var F = FIGURAS[clave], q = { nombre: F.t, forma: F.f || 'bola', ancho: cm, alto: cm, color: color, cantidad: 1, papel: 'otra', cerrada: false, franjas: [], manchas: [] }, px = cm * m.pb4 / 4, vy = cm * m.v4 / 4, L, ida = true, i, n;
    if (F.f) { var r1 = function (x) { return R(x * 10) / 10; }; q.ancho = r1(cm * F.m[0]); q.alto = r1(cm * F.m[1]) || 0.3; if (F.m[2]) q.ancho2 = r1(cm * F.m[2]); q.cerrada = ['bola', 'huevo', 'gota', 'capsula', 'lata'].indexOf(F.f) >= 0; return { pieza: q }; }
    if (clave === 'cuadrado') L = rep(max(4, R(px)), max(3, R(vy)));
    else if (clave === 'rectangulo') L = rep(max(5, R(px)), max(3, R(vy * 0.6)));
    else if (clave === 'triangulo') { // equilátero: de la base a la punta, quitando un punto en cada orilla
      n = max(6, R(px)); var alto = max(3, R(vy * 0.866)), ini = n; L = [n + 'sc']; for (i = 1; i < alto; i++) { var meta = max(1, R(ini - (ini - 1) * i / (alto - 1))), d = Math.min(2, n - meta); if (n - d < 1) d = n - 1; L.push(d === 2 && n > 4 ? '1dec,' + (n - 4) + 'sc,1dec (' + (n - 2) + ')' : d === 2 && n === 4 ? '2dec (2)' : d === 1 && n > 1 ? (i % 2 ? '1dec' + (n > 2 ? ',' + (n - 2) + 'sc' : '') : (n > 2 ? n - 2 + 'sc,' : '') + '1dec') + ' (' + (n - 1) + ')' : n + 'sc'); if (/dec/.test(L[i])) n = +/\((\d+)\)$/.exec(L[i])[1]; }
    } else { ida = false; // óvalo: sobre una cadeneta, aumentando en las dos puntas
      var vu = max(2, R(vy * 0.6 / 2)), a = max(2, R(px - 2 * vu * m.pb4 / m.v4) - 1), s = function (z) { return z > 0 ? z + 'sc,' : ''; }; n = 2 * a + 4; L = [a + 2 + 'ch, ' + s(a) + '1w,' + s(a - 1) + '1inc (' + n + ')'];
      for (i = 0; i < vu - 1; i++) { var g = s(i) + '1inc'; n += 6; L.push(g + ',' + s(a - 1) + [g, g, g].join(',') + ',' + s(a - 1) + g + ',' + g + ' (' + n + ')'); }
    }
    return { pieza: q, escrita: Object.assign({ filas: lee(F.t, L, color, X, ida), cerrada: false, plana: false, nueva: true }, ida ? { ida: true } : {}) };
  }
  var api = { cuentas: cuentas, tamanos: tamanos, persona: persona, prenda: prenda, ponerPrenda: ponerPrenda, deEntrada: deEntrada, figura: figura, PRENDAS: PRENDAS, FIGURAS: FIGURAS, TAM_FIG: TAM_FIG, ABRIGO: ABRIGO, CUELLO: CUELLO, GORRO: GORRO, CALZADO: CALZADO, GAFAS: GAFAS, SIN_GORRO: SIN_GORRO };
  if (nodo) module.exports = api; else raiz.LRBases = api;
})(typeof window !== 'undefined' ? window : globalThis);
