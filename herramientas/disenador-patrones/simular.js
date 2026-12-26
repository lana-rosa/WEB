/* Simulación del tejido (prueba, 22-dic-2026), a la manera de Knotly: la forma sale del patrón, no se dibuja a mano.
   Cada punto es un nudo unido a sus vecinos de la vuelta (largo = ancho del punto) y al punto de abajo donde se tejió
   (largo = alto de la vuelta): un aumento son dos puntos sobre uno y una disminución, uno sobre dos. Unos resortes más
   largos (de a dos puntos) hacen de rigidez del tejido y el relleno empuja hacia afuera. La red se acomoda sola, así que
   la trompa, la barriga que sale al frente o el talón aparecen donde van los aumentos y las disminuciones.
   window.LRSimular.pieza(res, opciones) -> { filas: [[{x,y,z,col}...]...], caras: [{p:[4 puntos], c, n, v, i}] } */
(function (raiz) {
  'use strict';
  function pieza(res, op) {
    op = op || {};
    var w = res.anchoPunto, h = res.altoVuelta, V = res.vueltas, hexDe = op.hexDe || function () { return '#2e7d32'; };
    var pos = [], filas = [], padres = [], resortes = [], cerrada = !!(res.resumen && res.resumen.cerrada);
    // 1) la red: nudos por vuelta y de qué punto de abajo sale cada uno
    V.forEach(function (v, k) {
      var fila = [];
      if (k === 0) {
        for (var i = 0; i < v.n; i++) fila.push({ pad: [], col: v.col[i] });
      } else {
        var ant = filas[k - 1], j = v.desde || 0; // desde: la vuelta empieza corrida (cuando el patrón mueve el inicio)
        v.ops.forEach(function (o) {
          if (o === 'aum') { fila.push({ pad: [j % ant.length], col: null }); fila.push({ pad: [j % ant.length], col: null }); j++; }
          else if (o === 'cruz') { fila.push({ pad: [j % ant.length], col: null }, { pad: [(j + 1) % ant.length], col: null }); j += 2; }
          else if (o === 'dism' || o.indexOf('dism-') === 0) { fila.push({ pad: [j % ant.length, (j + 1) % ant.length], col: null }); j += 2; }
          else { for (var z = 0, nz = +(/^aum(\d)/.exec(o) || [])[1] || (o.indexOf('aum') === 0 ? 2 : 1); z < nz; z++) fila.push({ pad: [j % ant.length], col: null }); j++; }
        });
        fila.forEach(function (s, i) { s.col = v.col[i]; });
      }
      filas.push(fila);
    });
    // 2) posición de partida: cada vuelta como aro, con el ángulo que traen sus padres (así no se tuerce)
    var id = 0, ang = [];
    filas.forEach(function (fila, k) {
      var r = Math.max(fila.length * w / (2 * Math.PI), w * 0.6), y = -k * h * 0.9, angF = [];
      fila.forEach(function (s, i) {
        var a;
        if (k === 0) a = 2 * Math.PI * i / fila.length;
        else {
          var base = ang[k - 1], pa = s.pad.map(function (p) { return base[p]; }), m = pa[0];
          if (pa.length > 1) { var d = pa[1] - pa[0]; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; m = pa[0] + d / 2; }
          // dos hijos del mismo padre: se abren un poco a cada lado
          var hermanos = fila.filter(function (t) { return t.pad.length === 1 && t.pad[0] === s.pad[0]; });
          if (hermanos.length === 2) m += (hermanos[0] === s ? -1 : 1) * Math.PI / fila.length;
          a = m;
        }
        angF.push(a); s.id = id++; pos.push([r * Math.sin(a), y, r * Math.cos(a)]);
      });
      ang.push(angF);
    });
    // 3) resortes: a lo largo de la vuelta, hacia el punto de abajo, y de a dos (rigidez)
    function resorte(a, b, L, k) { resortes.push([a, b, L, k]); }
    filas.forEach(function (fila, k) {
      var n = fila.length;
      fila.forEach(function (s, i) {
        resorte(s.id, fila[(i + 1) % n].id, k === 0 ? w * 0.55 : w, 1);
        if (n > 6) resorte(s.id, fila[(i + 2) % n].id, (k === 0 ? w * 0.55 : w) * 1.9, 0.25);
        if (k > 0) {
          s.pad.forEach(function (p) { resorte(s.id, filas[k - 1][p].id, h, 1); });
          // diagonales: el punto con los vecinos de su padre (el tejido no se tuerce ni se abre de lado)
          var ant = filas[k - 1], m = ant.length, p0 = s.pad[0], dg = Math.sqrt(w * w + h * h);
          resorte(s.id, ant[(p0 + 1) % m].id, dg, 0.7); resorte(s.id, ant[(p0 - 1 + m) % m].id, dg, 0.7);
          if (k > 1) { var g = filas[k - 1][s.pad[0]].pad[0]; if (g !== undefined) resorte(s.id, filas[k - 2][g].id, h * 1.95, 0.6); }
        }
      });
    });
    var N = pos.length, P = pos.map(function (p) { return p.slice(); });
    // 4) relajar: distancias (como tejido que no estira) + relleno que empuja hacia afuera
    var it = op.iteraciones || 400, presion = op.presion == null ? 0.03 : op.presion;
    function normalDe(k, i) { // normal hacia afuera con los vecinos de la vuelta y el padre
      var fila = filas[k], n = fila.length, a = P[fila[(i + 1) % n].id], b = P[fila[(i - 1 + n) % n].id], c = P[fila[i].id];
      var arriba = k > 0 ? P[filas[k - 1][fila[i].pad[0]].id] : null, abajo = null;
      if (k + 1 < filas.length) { var hijo = filas[k + 1].find(function (t) { return t.pad[0] === i; }); if (hijo) abajo = P[hijo.id]; }
      var t1 = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], t2 = abajo && arriba ? [abajo[0] - arriba[0], abajo[1] - arriba[1], abajo[2] - arriba[2]] : abajo ? [abajo[0] - c[0], abajo[1] - c[1], abajo[2] - c[2]] : arriba ? [c[0] - arriba[0], c[1] - arriba[1], c[2] - arriba[2]] : [0, -1, 0];
      var nn = [t1[1] * t2[2] - t1[2] * t2[1], t1[2] * t2[0] - t1[0] * t2[2], t1[0] * t2[1] - t1[1] * t2[0]], l = Math.hypot(nn[0], nn[1], nn[2]) || 1;
      nn = [nn[0] / l, nn[1] / l, nn[2] / l];
      // siempre hacia afuera: del centro de su vuelta hacia el punto (y del eje de la pieza)
      var cf = centroFila[k], o = [c[0] - cf[0], c[1] - cf[1], c[2] - cf[2]];
      if (nn[0] * o[0] + nn[1] * o[1] + nn[2] * o[2] < 0) nn = [-nn[0], -nn[1], -nn[2]];
      return nn;
    }
    var centroFila = [];
    function centros() { centroFila = filas.map(function (fila) { var c = [0, 0, 0]; fila.forEach(function (s) { var p = P[s.id]; c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; }); return [c[0] / fila.length, c[1] / fila.length, c[2] / fila.length]; }); }
    // vecinos de cada nudo (para suavizar: el relleno reparte la tela)
    var vec = []; for (var q0 = 0; q0 < N; q0++) vec.push([]);
    resortes.forEach(function (r) { if (r[3] >= 1) { vec[r[0]].push(r[1]); vec[r[1]].push(r[0]); } });
    var suave = op.suave == null ? 0.12 : op.suave;
    for (var t = 0; t < it; t++) {
      centros();
      // suavizar (el relleno no deja arrugas)
      if (suave > 0) { var Q = P.map(function (p, i2) { var v2 = vec[i2]; if (!v2.length) return p; var m = [0, 0, 0]; v2.forEach(function (j2) { m[0] += P[j2][0]; m[1] += P[j2][1]; m[2] += P[j2][2]; }); return [p[0] + suave * (m[0] / v2.length - p[0]), p[1] + suave * (m[1] / v2.length - p[1]), p[2] + suave * (m[2] / v2.length - p[2])]; }); P = Q; }
      // relleno
      if (presion > 0) filas.forEach(function (fila, k) { fila.forEach(function (s, i) { var nn = normalDe(k, i), p = P[s.id]; p[0] += nn[0] * presion * w; p[1] += nn[1] * presion * w; p[2] += nn[2] * presion * w; }); });
      // distancias
      for (var rep = 0; rep < 3; rep++) resortes.forEach(function (r) {
        var a = P[r[0]], b = P[r[1]], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz) || 1e-6;
        var f = r[3] * 0.5 * (L - r[2]) / L; a[0] += dx * f; a[1] += dy * f; a[2] += dz * f; b[0] -= dx * f; b[1] -= dy * f; b[2] -= dz * f;
      });
      // que no gire ni se vaya: el centro de la primera vuelta se queda en su sitio
    }
    // 5) caras para el dibujo de hilo real: cada punto es un cuadrito entre él, su vecino y sus padres
    var caras = [];
    filas.forEach(function (fila, k) {
      if (k === 0) return;
      var n = fila.length;
      fila.forEach(function (s, i) {
        var sig = fila[(i + 1) % n], pa = filas[k - 1][s.pad[0]], pb = filas[k - 1][sig.pad[sig.pad.length - 1]];
        var q = [P[pa.id], P[pb.id], P[sig.id], P[s.id]];
        caras.push({ p: q.map(function (x) { return x.slice(); }), c: hexDe(s.col), n: normalDe(k, i), v: k + 1, i: i });
      });
    });
    if (cerrada) { var ult = filas[filas.length - 1], c0 = [0, 0, 0]; ult.forEach(function (s) { var p = P[s.id]; c0[0] += p[0] / ult.length; c0[1] += p[1] / ult.length; c0[2] += p[2] / ult.length; });
      ult.forEach(function (s, i) { var sig = ult[(i + 1) % ult.length]; caras.push({ p: [P[s.id].slice(), P[sig.id].slice(), c0.slice(), c0.slice()], c: hexDe(s.col), n: [0, -1, 0], v: filas.length, i: i }); }); }
    return { filas: filas.map(function (f) { return f.map(function (s) { return { p: P[s.id], col: s.col }; }); }), caras: caras, nudos: N, resortes: resortes.length };
  }
  var api = { pieza: pieza };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.LRSimular = api;
})(this);
