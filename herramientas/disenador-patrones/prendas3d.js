/* Prendas sueltas sobre el cuerpo base (bases.js, 29-dic-2026): abrigo o chaleco abierto, mangas, gorro, bufanda, corbatín y moño.
   Lo llama cuerpo3d.js: abrigo() antes de colgar los brazos y el cabello, para que los dos salgan por encima de la tela; resto() al final.
   Navegador: window.LRPrendas3D; node: module.exports. */
(function (raiz) {
  'use strict';
  var TAU = Math.PI * 2, PI = Math.PI, sn = Math.sin, cs = Math.cos, lim = function (x, a, b) { return Math.max(a, Math.min(b, x)); }, sua = function (x) { x = lim(x, 0, 1); return x * x * (3 - 2 * x); }, mez = function (a, b, t) { return a + (b - a) * t; };
  function telaEn(ropa, y) { var r = { a: 0, b: 0 }; ropa.forEach(function (A) { for (var i = 1; i < A.length; i++) if (A[i].y <= y + 0.05 && A[i - 1].y >= y - 0.05) { r.a = Math.max(r.a, A[i].a, A[i - 1].a); r.b = Math.max(r.b, A[i].b, A[i - 1].b); } }); return r; }
  // c: { C: contorno del cuerpo, N, nCue, en(y), ropa, out, U }
  function abrigo(piezas, c) {
    piezas.filter(function (p) { return p.papel === 'ropa-abierta'; }).forEach(function (p) {
      var V = c.U.vueltas(p), arc = 0.9, k0 = c.N - c.nCue, e = c.C[k0], y = e.y + 0.12, A = [{ a: e.a + 0.16, b: e.b + 0.16, y: y }];
      V.forEach(function (v, i) {
        var m = A[i], paso = v.h, a, b, d; for (var r = 0; r < 3; r++) { var yy = y - paso, bo = c.en(Math.max(yy, 0.2)), te = telaEn(c.ropa, yy), P = v.P / arc, q = mez(1.25, 1.12, i / V.length); b = Math.max(bo.b + 0.22, te.b ? te.b + 0.16 : 0, m.b - 0.1); a = Math.max(bo.a + 0.24, te.a ? te.a + 0.16 : 0, m.a - 0.1); var li = P / (PI * (q + 1)); b = Math.max(b, Math.min(li, m.b + v.h * 0.4)); a = Math.max(a, Math.min(q * li, m.a + v.h * 0.4)); d = lim((a + b - m.a - m.b) / 2, 0, v.h * 0.93); paso = Math.sqrt(v.h * v.h - d * d) * 0.97; }
        y -= paso; A.push({ a: a, b: b, y: Math.max(0.12, y) });
      });
      c.ropa.push(A); c.out[p.key] = { g: c.U.malla(V, function (k, t) { var e = A[k], a = PI + TAU * arc * (t - 0.5); return [e.a * sn(a), e.y, e.b * cs(a)]; }, function (k) { return [0, A[k].y - (k < 3 ? 0.4 : 0), 0]; }, true) };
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
    de('gorro-puesto').forEach(function (p) {
      var V = U.vueltas(p), K = V.length, sale = /crespo|rizos|rizado/.test(c.estilo) ? 1.12 + 0.07 * c.Rh : c.estilo === 'clasico' ? 0.1 + 0.24 * c.Rh : c.estilo ? 0.56 + 0.03 * c.Rh : 0.22, /* medido para que ningún cabello asome */ s = [0]; V.forEach(function (v) { s.push(s[s.length - 1] + v.h * 0.97); });
      var A = s.map(function (x, k) { var e = c.cab(x / (1 + sale / c.Rh), sale + (k > K - 3 ? 0.14 : 0)); return { r: k ? e.r : 0.02, y: e.y }; });
      c.out[p.key] = { g: U.malla(V, function (k, t) { var a = TAU * (t - 0.5); return [A[k].r * sn(a), A[k].y, A[k].r * cs(a)]; }, function (k) { return [0, A[k].y - 1.2, 0]; }, true) };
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
  var api = { abrigo: abrigo, resto: resto }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.LRPrendas3D = api;
})(typeof window !== 'undefined' ? window : this);
