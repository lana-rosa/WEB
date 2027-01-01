/* Prendas sueltas sobre el cuerpo base (bases.js, 29-dic-2026): abrigo o chaleco abierto, mangas, gorro, bufanda, corbatín y moño.
   Lo llama cuerpo3d.js: abrigo() antes de colgar los brazos y el cabello, para que los dos salgan por encima de la tela; resto() al final.
   Navegador: window.LRPrendas3D; node: module.exports. */
(function (raiz) {
  'use strict';
  var TAU = Math.PI * 2, PI = Math.PI, sn = Math.sin, cs = Math.cos, lim = function (x, a, b) { return Math.max(a, Math.min(b, x)); }, sua = function (x) { x = lim(x, 0, 1); return x * x * (3 - 2 * x); }, mez = function (a, b, t) { return a + (b - a) * t; };
  function telaEn(ropa, y) { var r = { a: 0, b: 0 }; ropa.forEach(function (A) { for (var i = 1; i < A.length; i++) if (A[i].y <= y + 0.05 && A[i - 1].y >= y - 0.05) { r.a = Math.max(r.a, A[i].a, A[i - 1].a); r.b = Math.max(r.b, A[i].b, A[i - 1].b); } }); return r; }
  // c: { C: contorno del cuerpo, N, nCue, en(y), ropa, out, U }
  function abrigo(piezas, c) {
    var tela = function (y, h) { var r = { a: 0, b: 0 }; for (var i = -1; i < 3; i++) { var t = telaEn(c.ropa, y + i * h / 3); r.a = Math.max(r.a, t.a); r.b = Math.max(r.b, t.b); } return r; };
    var liso = function (A, x) { // la línea más corta que pasa por fuera de todo: del hombro al borde, sin entradas
      var P = []; A.forEach(function (e) { var q = [-e.y, e[x]]; while (P.length > 1) { var m = P[P.length - 1], o = P[P.length - 2]; if ((m[1] - o[1]) * (q[0] - o[0]) > (q[1] - o[1]) * (m[0] - o[0])) break; P.pop(); } P.push(q); });
      A.forEach(function (e) { for (var i = 1; i < P.length; i++) if (-e.y <= P[i][0] + 1e-9) { var o = P[i - 1], m = P[i]; e[x] = m[0] - o[0] < 1e-9 ? m[1] : mez(o[1], m[1], (-e.y - o[0]) / (m[0] - o[0])); break; } });
    };
    piezas.filter(function (p) { return p.papel === 'ropa-abierta'; }).forEach(function (p) {
      var V = c.U.vueltas(p), arc = 0.9, k0 = c.N - c.nCue, e = c.C[k0], y = e.y + 0.12, A = [{ a: e.a + 0.16, b: e.b + 0.16, y: y }];
      V.forEach(function (v, i) {
        var m = A[i], paso = v.h, a, b, d; for (var r = 0; r < 3; r++) { var yy = y - paso, bo = c.en(Math.max(yy, 0.2)), te = tela(yy, v.h), P = v.P / arc, q = mez(1.25, 1.12, i / V.length); b = Math.max(bo.b + 0.22, te.b ? te.b + 0.16 : 0, m.b - 0.1); a = Math.max(bo.a + 0.24, te.a ? te.a + 0.16 : 0, m.a - 0.1); var li = P / (PI * (q + 1)); b = Math.max(b, Math.min(li, m.b + v.h * 0.4)); a = Math.max(a, Math.min(q * li, m.a + v.h * 0.4)); d = lim((a + b - m.a - m.b) / 2, 0, v.h * 0.93); paso = Math.sqrt(v.h * v.h - d * d) * 0.97; }
        y -= paso; A.push({ a: a, b: b, y: Math.max(0.12, y) });
      });
      if (c.ropa.length) { liso(A, 'a'); liso(A, 'b'); } // cae derecho: no se mete en la cintura ni copia el vuelo de la falda que lleva debajo (31-dic-2026)
      c.ropa.push(A); c.out[p.key] = { g: c.U.malla(V, function (k, t) { var e = A[k], a = PI + TAU * arc * (t - 0.5); return [e.a * sn(a), e.y, e.b * cs(a)]; }, function (k) { return [0, A[k].y - (k < 3 ? 0.4 : 0), 0]; }, true) };
    });
  }
  // Calzado (1-ene-2027). c: { n: vueltas de la pierna con zapato, x(k): dónde queda el eje, pos(k, t): la pierna, A }. ajuste.desde: última vuelta del zapato
  function calzado(piezas, c) {
    var en = function (k, t) { k = lim(k, 0, c.n); var i = Math.min(c.n - 1, Math.floor(k)), a = c.pos(i, t), b = c.pos(i + 1, t); return [0, 1, 2].map(function (j) { return mez(a[j], b[j], k - i); }); };
    var fuera = function (k, t, d) { var p = en(k, t), x = c.x(Math.round(lim(k, 0, c.n))), z = mez(c.A[Math.floor(lim(k, 0, c.n))].z, c.A[Math.ceil(lim(k, 0, c.n))].z, k % 1), l = Math.hypot(p[0] - x, p[2] - z) || 1; return [p[0] + (p[0] - x) / l * d, p[1], p[2] + (p[2] - z) / l * d]; };
    piezas.filter(function (p) { return p.papel === 'bota-cana'; }).forEach(function (p) { // caña: sube pegada a la pierna y abre un poco arriba
      var V = c.U.vueltas(p), K = V.length, k0 = (p.ajuste || {}).desde; c.out[p.key] = { par: true, g: c.U.malla(V, function (k, t) { var q = fuera(k0 + k, t, 0.2 + (k === K ? 0.14 : 0) + (k ? 0 : -0.06)); q[0] = Math.max(0.03, q[0]); return q; }, function (k) { return [c.x(Math.min(c.n, k0 + k)), c.A[Math.min(c.n, k0 + k)].y, c.A[Math.min(c.n, k0 + k)].z]; }, true) };
    });
    piezas.filter(function (p) { return p.papel === 'sandalia-tobillo'; }).forEach(function (p) {
      var V = c.U.vueltas(p), K = V.length, k0 = (p.ajuste || {}).desde; c.out[p.key] = { par: true, g: c.U.malla(V, function (k, t) { return fuera(k0 + k, t, 0.16); }, function () { return [c.x(k0), c.A[k0].y, c.A[k0].z]; }, true) };
    });
    piezas.filter(function (p) { return p.papel === 'sandalia-tira'; }).forEach(function (p) { // tira del empeine: cruza el pie de lado a lado
      var V = c.U.vueltas(p), K = V.length, aj = p.ajuste || {}, x0 = c.x(0), zs = [], i, j; for (i = 0; i < 40; i++) zs.push(c.pos(aj.suela, i / 40)[2]); var zm = Math.max.apply(null, zs), zn = Math.min.apply(null, zs), zc = mez(zn, zm, 0.76), an = K * V[0].h;
      var nube = []; for (i = aj.suela * 6; i <= aj.desde * 6; i++) for (j = 0; j < 120; j++) nube.push(en(i / 6, j / 120));
      var corte = function (z) { // el contorno por fuera de todo lo que hay en esa franja: así la tira no se mete en el pie
        var y0 = c.pos(aj.suela, 0)[1], P = nube.filter(function (q) { return Math.abs(q[2] - z) < 0.3; }).map(function (q) { return [q[0], q[1]]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }), L = [];
        P.unshift([P[0][0], y0]); P.push([P[P.length - 1][0], y0]); P.forEach(function (q) { while (L.length > 1) { var m = L[L.length - 1], o = L[L.length - 2]; if ((m[0] - o[0]) * (q[1] - o[1]) - (m[1] - o[1]) * (q[0] - o[0]) < 0) break; L.pop(); } L.push(q); }); return L; };
      var B = [], k; for (k = 0; k <= K; k++) { var L = corte(zc + (k / K - 0.5) * an), S = [0]; for (i = 1; i < L.length; i++) S.push(S[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); B.push([L, S]); }
      c.out[p.key] = { par: true, g: c.U.malla(V, function (k, t) { var L = B[k][0], S = B[k][1], s = lim(t, 0, 1) * S[S.length - 1], i = 1; while (i < S.length - 1 && S[i] < s) i++; var f = (s - S[i - 1]) / Math.max(1e-6, S[i] - S[i - 1]), x = mez(L[i - 1][0], L[i][0], f), y = mez(L[i - 1][1], L[i][1], f), y0 = L[0][1], dx = x - x0, dy = Math.max(0, y - y0), l = Math.hypot(dx, dy) || 1; return [x + dx / l * 0.2, y + dy / l * 0.2, zc + (k / K - 0.5) * an]; }, function (k) { return [x0, B[k][0][0][1] - 0.3, zc]; }, true) };
    });
  }
  function lazada(V, U, cen, X, Y, Z) { // aro aplanado y amarrado en la mitad
    var K = V.length, W = V[0].P / 4, alto = K * V[0].h, fz = Math.min(W * 0.3, 0.9), en = function (x, y, z) { return [0, 1, 2].map(function (i) { return cen[i] + X[i] * x + Y[i] * y + Z[i] * z; }); };
    var g = U.malla(V, function (k, t) { var a = TAU * (t - 0.5), s = sn(a), u = Math.abs(s), v = (k / K - 0.5) * alto; return en(W * s, v * (0.28 + 0.72 * Math.pow(u, 0.6)) + 0.1 * W * u * u, fz * cs(a) * Math.min(1, u * 1.6 + 0.12)); }, function () { return cen; }, true), m = Math.max(0.2, alto * 0.18), n = Math.max(0.2, W * 0.13), c = V[0].col[0];
    [-1, 0, 1].forEach(function (i) { [1, -1].forEach(function (s) { var z = (0.3 * fz + 0.14) * s, y0 = (i / 3 - 1 / 6) * m * 2, y1 = (i / 3 + 1 / 6) * m * 2; g.q.push({ p: [en(-n * s, y0, z), en(n * s, y0, z), en(n * s, y1, z), en(-n * s, y1, z)], c: c, n: Z.map(function (q) { return q * s; }), v: K, i: 0 }); }); });
    return g;
  }
  // además: S, th, Lb, Rb, yb (brazo), cab(s, sale), ST, Rh, top, estilo del cabello, sobre(a, s, sale), dir(a, s)
  function resto(piezas, c) {
    var de = function (x) { return piezas.filter(function (p) { return p.papel === x; }); }, U = c.U, yn = c.C[c.N - c.nCue].y;
    de('mangas').forEach(function (p) {
      var V = U.vueltas(p), d = [-0.12]; V.forEach(function (v) { d.push(d[d.length - 1] + v.h * 0.97); });
      var rr = function (k) { var x = lim(c.Lb - d[k], 0, c.Lb), j = 1; while (j < c.yb.length - 1 && c.yb[j] < x) j++; return Math.max(c.Rb[j] + 0.14, V[Math.max(0, k - 1)].P / TAU * (k ? 1 : 0.8)); }, pB = function (x, r, a) { var u = sua(1 - x / 0.9); return [c.S[0] + x * sn(c.th) + r * sn(a) * cs(c.th) - 0.2 * u, c.S[1] - x * cs(c.th) + r * sn(a) * sn(c.th) - u * 0.55 * r * sn(a) + 0.1, r * cs(a)]; };
      c.out[p.key] = { par: true, g: U.malla(V, function (k, t) { return pB(d[k], rr(k), TAU * (t - 0.5)); }, function (k) { return pB(d[k], 0, 0); }, true) };
    });
    // Gorro y sombreros: la forma sale de los puntos de cada vuelta; donde el cabello es más grueso, la copa se estira. ajuste: ala (vueltas del doblez o del ala), aire (lo que sube sobre la cabeza)
    var est = c.estilo, sale = /crespo|rizos|rizado/.test(est) ? 1.12 + 0.07 * c.Rh : est === 'clasico' ? 0.1 + 0.24 * c.Rh : est ? 0.56 + 0.03 * c.Rh : 0.22, /* medido para que ningún cabello asome */ B = [], borde = null; for (var z = 0; z <= 60; z++) B.push(c.cab(c.ST * z / 60, sale));
    var pide = function (y) { var r = 0; for (var i = 1; i < B.length; i++) if ((B[i].y - y) * (B[i - 1].y - y) <= 0) r = Math.max(r, B[i].r, B[i - 1].r); return r; };
    piezas.filter(function (p) { return /^(gorro-puesto|sombrero-(pescador|ala|gorra))$/.test(p.papel); }).forEach(function (p) {
      var V = U.vueltas(p), K = V.length, aj = p.ajuste || {}, ala = Math.min(K - 2, aj.ala || 0), n = K - ala, gorro = p.papel === 'gorro-puesto', y = c.top + Math.max(aj.aire || 0.4, sale * 0.85), A = [{ r: 0.02, y: y }], r = 0, k;
      for (k = 1; k <= n; k++) A.push({ r: V[k - 1].P / TAU, y: y }); for (var o = 0; o < 3; o++) { var S = A.map(function (e) { return e.r; }); for (k = 1; k < n; k++) A[k].r = (S[k - 1] + 2 * S[k] + S[k + 1]) / 4; } // los aumentos no se ven como escalones
      for (k = 1; k <= n; k++) { var d = A[k].r - (A[k - 1].r0 || 0), hh = V[k - 1].h; A[k].r0 = A[k].r; y -= 0.97 * Math.sqrt(Math.max(hh * hh * 0.03, hh * hh - d * d)); A[k].y = y; A[k].r = Math.max(A[k].r0, Math.min(pide(y), A[k].r0 + 0.45)); } borde = A[n]; r = borde.r;
      for (k = n + 1; k <= K; k++) { var v = V[k - 1], g = V[k - 1].P / TAU - V[k - 2].P / TAU, u = k - n; if (gorro) { y = borde.y + v.h * 0.93 * u - v.h * 0.25; r = Math.max(borde.r - 0.05 * u, A[Math.max(1, n - u)].r) + (u === ala ? 0.2 : 0.32); } else { g = Math.min(g, v.h * 0.97); r += g; y += (p.papel === 'sombrero-ala' && u >= ala - 1 ? 0.5 : -1) * Math.sqrt(v.h * v.h - g * g) * (p.papel === 'sombrero-ala' ? 0.75 : 0.97); } A.push({ r: r, y: y }); }
      c.out[p.key] = { g: U.malla(V, function (k, t) { var a = TAU * (t - 0.5); return [A[k].r * sn(a), A[k].y, A[k].r * cs(a)]; }, function (k) { return gorro && k >= n ? [0, A[k].y, 0] : [0, (k < n ? A[k].y - 1.2 : A[k].y - 5), 0]; }, true) };
      de('sombrero-visera').forEach(function (z) { // visera: sale del borde al frente, más larga en el centro, y cae un poco a los lados
        var W = U.vueltas(z), Kv = W.length, a0 = W[0].P / 2 / borde.r, sal = Kv * W[0].h; c.out[z.key] = { g: U.malla(W, function (k, t) { var s = 2 * t - 1, a = a0 * s, x = k / Kv, d = sal * x * (1 - Math.pow(Math.abs(s), 2.6)), q = borde.r - 0.06 + d; return [q * sn(a), borde.y + 0.12 - d * 0.36 - 0.32 * sal * s * s * (0.35 + 0.65 * x) * 0.6, q * cs(a)]; }, function (k) { return [0, borde.y - 6, 0]; }, true) }; });
      de('sombrero-cinta').forEach(function (z) { var W = U.vueltas(z), en = function (y) { for (var i = 1; i <= n; i++) if (A[i].y <= y) return mez(A[i].r, A[i - 1].r, (y - A[i].y) / Math.max(A[i - 1].y - A[i].y, 1e-6)); return borde.r; }; c.out[z.key] = { g: U.malla(W, function (k, t) { var a = TAU * (t - 0.5), y = borde.y + 0.06 + (W.length - k) * W[0].h * 0.95, r = en(y) + 0.13; return [r * sn(a), y, r * cs(a)]; }, function (k) { return [0, borde.y, 0]; }, true) }; });
    });
    var ca0 = piezas.filter(function (p) { return p.papel === 'cabeza'; })[0], alam = ca0 && ((ca0.cara || {}).carita || {}).alambre;
    de('gafas').concat(alam && c.ojos ? [alam] : []).forEach(function (p) { // alam: gafas de solo alambre; no son una pieza tejida, van dibujadas sobre la cabeza
      var V = p === alam ? null : U.vueltas(p), cua = V ? (p.ajuste || {}).cuadrada : p.cuadrada, Rm = (V ? V[0].P / TAU : ca0.cara.mm / 20 * 1.62 + 0.06) * (cua ? 0.95 : 1), gr = Math.max(1, Rm / 1.15), an = Math.min(cua ? 0.36 : 0.26, Rm * (cua ? 0.34 : 0.26)) * gr, dob = function (z) { return cua ? (z < 0 ? -1 : 1) * Math.pow(Math.abs(z), 0.5) : z; }, ax = cua ? 1.06 : 1, ay = cua ? 0.86 : 1, o = c.ojos, X = o.r * sn(o.a), piel = function (x, y) { var r = 0, i; for (i = 0; i <= 60; i++) { var e = c.cab(c.ST * i / 60, 0); if (e.y <= y) { r = e.r; break; } } return Math.sqrt(Math.max(0.04, r * r - x * x)); }, z0 = piel(X, o.y) + 0.3, incl = o.a * 0.55;
      var pto = function (r, a) { var h = r * dob(sn(a)) * ax, x = X + h * cs(incl), y = o.y + r * dob(cs(a)) * ay; return [x, y, Math.max(z0 - h * sn(incl), piel(x, y) + 0.14 + (gr - 1) * 1.3)]; }, g = V ? U.malla(V, function (k, t) { return pto(Rm + an * (k - 0.5), TAU * (t - 0.5)); }, function () { return [X, o.y, z0 - 3]; }, true) : { extras: [] }, col = V ? V[0].col[0] : p.color;
      var a = pto(Rm, -PI * 0.42), L = [[a[0], a[1], a[2] + 0.05], [0, a[1] + 0.12, Math.max(a[2], piel(0, a[1]) + 0.16) + 0.05]], q = pto(Rm + an * 0.4, PI * 0.42), P = [q], a0 = Math.atan2(q[0], q[2]), r0 = Math.hypot(q[0], q[2]); for (var i = 1; i <= 8; i++) { var f = mez(a0, 1.42, i / 8), y = mez(q[1], o.y + 0.35, i / 8); P.push([0, 0, 0].map(function (_, j) { var r = Math.max(mez(r0, 0, i / 3), piel(0, y) + 0.16); return j === 1 ? y : r * (j ? cs(f) : sn(f)); })); }
      [L, P].forEach(function (l) { for (var i = 1; i < l.length; i++) g.extras.push({ tipo: 'linea', a: l[i - 1], b: l[i], w: V ? (cua ? 0.3 : 0.2) * gr : 0.12 * Math.sqrt(gr), color: col }); });
      if (!V) { for (var q1 = 0; q1 < 28; q1++) g.extras.push({ tipo: 'linea', a: pto(Rm, TAU * q1 / 28), b: pto(Rm, TAU * (q1 + 1) / 28), w: 0.12 * Math.sqrt(gr), color: col }); var ec = c.out[piezas.filter(function (z) { return z.papel === 'cuerpo'; })[0].key]; if (ec) g.extras.forEach(function (e) { [1, -1].forEach(function (k) { ec.g.extras.push(Object.assign({}, e, { a: [k * e.a[0], e.a[1], e.a[2]], b: [k * e.b[0], e.b[1], e.b[2]] })); }); }); return; }
      c.out[p.key] = { par: true, g: g };
    });
    var frente = function (y, x) { var b = c.en(y), t = telaEn(c.ropa, y), a = Math.max(b.a, t.a), z = Math.max(b.b, t.b); return z * Math.sqrt(Math.max(0.2, 1 - Math.pow(x / a, 2))); };
    de('bufanda').forEach(function (p) {
      var V = U.vueltas(p), K = V.length, L = V[0].P, an = K * V[0].h, e = c.C[c.N - c.nCue], ra = Math.max(e.a, telaEn(c.ropa, yn).a) + 0.3, rb = Math.max(e.b, telaEn(c.ropa, yn).b) + 0.3, vta = PI * (ra + rb) * 1.02, cae = Math.max(0.5, (L - vta) / 2), yb = yn + 0.22;
      var pos = function (k, t) {
        var s = t * L, w = (k / K - 0.5) * an, izq = s < L / 2, x = izq ? s : L - s, sg = izq ? -1 : 1, lo = (izq ? 0 : 0.18), u = x - cae; // u < 0: punta que cuelga
        var f = Math.max(0, u) / vta * TAU, g = sua((u + 0.5) / 1.3), xl = sg * (0.42 + 0.1 * Math.max(0, -u)), yl = yb - 0.2 + Math.min(0, u) * 0.97, ab = -w / an; // en el cuello, el borde de abajo se abre hacia afuera
        var A = [xl + w * 0.8, yl, frente(yl, xl) + 0.24 + lo], fi = sg * (f + 0.12), B = [(ra + 0.16 * ab * 2 + lo * 0.4) * sn(-fi + (izq ? 0 : 0)), yb + w * 0.55, (rb + 0.16 * ab * 2 + lo * 0.4) * cs(fi)]; B[0] = (ra + 0.32 * ab + lo * 0.4) * sn(fi);
        return [0, 1, 2].map(function (i) { return mez(A[i], B[i], g); });
      };
      c.out[p.key] = { g: U.malla(V, pos, function () { return [0, yb, 0]; }, true) };
    });
    de('lazo-cuello').forEach(function (p) { var y = yn - 0.25; c.out[p.key] = { g: lazada(U.vueltas(p), U, [0, y, frente(y, 0) + 0.34], [1, 0, 0], [0, 1, 0], [0, 0, 1]) }; });
    de('lazo').forEach(function (p) {
      var a = 0.62, s = c.ST * 0.2, z = c.dir(a, s), o = c.sobre(a, s, /crespo|rizos|rizado/.test(c.estilo) ? 1 : 0.6), x = [cs(a), 0, -sn(a)], h = x[0] * z[0] + x[2] * z[2]; x = x.map(function (q, i) { return q - h * z[i]; }); var l = Math.hypot(x[0], x[1], x[2]); x = x.map(function (q) { return q / l; });
      var y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]]; if (y[1] < 0) y = y.map(function (q) { return -q; }); c.out[p.key] = { g: lazada(U.vueltas(p), U, o, x, y, z) };
    });
  }
  var api = { abrigo: abrigo, resto: resto, calzado: calzado }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.LRPrendas3D = api;
})(typeof window !== 'undefined' ? window : this);
