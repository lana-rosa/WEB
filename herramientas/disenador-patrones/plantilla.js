/* Plantilla «Perrito sentado de Lana Rosa».
   Proporciones sacadas del perrito sentado de la página (img/inicio/mascota-bulldog.webp),
   diseño propio de Lana Rosa, afinadas con Jennifer el 19-dic-2026 (perrito de 20 cm, versión 3).
   Base: 20 cm con muestra de 25 × 25 en 10 cm. Todo se escala con el alto y la muestra.
   window.LRPlantillas.perritoSentado(opciones, muestra) -> { piezas:[...], armado:[...] } */
(function (raiz) {
  'use strict';
  var M = raiz.LRMotor || (typeof require === 'function' ? require('./motor.js') : null);
  function r6(x) { return Math.max(6, 6 * Math.round(x / 6)); }
  function r3(x) { return Math.max(6, 3 * Math.round(x / 3)); }
  function par(x) { return Math.max(0, 2 * Math.round(x / 2)); }
  function interp(lista, t) {
    var x = Math.max(0, Math.min(1, t)) * (lista.length - 1), i = Math.floor(x), f = x - i;
    return i >= lista.length - 1 ? lista[lista.length - 1] : lista[i] * (1 - f) + lista[i + 1] * f;
  }
  function hasta(desde, fin, paso) { var a = []; for (var n = desde; paso > 0 ? n <= fin : n >= fin; n += paso) a.push(n); return a; }
  function veces(n, k) { var a = []; for (var i = 0; i < k; i++) a.push(n); return a; }
  // distancia (en puntos) del punto i al centro de arriba (mitad de la vuelta) y al inicio de la vuelta
  function aMitad(n, i) { return Math.abs((i + 0.5) / n - 0.5) * n; }
  function aInicio(n, i) { var t = (i + 0.5) / n; return Math.min(t, 1 - t) * n; }
  function pintaEn(n, i, desplaz) { return desplaz.some(function (d) { return i === ((Math.round(n / 2 + d - 0.5) % n) + n) % n; }); }
  var PINTAS = [[-9, 2, 11], [-5, 7], [-11, 0, 9], [-6, 5], [-8, 3], [-4, 6], [-2, 5]];
  var OJOS = [6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24];

  function perritoSentado(o, m) {
    var w = 4 / m.pb4, h = 4 / m.v4, sW = (o.alto / 20) * (0.4 / w), sH = (o.alto / 20) * (0.4 / h);
    var base = o.base, dos = o.dos, piezas = [], armado = [];
    var cOrejas = o.orejasColor === 'base' ? base : dos, cCola = o.colaColor === 'base' ? base : dos;

    // ---------- CABEZA: empieza en la punta del hocico; el inicio de la vuelta queda bajo el mentón ----------
    var Mh = r6(36 * sW), Hm = Math.max(r6(72 * sW), Mh + 12);
    var largo = { corto: 3, medio: 6, largo: 9 }[o.hocico] || 6, Lm = Math.max(1, Math.round(largo * sH));
    var cab = hasta(6, Mh, 6).concat(veces(Mh, Lm));
    var mFin = cab.length, F = (Hm - Mh) / 6;
    cab = cab.concat(hasta(Mh + 6, Hm, 6)); var fFin = cab.length;
    var S = Math.max(2, Math.round(10 * sH));
    cab = cab.concat(veces(Hm, S)); var sFin = cab.length;
    cab = cab.concat(hasta(Hm - 6, 6, -6));
    var ventanas = {}; for (var v = mFin + 1; v <= fFin; v++) ventanas[v] = { centro: 0.5, ancho: 0.6 };
    function colorCabeza(v, n, i) {
      if (!o.cara || v <= mFin) return base;
      var B, W;
      if (v <= fFin) { // el negro aparece primero junto a los ojos y baja en diagonal por los cachetes (Jennifer, 20-dic)
        var t = (v - mFin) / F; B = interp([0.56, 0.44, 0.33, 0.23, 0.15, 0.1], t); W = interp([0.44, 0.4, 0.36, 0.33, 0.31, 0.3], t); }
      else if (v <= sFin) { var u = (v - fFin) / S; B = 0.055 - 0.027 * u; W = 0.3 - 0.05 * u; }
      else { B = 0; W = Math.max(0, 0.24 * (n - 24) / (Hm - 24)); }
      if (aMitad(n, i) < par(B * n) / 2 || aInicio(n, i) < par(W * n) / 2) return base;
      return dos;
    }
    var resCab = M.desdeCuentas({ nombre: 'Cabeza', cuentas: cab, ventanas: ventanas, color: colorCabeza, cerrada: true }, m);
    var vOjo = mFin + 3, sep = par(12 * sW), nOjo = cab[vOjo - 1];
    var ojoMm = OJOS.reduce(function (a, b) { return Math.abs(b - 14 * o.alto / 20) < Math.abs(a - 14 * o.alto / 20) ? b : a; });
    var narizMm = Math.round(20 * o.alto / 20), vNariz = Math.max(2, Math.round(Mh / 12)), vNariz2 = Mh / 6;
    var detCab = [
      { tipo: 'ojo', v: vOjo, t: (nOjo / 2 - sep / 2) / nOjo, mm: ojoMm },
      { tipo: 'ojo', v: vOjo, t: (nOjo / 2 + sep / 2) / nOjo, mm: ojoMm },
      { tipo: 'nariz', v: Math.round((vNariz + vNariz2) / 2), t: 0.5, mm: narizMm }
    ];
    piezas.push({ parte: 'cabeza', nombre: 'Cabeza con hocico', papel: 'cabeza-hocico', cantidad: 1, res: resCab, detalles: detCab,
      nota: 'Empieza por la punta del hocico (V1 a V' + mFin + ', ' + base.toLowerCase() + '). El inicio de cada vuelta (tu marcador) queda en el centro de abajo, bajo el mentón; la frente queda en la mitad de la vuelta. Rellena antes de cerrar.' });
    armado.push('Ojos de ' + ojoMm + ' mm entre V' + vOjo + ' y V' + (vOjo + 1) + ' de la cabeza, con ' + sep + ' pb de separación: el centro de la frente está entre el punto ' + (nOjo / 2) + ' y el ' + (nOjo / 2 + 1) + ' de la V' + vOjo + '; un ojo entre los puntos ' + (nOjo / 2 - sep / 2) + ' y ' + (nOjo / 2 - sep / 2 + 1) + ', el otro entre los puntos ' + (nOjo / 2 + sep / 2) + ' y ' + (nOjo / 2 + sep / 2 + 1) + '.');
    armado.push('Nariz (de seguridad o bordada) en la parte de arriba de la punta del hocico, entre V' + Math.max(2, Math.round(Mh / 12)) + ' y V' + (Mh / 6) + ', centrada con la frente. Boquita bordada debajo.');

    // ---------- CUERPO: el inicio de la vuelta queda en el centro de la espalda ----------
    var Bm = r6(60 * sW), Nk = Math.min(Bm - 6, r6(36 * sW)), cue = hasta(6, Bm, 6), dFin = cue.length;
    cue = cue.concat(veces(Bm, Math.max(2, Math.round(10 * sH))));
    var T = Math.max(4, Math.round(18 * sH)), D = (Bm - Nk) / 6, n = Bm, decs = {};
    for (var j = 0; j < D; j++) decs[Math.round((j + 0.5) * T / D)] = true;
    for (var k = 0; k < T; k++) { if (decs[k]) n -= 6; cue.push(n); }
    var inicioLomo = dFin + 3, cadaPinta = Math.max(2, Math.round(3 * sH)), filasPinta = {};
    if (o.pintas) for (var f = dFin + 5, q = 0; f < cue.length - 3; f += cadaPinta, q++) filasPinta[f] = PINTAS[q % PINTAS.length].map(function (d) { return d * Bm / 60; });
    function lomo(v, n) { if (!o.lomo || v < inicioLomo) return 0; return par(Math.min(0.38, 0.1 + 0.07 * (v - inicioLomo) / sH) * n); }
    function colorCuerpo(v, n, i) {
      var S2 = lomo(v, n);
      if (aInicio(n, i) < S2 / 2) return dos;
      var ds = (filasPinta[v] || []).filter(function (d) { var jj = ((Math.round(n / 2 + d - 0.5) % n) + n) % n; return aInicio(n, jj) >= S2 / 2 + 2; });
      return pintaEn(n, i, ds) ? dos : base;
    }
    var resCue = M.desdeCuentas({ nombre: 'Cuerpo', cuentas: cue, color: colorCuerpo, cerrada: false }, m);
    piezas.push({ parte: 'cuerpo', nombre: 'Cuerpo', papel: 'cuerpo', cantidad: 1, res: resCue,
      nota: 'Empieza por la base (donde se sienta). El inicio de cada vuelta queda en el centro de la espalda, donde va la cola; el pecho queda en la mitad de la vuelta. Rellena firme y deja hebra larga para coser la cabeza.' });
    var V = cue.length;

    // ---------- PATAS DELANTERAS ----------
    var P = r6(24 * sW), L = Math.min(P - 3, r3(18 * sW)), d1 = Math.max(1, Math.round((P - L) * 2 / 3)), d2 = P - L - d1;
    var pat = hasta(6, P, 6).concat(veces(P, Math.max(1, Math.round(3 * sH)))), vd = {};
    pat.push(P - d1); vd[pat.length] = { centro: 0.5, ancho: (2 * d1 + 2) / P };
    if (d2 > 0) { pat.push(L); vd[pat.length] = { centro: 0.5, ancho: (2 * d2 + 2) / (P - d1) }; }
    var largoPata = Math.max(pat.length + 4, Math.round(24 * sH));
    while (pat.length < largoPata) pat.push(L);
    var filasPata = {}; if (o.pintas) [0.45, 0.6, 0.75, 0.9].forEach(function (fr, x) { filasPata[Math.round(largoPata * fr)] = [[1], [-2], [2], [-1]][x]; });
    var resPat = M.desdeCuentas({ nombre: 'Pata delantera', cuentas: pat, ventanas: vd, color: function (v, n, i) { return pintaEn(n, i, filasPata[v] || []) ? dos : base; } }, m);
    var vU = P / 6, detPat = [-0.07, 0, 0.07].map(function (d) { return { tipo: 'una', v: Math.max(1, vU - 1), v2: vU + 1, t: 0.5 + d }; });
    piezas.push({ parte: 'patad', nombre: 'Patas delanteras', papel: 'patas-delanteras', cantidad: 2, res: resPat, detalles: detPat,
      nota: 'El frente de la patita es la mitad de la vuelta (donde están las disminuciones). Rellena el pie y casi toda la pata. Al final, aplana con las disminuciones hacia adelante y une los dos lados con ' + Math.floor(L / 2) + ' pb. Uñitas bordadas.' });

    // ---------- MUSLOS (patas traseras en bolita) ----------
    var Tq = r6(36 * sW), mus = hasta(6, Tq, 6).concat(veces(Tq, Math.max(2, Math.round(5 * sH)))).concat(hasta(Tq - 6, 6, -6));
    var fm = {}; if (o.pintas) { fm[Math.round(mus.length * 0.45)] = [-6 * Tq / 36]; fm[Math.round(mus.length * 0.62)] = [4 * Tq / 36]; }
    var resMus = M.desdeCuentas({ nombre: 'Muslo', cuentas: mus, color: function (v, n, i) { return pintaEn(n, i, fm[v] || []) ? dos : base; }, cerrada: true }, m);
    piezas.push({ parte: 'patat', nombre: 'Muslos (patas traseras)', papel: 'muslos', cantidad: 2, res: resMus, nota: 'Bolitas para los muslos. Rellena y cierra; deja hebra larga para coserlas a los lados.' });

    // ---------- OREJAS ----------
    var E = r6(24 * sW), ore;
    if (o.orejas === 'paradas') {
      ore = [6]; for (var x = 9; x < E; x += 3) ore.push(x); ore.push(E);
      ore = ore.concat(veces(E, Math.max(2, Math.round(4 * sH))));
    } else {
      ore = [6, 6]; for (var y = 12; y <= E; y += 6) { ore.push(y); ore.push(y); }
      ore = ore.concat(veces(E, Math.max(1, Math.round(3 * sH)))).concat(veces(r3(E * 0.875), 2)).concat(veces(r3(E * 0.75), Math.max(2, Math.round(4 * sH))));
    }
    var resOre = M.desdeCuentas({ nombre: 'Oreja', cuentas: ore, color: function () { return cOrejas; }, plana: true }, m);
    var ultO = ore[ore.length - 1];
    piezas.push({ parte: 'oreja', nombre: o.orejas === 'paradas' ? 'Orejas paradas' : 'Orejas caídas', papel: o.orejas === 'paradas' ? 'orejas-paradas' : 'orejas-caidas', cantidad: 2, res: resOre,
      nota: 'No se rellenan. Al terminar, aplana y une los dos lados con ' + Math.floor(ultO / 2) + ' pb. Deja hebra larga para coser.' });

    // ---------- COLA ----------
    var tc = r3(12 * sW), col = [6]; for (var z = 9; z < tc; z += 3) col.push(z); col.push(tc);
    col = col.concat(veces(tc, Math.max(3, Math.round(12 * sH))));
    var resCol = M.desdeCuentas({ nombre: 'Cola', cuentas: col, color: function () { return cCola; } }, m);
    piezas.push({ parte: 'cola', nombre: 'Cola', papel: 'cola', cantidad: 1, res: resCol, nota: 'No la rellenes. Aplana y une con ' + Math.floor(tc / 2) + ' pb; deja hebra para coser.' });

    var o1 = fFin + Math.round(3 * sH), o2 = fFin + Math.round(7 * sH);
    armado.push('Orejas a los lados de la cabeza, entre V' + o1 + ' y V' + o2 + (o.cara ? ', sobre el color de la cara.' : '.'));
    armado.push('Cabeza al cuerpo: el mentón sobre el pecho y la nuca sobre la espalda (columna del marcador).');
    armado.push('Patas delanteras arriba, a los lados del pecho, entre V' + Math.round(V * 0.74) + ' y V' + Math.round(V * 0.84) + ' del cuerpo, con unos ' + par(10 * sW) + ' pb de separación; bajan derechas hasta el piso con la patita hacia adelante.');
    armado.push('Muslos a los lados del cuerpo, abajo, entre V' + Math.max(2, Math.round(V * 0.16)) + ' y V' + Math.round(V * 0.42) + '.');
    armado.push('Cola en el centro de la espalda (columna del marcador), entre V' + Math.round(V * 0.21) + ' y V' + Math.round(V * 0.26) + '.');
    return { piezas: piezas, armado: armado, ojoMm: ojoMm };
  }

  var exp = { perritoSentado: perritoSentado };
  if (typeof module !== 'undefined' && module.exports) module.exports = exp; else raiz.LRPlantillas = exp;
})(this);
