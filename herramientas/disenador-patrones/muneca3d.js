/* Muñeca de pie con ropa, para piezas escritas o pegadas: piernas largas con pie en óvalo, cuerpo tejido sobre las piernas,
   brazos cosidos en la vuelta, peluca de mechones, blusas, faldas, zapatos, capucha y capa.
   poner(piezas) -> { key: { g: geometría ya puesta en su lugar, par: true si va repetida en espejo } } y cabezaY.
   Lo usa visor3d.js (armar) cuando hay una pieza «piernas-largas». Navegador: window.LRMuneca; node: module.exports. */
(function (raiz) {
  'use strict';
  var TAU = Math.PI * 2, G = Math.PI / 180;
  var lim = function (x, a, b) { return Math.max(a, Math.min(b, x)); }, sua = function (x) { x = lim(x, 0, 1); return x * x * (3 - 2 * x); };
  // Vueltas de una pieza: puntos, colores y alto de cada una (lee las caras que ya dibuja el visor).
  function vueltas(p) {
    var V = []; p.geo.q.forEach(function (c) { var v = V[c.v - 1] = V[c.v - 1] || { n: 0, col: [] }; if (v.col[c.i] === undefined) v.col[c.i] = c.c; v.n = Math.max(v.n, c.i + 1); });
    V = V.filter(Boolean); V.forEach(function (v, k) { v.h = p.h * ((p.altos || [])[k] || 1); v.P = v.n * p.w; }); return V;
  }
  // Tela: pos(k, t) da el punto del borde k (0 = comienzo) en el lugar t de la vuelta; centro(k) sirve para saber cuál es el lado de afuera.
  function malla(V, pos, centro, doble) {
    var q = [];
    V.forEach(function (v, k) {
      for (var i = 0; i < v.n; i++) {
        var a = i / v.n, z = (i + 1) / v.n, P = [pos(k, a), pos(k, z), pos(k + 1, z), pos(k + 1, a)], u = [0, 1, 2].map(function (j) { return P[1][j] + P[2][j] - P[0][j] - P[3][j]; }), w = [0, 1, 2].map(function (j) { return P[2][j] + P[3][j] - P[0][j] - P[1][j]; });
        var n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(n[0], n[1], n[2]) || 1, c = centro(k), s = 0;
        [0, 1, 2].forEach(function (j) { s += n[j] * ((P[0][j] + P[2][j]) / 2 - c[j]); }); l *= s < 0 ? -1 : 1; n = n.map(function (x) { return x / l; });
        q.push({ p: P, c: v.col[i], n: n, v: k + 1, i: i }); if (doble) q.push({ p: [P[1], P[0], P[3], P[2]].map(function (x) { return x.map(function (y, j) { return y - n[j] * 0.06; }); }), c: v.col[i], n: n.map(function (x) { return -x; }), v: k + 1, i: i });
      }
    });
    return { q: q, extras: [] };
  }
  // Pie y pierna: la suela en óvalo va acostada; al disminuir en la punta el borde se corre hacia el talón y sube la pierna.
  function pierna(V, oL, talon, sale, base) {
    var mx = 0, km = 0, kf, A = [], y = 0, k, fin; V.forEach(function (v, i) { if (v.P > mx + 1e-6 && i < 12) { mx = v.P; km = i; } });
    for (kf = km; kf < V.length - 1 && V[kf + 1].P < V[kf].P + 1e-6 || (V[kf + 1] && V[kf + 1].n === V[kf].n && kf < km + 3); kf++); fin = V[Math.min(kf, V.length - 1)].P;
    for (k = 0; k <= V.length; k++) {
      var v = V[Math.max(0, k - 1)], P = k ? v.P : 0, o = k ? k - 1 <= km ? oL : oL * sua((P - fin) / Math.max(mx - fin, 0.1)) : oL;
      if (k > kf + 1) o = 0;
      var r = k ? Math.max(0.12, (P - 4 * o) / TAU) : 0.02;
      if (k) { var a = A[k - 1], sube = k - 1 <= km && v.P > (V[k - 2] || { P: 0 }).P + 1e-6; y += sube ? 0.05 : k - 1 > km && k <= kf + 1 && v.P < V[k - 2].P ? v.h * 0.62 : v.h * 0.96; }
      A.push({ r: r, o: o, y: y });
    }
    for (k = kf + 2; k < A.length - 1; k++) A[k].r = (A[k - 1].r + 2 * A[k].r + A[k + 1].r) / 4;
    var hk = A[Math.min(kf + 2, A.length - 1)].r; if (talon == null) talon = hk;
    A.forEach(function (a) { a.r += sale; a.z = Math.max(a.o + a.r - talon - sale, 0); a.y += base; });
    return { A: A, talon: talon, alto: y, pos: function (k, t, x0) {
      var a = A[k], P = TAU * a.r + 4 * a.o, s = (t - 0.5) * P, g = s < 0 ? -1 : 1, q = Math.abs(s), c = a.r * Math.PI / 2, x, z, e;
      if (q <= c) { e = q / a.r; x = a.r * Math.sin(e); z = a.o + a.r * Math.cos(e); } else if (q <= c + 2 * a.o) { x = a.r; z = a.o - (q - c); } else { e = (q - c - 2 * a.o) / a.r; x = a.r * Math.cos(e); z = -a.o - a.r * Math.sin(e); }
      return [x0 + g * x, a.y, z + a.z];
    } };
  }
  function poner(piezas) {
    var de = function (x) { return piezas.filter(function (p) { return p.papel === x; }); }, out = {}, pi = de('piernas-largas')[0], cu = de('cuerpo')[0], ca = de('cabeza')[0];
    var k, vp = vueltas(pi), pr = pierna(vp, (pi.ovalo || 0) / 2, null, 0, 0), Lp = pr.alto, rt = pr.A[pr.A.length - 1].r, xp = rt * 1.04;
    out[pi.key] = { par: true, g: malla(vp, function (k, t) { return pr.pos(k, t, xp); }, function (k) { return [xp, pr.A[k].y + (k < 3 ? 1 : 0), pr.A[k].z]; }) };
    // cuerpo: óvalo ancho sobre las dos piernas, que se va redondeando hasta el cuello
    var C = [], hom = 0, vc = cu ? vueltas(cu) : [], med = vc.map(function (v) { return v.P; }).slice(Math.floor(vc.length * 0.35), Math.floor(vc.length * 0.7)).sort(function (a, b) { return a - b; })[Math.floor(vc.length * 0.17)] || 0;
    if (cu) {
      var y = Lp - 0.15, ant = 0; C.push({ a: xp + rt * 0.9, b: rt * 0.9, y: y });
      vc.forEach(function (v, i) { if (v.P >= med * 0.97) hom = i; });
      vc.forEach(function (v, i) { var u = i / vc.length, q = i <= hom ? 1.5 - 0.12 * u / Math.max(hom / vc.length, 0.1) : 1.38 - 0.38 * (i - hom) / Math.max(1, vc.length - 1 - hom), b = v.P / (Math.PI * (q + 1)), d = ant ? b * (1 + q) / 2 - ant : 0; ant = b * (1 + q) / 2; y += Math.sqrt(Math.max(v.h * v.h * 0.2, v.h * v.h - d * d)) * 0.97; C.push({ a: q * b, b: b, y: y }); });
      out[cu.key] = { g: malla(vc, function (k, t) { var e = C[k], a = TAU * (t - 0.5); return [e.a * Math.sin(a), e.y, e.b * Math.cos(a)]; }, function (k) { return [0, C[k].y, 0]; }) };
    } else C = [{ a: 1, b: 1, y: Lp }, { a: 1, b: 1, y: Lp + 1 }];
    var yC = C[C.length - 1].y, yHom = C[Math.max(0, hom - 1)].y, aHom = C[Math.max(0, hom - 1)].a;
    function cuerpoEn(y) { // óvalo del cuerpo a cierta altura; más abajo, las dos piernas juntas
      if (y <= C[0].y) { var m = pr.A[pr.A.length - 1]; for (var j = 1; j < pr.A.length; j++) if (pr.A[j].y >= y) { m = pr.A[j]; break; } return { a: xp + m.r, b: m.r }; }
      for (var i = 1; i < C.length; i++) if (C[i].y >= y) { var f = (y - C[i - 1].y) / Math.max(C[i].y - C[i - 1].y, 1e-3); return { a: C[i - 1].a + (C[i].a - C[i - 1].a) * f, b: C[i - 1].b + (C[i].b - C[i - 1].b) * f }; }
      return C[C.length - 1];
    }
    // ropa: baja por encima del cuerpo; si tiene más puntos que el contorno se abre, y lo que sobra hace ondas (boleros)
    var telas = [], capaN = 0;
    piezas.filter(function (p) { return /^ropa-|^capa$/.test(p.papel); }).forEach(function (p) {
      var V = vueltas(p), sale = 0.15 + 0.13 * capaN++, capa = p.papel === 'capa', abre = capa ? 0.35 : V.length > 24 ? 0.24 : 0.72, y = (p.papel === 'ropa-cuello' || capa ? yHom + (yC - yHom) * 0.52 : p.papel === 'ropa-pecho' ? yHom + 0.15 : C[0].y + (yHom - C[0].y) * 0.52) + ((p.ajuste || {}).y || 0), y0 = y, A = [], e = 0;
      if (capa) sale += 0.35;
      for (k = 0; k <= V.length; k++) {
        var v = V[Math.max(0, k - 1)], H = k ? v.h : 0, c0 = cuerpoEn(y), Pf = Math.PI * (c0.a + c0.b + 2 * sale), P = capa ? v.P * 1.75 : Math.min(v.P, V.slice(k).reduce(function (m, x) { return Math.min(m, x.P); }, 1e9) + (p.papel === 'ropa-cuello' ? 1.2 : 1e9)), q = Math.max(0, (P - Pf) / TAU), e1 = k ? lim(q, e - 0.7 * H, e + abre * H) : Math.min(q, 0.15), pa = A[k - 1], c = c0;
        if (k) { var yy = y, lon = 0; do { yy -= 0.02; c = cuerpoEn(yy); lon = Math.hypot(c.a + e1 - pa.a + sale, yy - y); } while (lon < H && y - yy < H); y = yy; }
        e = e1; var a = c.a + sale + e, b = c.b + sale + e; if (pa) { a = Math.max(a, pa.a - 0.45 * H); b = Math.max(b, pa.b - 0.45 * H); }
        var per = Math.PI * (a + b), sob = capa ? 0 : Math.max(0, P / per - 1.04), m = Math.max(6, Math.round(per / 2)); // m ondas de unos 2 cm
        A.push({ a: a, b: b, y: y, m: m, on: Math.min(0.55, 2 * per / TAU / m * Math.sqrt(sob)) });
      }
      var mm = A[A.length - 1].m, arco = capa ? 0.6 : 1;
      telas.push({ A: A, capa: capa });
      out[p.key] = { quieta: 'y', g: malla(V, function (k, t) { var e = A[k], a = capa ? Math.PI + TAU * arco * (t - 0.5) : TAU * (t - 0.5), o = 1 + e.on * Math.sin(mm * a) / Math.max(e.a, 1); return [e.a * o * Math.sin(a), Math.max(0.05, e.y), e.b * o * Math.cos(a) + (e.on ? 0.3 * e.on * Math.sin(mm * a) * Math.cos(a) : 0)]; }, function (k) { return [0, A[k].y + (k < 2 ? -0.3 : 0), 0]; }, true) };
    });
    // brazos: cuelgan del hombro y se abren lo necesario para no meterse en la falda
    var br = de('brazos')[0], vb = br ? vueltas(br) : null, Lb = 0, rb = 0.5, th = 13 * G, S = [aHom * 0.93, yHom, 0], Rb = [0.02], yb = [0];
    if (br) {
      vb.forEach(function (v, i) { var r = v.P / TAU, d = r - Rb[i]; Lb += Math.sqrt(Math.max(v.h * v.h * 0.25, v.h * v.h - d * d)); Rb.push(r); yb.push(Lb); }); rb = Rb[Rb.length - 1]; S[1] = yHom - rb * 0.3;
      for (k = 0; k < 40; k++) { var choca = telas.some(function (T) { return T.A.some(function (e) { var d = (S[1] - e.y) / Math.cos(th); return d > Lb * 0.25 && d < Lb && e.a + rb * 0.9 > S[0] + d * Math.sin(th); }); }); if (!choca) break; th += 1 * G; }
    }
    var pB = function (d, r, a) { return [S[0] + d * Math.sin(th) + r * Math.sin(a) * Math.cos(th), S[1] - d * Math.cos(th) + r * Math.sin(a) * Math.sin(th), S[2] + r * Math.cos(a)]; }; // d = distancia desde el hombro
    if (br) out[br.key] = { par: true, g: malla(vb, function (k, t) { return pB(Lb - yb[k], Rb[k], TAU * (t - 0.5)); }, function (k) { return pB(Lb - yb[k] - (k ? 0 : 0.5), 0, 0); }) };
    de('mangas').forEach(function (p, i) { var V = vueltas(p), d = [-0.25]; V.forEach(function (v) { d.push(d[d.length - 1] + v.h * 0.97); }); var rr = function (k) { var x = lim(Lb - d[k], 0, Lb), j = 1; while (j < yb.length - 1 && yb[j] < x) j++; return Math.max(Rb[j] + 0.13, V[Math.max(0, k - 1)].P / TAU) + 0.02 * i; }; out[p.key] = { par: true, g: malla(V, function (k, t) { return pB(d[k], rr(k), TAU * (t - 0.5)); }, function (k) { return pB(d[k], 0, 0); }, true) }; });
    var rPierna = function (y) { for (var j = 1; j < pr.A.length; j++) if (pr.A[j].y >= y) return pr.A[j].r; return rt; };
    de('perneras').forEach(function (p) { var V = vueltas(p), y = [Lp + 0.25]; V.forEach(function (v) { y.push(y[y.length - 1] - v.h * 0.97); }); out[p.key] = { par: true, g: malla(V, function (k, t) { var r = Math.max(rPierna(y[k]) + 0.16, V[Math.max(0, k - 1)].P / TAU), a = TAU * (t - 0.5); return [Math.max(xp + r * Math.sin(a), 0.02), y[k], r * Math.cos(a)]; }, function (k) { return [xp, y[k], 0]; }, true) }; });
    de('zapatos-pie').forEach(function (p) {
      var V = vueltas(p), z = pierna(V, (p.ovalo || pi.ovalo || 0) / 2, pr.talon, 0.13, -0.14), pie = pr.A.filter(function (a) { return a.o > 0.3; }), punta = Math.max.apply(null, pie.map(function (a) { return a.z + a.o + a.r; }).concat([1])), zp = Math.max.apply(null, z.A.map(function (a) { return a.z + a.o + a.r; })), falta = Math.max(0, punta + 0.12 - zp) / 2;
      z.A.forEach(function (a, k) { if (a.o > 0.05) { a.o += falta; a.z += falta; } else { var j = 1; while (j < pr.A.length - 1 && pr.A[j].y < a.y) j++; a.o = Math.max(a.o, pr.A[j].o); a.r = Math.max(a.r, pr.A[j].r + 0.13); a.z = Math.max(a.z, pr.A[j].z); } });
      out[p.key] = { par: true, g: malla(V, function (k, t) { return z.pos(k, t, xp); }, function (k) { return [xp, z.A[k].y + (k < 3 ? 1 : 0), z.A[k].z]; }, true) };
    });
    // cabeza: contorno desde la coronilla, para apoyar pelo, gorros y capucha
    var an = ca ? ca.geo.anillos : [{ r: 0, y: 0 }, { r: 3, y: 3 }, { r: 1, y: 6 }], Hh = an[an.length - 1].y, cabezaY = yC + Hh * 0.41, top = cabezaY + Hh / 2, Sx = [0], Rh = 0;
    for (k = 1; k < an.length; k++) Sx.push(Sx[k - 1] + Math.hypot(an[k].r - an[k - 1].r, an[k].y - an[k - 1].y)); an.forEach(function (a) { Rh = Math.max(Rh, a.r); });
    var ST = Sx[Sx.length - 1];
    function cab(s, sale) { s = lim(s, 0, ST); var j = 1; while (j < Sx.length - 1 && Sx[j] < s) j++; var f = (s - Sx[j - 1]) / Math.max(Sx[j] - Sx[j - 1], 1e-3), i0 = Math.max(0, j - 2), i1 = Math.min(an.length - 1, j + 1), dr = an[i1].r - an[i0].r, dy = an[i1].y - an[i0].y, l = Math.hypot(dr, dy) || 1; return { r: an[j - 1].r + (an[j].r - an[j - 1].r) * f + dy / l * sale, y: top - an[j - 1].y - (an[j].y - an[j - 1].y) * f + dr / l * sale }; }
    var rEn = function (y) { for (var i = 1; i < an.length; i++) if (top - an[i].y <= y) return an[i].r; return 0; };
    de('peluca').forEach(function (p) {
      var V = vueltas(p), s = [0], q; V.forEach(function (v) { s.push(s[s.length - 1] + v.h); });
      q = malla(V, function (k, t) { var c = cab(s[k], 0.16), a = TAU * (t - 0.5); return [c.r * Math.sin(a), c.y, c.r * Math.cos(a)]; }, function () { return [0, cabezaY, 0]; }).q;
      var grupos = String(p.mechones || '').split('|').map(function (g) { var L = []; (g.match(/\d+\s*[x×]\s*\d+(?:\s*riz\w*)?/gi) || []).forEach(function (m) { var a = /(\d+)\D+(\d+)(.*)/.exec(m); for (var i = 0; i < Math.min(60, +a[1]); i++) L.push({ n: Math.min(120, +a[2]), riz: /riz/i.test(a[3]) }); }); return L; }), color = V[V.length - 1].col[0], sF = s[s.length - 1];
      grupos.forEach(function (L, gi) {
        if (!L.length) return; var mn = Math.min.apply(null, L.map(function (x) { return x.n; })), Mx = Math.max.apply(null, L.map(function (x) { return x.n; })), corto = mn < Mx * 0.7, cc = 0, N = L.length, ini = Math.max(0.6, sF - 0.15 - gi * p.h * 1.3);
        if (corto) { var sm = 0; L.forEach(function (x, i) { if (x.n <= mn * 1.15) { cc += i; sm++; } }); cc = cc / sm; } // el flequillo va al frente
        L.forEach(function (x, i) {
          var largo = x.n * p.w, az = corto || Mx < 14 ? TAU * (i - cc) / N : (i + 0.5) / N * (TAU - 1.6) + 0.8, sale = 0.24 + gi * 0.26 + (i % 2) * 0.05, an0; az = Math.atan2(Math.sin(az), Math.cos(az)); an0 = az;
          var borde = 1.12, sg = az < 0 ? -1 : 1, lleva = Math.abs(az) < borde && largo > Rh * 1.75 ? sg * (borde + Math.abs(az) * 0.12) : null, col = { n: 1, col: [color], h: p.w }, F = [], sMax = Sx[an.reduce(function (m, a, j) { return a.r > an[m].r ? j : m; }, 0)] + 0.7, rCae = null, yCae = 0, j;
          for (j = 0; j <= x.n; j++) {
            var d = j * p.w, so = ini + d, az1 = lleva == null ? az : az + (lleva - az) * sua(d / (Rh * 0.95)), P;
            if (so < sMax || largo + ini < sMax + 1.2) P = cab(so, sale); else { if (rCae == null) { var c1 = cab(sMax, sale); rCae = c1.r; yCae = c1.y; } P = { r: rCae - 0.12 * Math.min(1, so - sMax), y: yCae - (so - sMax) }; }
            telas.forEach(function (T) { if (T.capa && Math.abs(az1) < 1.2) return; for (var u = 1; u < T.A.length; u++) if (T.A[u].y <= P.y && T.A[u - 1].y >= P.y - 0.3) { var e = T.A[u - 1].a > T.A[u].a ? T.A[u - 1] : T.A[u], re = 1 / Math.hypot(Math.sin(az1) / e.a, Math.cos(az1) / e.b) + e.on * 0.6 + 0.22 + gi * 0.2; if (re > P.r) P.r = re; } });
            if (x.riz) { var fz = TAU * d / 1.9 + i * 1.7, am = 0.3 * sua(d / 2.5); az1 += am * Math.sin(fz) / Math.max(P.r, 1); P = { r: P.r + am * Math.cos(fz) * 0.8, y: P.y }; }
            F.push([P, az1]);
          }
          for (j = 0; j < x.n; j++) {
            var m = p.h * 2 / 2 * (j > x.n - 2 ? 0.7 : 1), pt = function (f, l) { var a = f[1] + l * m / Math.max(f[0].r, 0.8); return [f[0].r * Math.sin(a), Math.max(0.1, f[0].y), f[0].r * Math.cos(a)]; }, a = F[j], b = F[j + 1], nx = [Math.sin(a[1]), lim((a[0].y - cabezaY) / Rh, -0.2, 0.9), Math.cos(a[1])], ln = Math.hypot(nx[0], nx[1], nx[2]), Q = [pt(a, -1), pt(a, 1), pt(b, 1), pt(b, -1)];
            q.push({ p: Q, c: col.col[0], n: nx.map(function (z) { return z / ln; }), v: V.length, i: 0 });
            if (a[0].y < cabezaY + 0.6) q.push({ p: [Q[1], Q[0], Q[3], Q[2]].map(function (z) { return [z[0] * 0.98, z[1], z[2] * 0.98]; }), c: col.col[0], n: nx.map(function (z) { return -z / ln; }), v: V.length, i: 0 });
          }
        });
      });
      out[p.key] = { g: { q: q, extras: [] } };
    });
    de('sombrero').forEach(function (p) {
      var V = vueltas(p), y = top + 0.55, A = [{ r: 0.02, y: y }];
      V.forEach(function (v, k) { var r = v.P / TAU, d = r - A[k].r; y -= Math.sqrt(Math.max(v.h * v.h * 0.1, v.h * v.h - d * d)); A.push({ r: Math.max(r, k > 3 ? rEn(y) + 0.42 : 0), y: y }); });
      var RM = Math.max.apply(null, A.map(function (a) { return a.r; })), kR = A.findIndex(function (a) { return a.r > RM - 0.05; }), yR = A[kR].y; if (RM > Rh + 0.8) A.forEach(function (a, k) { if (k < kR) a.y = yR + 1.5 * Math.sqrt(Math.max(0, 1 - Math.pow(a.r / (RM * 1.03), 2))); }); // boina: copa redondeada
      out[p.key] = { g: malla(V, function (k, t) { var a = TAU * (t - 0.5); return [A[k].r * Math.sin(a), A[k].y, A[k].r * Math.cos(a)]; }, function (k) { return [0, A[k].y - 1.2, 0]; }, true) };
    });
    de('capucha').forEach(function (p) { // en filas desde el cuello: rodea la cabeza, deja libre la cara y se cierra arriba
      var V = vueltas(p), K = V.length, ab = function (u) { return 66 * G * sua((1 - u) / 0.32) * (1 - 0.25 * sua((0.25 - u) / 0.25)); };
      out[p.key] = { g: malla(V, function (k, t) { var u = k / K, c = cab(ST * 0.95 * (1 - u) + 0.02, 0.78), a0 = ab(u), a = a0 + (TAU - 2 * a0) * t; if (u < 0.55 && u > 0.08) c.r = Math.max(c.r, (Rh + 0.62) * (0.86 + 0.14 * sua((u - 0.08) / 0.2))); return [c.r * Math.sin(a), c.y, c.r * Math.cos(a)]; }, function () { return [0, cabezaY, 0]; }, true) };
    });
    return { piezas: out, cabezaY: cabezaY, Rh: Rh + (de('capucha').length ? 0.8 : de('sombrero').length ? 0.5 : de('peluca').length ? 0.3 : 0), tapa: de('capucha').length || de('sombrero').length ? 0.6 : 0.2 };
  }
  var API = { poner: poner };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else raiz.LRMuneca = API;
})(typeof window !== 'undefined' ? window : this);
