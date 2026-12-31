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
  var OJOS = [5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 24];
  function cuentas(alto, m) {
    if (igualMacrame(m) && C.T[alto]) return C.T[alto];
    var k = escala(alto, m), af = (k.x > k.y * 1.15 ? 0.9 : 0.965) / (1 - 0.01 * max(0, k.y - 1)), x = k.x * af, y = k.y * af, c = {}, b = C.T[15]; // af: medido en el 3D, para que el muñeco armado dé el alto que se pide
    c.cab = max(36, 6 * R(9 * x)); c.cue = max(12, 6 * R(3 * x)); c.can = max(1, R(1.2 * y)); c.rv = m.v4 / m.pb4;
    var inc = max(1, R(1.3 * x)), entre = par(10 * x); c.ca = [(c.cab - 2 * inc - entre) / 2, inc, entre];
    c.ncue = max(1, R(2 * y));
    c.ojo = [OJOS.reduce(function (a, z) { var q = 10 * alto / 15; return Math.abs(z - q) < Math.abs(a - q) ? z : a; }), R(9 * x)];
    // zapato: óvalo que crece 6 puntos por vuelta; adelante se quita la punta
    var ini = max(8, R(13 * x)), e = max(1, R(x - 0.4)), a = max(1, R((16 * x - 4 - 6 * e) / 2)), n = 2 * a + 4, s = function (q) { return q > 0 ? q + 'sc,' : ''; };
    c.zapato = [a + 2 + 'ch, ' + s(a) + '1w,' + s(a - 1) + '1inc (' + n + ')'];
    for (var i = 0; i < e; i++) { var g = s(i) + '1inc'; n += 6; c.zapato.push(g + ',' + s(a - 1) + [g, g, g].join(',') + ',' + s(a - 1) + g + ',' + g + ' (' + n + ')'); }
    c.zapato = c.zapato.concat(rep(n, max(1, R(2 * y)))); var q = max(2, n - ini); while (n - 2 * q < 4) q--;
    c.zapato.push((n - 2 * q) / 2 + 'sc,' + q + 'dec,' + (n - 2 * q) / 2 + 'sc (' + (n - q) + ')'); ini = n - q;
    var fin = max(ini, R(15 * x)), np = max(3, R(6 * y)); c.pier = []; for (i = 0; i < np; i++) c.pier.push(R(ini + (fin - ini) * Math.floor(i / np * 2.99) / 2));
    fin = c.pier[np - 1]; var nt = max(6, R(13 * y)); c.tor = remuestra(b.tor, nt, x).map(par); c.cad = max(2, R(4 * y));
    c.tor = c.tor.map(function (z, j) { return j < c.cad ? 2 * fin : Math.min(z, 2 * fin); }); c.tor[nt - 1] = c.cue; for (i = nt - 2; i >= 0; i--) c.tor[i] = Math.min(max(c.tor[i], c.tor[i + 1]), Math.floor(c.tor[i + 1] * 1.4 / 2) * 2);
    for (i = 0; i < c.cad; i++) c.tor[i] = 2 * fin; if (c.tor[c.cad] < 1.4 * fin) c.tor[c.cad] = par(1.4 * fin);
    var ma = max(6, 3 * R(3 * x)), ant = max(5, R(7 * x)), bra = max(ant, R(8 * x)); ant = Math.min(ant, ma);
    c.br = [ma, ant, bra, max(3, R(5 * y)), max(3, R(6 * y))]; c.mano = ['Mr 6sc']; for (n = 6; n < ma;) { i = Math.min(ma, n + 6); c.mano.push(U.reparte(n, i)); n = i; } c.mano = c.mano.concat(rep(ma, max(1, R(1.4 * y))), [U.reparte(ma, ant)]);
    c.fc = max(4, R(6 * y)); c.fl = max(6, R(10 * y)); c.oreja = ['Mr 6sc']; for (n = 6; n < max(9, 3 * R(3 * x));) { i = Math.min(max(9, 3 * R(3 * x)), n + 6); c.oreja.push(U.reparte(n, i)); n = i; }
    c.gr = 6 * R(4 * x); c.ch = max(12, 6 * R(3 * x)); return c;
  }

  // ---------- ropa ----------
  // en: dónde va (llave de la base); gen: para quién; suelta: se teje aparte y se puede quitar
  var PRENDAS = {
    sisa: { t: 'Blusa manga sisa', en: 'arriba', gen: 'm' }, larga: { t: 'Blusa manga larga', en: 'arriba', gen: 'm' }, blusa: { t: 'Camisa de mujer', en: 'arriba', val: 'camisa', gen: 'm' },
    camiseta: { t: 'Camiseta', en: 'arriba', gen: 'h' }, camisa: { t: 'Camisa de hombre', en: 'arriba', gen: 'h' },
    corta: { t: 'Falda corta', en: 'abajo', gen: 'm', suelta: true }, falda: { t: 'Falda larga', en: 'abajo', gen: 'm', suelta: true }, pantalon: { t: 'Pantalón', en: 'abajo' }, pantaloneta: { t: 'Pantaloneta', en: 'abajo', gen: 'h' },
    vestido: { t: 'Vestido', en: 'vestido', gen: 'm' },
    chaqueta: { t: 'Chaqueta', en: 'abrigo', suelta: true }, abrigo: { t: 'Abrigo largo', en: 'abrigo', suelta: true }, chaleco: { t: 'Chaleco', en: 'abrigo', suelta: true },
    gorro: { t: 'Gorro', en: 'gorro', suelta: true }, bufanda: { t: 'Bufanda', en: 'cuello', suelta: true }, corbatin: { t: 'Corbatín', en: 'cuello', gen: 'h', suelta: true }, lazo: { t: 'Moño para el cabello', en: 'lazo', gen: 'm', suelta: true }
  };
  var ABRIGO = { '': 'Sin abrigo', chaqueta: 'Chaqueta', abrigo: 'Abrigo largo', chaleco: 'Chaleco' }, CUELLO = { '': 'Nada', bufanda: 'Bufanda', corbatin: 'Corbatín' };
  var SIN_GORRO = ['cola', 'coletas', 'mono', 'monitos', 'copete']; // cabellos que no caben debajo del gorro
  function sueltas(b, m) { // piezas aparte: [nombre, papel, filas, hilo, extras, nota de armado]
    var c = cuentas(b.alto, m), k = escala(b.alto, m), L = [], H = b.hilos, tr = c.tor[0];
    if (b.abrigo) {
      var largo = max(5, R((b.abrigo === 'abrigo' ? 17 : 10) * k.y)), a = par(tr * 0.8), p = [1.17, 1.33, 1.42, 1.5].map(function (z) { return par(a * z); }), sube = Math.min(5, largo - 2), V = [a + 'sc', U.reparte(a, p[0]), U.reparte(p[0], p[1])];
      if (sube > 3) V.push(p[1] + 'sc'); V.push(U.reparte(p[1], p[2])); while (V.length < largo - 2) V.push(p[2] + 'sc'); V.push(U.reparte(p[2], p[3]), p[3] + 'sc');
      L.push([ABRIGO[b.abrigo], 'ropa-abierta', V, H.abrigo, { ida: 1 }, ABRIGO[b.abrigo] + ': se teje de arriba hacia abajo, en filas de ida y vuelta, y queda abierto adelante. Pónselo antes de coser los brazos.' + (b.abrigo === 'chaleco' ? ' No lleva mangas: cose los brazos encima.' : '')]);
      if (b.abrigo !== 'chaleco') { var mg = c.br[2] + max(2, R(3 * k.x)), nm = max(5, R((c.br[3] + c.br[4]) * 0.95)), pu = mg + max(1, R(2 * k.x)); L.push(['Manga', 'mangas', rep(mg, nm - 2).concat([U.reparte(mg, pu), pu + 'sc']), H.abrigo, { par: 1, cad: 1 }, 'Mangas: se tejen aparte, en redondo. Mete cada brazo en su manga y cóselos juntos al hombro.']); }
    }
    if (b.gorro) { var g = c.cab + max(6, 6 * R(1.4 * k.x)), Rc = c.cab * 4 / m.pb4 / (2 * Math.PI), llega = Math.floor((C.util.cabeza(c).ojo - c.ojo[0] / 20 * m.v4 / 4) * (1 + 0.62 / Rc) / 0.97) - g / 6, rg = max(1, Math.min(llega, max(3, R(26 * k.y * 0.5) - R(g / 6 * 0.72)))); /* llega: hasta encima de los ojos */ L.push(['Gorro', 'gorro-puesto', U.anillo(g).concat(rep(g, rg)), H.gorro, {}, 'Gorro: se pone encima del cabello. Pruébalo antes de rematar: si queda justo, agrega 6 puntos.']); }
    if (b.cuello === 'bufanda') { var nb = par(64 * k.x); L.push(['Bufanda', 'bufanda', rep(nb, max(3, R(4 * k.y))), H.cuello, { ida: 1 }, 'Bufanda: es una tira a lo largo. Dale la vuelta al cuello y cruza las puntas adelante.']); }
    if (b.cuello === 'corbatin') L.push(['Corbatín', 'lazo-cuello', rep(par(16 * k.x), max(3, R(4 * k.y))), H.cuello, { cad: 1 }, 'Corbatín: se teje en redondo, se aplana, se amarra en la mitad con el mismo hilo y se cose en el cuello.']);
    if (b.lazo) L.push(['Moño para el cabello', 'lazo', rep(par(30 * k.x), max(4, R(5 * k.y))), H.lazo, { cad: 1 }, 'Moño: se teje en redondo, se aplana y se amarra en la mitad con el mismo hilo. Cóselo sobre el cabello, a un lado.']);
    return L;
  }
  var junta = function (l) { var s = []; l.forEach(function (x) { if (s.length && s[s.length - 1][1] === x) s[s.length - 1][0]++; else s.push([1, x]); }); return s; };
  var guarda = function (f) { var r = { o: junta(f.ops).map(function (y) { return y.join(' '); }).join(','), c: JSON.stringify(junta(f.col)) }; if (f.cad && !f.fila) r.k = f.cad; if (f.resto) r.r = f.resto; return r; };
  function lee(nombre, lineas, hilo, X, ida) { // escrito.js comprueba las cuentas; aquí, que dé el total que se escribió
    var filas = X.leerPatron(lineas.map(function (l, i) { return i + 1 + ': ' + l; }).join('\n'), hilo, function () { return null; }, !!ida);
    lineas.forEach(function (l, j) { var q = /\((\d+)\)$/.exec(l) || /^(\d+)sc$/.exec(l); if (q && +q[1] !== filas[j].col.length) throw new Error(nombre + ', V' + (j + 1) + ': debía dar ' + q[1] + ' y da ' + filas[j].col.length); });
    return filas.map(guarda);
  }
  function suma(r, L, X) {
    L.forEach(function (x, i) {
      var id = 'pr' + i, ex = x[4]; r.piezas.push({ id: id, nombre: x[0], forma: 'bola', ancho: 6, alto: 6, color: x[3], cantidad: ex.par ? 2 : 1, papel: x[1], cerrada: false, franjas: [], manchas: [] });
      r.escritas[id] = Object.assign({ filas: lee(x[0], x[2], x[3], X, ex.ida), cerrada: false, plana: false, nueva: true }, ex.ida ? { ida: true } : {});
      r.armado.push((ex.cad ? 'Empieza con ' + parseInt(x[2][0], 10) + ' cadenetas cerradas en círculo. ' : '') + x[5]);
    }); return r;
  }
  function persona(b, m, X) {
    var r = C.crear(Object.assign({}, b, { cuentas: cuentas(b.alto, m) }), X), fin = r.armado.splice(-2); suma(r, sueltas(b, m), X); r.armado = r.armado.concat(fin);
    var mas = [b.abrigo && ABRIGO[b.abrigo], b.gorro && 'gorro', b.cuello && CUELLO[b.cuello], b.lazo && 'moño'].filter(Boolean).join(', ').toLowerCase();
    if (b.arriba && b.arriba === b.vestido) r.titulo = r.titulo.replace(/blusa.* y falda( larga| corta)?/i, 'vestido');
    if (mas) r.titulo = r.titulo.replace(/, (\S+ cm)$/, ', ' + mas + ', $1'); return r;
  }
  function deEntrada(gen, h) { // el cuerpo base en calzones (hilos.interior lo pone index.html: blanco o el más claro de esa línea); h(nombre) da el hilo
    return { gen: gen, pelo: '', arriba: '', abajo: '', abrigo: '', gorro: '', cuello: '', lazo: '', barba: false, boca: '', hilos: { piel: h('piel claro'), pelo: h('café'), arriba: h(gen === 'h' ? 'turquesa azulado' : 'rosa'), abajo: h('azul índigo'), zapatos: h('blanco'), abrigo: h('amarillo mostaza'), gorro: h('lila'), cuello: h('rojo carmín'), lazo: h('fucsia oscuro') } };
  }
  function ponerPrenda(b, clave, h) { // viste la base con esa prenda; h, para el muñeco de muestra: además lo peina y le pone lo que haga falta para que se vea
    var p = PRENDAS[clave]; if (p.gen) b.gen = p.gen;
    if (h) { b.pelo = b.gen === 'h' ? 'clasico' : p.en === 'gorro' ? 'largo' : 'melena'; if (p.en !== 'arriba' && p.en !== 'vestido') b.arriba = b.gen === 'h' ? 'camiseta' : 'sisa'; if (p.en !== 'abajo' && p.en !== 'vestido') b.abajo = 'pantalon'; if (p.en !== 'arriba') b.hilos.arriba = h('blanco'); if (p.en === 'abajo' || p.en === 'vestido') b.hilos.zapatos = h('café'); }
    if (p.en === 'vestido') { b.arriba = b.vestido = 'sisa'; b.abajo = 'falda'; if (h) b.hilos.arriba = h('fucsia oscuro'); b.hilos.abajo = b.hilos.arriba; } else b[p.en] = p.val || (p.en === 'gorro' || p.en === 'lazo' ? 'si' : clave); return b;
  }
  function prenda(clave, b, m, X) { // solo la prenda, para un muñeco que ya está tejido
    var p = PRENDAS[clave], r = { piezas: [], escritas: {}, ajustes: {}, armado: [], alto: b.alto }; b = Object.assign({}, b, { arriba: '', abajo: '', abrigo: '', gorro: '', cuello: '', lazo: '' }); ponerPrenda(b, clave);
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
  var api = { cuentas: cuentas, tamanos: tamanos, persona: persona, prenda: prenda, ponerPrenda: ponerPrenda, deEntrada: deEntrada, figura: figura, PRENDAS: PRENDAS, FIGURAS: FIGURAS, TAM_FIG: TAM_FIG, ABRIGO: ABRIGO, CUELLO: CUELLO, SIN_GORRO: SIN_GORRO };
  if (nodo) module.exports = api; else raiz.LRBases = api;
})(typeof window !== 'undefined' ? window : globalThis);
