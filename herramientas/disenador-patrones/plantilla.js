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
  var PINTAS = [[-10, 2, 10], [-6, 6], [-12, 0, 8], [-7, 5], [-8, 2], [-5, 5], [-3, 5]]; // pintitas del cuerpo de la versión 3 (20 cm)
  var OJOS = [6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24];

  function perritoSentado(o, m) {
    var w = 4 / m.pb4, h = 4 / m.v4, sW = (o.alto / 20) * (0.4 / w), sH = (o.alto / 20) * (0.4 / h);
    var base = o.base, dos = o.dos, piezas = [], armado = [];
    var cOrejas = o.orejasColor === 'base' ? base : dos, cCola = o.colaColor === 'dos' || !o.colaColor ? dos : base;

    // ---------- CABEZA: empieza en la punta del hocico; el inicio de la vuelta queda bajo el mentón ----------
    // especie: perro (por defecto), gato, oso o conejo. Cambia el ancho del hocico, las orejas y la cola.
    var esp = o.especie || 'perro', anchoHocico = { perro: 36, gato: 30, oso: 34, conejo: 30 }[esp] || 36;
    var Mh = r6(anchoHocico * sW), Hm = Math.max(r6(72 * sW), Mh + 12);
    // 'plano' (29-dic-2026, Jennifer: «con hocico se ve raro»): carita redonda sin hocico, con nariz, boca y bigotes bordados. En el gato, además, cabeza más grande, cuello más corto, orejas más altas y cola curva; en el conejo, lo mismo de la cabeza y el cuello, y orejas más juntas, redondeadas y derechas. Los demás hocicos quedan como estaban.
    var plano = o.hocico === 'plano', gp = plano && esp === 'gato', rp = plano && esp === 'conejo', pul = gp || rp; if (pul) Hm = Math.max(36, r6(80 * sW)); if (plano) Mh = r6(Hm * 0.36);
    var largo = { muycorto: 1, corto: 3, medio: 6, largo: 9 }[o.hocico] || 6, Lm = Math.max(1, Math.round(largo * sH));
    var cab = hasta(6, Mh, 6).concat(veces(Mh, plano ? 0 : Lm));
    var mFin = cab.length, F = (Hm - Mh) / 6;
    cab = cab.concat(hasta(Mh + 6, Hm, 6)); var fFin = cab.length;
    var S = Math.max(2, Math.round((plano ? 9 : 10) * sH));
    cab = cab.concat(veces(Hm, S)); var sFin = cab.length;
    cab = cab.concat(hasta(Hm - 6, 6, -6));
    var vOjo = plano ? Math.round(fFin * 0.52) : mFin + 3, ventanas = {}; if (!plano) for (var v = mFin + 1; v <= fFin; v++) ventanas[v] = { centro: 0.5, ancho: 0.6 };
    // marcas (28-dic-2026): 'mascara' (hocico), 'rayas', 'botas' (paticas), 'pecho', 'media' (parte de atrás), 'hombros' y 'brazos', 'parches' (los dos ojos), 'parche' (un ojo). Sin marcas todo queda como antes
    var marca = function (x) { return (o.marcas || '').split(' ').indexOf(x) >= 0; };
    function marcaCabeza(v, n, i) {
      var am = aMitad(n, i), lado = i + 0.5 - n / 2, s0 = par(12 * sW) / 2;
      if (marca('mascara') && v <= (gp ? vOjo + Math.round(1.6 * sH) : mFin + 1)) return true;
      if (marca('botas') && v <= mFin) return true;
      if ((marca('parches') || (marca('parche') && lado > 0)) && v >= mFin + 1 && v <= mFin + Math.round(6 * sH) && Math.pow((Math.abs(lado) - s0 * 1.12) / (3.6 * sW), 2) + Math.pow((v - mFin - 3) / (3.6 * sH), 2) < 1) return true;
      if (gp && marca('rayas') && v <= fFin) return v > Math.round(fFin * 0.62) && (am < 1 || Math.abs(am - Math.max(3, 5 * sW)) < 1); // tres rayitas en la frente
      return marca('rayas') && v > fFin && v < sFin + 4 * sH && (v - fFin) % Math.max(3, Math.round(4 * sH)) < Math.max(1, Math.round(1.6 * sH)) && am < n * 0.22;
    }
    function colorCabeza(v, n, i) {
      if (marcaCabeza(v, n, i)) return dos;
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
    var nOjo = cab[vOjo - 1], sep = plano ? par(nOjo * 0.36) : par(12 * sW);
    var ojoMm = OJOS.reduce(function (a, b) { return Math.abs(b - 14 * o.alto / 20) < Math.abs(a - 14 * o.alto / 20) ? b : a; });
    var narizMm = Math.round(20 * o.alto / 20), vNariz = Math.max(2, Math.round(Mh / 12)), vNariz2 = Mh / 6;
    var detCab = [
      { tipo: 'ojo', v: vOjo, t: (nOjo / 2 - sep / 2) / nOjo, mm: ojoMm },
      { tipo: 'ojo', v: vOjo, t: (nOjo / 2 + sep / 2) / nOjo, mm: ojoMm },
      { tipo: 'nariz', v: Math.round((vNariz + vNariz2) / 2), t: 0.5, mm: narizMm }
    ];
    // Bordados para el 3D: boquita en «w» debajo de la nariz y cachetes rosados junto a los ojos.
    var vN = Math.round((vNariz + vNariz2) / 2), sB = o.alto / 20;
    detCab.push({ tipo: 'boca', w: 0.08 * sB, puntos: [[vN - 0.6, 0.5], [0.9, 0.5], [0.5, 0.25], [0.9, 0]] });
    detCab.push({ tipo: 'boca', w: 0.08 * sB, puntos: [[0.9, 0], [1.6, -0.1], [2.1, -0.18]] });
    detCab.push({ tipo: 'boca', w: 0.08 * sB, puntos: [[0.9, 0], [1.6, 0.1], [2.1, 0.18]] });
    [-1, 1].forEach(function (k) { detCab.push({ tipo: 'rubor', v: vOjo - 1.5, t: 0.5 + k * (sep / 2 / nOjo + 0.07), r: 0.8 * sB }); });
    if (plano) detCab = caritaPlana();
    // La punta del tejido es el centro de la cara: x (a los lados) e y (hacia arriba) van en vueltas desde ese centro
    function caritaPlana() {
      var u = fFin / 10, en = function (x, y) { return [Math.hypot(x, y) * u, 0.5 + Math.atan2(x, y) / (2 * Math.PI)]; }, d = [], tO = sep / 2 / nOjo, k, q;
      var hilo = function (l, w, color, sale) { d.push({ tipo: 'boca', w: w * sB, color: color, sale: sale || 0.05, puntos: l.map(function (z) { return en(z[0], z[1]); }) }); };
      [-1, 1].forEach(function (z) { d.push({ tipo: 'ojo', v: vOjo, t: 0.5 + z * tO, mm: ojoMm, hundido: true }); });
      for (k = 0; k <= 8; k++) { q = 1.15 * (1 - k / 8 * 0.85); hilo([[-q, 1.5 - k * 0.17], [0, 1.52 - k * 0.17], [q, 1.5 - k * 0.17]], 0.2, 'nariz', 0.08); } // nariz en triángulo
      hilo([[0, 0.15], [0, -0.3], [0, -0.75]], 0.12, 'contraste');
      [-1, 1].forEach(function (z) {
        hilo([[0, -0.75], [z * 0.45, -1.2], [z * 1.05, -1.25], [z * 1.5, -0.8]], 0.12, 'contraste');
        if (esp === 'gato') [[0.35, 0.75], [-0.55, -0.6]].forEach(function (b) { hilo([[z * 3.6, b[0]], [z * 5, (b[0] + b[1]) / 2 + 0.05], [z * 6.4, b[1]]], 0.09, 'contraste'); });
        var r = en(z * 4.4, -1.9); d.push({ tipo: 'rubor', v: r[0], t: r[1], r: 0.7 * sB });
      });
      return d;
    }
    if (plano) piezas.push({ parte: 'cabeza', nombre: 'Cabeza', papel: 'cabeza-hocico', cantidad: 1, res: resCab, detalles: detCab,
      nota: 'Empieza por el centro de la cara, donde va la nariz. El inicio de cada vuelta (tu marcador) queda en el centro de abajo, bajo el mentón; la frente queda en la mitad de la vuelta. Pon los ojos antes de rellenar y borda la cara antes de cerrar.' });
    else piezas.push({ parte: 'cabeza', nombre: 'Cabeza con hocico', papel: 'cabeza-hocico', cantidad: 1, res: resCab, detalles: detCab,
      nota: 'Empieza por la punta del hocico (V1 a V' + mFin + ', ' + base.toLowerCase() + '). El inicio de cada vuelta (tu marcador) queda en el centro de abajo, bajo el mentón; la frente queda en la mitad de la vuelta. Rellena antes de cerrar.' });
    armado.push('Ojos de ' + ojoMm + ' mm entre V' + vOjo + ' y V' + (vOjo + 1) + ' de la cabeza, con ' + sep + ' pb de separación: el centro de la frente está entre el punto ' + (nOjo / 2) + ' y el ' + (nOjo / 2 + 1) + ' de la V' + vOjo + '; un ojo entre los puntos ' + (nOjo / 2 - sep / 2) + ' y ' + (nOjo / 2 - sep / 2 + 1) + ', el otro entre los puntos ' + (nOjo / 2 + sep / 2) + ' y ' + (nOjo / 2 + sep / 2 + 1) + '.');
    if (plano) armado.push('Nariz bordada en triángulo rosado (más oscuro si el tejido ya es rosado), justo encima del anillo mágico (V1 y V2), con la punta hacia abajo. Debajo, una puntada recta y la boquita en «w».' + (esp === 'gato' ? ' Borda dos bigotes a cada lado, a la altura de la nariz, desde V' + Math.round(fFin * 0.36) + ' hasta V' + Math.round(fFin * 0.64) + '.' : ''));
    else armado.push('Nariz (de seguridad o bordada) en la parte de arriba de la punta del hocico, entre V' + Math.max(2, Math.round(Mh / 12)) + ' y V' + (Mh / 6) + ', centrada con la frente. Boquita bordada debajo.');

    // ---------- CUERPO: el inicio de la vuelta queda en el centro de la espalda ----------
    var Bm = r6(60 * sW), Nk = Math.min(Bm - 6, r6(36 * sW)), cue = hasta(6, Bm, 6), dFin = cue.length;
    cue = cue.concat(veces(Bm, Math.max(2, Math.round(10 * sH))));
    var T = Math.max(4, Math.round((pul ? 11 : 18) * sH)), D = (Bm - Nk) / 6, n = Bm, decs = {};
    var pasoD = Math.max(2, Math.floor(T / (D + 0.5))); for (var j = 0; j < D; j++) decs[1 + j * pasoD] = true; // como la versión 3: V22, V26, V30 y V34 a 20 cm
    for (var k = 0; k < T; k++) { if (decs[k]) n -= 6; cue.push(n); }
    var inicioLomo = dFin + 3, cadaPinta = Math.max(2, Math.round(3 * sH)), filasPinta = {};
    if (o.pintas) for (var f = dFin + 5, q = 0; f < cue.length - 3; f += cadaPinta, q++) filasPinta[f] = PINTAS[q % PINTAS.length].map(function (d) { return d * Bm / 60; });
    function lomo(v, n) { if (!o.lomo || v < inicioLomo) return 0; return par(Math.min(0.38, 0.1 + 0.07 * (v - inicioLomo) / sH) * n); }
    function colorCuerpo(v, n, i) {
      if (marca('pecho') && v > dFin - 2 && aMitad(n, i) < n * 0.15) return dos;
      if (marca('media') && v <= dFin + Math.round(5 * sH)) return dos;
      if (marca('hombros') && v > cue.length - Math.round(9 * sH)) return dos;
      if (marca('rayas') && v > dFin && (v - dFin) % Math.max(3, Math.round(5 * sH)) < Math.max(1, Math.round(1.6 * sH)) && aMitad(n, i) > n * 0.17) return dos;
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
    pat.push(P - d1); vd[pat.length] = { centro: 0.5, ancho: 2 * d1 / P }; // disminuciones juntas al frente: «8 pb, 4 dism, 8 pb»
    if (d2 > 0) { pat.push(L); vd[pat.length] = { centro: 0.5, ancho: 2 * d2 / (P - d1) }; }
    var largoPata = Math.max(pat.length + 4, Math.round((pul ? 20 : 24) * sH));
    while (pat.length < largoPata) pat.push(L);
    var filasPata = {}, iniP = Math.round(largoPata * 0.46), pasoP = Math.max(2, Math.round(largoPata / 6));
    if (o.pintas) [[1], [-3], [1], [-1]].forEach(function (d, x) { var f = iniP + x * pasoP; if (f <= largoPata) filasPata[f] = d; }); // como la versión 3: V11, V15, V19 y V23
    var resPat = M.desdeCuentas({ nombre: 'Pata delantera', cuentas: pat, ventanas: vd, color: function (v, n, i) { return pintaEn(n, i, filasPata[v] || []) || (marca('botas') && v <= largoPata * 0.36) || marca('brazos') ? dos : base; } }, m);
    var vU = P / 6, detPat = [-0.07, 0, 0.07].map(function (d) { return { tipo: 'una', v: Math.max(1, vU - 1), v2: vU + 1, t: 0.5 + d }; });
    detPat.push({ tipo: 'aplanar' }); // arriba se aplana y se une con pb: en el 3D queda cerrada
    piezas.push({ parte: 'patad', nombre: 'Patas delanteras', papel: 'patas-delanteras', cantidad: 2, res: resPat, detalles: detPat,
      nota: 'El frente de la patita es la mitad de la vuelta (donde están las disminuciones). Rellena el pie y casi toda la pata. Al final, aplana con las disminuciones hacia adelante y une los dos lados con ' + Math.floor(L / 2) + ' pb. Uñitas bordadas.' });

    // ---------- PATAS TRASERAS (perrito 3.14): pie y tobillo; el marcador queda en la planta y las disminuciones arriba, en el empeine ----------
    var Tq = Math.max(12, r6(36 * sW)), Tt = Math.min(Tq - 6, r6(24 * sW)), tra = hasta(6, Tq, 6).concat(veces(Tq, Math.max(1, Math.round(4 * sH)))), vt = {};
    var finPie = tra.length;
    for (var nt = Tq; nt > Tt; nt -= 6) { tra.push(nt - 6); vt[tra.length] = { centro: 0.5, ancho: (nt - 6 === Tt ? 12 : 18) / nt }; }
    tra = tra.concat(veces(Tt, Math.max(2, Math.round(4 * sH))));
    var fm = {}; if (o.pintas) { fm[Math.round(finPie * 0.7)] = [-6 * Tq / 36]; fm[Math.max(finPie + 2, tra.length - Math.round(2 * sH))] = [5 * Tt / 24]; }
    var resTra = M.desdeCuentas({ nombre: 'Pata trasera', cuentas: tra, ventanas: vt, color: function (v, n, i) { return pintaEn(n, i, fm[v] || []) || (marca('botas') && v <= finPie + 1) || marca('brazos') ? dos : base; } }, m);
    var vT = Tq / 6, detTra = [-1, 0, 1].map(function (d) { return { tipo: 'ceja', w: 0.1 * o.alto / 20, color: '#2b2729', puntos: [0.35, 0.5, 0.65, 0.8].map(function (f) { return [f * vT, 0.5 + d * (0.16 - 0.1 * f)]; }) }; });
    detTra.push({ tipo: 'pie' });
    piezas.push({ parte: 'patat', nombre: 'Patas traseras', papel: 'muslos', cantidad: 2, res: resTra, detalles: detTra,
      nota: 'Empieza por la punta del pie. El marcador queda abajo, en la planta; las disminuciones quedan juntas arriba, en el empeine. Rellena firme el pie y un poco menos el tobillo. No la cierres: deja abierta la última vuelta y una hebra larga para coser. Al final borda 3 uñitas en la punta.' });

    // ---------- OREJAS ----------
    var E = r6(24 * sW), ore, tipoO = o.orejas || 'caidas';
    var NOMBRE_O = { caidas: 'Orejas caídas', paradas: 'Orejas paradas', gato: 'Orejas de gato', redondas: 'Orejas redondas', largas: 'Orejas largas', cortas: 'Orejas cortas', lacias: 'Orejas largas caídas' };
    var PAPEL_O = { caidas: 'orejas-caidas', paradas: 'orejas-paradas', gato: 'orejas-paradas', redondas: 'orejas-redondas', largas: 'orejas-paradas', cortas: 'orejas-paradas', lacias: 'orejas-caidas' };
    if (tipoO === 'paradas') {
      ore = [6]; for (var x = 9; x < E; x += 3) ore.push(x); ore.push(E);
      ore = ore.concat(veces(E, Math.max(2, Math.round(4 * sH))));
    } else if (tipoO === 'gato') { // triángulo pequeño
      var Eg = r6((gp ? 26 : 18) * sW); ore = [6]; for (var xg = 9; xg < Eg; xg += 3) ore.push(xg); ore.push(Eg);
      ore = ore.concat(veces(Eg, Math.max(1, Math.round((gp ? 1 : 2) * sH))));
    } else if (tipoO === 'redondas') { // medio círculo
      var Er = r6(24 * sW); ore = hasta(6, Er, 6).concat(veces(Er, Math.max(1, Math.round(2 * sH))));
    } else if (tipoO === 'cortas') { // conejo enano: orejitas cortas y redondas
      var Ec = r3(18 * sW); ore = [6]; for (var xc = 9; xc <= Ec; xc += 3) ore.push(xc);
      ore = ore.concat(veces(Ec, Math.max(3, Math.round(7 * sH)))).concat([r3(Ec * 0.84)]);
    } else if (tipoO === 'lacias') { // conejo de orejas caídas: anchas abajo, largas y angostas arriba
      var Ea = Math.max(rp ? 18 : 12, r6((rp ? 26 : 30) * sW)), Ed = Math.min(Ea - 6, Math.max(12, r6(18 * sW)));
      ore = hasta(6, Ea, 6).concat(veces(Ea, Math.max(3, Math.round((rp ? 15 : 9) * sH))));
      for (var na = Ea - 6; na >= Ed; na -= 6) ore = ore.concat(veces(na, Math.max(1, Math.round(4 * sH))));
    } else if (tipoO === 'largas') { // conejo: largas y angostas
      var El = r3(18 * sW); ore = [6]; for (var xl = 9; xl <= El; xl += 3) ore.push(xl);
      ore = ore.concat(veces(El, Math.max(6, Math.round(16 * sH)))).concat([r3(El * 0.84), r3(El * 0.67)]);
    } else {
      // perrito 3.14: ancha en la mitad, angosta arriba (donde se cose) y redonda abajo
      var Eo = Math.max(12, r6(42 * sW)), Eb = Math.min(Eo - 6, Math.max(12, r6(18 * sW))), rep = Math.max(1, Math.round(2 * sH / sW));
      ore = hasta(6, Eo - 6, 6).concat([Eo - 6, Eo]).concat(veces(Eo, Math.max(1, Math.round(5 * sH))));
      for (var no = Eo - 6; no >= Eb; no -= 6) ore = ore.concat(veces(no, rep));
    }
    // osos (31-dic-2026, Jennifer: «los ositos tienen las orejas muy juntas»): cada oreja va a unos 45° del centro de arriba; el 3D usa el mismo punto que dice el patrón
    var rO = esp === 'oso' && tipoO === 'redondas' ? Math.round(Hm * 45 / 360) : 0;
    var resOre = M.desdeCuentas({ nombre: 'Oreja', cuentas: ore, color: function () { return cOrejas; }, plana: true }, m);
    var ultO = ore[ore.length - 1];
    piezas.push({ parte: 'oreja', nombre: NOMBRE_O[tipoO] || 'Orejas', papel: PAPEL_O[tipoO] || 'orejas-caidas', cantidad: 2, res: resOre,
      detalles: gp && tipoO === 'gato' ? [{ tipo: 'juntas' }] : rp && /^(largas|cortas)$/.test(tipoO) ? [{ tipo: 'ovalada' }, { tipo: 'altas' }] : tipoO === 'redondas' ? [{ tipo: 'redonda' }].concat(rO ? [{ tipo: 'separadas', grados: 360 * rO / Hm }] : []) : PAPEL_O[tipoO] === 'orejas-caidas' ? [{ tipo: 'ovalada' }].concat(rp ? [{ tipo: 'arriba' }] : []) : undefined,
      nota: 'No se rellenan. Al terminar, aplana y une los dos lados con ' + Math.floor(ultO / 2) + ' pb. ' + (PAPEL_O[tipoO] === 'orejas-caidas' ? 'Dobla ese borde por la mitad y asegúralo con una puntada: así cae con forma. ' : '') + 'Deja hebra larga para coser.' });

    // ---------- COLA ----------
    var tipoC = o.cola || { gato: 'larga', oso: 'bolita', conejo: 'bolita' }[esp] || 'normal';
    if (tipoC === 'bolita') {
      var Bc = r6(Math.max(12, (esp === 'conejo' ? 24 : 18) * sW)), colB = hasta(6, Bc, 6).concat(veces(Bc, Math.max(1, Math.round(2 * sH)))).concat(hasta(Bc - 6, 6, -6));
      var resColB = M.desdeCuentas({ nombre: 'Cola', cuentas: colB, color: function () { return cCola; }, cerrada: true }, m);
      piezas.push({ parte: 'cola', nombre: 'Cola (bolita)', papel: 'cola-bolita', cantidad: 1, res: resColB, nota: 'Bolita: rellena un poquito y cierra. Se cose atrás, abajo.' });
    } else if (tipoC === 'esponjosa') { // gato de pelo largo: gordita y rellena
      var Te = Math.max(12, r3(21 * sW)), te = Math.max(9, r3(12 * sW)), colE = [6]; for (var ze = 9; ze <= Te; ze += 3) colE.push(ze); colE = colE.concat(veces(Te, Math.max(3, Math.round(11 * sH)))); for (ze = Te - 3; ze >= te; ze -= 3) colE.push(ze); colE = colE.concat(veces(te, Math.max(1, Math.round(2 * sH))));
      piezas.push({ parte: 'cola', nombre: 'Cola esponjosa', papel: 'cola', cantidad: 1, res: M.desdeCuentas({ nombre: 'Cola', cuentas: colE, color: function () { return cCola; } }, m), detalles: [{ tipo: 'sube' }], nota: 'Empieza por la punta. Rellénala suave, aplana y une con ' + Math.floor(te / 2) + ' pb. Para que se vea peluda, cepíllala un poquito.' });
    } else {
      var tc = r3((tipoC === 'larga' && !gp ? 9 : 12) * sW), col = [6]; for (var z = 9; z < tc; z += 3) col.push(z); col.push(tc);
      var punta = o.colaColor === 'punta' ? Math.max(2, Math.round(4 * sH)) : 0, colN = tipoC !== 'larga' || gp; // color de manchas solo en la punta
      if (colN) { var yaC = col.length; col = col.concat(veces(tc, Math.max(3, Math.round(21 * sH) - yaC))).concat([tc * 2 / 3]); } // perrito 3.14: más larga y recogida al final
      else col = col.concat(veces(tc, Math.max(3, Math.round(22 * sH))));
      var resCol = M.desdeCuentas({ nombre: 'Cola', cuentas: col, color: function (v) { return punta ? (v <= punta ? dos : base) : marca('rayas') ? (v % Math.max(3, Math.round(4 * sH)) < Math.max(1, Math.round(1.6 * sH)) ? dos : base) : cCola; } }, m), ultC = col[col.length - 1];
      piezas.push({ parte: 'cola', nombre: tipoC === 'larga' ? 'Cola larga' : 'Cola', papel: 'cola', cantidad: 1, res: resCol, detalles: colN ? [{ tipo: 'sube' }] : undefined, nota: 'Empieza por la punta. ' + (colN ? 'Rellénala muy poquito.' : 'No la rellenes.') + ' Aplana y une con ' + Math.floor(ultC / 2) + ' pb; deja hebra para coser.' });
    }

    var o1 = fFin + Math.round(3 * sH), o2 = fFin + Math.round(7 * sH);
    if (PAPEL_O[tipoO] === 'orejas-caidas') { o1 = fFin + Math.round(2 * sH); o2 = fFin + Math.round(6 * sH); var dO = Math.round((rp ? 5 : 10) * Hm / 72); }
    var jO = rp && !dO && /^(largas|cortas)$/.test(tipoO) ? Math.round(4 * Hm / 60) : 0; // conejo: juntas, casi arriba
    armado.push((jO ? 'Orejas arriba de la cabeza, juntas y derechas (en una vuelta de ' + Hm + ' puntos, una centrada entre los puntos ' + (Hm / 2 - jO) + ' y ' + (Hm / 2 - jO + 1) + ' y la otra entre los puntos ' + (Hm / 2 + jO) + ' y ' + (Hm / 2 + jO + 1) + ')' : dO ? 'Orejas caídas a los lados de la cabeza (en una vuelta de ' + Hm + ' puntos, una centrada entre los puntos ' + (Hm / 2 - dO) + ' y ' + (Hm / 2 - dO + 1) + ' y la otra entre los puntos ' + (Hm / 2 + dO) + ' y ' + (Hm / 2 + dO + 1) + ')' : rO ? 'Orejas arriba, a los lados de la cabeza y bien separadas (en una vuelta de ' + Hm + ' puntos, una centrada entre los puntos ' + (Hm / 2 - rO) + ' y ' + (Hm / 2 - rO + 1) + ' y la otra entre los puntos ' + (Hm / 2 + rO) + ' y ' + (Hm / 2 + rO + 1) + '; entre las dos quedan unos ' + (2 * rO - Math.floor(ultO / 2)) + ' puntos libres), con la base un poquito curva' : 'Orejas a los lados de la cabeza') + ', entre V' + o1 + ' y V' + o2 + (o.cara ? ', sobre el color de la cara.' : '.'));
    armado.push('Cabeza al cuerpo: el mentón sobre el pecho y la nuca sobre la espalda (columna del marcador).');
    // la pata se cose a la altura que alcanza: de 0,9 de su largo (un poco inclinada) a su largo completo (30-dic-2026: antes salía de la altura del cuerpo y en el aire en casi todos los tamaños)
    var subeC = subida(cue, m), largoP = subida(pat, m).pop(), llega = function (cm) { for (var i = 0; i < V - 1; i++) if (subeC[i] >= cm) return i + 1; return V - 1; }, pb2 = llega(largoP), pa2 = Math.min(llega(largoP * 0.9), pb2 - 1);
    armado.push('Patas delanteras a los lados del pecho, entre V' + pa2 + ' y V' + pb2 + ' del cuerpo, con unos ' + par(10 * sW) + ' pb de separación; bajan derechas hasta el piso con la patita hacia adelante.');
    var dT = Math.round(13 * Bm / 60);
    armado.push('Patas traseras a los lados del cuerpo, abajo, con el pie en diagonal hacia adelante y hacia afuera y las disminuciones hacia arriba. Cose el borde abierto, como un círculo, entre V' + Math.max(2, Math.round(V * 0.18)) + ' y V' + Math.round(V * 0.37) + ' del cuerpo: en una vuelta de ' + Bm + ' puntos, una centrada entre los puntos ' + (Bm / 2 - dT) + ' y ' + (Bm / 2 - dT + 1) + ' y la otra entre los puntos ' + (Bm / 2 + dT) + ' y ' + (Bm / 2 + dT + 1) + '. Préndelas con alfileres y prueba que se siente derecho antes de coser.');
    armado.push('Cola en el centro de la espalda (columna del marcador), entre V' + Math.round(V * 0.21) + ' y V' + Math.round(V * 0.26) + '.');
    return { piezas: piezas, armado: armado, ojoMm: ojoMm };
  }


  // a qué altura (cm) queda cada vuelta de una pieza parada en la mesa: lo que no se va en ensanchar o recoger, sube
  function subida(ns, m) { var w = 4 / m.pb4, h = 4 / m.v4, y = 0, r = 0; return ns.map(function (n) { var R = n * w / (2 * Math.PI), d = Math.abs(R - r); r = R; y += Math.sqrt(Math.max(h * h * 0.015, h * h - d * d)); return y; }); }

  /* «Persona de pie de Lana Rosa». Proporciones de los muñecos de la página
     (img/inicio/tejer-persona.webp y tejer-pareja.webp): cabeza ~36 % del alto, torso ~27 %,
     piernas con zapatos ~38 %; ancho del torso ~0,75 de la cabeza; ojos grandes en la mitad de abajo
     de la cara, bien separados. Base: 20 cm con muestra de 25 × 25 en 10 cm.
     o: { alto, piel, pelo, camisa, abajo, zapatos (etiquetas de color), peinado:'corto'|'largo',
          manga:'corta'|'larga', ropa:'pantalon'|'falda'|'vestido' } */
  function personaDePie(o, m) {
    var w = 4 / m.pb4, h = 4 / m.v4, sW = (o.alto / 20) * (0.4 / w), sH = (o.alto / 20) * (0.4 / h);
    var piezas = [], armado = [], vestido = o.ropa === 'vestido';

    // ---------- CABEZA: empieza arriba (coronilla); el inicio de la vuelta queda atrás, en la nuca ----------
    var Hd = r6(54 * sW), cab = hasta(6, Hd, 6), tope = cab.length;
    cab = cab.concat(veces(Hd, Math.max(3, Math.round(8 * sH)))); var rectas = cab.length;
    cab = cab.concat(hasta(Hd - 6, 6, -6));
    var V = cab.length, pelo = o.pelo, piel = o.piel, largo = o.peinado === 'largo';
    var finPeloCorto = Math.round(rectas + (V - rectas) * 0.35);
    function colorCabeza(v, n, i) {
      if (v <= Math.max(2, tope - 2)) return pelo;                       // coronilla
      var t = (i + 0.5) / n, atras = Math.min(t, 1 - t);                 // 0 = nuca, 0,5 = cara
      var cubre;                                                         // cuánto de la vuelta es pelo, desde la nuca
      if (v <= tope) cubre = 0.42;                                       // frente y patillas
      else if (largo) cubre = 0.3;
      else if (v <= finPeloCorto) cubre = 0.3 - 0.18 * (v - tope) / Math.max(1, finPeloCorto - tope);
      else cubre = 0;
      return atras < cubre ? pelo : piel;
    }
    var resCab = M.desdeCuentas({ nombre: 'Cabeza', cuentas: cab, color: colorCabeza, cerrada: true }, m);
    var vOjo = Math.round(rectas - 1), nOjo = cab[vOjo - 1], sep = par(nOjo * 0.2);
    var ojoMm = OJOS.reduce(function (a, b) { var obj = 12 * o.alto / 20; return Math.abs(b - obj) < Math.abs(a - obj) ? b : a; });
    piezas.push({ parte: 'cabeza', nombre: 'Cabeza', papel: 'cabeza-persona', cantidad: 1, res: resCab,
      detalles: (function () {
        var tO = sep / 2 / nOjo, sB = o.alto / 20, d = [{ tipo: 'ojo', v: vOjo, t: 0.5 - tO, mm: ojoMm }, { tipo: 'ojo', v: vOjo, t: 0.5 + tO, mm: ojoMm }];
        // Bordados para el 3D: cejas finas, sonrisa y cachetes rosados (en el muñeco se bordan).
        [-1, 1].forEach(function (k) {
          var c = 0.5 + k * tO;
          var cc = c - k * 0.012;
          d.push({ tipo: 'ceja', w: 0.12 * sB, color: '#4a3328', puntos: [[vOjo - 2.1, cc - 0.034], [vOjo - 2.6, cc - 0.012], [vOjo - 2.6, cc + 0.012], [vOjo - 2.2, cc + 0.034]] });
          d.push({ tipo: 'rubor', v: vOjo + 1.8, t: c + k * 0.015, r: 0.65 * sB });
        });
        // Mechones: líneas suaves de sombra que bajan desde la coronilla (el pelo se ve peinado).
        [0.06, 0.16, 0.26, 0.34, 0.66, 0.74, 0.84, 0.94].forEach(function (t) {
          var fin = Math.abs(t - 0.5) < 0.2 ? tope + 0.5 : (largo ? V - 1 : finPeloCorto - 0.5), curva = (t < 0.5 ? -1 : 1) * 0.02;
          d.push({ tipo: 'ceja', sombra: true, w: 0.11 * sB, puntos: [0, 0.2, 0.4, 0.6, 0.8, 1].map(function (u) { return [1.2 + (fin - 1.2) * u, t - curva + 2 * curva * u * u]; }) });
        });
        d.push({ tipo: 'boca', w: 0.085 * sB, color: '#7a3346', puntos: [[vOjo + 2.5, 0.455], [vOjo + 3.2, 0.475], [vOjo + 3.4, 0.5], [vOjo + 3.2, 0.525], [vOjo + 2.5, 0.545]] });
        return d;
      })(),
      nota: 'Empieza por la coronilla. El inicio de cada vuelta (tu marcador) queda atrás, en la nuca; la cara queda en la mitad de la vuelta. Pon los ojos antes de rellenar y cierra.' });
    armado.push('Ojos de ' + ojoMm + ' mm entre V' + vOjo + ' y V' + (vOjo + 1) + ' de la cabeza, con ' + sep + ' pb de separación: la cara está entre el punto ' + (nOjo / 2) + ' y el ' + (nOjo / 2 + 1) + '; un ojo entre los puntos ' + (nOjo / 2 - sep / 2) + ' y ' + (nOjo / 2 - sep / 2 + 1) + ', el otro entre los puntos ' + (nOjo / 2 + sep / 2) + ' y ' + (nOjo / 2 + sep / 2 + 1) + '.');
    armado.push('Cejas, boca y nariz bordadas; si quieres, un toque de rubor rosado bajo los ojos.');

    // ---------- OREJAS (piel), solo con pelo corto ----------
    if (!largo) {
      var ore = [6, 9, 9, 9];
      var resOre = M.desdeCuentas({ nombre: 'Oreja', cuentas: ore, color: function () { return piel; }, plana: true }, m);
      piezas.push({ parte: 'oreja', nombre: 'Orejas', papel: 'orejas-persona', cantidad: 2, res: resOre, nota: 'Pequeñas, sin rellenar. Aplana y cose a los lados de la cabeza, a la altura de los ojos.' });
    } else {
      // ---------- MELENA (pelo largo): pieza plana que cae detrás de la cabeza ----------
      var Wm = r6(36 * sW), mel = [6, 12, 18, 24]; for (var x = 30; x <= Wm; x += 6) mel.push(x);
      mel = mel.concat(veces(Wm, Math.max(4, Math.round(16 * sH))));
      var resMel = M.desdeCuentas({ nombre: 'Melena', cuentas: mel, color: function () { return pelo; }, plana: true }, m);
      piezas.push({ parte: 'melena', nombre: 'Melena', papel: 'melena', cantidad: 1, res: resMel,
        detalles: [0.08, 0.2, 0.32, 0.44, 0.56, 0.68, 0.8, 0.92].map(function (t, k) { var nV = resMel.vueltas.length; return { tipo: 'ceja', sombra: true, w: 0.11 * o.alto / 20, puntos: [0, 0.2, 0.4, 0.6, 0.8, 1].map(function (u) { return [1 + (nV - 1.3) * u, t + (k % 2 ? 0.012 : -0.012) * Math.sin(Math.PI * u)]; }) }; }), nota: 'Pieza plana, sin rellenar: se cose en la parte de atrás de la cabeza desde la coronilla y cae hasta los hombros. Puedes agregar rizos o mechones encima.' });
    }

    // ---------- TORSO: empieza en la cadera; el inicio de la vuelta queda atrás ----------
    var Tb = r6(42 * sW), Nk = Math.max(12, r6(18 * sW)), tor = hasta(6, Tb, 6), base = tor.length;
    tor = tor.concat(veces(Tb, Math.max(3, Math.round(9 * sH))));
    var hom = Math.max(2, Math.round(3 * sH)), pasos = (Tb - Nk) / 6;
    for (var k = 0; k < pasos; k++) tor.push(Tb - 6 * (k + 1));
    while (tor.length < base + Math.round(9 * sH) + hom + pasos) tor.push(Nk);
    var cadera = base + Math.max(1, Math.round(3 * sH));
    var resTor = M.desdeCuentas({ nombre: 'Torso', cuentas: tor, color: function (v) { return (!vestido && v <= cadera) ? o.abajo : o.camisa; }, cerrada: false }, m);
    piezas.push({ parte: 'torso', nombre: vestido ? 'Torso (vestido)' : 'Torso', papel: 'torso', cantidad: 1, res: resTor,
      nota: 'Empieza por la cadera' + (vestido ? '' : ' (color de abajo) y sigue con la camisa') + '. Rellena firme y deja hebra para coser la cabeza.' });

    // ---------- PIERNAS con zapatos ----------
    var Lp = r3(18 * sW), Zp = r6(Math.max(18, 24 * sW)), pie = hasta(6, Zp, 6);
    var zap = pie.length + Math.max(2, Math.round(2 * sH));
    pie = pie.concat(veces(Zp, Math.max(2, Math.round(2 * sH))));
    pie.push(Math.max(Lp, Zp - Math.round((Zp - Lp) / 2 / 3) * 3)); pie.push(Lp);
    var largoPierna = Math.round(19 * sH); while (pie.length < largoPierna) pie.push(Lp);
    var colorPierna = function (v) { if (v <= zap) return o.zapatos; if (o.ropa === 'pantalon') return o.abajo; return piel; };
    var resPie = M.desdeCuentas({ nombre: 'Pierna', cuentas: pie, color: colorPierna, cerrada: false }, m);
    piezas.push({ parte: 'pierna', nombre: 'Piernas', papel: 'piernas-pie', cantidad: 2, res: resPie,
      nota: 'Empieza por la suela del zapato. Rellena firme para que el muñeco quede de pie. Se cosen o se unen debajo del torso.' });

    // ---------- FALDA o VESTIDO (sale de la cintura hacia abajo) ----------
    if (o.ropa !== 'pantalon') {
      var cint = Tb, fin = r6(cint * (vestido ? 1.9 : 1.35)), filas = Math.round((vestido ? 20 : 7) * sH), fal = [cint];
      for (var f = 1; f < filas; f++) fal.push(r6(cint + (fin - cint) * f / (filas - 1)));
      for (var g = 1; g < fal.length; g++) if (fal[g] - fal[g - 1] > fal[g - 1]) fal[g] = 2 * fal[g - 1];
      var resFal = M.desdeCuentas({ nombre: vestido ? 'Falda del vestido' : 'Falda', cuentas: fal, color: function () { return vestido ? o.camisa : o.abajo; } }, m);
      piezas.push({ parte: 'falda', nombre: vestido ? 'Falda del vestido' : 'Falda', papel: vestido ? 'vestido' : 'falda', cantidad: 1, res: resFal,
        nota: 'Se teje sobre la cintura del torso, recogiendo ' + cint + ' puntos (o empieza con ' + cint + ' cadenetas cerradas en anillo) y baja abriéndose. No se rellena.' });
    }

    // ---------- BRAZOS ----------
    var Ab = r3(Math.max(9, 9 * sW)), bra = [6]; for (var y = 9; y <= Ab; y += 3) bra.push(y);
    var mano = bra.length + 2; bra = bra.concat(veces(Ab, Math.max(6, Math.round(11 * sH))));
    var corta = o.manga === 'corta', largoB = bra.length;
    var resBra = M.desdeCuentas({ nombre: 'Brazo', cuentas: bra, color: function (v) { if (v <= mano) return piel; if (corta && v < largoB * 0.62) return piel; return o.camisa; } }, m);
    piezas.push({ parte: 'brazo', nombre: 'Brazos', papel: 'brazos-persona', cantidad: 2, res: resBra, nota: 'Empieza por la mano. Rellena solo la mano y un poco del brazo; aplana arriba y cose en los hombros.' });

    armado.push('Piernas unidas debajo del torso, con unos ' + par(4 * sW) + ' pb entre ellas.');
    armado.push('Cabeza cosida sobre el cuello, con la nuca (columna del marcador) hacia atrás.');
    armado.push('Brazos en los hombros, a los lados de la última vuelta ancha del torso.');
    if (!largo) armado.push('Orejas a los lados de la cabeza, a la altura de los ojos.'); else armado.push('Melena cosida atrás, desde la coronilla; agrega mechones o rizos a tu gusto.');
    return { piezas: piezas, armado: armado, ojoMm: ojoMm };
  }

  // Valores de partida de cada especie (se pueden cambiar después)
  var ESPECIES = {
    perro: { hocico: 'medio', orejas: 'caidas', cola: 'normal' },
    gato: { hocico: 'plano', orejas: 'gato', cola: 'larga' },
    oso: { hocico: 'corto', orejas: 'redondas', cola: 'bolita' },
    conejo: { hocico: 'plano', orejas: 'largas', cola: 'bolita' }
  };

  // Diseños de cada mascota para «Tu amigurumi en 3D»: [nombre, opciones, hilo principal, segundo hilo]. Van en el código del pedido.
  var DISENOS = {
    perro: { manchitas: ['Manchitas', { cara: true, lomo: true, pintas: true, orejasColor: 'dos', colaColor: 'dos' }, 'blanco', 'café'], liso: ['De un color', { orejasColor: 'base', colaColor: 'base' }, 'camel', 'camel'], pastor: ['Orejas paradas', { hocico: 'largo', orejas: 'paradas', lomo: true, marcas: 'mascara', orejasColor: 'dos', colaColor: 'dos' }, 'camel', 'negro'], parche: ['Parche en el ojo', { hocico: 'corto', marcas: 'parche', orejasColor: 'dos', colaColor: 'base' }, 'blanco', 'café claro'], carita: ['Carita oscura', { hocico: 'muycorto', marcas: 'mascara', orejasColor: 'dos', colaColor: 'base' }, 'beige rosado', 'negro'] },
    gato: { liso: ['De un color', { orejasColor: 'base', colaColor: 'base' }, 'gris claro', 'gris claro'], atigrado: ['Atigrado', { marcas: 'rayas', orejasColor: 'base', colaColor: 'base' }, 'naranja', 'café caramelo'], siames: ['Siamés', { marcas: 'mascara botas', orejasColor: 'dos', colaColor: 'dos' }, 'piel claro', 'café'], botas: ['Con botas y pecho', { marcas: 'botas pecho', orejasColor: 'base', colaColor: 'punta' }, 'negro', 'blanco'], peludo: ['Cola esponjosa', { cola: 'esponjosa', marcas: 'pecho', orejasColor: 'base', colaColor: 'dos' }, 'gris claro', 'blanco'] },
    conejo: { largas: ['Orejas largas', { orejasColor: 'base', colaColor: 'dos' }, 'rosa', 'blanco'], lacias: ['Orejas caídas', { orejas: 'lacias', orejasColor: 'dos', colaColor: 'base' }, 'blanco', 'camel'], enano: ['Orejas cortas', { orejas: 'cortas', orejasColor: 'base', colaColor: 'dos', marcas: 'pecho' }, 'café claro', 'blanco'], tonos: ['De dos tonos', { cara: true, marcas: 'media', orejasColor: 'dos', colaColor: 'dos' }, 'blanco', 'negro'] },
    oso: { liso: ['De un color', { orejasColor: 'base', colaColor: 'base' }, 'café claro', 'café claro'], pecho: ['Hocico y pecho claros', { marcas: 'mascara pecho', orejasColor: 'base', colaColor: 'base' }, 'café', 'beige rosado'], panda: ['Panda', { marcas: 'parches hombros brazos', orejasColor: 'dos', colaColor: 'dos' }, 'blanco', 'negro'] }
  };

  /* «Dinosaurio de pie» (pedido de un cliente, diseño propio del cliente; patrón de Lana Rosa del 20-dic-2026).
     Base: 30 cm en chenille con muestra de 6 pb × 4,5 vueltas en 4 cm; todo se escala con el alto y la muestra.
     v15 (22-dic-2026): el alto pedido es el REAL, CON la cresta (Jennifer). La v14 medía unos 21 a 26 cm (se vio en 3D Builds); se alargó el cuerpo,
     la panza quedó de la medida de la barriga, la pierna es más larga, el pie empieza por 3 deditos tejidos
     y la cresta es una sola tira de ondas (idea de Jennifer: pb, mpa, pa, mpa, pb, pd y se repite).
     o: { alto, principal, panza, borde, cresta, blanco } (etiquetas de color) */
  function dinosaurioDePie(o, m) {
    var w = 4 / m.pb4, h = 4 / m.v4, sW = (o.alto / 30) * ((4 / 6) / w), sH = (o.alto / 30) * ((4 / 4.5) / h);
    var V = o.principal, piezas = [], armado = [], uno = function (c) { return function () { return c; }; };
    var esBase = Math.abs(sW - 1) < 0.02 && Math.abs(sH - 1) < 0.02;
    function subir(n) { var x = [6]; while (x[x.length - 1] < n) x.push(Math.min(n, x[x.length - 1] + 6)); return x; }
    function fijar(res, filas) { // reemplaza el texto de vueltas que no salen de un anillo (panza, hojitas)
      filas.forEach(function (f, k) { var vu = res.vueltas[k]; if (!vu) return; vu.tramos = [{ color: f[0], texto: f[1] }]; vu.texto = 'V' + vu.v + ' (' + vu.n + '): ' + f[0] + ' ' + f[1]; });
      return res;
    }
    // ---------- CABEZA, CUELLO Y CUERPO EN UNA SOLA PIEZA (técnica general: inicio en óvalo, disminuciones del mentón
    //            juntas al frente para la curva del cuello, aumentos de la barriga al frente) ----------
    // cabeza (22-dic): coronilla redonda con anillo mágico y TROMPA: los aumentos de 2 vueltas van juntos al frente (sale un bulto
    // redondo hacia adelante, debajo de los ojos); después el mentón se cierra al frente, hasta el cuello
    var vb = {}, mk0 = {}, txt = [], c0 = 2;
    // v13 (21-dic, probada con la simulación del tejido): coronilla que crece de a 8 (queda redonda y no en punta), una vuelta recta
    var Cr = r6(36 * sW), cc = [6, 12]; while (cc[cc.length - 1] < Cr) cc.push(Math.min(Cr, cc[cc.length - 1] + 8));
    var nCr = cc.length; cc = cc.concat(veces(Cr, Math.max(1, Math.round(2 * sH)))); var vMi = cc.length + 1;
    for (var km = 0; km < Math.max(1, Math.round(2 * sH)); km++) { var pm = cc[cc.length - 1]; cc.push(pm + 6); vb[cc.length] = { centro: 0.5, ancho: Math.min(1, 12 / pm) }; }
    var Hm = cc[cc.length - 1];
    cc = cc.concat(veces(Hm, Math.max(1, Math.round(2 * sH)))); var vHf = cc.length, vOjo = nCr;
    var Nk = Math.max(12, 2 * Math.round(12 * sW));
    var nMe = Math.max(3, Math.round(4 * sH));
    for (var q = 1; q <= nMe; q++) { var pv = cc[cc.length - 1], nv = Math.round(Hm - (Hm - Nk) * q / nMe), dq = pv - nv; if (dq <= 0) continue; cc.push(nv); vb[cc.length] = { centro: 0.5, ancho: Math.min(1, 3 * dq / pv) }; } // mentón, todo al frente
    cc = cc.concat(veces(Nk, Math.max(3, Math.round(4 * sH)))); var vCf = cc.length; // cuello largo y delgado (22-dic)          // fin del cuello
    var Bm = r6(Math.max(Nk + 12, 54 * sW)), paso0 = 0;
    while (cc[cc.length - 1] < Bm) {
      // forma de pera (21-dic): crece despacio, de a 3 puntos por vuelta; una vuelta al frente (barriga) y otra repartida (costados)
      var pb0 = cc[cc.length - 1], d0 = Math.max(1, Math.round(3 * sW)); if (pb0 + d0 > Bm) d0 = Bm - pb0;
      cc.push(pb0 + d0); if (paso0 % 2 === 0) vb[cc.length] = { centro: 0.5, ancho: Math.min(1, 4 * d0 / pb0) }; // barriga al frente
      paso0++;
    }
    var vBi = cc.length + 1; cc = cc.concat(veces(Bm, Math.max(2, Math.round(2 * sH)))); var vBf = cc.length;
    var corB = {}; hasta(Bm - 6, 6, -6).forEach(function (x) { cc.push(x); corB[cc.length] = 0; });
    var nB = cc.length, resCC = M.desdeCuentas({ nombre: 'Cabeza y cuerpo', cuentas: cc, ventanas: vb, marcas: mk0, corre: corB, color: uno(V), cerrada: true }, m);
    txt.forEach(function (t, k) { var vu = resCC.vueltas[k]; vu.tramos = [{ color: t[0], texto: t[1] }]; vu.texto = 'V' + vu.v + ' (' + vu.n + '): ' + t[0] + ' ' + t[1]; });
    piezas.push({ parte: 'cabezacuerpo', nombre: 'Cabeza, cuello y cuerpo', papel: 'dino-cabezacuerpo', cantidad: 1, res: resCC, detalles: [{ tipo: 'zonas', vHf: vHf, vCf: vCf, vBf: vBf, vOjo: vOjo, c0: c0, vMi: vMi }],
      nota: 'Una sola pieza, de arriba hacia abajo. Empieza en la coronilla con anillo mágico. El inicio de cada vuelta (tu marcador) queda atrás, en la nuca y luego en la espalda; la trompa y la barriga quedan en la mitad de la vuelta. V1 a V' + (vMi - 1) + ': coronilla redonda. V' + vMi + ' a V' + vHf + ': trompa (los aumentos van juntos al frente y sale un bulto redondo hacia adelante, debajo de los ojos). V' + (vHf + 1) + ' a V' + vCf + ': mentón y cuello (las disminuciones van juntas al frente, bajo el hocico, y así la cabeza queda echada hacia adelante). V' + (vCf + 1) + ' a V' + vBf + ': barriga (los aumentos van al frente). Después se cierra la base. Pon los ojos antes de rellenar la cabeza; rellena a medida que avanzas y, antes de las últimas 3 vueltas, pon en la base un círculo de cartón o plástico de unos ' + Math.round(Bm * (4 / m.pb4) / Math.PI * 0.8) + ' cm.' });
    // ---------- OJOS ----------
    piezas.push({ parte: 'ojo', nombre: 'Ojos', papel: 'dino-ojo', cantidad: 2,
      res: M.desdeCuentas({ nombre: 'Ojo', cuentas: subir(Math.max(9, r3(12 * sW))), color: uno(o.blanco), plana: true }, m),
      nota: 'Círculo plano: cierra con pd y deja hebra. Pon un ojo de seguridad café en el centro y engánchalo a la cabeza antes de rellenar.' });
    // ---------- PANZA: óvalo alrededor de una cadeneta ----------
    var L = Math.max(3, Math.round(6 * sW)), R = Math.max(3, Math.round(5 * sH)), nBo = R >= 5 ? 2 : 1, cp = [2 * L + 4]; // grande, con borde ancho (22-dic)
    for (var r = 2; r <= R; r++) cp.push(cp[r - 2] + 6);
    var filasP = [[o.panza, 'cad ' + (L + 2) + '; desde la 2.ª cad: ' + L + ' pb; 3 pb en la última cad; por el otro lado de la cadeneta: ' + (L - 1) + ' pb y 2 pb en la última']];
    for (var r2 = 2; r2 <= R; r2++) {
      var k = r2 - 2, g = k ? '(' + k + ' pb, 1 aum)' : '1 aum', g3 = k ? '(' + k + ' pb, 1 aum) ×3' : '3 aum', g2 = k ? '(' + k + ' pb, 1 aum) ×2' : '2 aum';
      filasP.push([r2 > R - nBo ? o.borde : o.panza, g + ', ' + (L - 1) + ' pb, ' + g3 + ', ' + (L - 1) + ' pb, ' + g2 + (r2 === R ? '. Cierra con pd' : '')]);
    }
    piezas.push({ parte: 'panza', nombre: 'Panza', papel: 'dino-panza', cantidad: 1, detalles: [{ tipo: 'panza', largo: +((L + 1) * w + 2 * R * h).toFixed(2), ancho: +((2 * R + 1) * h).toFixed(2), bordes: nBo }],
      res: fijar(M.desdeCuentas({ nombre: 'Panza', cuentas: cp, color: function (v) { return v > R - nBo ? o.borde : o.panza; }, plana: true }, m), filasP),
      nota: 'Pieza ovalada, tejida alrededor de una cadeneta; las últimas ' + nBo + ' vueltas son el borde. Con el chenille queda como una copita suave, que se acomoda sobre la barriga redonda. Va cosida al frente del cuerpo, con el borde hacia afuera. Las «S» se bordan al final con hilo delgado.' });
    // ---------- PIERNAS: pie hacia adelante y talón con filas cortas (técnica general del crochet) ----------
    // v15: 3 deditos tejidos (de 9 puntos a la medida base) que se unen y siguen como pie; talón con un número IMPAR de filas cortas,
    // para que al terminar se gire y se siga tejiendo por el derecho. Los puntos que se saltan se tejen después y la cuenta queda igual.
    var Dd = Math.max(6, r3(9 * sW)), Un = 3 * Dd, Pm = Un + 3, Pl = Pm - 3, Pl2 = Pl - 3, arr = Math.floor(Dd / 2), aba = Dd - arr, pie = [Un, Pm], vp = {}; // arr/aba: puntos del dedito del medio arriba y abajo
    pie = pie.concat(veces(Pm, Math.max(1, Math.round(2 * sH))));
    pie.push(Pm); var vTal = pie.length, vPie = vTal; pie.push(Pm);
    pie.push(Pl); vp[pie.length] = { centro: 0.5, ancho: 6 / Pm };          // empeine: 3 dism al frente
    pie.push(Pl2); vp[pie.length] = { centro: 0.5, ancho: 6 / Pl };
    var vPl = pie.length; pie = pie.concat(veces(Pl2, Math.max(1, Math.round(2 * sH))));
    var vMus = pie.length; hasta(6 * Math.ceil(Pl2 / 6) - 6, 6, -6).forEach(function (x) { pie.push(x); }); // muslo cerrado y redondo: se cose de lado
    var medio = Math.floor(Pm / 4), nf = 2 * Math.round((9 * sH - 1) / 2) + 1, filas = []; while (nf > 3 && 2 * medio - nf < 4) nf -= 2; // cada fila tiene 1 punto menos; 9 filas doblan el pie unos 90°
    for (var fi = 0; fi < nf; fi++) filas.push('fila ' + (fi + 1) + ': gira, salta el 1.er punto y teje ' + (2 * medio - 1 - fi) + ' pb');
    var ulF = 2 * medio - nf, mitF = Math.ceil(ulF / 2);
    var ab1 = Math.ceil(aba / 2), ab2 = aba - ab1;
    piezas.push({ parte: 'dedo', nombre: 'Deditos de los pies', papel: 'dino-dedo', cantidad: 6,
      res: M.desdeCuentas({ nombre: 'Dedito', cuentas: subir(Dd).concat([Dd]), color: uno(V) }, m),
      nota: '3 para cada pie. Corta la hebra en todos y rellena apenas.' });
    var resPie = M.desdeCuentas({ nombre: 'Pierna', cuentas: pie, ventanas: vp, color: uno(V), cerrada: true }, m);
    var textoPie = function (v, t) { var vu = resPie.vueltas[v - 1]; vu.tramos = [{ color: V, texto: t }]; vu.texto = 'V' + v + ' (' + vu.n + '): ' + V + ' ' + t; };
    textoPie(1, 'UNIÓN: pon los 3 deditos en fila. Une la hebra abajo, en el centro del dedito del medio: ' + ab1 + ' pb en ese dedito, ' + Dd + ' pb alrededor de un dedito de la orilla, ' + arr + ' pb por encima del dedito del medio, ' + Dd + ' pb alrededor del otro dedito y ' + ab2 + ' pb en el del medio');
    textoPie(2, '(1 aum, ' + (Dd - 1) + ' pb) ×3');
    textoPie(vTal, 'TALÓN en filas cortas: teje ' + medio + ' pb; ' + filas.join('; ') + '; gira, teje ' + mitF + ' pb y pon ahí el marcador: es el centro del talón y el nuevo inicio de la vuelta');
    textoPie(vTal + 1, Pm + ' pb alrededor de toda la pieza, tejiendo también los puntos que dejaste sin tejer a los lados del talón');
    piezas.push({ parte: 'pierna', nombre: 'Piernas', papel: 'dino-pierna', cantidad: 2, res: resPie, vPie: vPie,
      nota: 'Empieza por los 3 deditos ya tejidos. Hasta la V' + (vTal - 1) + ' el inicio de cada vuelta queda abajo, en el centro de la planta. En la V' + vTal + ' el talón dobla la pieza como una «L»; desde ahí el inicio queda atrás, en el talón, y las disminuciones de la V' + (vPl - 1) + ' y la V' + vPl + ' quedan al frente, en el empeine. Cose los huequitos entre los deditos. Antes de rellenar pon en la planta un óvalo de cartón o plástico de unos ' + Math.round(((vTal - 1) * h + Pl2 * w / Math.PI) * 0.9) + ' × ' + Math.round(Pm * w / Math.PI * 0.8) + ' cm. Rellena firme, sobre todo el tobillo, antes de cerrar. Desde la V' + (vMus + 1) + ' se cierra el muslo redondo; pasa la hebra por los últimos 6 puntos y ajusta.' });
    // ---------- BRAZOS ----------
    var Ah = Math.max(9, r3(12 * sW)), Ab = Math.max(6, Math.min(Ah - 3, r3(9 * sW))), bra = subir(Ah), cb = {}; // más delgados (21-dic): mano 12, brazo 9
    bra = bra.concat(veces(Ah, Math.max(1, Math.round(2 * sH)))); bra.push(Ab); bra = bra.concat(veces(Ab, Math.max(3, Math.round(10 * sH))));
    piezas.push({ parte: 'brazo', nombre: 'Brazos', papel: 'dino-brazo', cantidad: 2,
      res: M.desdeCuentas({ nombre: 'Brazo', cuentas: bra, corre: cb, color: uno(V) }, m),
      nota: 'Empieza por la mano. Rellena bien la mano y poquito el brazo. Para cerrar, aplana el borde y une los dos lados con ' + Math.floor(Ab / 2) + ' pb; deja hebra para coser. Para doblar el codo, a la mitad del brazo da 2 o 3 puntadas por dentro que junten los dos lados de la curva (alambre forrado solo si no es para niños pequeños).' });
    // ---------- COLA: desde la punta, con los aumentos juntos abajo (técnica general): así se curva hacia arriba ----------
    // v14 (21-dic): base mucho más gruesa, como en el diseño: crece de a 3 hasta la mitad y después de a 6 (se ensancha al llegar al cuerpo)
    var Tb = r6(36 * sW), Tm = r3(Tb * 0.57), col = [6, 9, 12], ct = {};
    while (col[col.length - 1] < Tb) { var pt0 = col[col.length - 1], dt = pt0 < Tm ? 3 : 6; col.push(Math.min(Tb, pt0 + dt)); ct[col.length] = { centro: 0, ancho: Math.min(1, 2 * dt / pt0) }; }
    col = col.concat(veces(Tb, Math.max(1, Math.round(sH))));
    piezas.push({ parte: 'cola', nombre: 'Cola', papel: 'dino-cola', cantidad: 1,
      res: M.desdeCuentas({ nombre: 'Cola', cuentas: col, ventanas: ct, color: uno(V) }, m),
      nota: 'Empieza por la punta. El inicio de cada vuelta (tu marcador) queda abajo, en la barriga de la cola: desde la V4 los aumentos de cada vuelta van juntos ahí, y así la cola se curva hacia arriba. Las últimas vueltas crecen de a 6 para que la base quede gruesa y se funda con el cuerpo. Rellena firme cerca de la base y poquito en la punta. La base queda abierta y se cose ancha contra la espalda baja.' });
    // ---------- CRESTA Y HOJITAS ----------
    // v15: tira seguida de la frente a la cola; una onda = pb, mpa, pa, mpa, pb, pd (6 puntos)
    var vCo0 = Math.max(vCf + 1, vBf - Math.round(Tb * w / Math.PI / h)), camC = (vOjo - 1 + vCo0 + Math.max(1, col.length - 4)) * h, on = Math.max(4, Math.round(camC * 0.93 / w / 6)), nC = on * 6;
    piezas.push({ parte: 'cresta', nombre: 'Cresta (una sola tira)', papel: 'dino-cresta', cantidad: 1, detalles: [{ tipo: 'cresta', puntos: nC }],
      res: fijar(M.desdeCuentas({ nombre: 'Cresta', cuentas: [nC], color: uno(o.cresta), plana: true }, m), [[o.cresta, 'cad ' + (nC + 1) + ' floja; desde la 2.ª cad: (1 pb, 1 mpa, 1 pa, 1 mpa, 1 pb, 1 pd) ×' + on]]),
      nota: 'Tira seguida de ' + on + ' ondas, de unos ' + Math.round(nC * w) + ' cm de largo. Deja una hebra larga para coser. Antes de coserla, préndela con alfileres desde la frente hasta la cola: si te sobra o te falta, quita o agrega una onda completa (6 cadenas). Cósela por los dos lados de la cadeneta para que quede parada.' });
    var hl = Math.max(8, Math.round(8 * sW)), hc = hl + 2, hoja = function (cad) { var pa = cad - 7; return 'cad ' + cad + ' · desde la 2.ª cad: 1 pd, 1 pb, 1 mpa, ' + pa + ' pa, 1 mpa, 1 pb · en la última cad: 3 pb · por el otro lado: 1 pb, 1 mpa, ' + pa + ' pa, 1 mpa, 1 pb, 1 pd'; };
    piezas.push({ parte: 'hojas', nombre: 'Hojitas de la cola (espiga)', papel: 'dino-hoja', cantidad: 7,
      res: fijar(M.desdeCuentas({ nombre: 'Hojitas', cuentas: [6, 9], color: uno(o.cresta), plana: true }, m), [[o.cresta, 'lados (6): ' + hoja(hl)], [o.cresta, 'punta (1): ' + hoja(hc)]]),
      nota: 'Se tejen alrededor de una cadeneta, de ida y de regreso: 6 de los lados y 1 de la punta, más larga. Juntas forman una espiga, como en el diseño.' });
    // ---------- ARMADO ----------
    var vt = function (f) { return Math.max(1, Math.round(nB * f)); }, vBase = nB - 3;
    armado.push('Ojos: círculo blanco con ojo de seguridad café, al frente de la coronilla (en la mitad de la vuelta), entre la V' + vOjo + ' y la V' + (vOjo + 2) + ', justo encima de la trompa, uno al lado del otro, casi tocándose (el centro de cada ojo a unos ' + Math.max(2, Math.round(3 * sW)) + ' puntos del centro de la cara).');
    armado.push('Panza al frente, desde la V' + (vCf + 1) + ' (debajo del mentón) hacia abajo, centrada en la mitad de la vuelta: mide unos ' + Math.round(cp.length * 2 * h + (L + 1) * w) + ' cm de largo y su borde de abajo queda más o menos en la V' + Math.min(nB - 2, Math.round(vCf + (2 * R * h + (L + 1) * w) / h)) + ', entre las piernas. Préndela con alfileres antes de coser.');
    armado.push('Brazos a los lados, entre la V' + (vCf + 2) + ' y la V' + (vCf + 4) + ': uno doblado con la mano en la cintura y el otro levantado y doblado, como mostrando el músculo.');
    armado.push('Piernas a los lados del cuerpo, abajo, entre la V' + (vBf - 1) + ' y la V' + (vBase) + ': una a cada lado, más o menos a un cuarto de vuelta del centro de la barriga (unos ' + par(Bm / 4) + ' pb de la mitad de la vuelta), con el pie hacia adelante: cose la parte de adentro del muslo contra el cuerpo, en un círculo de unos 4 cm, con dos pasadas. Para que se pare: el talón debe quedar a ras con la espalda. Prende todo con alfileres, también la cola, y prueba que se pare antes de coser; si se va hacia atrás, corre las piernas un poco más atrás.');
    armado.push('Cola atrás, en la espalda baja (no debajo del cuerpo), centrada en la columna del marcador: cose la base abierta, como un óvalo de unos ' + Math.round(Tb * (4 / m.pb4) / Math.PI) + ' cm de alto, entre la V' + Math.max(vCf + 1, vBf - Math.round(Tb * w / Math.PI / h)) + ' y la V' + vBf + ', rellenando mientras coses (la punta con muy poco relleno, para que no pese); la cola sale hacia atrás y se curva hacia arriba.');
    armado.push('Cresta: cose la tira por todo el centro, desde la frente (V' + (vOjo - 1) + ', encima de los ojos), por la coronilla, la nuca y la espalda (sobre la columna del marcador), hasta donde empieza la espiga de la cola. Espiga en la punta de la cola: la hojita larga arriba, en la punta, y las 6 de los lados en 3 pares, bajando por la punta y un poquito montadas: en cada par, una hacia adelante y otra hacia atrás, inclinadas hacia arriba (de lado se ve como una espiga).');
    armado.push('Cara bordada con hilo delgado: sonrisa larga de lado a lado sobre la trompa, entre la V' + (vHf - 1) + ' y la V' + (vHf + 1) + ' (justo encima de donde empiezan las disminuciones del mentón), medialuna en cada cachete y 3 pecas debajo de cada ojo.');
    return { piezas: piezas, armado: armado, esBase: esBase };
  }

  var exp = { perritoSentado: perritoSentado, animalSentado: perritoSentado, personaDePie: personaDePie, dinosaurioDePie: dinosaurioDePie, ESPECIES: ESPECIES, DISENOS: DISENOS };
  if (typeof module !== 'undefined' && module.exports) module.exports = exp; else raiz.LRPlantillas = exp;
})(this);
