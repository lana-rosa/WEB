/* Dibujo en 3D del cuerpo base para vestir (cuerpo-lr.js, 28-dic-2026): piernas que se funden con la cadera, torso que se angosta hasta el cuello,
   brazos pegados al hombro, orejas, falda sin boleros, cuello de camisa y cabellos peinados. El cabello es una superficie continua de hileras de
   cadeneta: cada hilera comparte el borde con la vecina, así no quedan huecos. Lo llama muneca3d.js cuando el cuerpo trae el ajuste «parejo».
   Navegador: window.LRCuerpo3D; node: module.exports. */
(function (raiz) {
  'use strict';
  var TAU = Math.PI * 2, PI = Math.PI, nodo = typeof module !== 'undefined' && module.exports, sn = Math.sin, cs = Math.cos;
  var lim = function (x, a, b) { return Math.max(a, Math.min(b, x)); }, sua = function (x) { x = lim(x, 0, 1); return x * x * (3 - 2 * x); }, mez = function (a, b, t) { return a + (b - a) * t; };
  var resta = function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }, mas = function (a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }, cruz = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }, uni = function (a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, dis = function (a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); };
  function poner(piezas, U) {
    var CL = nodo ? require('./cuerpo-lr.js') : raiz.LRCuerpo, de = function (x) { return piezas.filter(function (p) { return p.papel === x; }); }, out = {}, k;
    var pi = de('piernas-largas')[0], cu = de('cuerpo')[0], ca = de('cabeza')[0], br = de('brazos')[0], pel = de('peluca')[0], vueltas = U.vueltas, malla = U.malla;
    // ---------- piernas y cuerpo ----------
    var vp = vueltas(pi), pr = U.pierna(vp, (pi.ovalo || 0) / 2, null, 0, 0), n = pr.A.length - 1, rt = pr.A[n].r, xp = rt * 1.06, Lp = pr.alto, vc = vueltas(cu), P0 = vc[0].P;
    var A0 = xp + rt * 1.06, B0 = Math.max(P0 / PI - A0, rt * 1.2), nm = Math.min(+(cu.ajuste || {}).parejo === 2 ? Math.max(2, Math.round(n * 0.16)) : 5, n - 5), C = [{ a: A0, b: B0, y: Lp }], y = Lp, q0 = A0 / B0;
    var nuevo = +(cu.ajuste || {}).parejo === 2, zx = Math.max(xp, Math.max.apply(null, pr.A.map(function (a) { return a.r; })) * 1.2), xk = function (k) { return nuevo ? mez(zx, xp, sua((k / n - 0.4) / 0.6)) : xp; }; // 2: cuerpo del 31-dic-2026; los guardados antes se dibujan como antes. // el zapato es más ancho que la pierna: los dos se tocan, no se meten uno en otro
    out[pi.key] = { par: true, g: malla(vp, function (k, t) {
      var p = pr.pos(k, t, xk(k)), w = sua((k - (n - nm)) / nm); if (!w) return p;
      var f = TAU * (t - 0.5) - PI / 2; if (f < -PI) f += TAU; // ángulo desde el lado de afuera
      var af = Math.abs(f) / PI, s = f < 0 ? 1 : -1, x, z; if (af <= 0.8) { x = A0 * cs(af / 0.8 * PI / 2); z = s * B0 * sn(af / 0.8 * PI / 2); } else { x = 0.02; z = s * B0 * (1 - (af - 0.8) / 0.2); }
      return [mez(p[0], x, w), p[1], mez(p[2], z, w)];
    }, function (k) { return [xk(k), pr.A[k].y + (k < 3 ? 1 : 0), pr.A[k].z]; }) };
    vc.forEach(function (v, i) { var u = (i + 1) / vc.length, q = mez(q0, 1.12, sua(u)), b = v.P / (PI * (q + 1)), c = C[i], d = (q * b + b - c.a - c.b) / 2; y += Math.sqrt(Math.max(v.h * v.h * 0.3, v.h * v.h - d * d)) * 0.97; C.push({ a: q * b, b: b, y: y }); });
    var pC = function (k, t, s) { var e = C[k], a = TAU * (t - 0.5); return [(e.a + (s || 0)) * sn(a), e.y, (e.b + (s || 0)) * cs(a)]; }, N = C.length - 1, yC = C[N].y, nCue = 2 + (N > 16 ? 1 : 0); if (nuevo) { nCue = 0; while (nCue < N - 4 && Math.abs(vc[N - 2 - nCue].P - vc[N - 1].P) < 1e-6) nCue++; nCue = Math.max(1, nCue); }
    out[cu.key] = { g: malla(vc, pC, function (k) { return [0, C[k].y, 0]; }) };
    function en(y) { if (y <= C[0].y) return { a: C[0].a, b: C[0].b }; for (var i = 1; i <= N; i++) if (C[i].y >= y) { var f = (y - C[i - 1].y) / Math.max(C[i].y - C[i - 1].y, 1e-3); return { a: mez(C[i - 1].a, C[i].a, f), b: mez(C[i - 1].b, C[i].b, f) }; } return C[N]; }
    var ropa = []; // lo que el cabello largo y los brazos no deben atravesar
    var bota = de('bota-cana')[0], kb0 = bota ? Math.min(n, bota.ajuste.desde + vueltas(bota).length) : 0, bt = bota ? { a: xk(kb0) + pr.A[kb0].r + 0.62, b: pr.A[kb0].r + 0.62, y: pr.A[kb0].y + 0.3 } : { a: 0, b: 0, y: -1 }; // la falda pasa por fuera de la caña de la bota
    de('ropa-cintura').forEach(function (p) { // falda: sale de la cintura y se abre pareja, sin ondas
      var V = vueltas(p), kc = nuevo ? Math.min(N - 2, (cu.ajuste.cad || 3) + 1) : N > 16 ? 5 : 4, y = C[kc].y + 0.05, c = C[kc], A = [{ a: c.a + 0.12, b: c.b + 0.12, y: y }]; V.forEach(function (v, i) { var m = A[i], c = en(y), q = mez(m.a / m.b, 1.12, 0.12), b = v.P / (PI * (q + 1)), a = Math.max(q * b, c.a + 0.16), d; b = Math.max(b, c.b + 0.16); if (y - v.h < bt.y + 1.2) { a = Math.max(a, bt.a); b = Math.max(b, bt.b); } d = lim((a + b - m.a - m.b) / 2, 0, v.h * 0.85); a = m.a + d * 1.0; b = m.b + d; y -= Math.sqrt(v.h * v.h - d * d) * 0.97; A.push({ a: a, b: b, y: Math.max(0.1, y) }); });
      ropa.push(A); out[p.key] = { g: malla(V, function (k, t) { var e = A[k], a = TAU * (t - 0.5); return [e.a * sn(a), e.y, e.b * cs(a)]; }, function (k) { return [0, A[k].y - 0.3, 0]; }, true) };
    });
    var PR = nodo ? require('./prendas3d.js') : raiz.LRPrendas3D; if (PR && PR.calzado) PR.calzado(piezas, { n: n, x: xk, pos: function (k, t) { return pr.pos(k, t, xk(k)); }, A: pr.A, out: out, U: U });
    if (PR) PR.abrigo(piezas, { C: C, N: N, nCue: nCue, en: en, ropa: ropa, out: out, U: U }); // prendas sueltas de bases.js
    // brazos: salen del hombro, justo debajo del cuello, y cuelgan pegados al cuerpo
    var vb = vueltas(br), Rb = [0.02], yb = [0], Lb = 0, kS = N - nCue - (nuevo ? Math.max(1, Math.round((N - nCue) * 0.13)) : 1), S = [C[kS].a * (nuevo ? 0.97 : 0.86), C[kS].y - 0.12, 0], th = 0.2; vb.forEach(function (v, i) { var r = v.P / TAU, d = r - Rb[i]; Lb += Math.sqrt(Math.max(v.h * v.h * 0.25, v.h * v.h - d * d)); Rb.push(r); yb.push(Lb); });
    var filo = C.map(function (e) { return { a: e.a, y: e.y }; }), rb = Rb[Rb.length - 1]; ropa.forEach(function (A) { filo = filo.concat(A); });
    for (k = 0; k < 60; k++) { if (!filo.some(function (e) { var d = (S[1] - e.y) / cs(th); return d > Lb * 0.3 && d < Lb && e.a + rb * (nuevo ? 0.5 : 0.92) > S[0] + d * sn(th); })) break; th += 0.0175; }
    var pB = function (k, t) { var d = Lb - yb[k], r = Rb[k], a = TAU * (t - 0.5), u = sua(1 - d / 0.9); return [S[0] + d * sn(th) + r * sn(a) * cs(th) - 0.2 * u, S[1] - d * cs(th) + r * sn(a) * sn(th) - u * 0.55 * r * sn(a), r * cs(a)]; };
    out[br.key] = { par: true, g: malla(vb, pB, function (k) { var d = Lb - yb[k] - (k ? 0 : 0.5); return [S[0] + d * sn(th), S[1] - d * cs(th), 0]; }) };
    de('cuello-camisa').forEach(function (p) { // solapa doblada hacia afuera, abierta adelante, con la fila de botones
      var V = vueltas(p), K = V.length, kc = N - nCue, c = C[kc], arc = 0.93, g = malla(V, function (k, t) { var u = k / K, a = PI + TAU * arc * (t - 0.5), pun = Math.pow(Math.abs(2 * t - 1), 5), f = 0.2 * sn(PI * Math.min(1, u * 1.2) * 0.5) + (0.34 + 0.12 * pun) * u; return [(c.a + 0.05 + f) * sn(a), c.y + 0.34 * (1 - u) - (0.3 + 0.55 * pun) * u, (c.b + 0.05 + f) * cs(a)]; }, function (k) { return [0, c.y - 0.6, 0]; }, true), kb = N > 16 ? 5 : 4, ln = [];
      for (k = kb; k <= kc; k++) ln.push([0.03, C[k].y, C[k].b + 0.1]); g.extras.push({ tipo: 'curva', w: 0.12, color: p.bordadoColor, n: [0, 0.1, 1], pts: ln });
      [0.12, 0.42, 0.72].forEach(function (u) { var y = mez(C[kb].y, c.y, u), e = en(y); g.extras.push({ tipo: 'bola', p: [0.03, y, e.b + 0.13], r: 0.17, color: p.bordadoColor }); });
      out[p.key] = { g: g };
    });
    // ---------- cabeza ----------
    var an = ca.geo.anillos, Hh = an[an.length - 1].y, cabezaY = yC + Hh * (nuevo ? 0.42 : 0.435), top = cabezaY + Hh / 2, Sx = [0], Rh = 0; an.forEach(function (a, k) { Rh = Math.max(Rh, a.r); if (k) Sx.push(Sx[k - 1] + Math.hypot(a.r - an[k - 1].r, a.y - an[k - 1].y)); });
    var ST = Sx[Sx.length - 1], ojo = (ca.cara || {}).v || 16, gen = (ca.cara || {}).tipo === 'muneco' ? 'h' : 'm', sR = function (v) { v = lim(v, 0, an.length - 1); var i = Math.min(an.length - 2, Math.floor(v)); return mez(Sx[i], Sx[i + 1], v - i); };
    function cab(s, sale) { s = lim(s, 0, ST); var j = 1; while (j < Sx.length - 1 && Sx[j] < s) j++; var f = (s - Sx[j - 1]) / Math.max(Sx[j] - Sx[j - 1], 1e-3), T = function (i) { var a = an[Math.max(0, i - 2)], b = an[Math.min(an.length - 1, i + 2)]; return [b.r - a.r, b.y - a.y]; }, t0 = T(j - 1), t1 = T(j), dr = mez(t0[0], t1[0], f), dy = mez(t0[1], t1[1], f), l = Math.hypot(dr, dy) || 1; return { r: mez(an[j - 1].r, an[j].r, f) + dy / l * sale, y: top - mez(an[j - 1].y, an[j].y, f) + dr / l * sale }; }
    var sOjo = sR(ojo), yOjo = cab(sOjo, 0).y;
    de('orejas-lados').forEach(function (p) {
      var V = vueltas(p), K = V.length, R = V[K - 1].P / TAU * (K > 1 ? 1.12 : 1), c = [cab(sOjo, 0).r + R * 0.52, yOjo + 0.12, 0.05], i = 0.5;
      out[p.key] = { par: true, g: malla(V, function (k, t) { var a = TAU * (t - 0.5), r = R * k / K, x = r * sn(a) * 0.95, y = r * cs(a) * 1.12, z = 0.34 * (k / K) * (k / K); return [c[0] + x * cs(i) + z * sn(i), c[1] + y, c[2] - x * sn(i) + z * cs(i)]; }, function () { return [c[0] - 2 * sn(i), c[1], c[2] - 2 * cs(i) - 2]; }, true) };
    });
    // ---------- cabello ----------
    var est = pel ? (/estilo\s+(\w+)/.exec(pel.mechones || '') || [])[1] || 'largo' : '', q = [], color = pel ? vueltas(pel)[0].col[0] : '', W = 0.4;
    var bor = function (a) { return sR(CL.borde(Math.atan2(sn(a), cs(a)), ojo, an.length - 1, gen, nuevo)); }, dir = function (a, s) { var t = s / ST * PI; return [sn(t) * sn(a), cs(t), sn(t) * cs(a)]; }, deDir = function (d) { return [Math.atan2(d[0], d[2]), Math.acos(lim(d[1], -1, 1)) / PI * ST]; };
    var sobre = function (a, s, sale) { var c = cab(s, sale); return [c.r * sn(a), c.y, c.r * cs(a)]; };
    function cuadro(Q, nn, doble) { q.push({ p: Q, c: color, n: nn, v: 1, i: 0 }); if (doble) q.push({ p: [Q[1], Q[0], Q[3], Q[2]].map(function (z) { return mas(z, nn, -0.07); }), c: color, n: nn.map(function (z) { return -z; }), v: 1, i: 0 }); }
    // hileras entre curvas vecinas: F[j](u) da el punto; ctr(P) el punto de adentro para saber cuál es el lado de afuera
    function hileras(F, cierra, doble, ctr) {
      var M = F.length, X = F.map(function (f) { var l = [f(0)], L = [0]; for (var i = 1; i <= 40; i++) { l.push(f(i / 40)); L.push(L[i - 1] + dis(l[i], l[i - 1])); } return { p: l, L: L, t: L[40] }; });
      var en = function (x, u) { var s = u * x.t, i = 1; while (i < 40 && x.L[i] < s) i++; var f = (s - x.L[i - 1]) / Math.max(x.L[i] - x.L[i - 1], 1e-6); return [0, 1, 2].map(function (j) { return mez(x.p[i - 1][j], x.p[i][j], f); }); };
      for (var j = 0; j < (cierra ? M : M - 1); j++) { var a = X[j], b = X[(j + 1) % M], K = Math.max(2, Math.round((a.t + b.t) / 2 / W)); for (var k = 0; k < K; k++) { var Q = [en(a, k / K), en(b, k / K), en(b, (k + 1) / K), en(a, (k + 1) / K)], m = [0, 1, 2].map(function (i) { return (Q[0][i] + Q[1][i] + Q[2][i] + Q[3][i]) / 4; }), nn = uni(cruz(mas(resta(Q[1], Q[0]), resta(Q[2], Q[3]), 1), mas(resta(Q[3], Q[0]), resta(Q[2], Q[1]), 1))), c = ctr ? ctr(m) : [0, Math.min(m[1], cabezaY), 0], d = resta(m, c); if (nn[0] * d[0] + nn[1] * d[1] + nn[2] * d[2] < 0) nn = nn.map(function (z) { return -z; }); cuadro(Q, nn, doble); } }
    }
    // camino sobre la cabeza entre dos lugares [ángulo, distancia desde la coronilla]; plano: 1 = siguiendo el borde, 0 = por el camino más corto
    function camino(p, z, u, plano) {
      var a = dir(p[0], p[1]), b = dir(z[0], z[1]), w = Math.acos(lim(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)), s = sn(w), g = w < 1e-3 || s < 1e-3 ? mas(a, resta(b, a), u) : [0, 1, 2].map(function (i) { return (a[i] * sn((1 - u) * w) + b[i] * sn(u * w)) / s; });
      if (plano) { var h = dir(mez(p[0], z[0], u), mez(p[1], z[1], u)); g = mas(g.map(function (x) { return x * (1 - plano); }), h, plano); } return deDir(uni(g));
    }
    // hasta dónde debe salir el cabello que cae para no meterse en el cuerpo, la ropa o los brazos
    function libra(a, y) {
      var r = 0; [C].concat(ropa).forEach(function (A) { for (var i = 1; i < A.length; i++) if ((A[i].y - y) * (A[i - 1].y - y) <= 0) { var e = A[i - 1].a > A[i].a ? A[i - 1] : A[i]; r = Math.max(r, 1 / Math.hypot(sn(a) / e.a, cs(a) / e.b) + 0.3); } });
      var yh = top - y; if (yh > 0 && yh < Hh) for (var j = 1; j < an.length; j++) if (an[j].y >= yh) { r = Math.max(r, an[j].r + 0.2 + 0.25 * sua((2 - Math.abs(a)) / 0.5) * sua((yOjo + 0.3 - y) / 0.6)); break; }
      if (y < S[1] + 0.2 && y > S[1] - Lb && Math.abs(cs(a)) < (nuevo ? 0.25 : 0.45)) { var d = (S[1] - y) / cs(th); r = Math.max(r, S[0] + d * sn(th) + rb + 0.22); } return r;
    }
    var grueso = function (j, u) { return 0.2 + 0.13 * Math.pow(Math.abs(cs(j * PI / 3)), 1) * sua(u * 4); }; // mechones: cada tres hileras se marca una línea
    // Suelto con raya: salen de la raya, pasan por detrás de la oreja y caen. o: raya, largo (cm debajo de la barbilla), ini (ángulo donde empieza a caer), infla, mete
    function suelto(o) {
      var L = [];[1, -1].forEach(function (lado) {
        var s0 = bor(o.raya) + 0.05, M = Math.round(17 * Rh / 3.44), F = [], fr = s0, at = ST * 0.36; for (var j = 0; j <= M; j++) (function (j) {
          var p = j / M, x = mez(fr, -at, p), ini = [x > 0 ? o.raya * sua(x / fr * 1.4) + (1 - sua(x / fr * 1.4)) * 0 : PI * lado, Math.abs(x)], az = lado * mez(o.ini, PI, Math.pow(p, 0.9)), sf = sR(ojo) - 0.15, fin = [az, sf], pl = 0.55 * sua((0.35 - p) / 0.35), dif = 0.16 * sn(j * 2.4) + 0.12 * sn(j * 5.1), yf = cabezaY - Hh * 0.42 - (o.largo + dif) - (o.pico || 0) * sua((p - 0.2) / 0.8), u1 = 0.5;
          if (x < 0) ini[0] = PI * lado; var c1 = cab(sf, 0.3 + (o.infla || 0));
          F.push(function (u) {
            if (u <= u1) { var v = u / u1, g = camino(ini, fin, v, pl), sal = grueso(j, v) + (o.infla || 0) * sua(v * 1.3) + 0.12 * sn(PI * Math.min(1, v * 2)); return sobre(g[0], g[1], v < 0.02 ? 0.06 : sal); }
            var v2 = (u - u1) / (1 - u1), yy = mez(c1.y, yf, v2), r = c1.r + grueso(j, 1) - 0.3 - (o.mete || 0) * Math.pow(v2, 2.2) - 0.25 * sua(v2 * 1.6) * (o.mete ? 0 : 1); return [Math.max(r, libra(az, yy)) * sn(az), Math.max(0.15, yy), Math.max(r, libra(az, yy)) * cs(az)];
          });
        })(j); L.push(F); hileras(F, false, true);
      }); return L;
    }
    // Flequillo: hileras que bajan desde arriba hasta encima de los ojos
    function capul(ancho, baja, desde, corre) { var M = Math.round(ancho * 2 * Rh / W * 0.85), F = []; for (var j = 0; j <= M; j++) (function (j) { var a = mez(-ancho, ancho, j / M), fin = [a, sR(ojo) - baja + 0.35 * Math.pow(Math.abs(a) / ancho, 2) * (corre ? 0 : 1) + 0.07 * sn(j * 2.6)], ini = [a * 0.75 + (corre || 0), desde]; F.push(function (u) { var g = camino(ini, fin, u, 1); return sobre(g[0], g[1], 0.24 + 0.2 * sn(PI * Math.min(1, u * 0.95)) + 0.06 * Math.abs(cs(j * PI / 3))); }); })(j); hileras(F, false, true); }
    // Recogido: todo el borde del cabello va hacia el lugar donde se amarra. arco: de qué ángulo a qué ángulo sale
    function recoge(G, a0, a1, cierra, alza) { var M = Math.round((a1 - a0) * Rh / W * 0.92), F = [], gd = dir(G[0], G[1]); for (var j = 0; j < M + (cierra ? 0 : 1); j++) (function (j) { var a = mez(a0, a1, j / M), ini = [a, bor(a) - 0.02]; F.push(function (u) { var g = camino(ini, G, u, 0); return sobre(g[0], g[1], u < 0.02 ? 0.05 : 0.18 + (alza || 0) * sn(PI * Math.pow(u, 0.7)) + 0.1 * Math.abs(cs(j * PI / 3)) * (1 - u)); }); })(j); hileras(F, cierra, false); }
    function rayaMedio(G, lado) { // las hileras que faltan entre la raya del centro y el amarre de ese lado
      var F = [], s0 = bor(0), M = Math.round(ST * 0.62 / W), fin = bor(PI); for (var j = 0; j <= M; j++) (function (j) { var x = mez(s0, -fin, j / M), ini = [x >= 0 ? 0.01 * lado : (PI - 0.01) * lado, Math.abs(x)]; F.push(function (u) { var g = camino(ini, G, u, 0); return sobre(g[0], g[1], u < 0.02 ? 0.05 : 0.18 + 0.1 * Math.abs(cs(j * PI / 3)) * (1 - u)); }); })(j); hileras(F, false, false);
    }
    // Manojo: tubo de hileras por un camino; R(u) es el grueso
    function tubo(cam, R, M) { var F = [], marco = function (u) { var t = uni(resta(cam(Math.min(1, u + 0.02)), cam(Math.max(0, u - 0.02)))), x = uni(cruz(t, Math.abs(t[1]) > 0.98 ? [0, 0, 1] : [0, 1, 0])); return [x, cruz(x, t)]; }, ref = marco(0.6); for (var j = 0; j < M; j++) (function (j) { var a = TAU * j / M; F.push(function (u) { var c = cam(u), t = uni(resta(cam(Math.min(1, u + 0.02)), cam(Math.max(0, u - 0.02)))), x = ref[0], h = x[0] * t[0] + x[1] * t[1] + x[2] * t[2]; x = uni(mas(x, t, -h)); var z = cruz(x, t), r = R(u) * (1 + 0.08 * cs(j * PI)); return mas(mas(c, x, r * cs(a)), z, r * sn(a)); }); })(j);
      var pts = []; for (var i = 0; i <= 30; i++) pts.push(cam(i / 30)); hileras(F, true, false, function (m) { var b = pts[0], d = 1e9; pts.forEach(function (p) { var e = dis(p, m); if (e < d) { d = e; b = p; } }); return b; }); }
    function cae(G, largo, sep) { // camino de una coleta: sale de la cabeza y cae sin meterse en el cuerpo
      var p0 = sobre(G[0], G[1], 0.1), d = uni(resta(p0, [0, cabezaY, 0])), az = G[0]; return function (u) { var L = largo * u, f = sua(L / 1.6), y = p0[1] + 0.45 * sn(PI * Math.min(1, L / 1.8)) * (d[1] > -0.2 ? 1 : 0) - Math.max(0, L - 0.9), r = Math.max(Math.hypot(p0[0], p0[2]) + sep * f, y < cabezaY ? 0 : 0); r = Math.max(r, libra(az, y) + 0.25); var sc = top - y; if (sc > 0 && sc < Hh) { for (var i = 1; i < an.length; i++) if (an[i].y >= sc) { r = Math.max(r, an[i].r + (sep > 1 ? 0.95 : 0.55) * f); break; } } return [r * sn(az), Math.max(0.3, y), r * cs(az)]; };
    }
    function coleta(G, largo, sep) { tubo(cae(G, largo, sep), function (u) { return u < 0.05 ? 0.3 : (0.36 + 0.6 * sua((u - 0.04) * 4)) * (1 - 0.72 * Math.pow(u, 5)); }, 11); }
    function trenza(G, largo) { var c = cae(G, largo, 0.35), az = G[0], lat = [cs(az), 0, -sn(az)], fon = [sn(az), 0, cs(az)], v = largo / 1.9; [0, 1, 2].forEach(function (i) { var f = TAU * i / 3; tubo(function (u) { var w = TAU * v * u + f, k = sua(u * 8) * (1 - 0.35 * sua((u - 0.75) * 4)); return mas(mas(c(u), lat, 0.36 * sn(w) * k), fon, 0.2 * sn(2 * w) * k); }, function (u) { return u > 0.9 ? mez(0.34, 0.12, (u - 0.9) * 10) : 0.34; }, 6); });
      var e = c(0.93); q.push.apply(q, []); return e; }
    // Rizos: resorte alrededor de una curva
    function resorte(f, largo, R, paso, giro) {
      var v = largo / paso, K = Math.max(6, Math.round(Math.hypot(TAU * R * v, largo) / W)), P = function (u) { var c = f(u), t = uni(resta(f(Math.min(1, u + 0.03)), f(Math.max(0, u - 0.03)))), o = uni(resta(c, [0, Math.min(c[1], cabezaY), 0])), x = uni(cruz(t, o)), z = cruz(x, t), w = TAU * v * u + giro, k = R * sua(u * 9 + 0.25); return { p: mas(mas(c, x, k * cs(w)), z, k * sn(w)), n: uni(mas(x.map(function (g) { return g * cs(w); }), z, sn(w))), t: t }; };
      for (var i = 0; i < K; i++) { var a = P(i / K), b = P((i + 1) / K), h = 0.21; cuadro([mas(a.p, a.t, -h), mas(a.p, a.t, h), mas(b.p, b.t, h), mas(b.p, b.t, -h)], uni(mas(a.n, b.n, 1)), true); }
    }
    function bucles(cuantos, R, alto, hasta) { // rizos cortos enroscados, uno junto al otro, sobre toda la parte del cabello
      for (var i = 0; i < cuantos; i++) { var t = Math.acos(1 - 2 * (i + 0.5) / cuantos), a = i * 2.39996, s = t / PI * ST; a = Math.atan2(sn(a), cs(a)); if (s > hasta(a)) continue; (function (a, s, i) {
        var c = sobre(a, s, 0.1), o = uni(resta(sobre(a, s, 1), c)), x = uni(cruz(o, [0.3, 1, 0.2])), z = cruz(x, o), K = 12, P = function (k) { var w = 2.1 * TAU * k / K + i * 1.3, r = R * (1 - 0.62 * k / K); return mas(mas(mas(c, x, r * cs(w)), z, r * sn(w)), o, 0.08 + alto * k / K); };
        for (var k = 0; k < K; k++) { var p = P(k), g = P(k + 1), m = uni(resta(p, c)), l = uni(cruz(uni(resta(g, p)), o)), h = 0.19; cuadro([mas(p, l, -h), mas(p, l, h), mas(g, l, h), mas(g, l, -h)], uni(mas(o, m, 0.35)), false); }
      })(a, s, i); }
    }
    if (pel) {
      var e = Rh / 3.44, med = [0, sOjo];
      if (est === 'largo') suelto({ raya: 0, largo: 4.6 * e, ini: nuevo ? 1.85 : 1.62, pico: 0.5 });
      else if (est === 'lado') suelto({ raya: 0.55, largo: 2.2 * e, ini: 1.3, mete: 0.3 });
      else if (est === 'suelto') suelto({ raya: 0, largo: 0.7 * e, ini: 1.66, mete: 0.3 });
      else if (est === 'melena') { suelto({ raya: 0, largo: 0.55 * e, ini: 1.14, infla: 0.14, mete: 0.35 }); capul(1.02, 1.25 * e, 0.9, 0); }
      else if (est === 'rizado' || est === 'crespo') {
        var ri = est === 'rizado', L = suelto({ raya: 0.0, largo: (ri ? 3.4 : 1.1) * e, ini: nuevo && ri ? 1.85 : 1.6, infla: ri ? 0.05 : 0.3 });
        L.forEach(function (F, l) { F.forEach(function (f, j) { if (ri && j % 2) return; var g = ri ? 0.32 : 0.36, lar = 0; for (var i = 0; i < 20; i++) lar += dis(f(i / 20), f((i + 1) / 20)); resorte(function (u) { var c = f(mez(0.02, 1, u)), o = uni(resta(c, [0, Math.min(c[1], cabezaY), 0])); return mas(c, o, 0.12 + (ri ? 0 : 0.12)); }, lar, g, ri ? 1.0 : 0.95, j * 2.1 + l); }); }); bucles(Math.round((ri ? 150 : 230) * e * e), 0.46, ri ? 0.42 : 0.62, function (a) { return ri ? Math.min(ST * 0.3, bor(a)) : bor(a) - 0.1; });
      } else if (est === 'cola') { G = [PI, ST * 0.27]; recoge(G, 0, TAU, true, 0.08); coleta(G, 9 * e, 1.5 * e); }
      else if (est === 'mono') { G = [PI, ST * 0.1]; recoge(G, 0, TAU, true, 0.1); }
      else if (est === 'trenza') { [1, -1].forEach(function (l) { var g = [(PI - 0.02) * l, ST * 0.6]; recoge(g, l > 0 ? 0 : -PI, l > 0 ? PI : 0, false, 0.05); rayaMedio(g, l); }); trenza([PI, ST * 0.6], 7.4 * e); }
      else if (est === 'coletas' || est === 'monitos' || est === 'trenzas') [1, -1].forEach(function (l) { var G = est === 'coletas' ? [1.75 * l, ST * 0.33] : est === 'monitos' ? [1.6 * l, ST * 0.25] : [1.9 * l, ST * 0.6]; recoge(G, l > 0 ? 0 : -PI, l > 0 ? PI : 0, false, 0.05); rayaMedio(G, l); if (est === 'coletas') coleta(G, 7 * e, 1.15 * e); if (est === 'trenzas') trenza(G, 5.6 * e); });
      else if (est === 'copete') { var M = 34, F = []; for (var j = 0; j <= M; j++) (function (j) { var a = mez(-1.5, 1.5, j / M), ini = [a, bor(a) - 0.02], f = PI - 1.42 * a / 1.5, fin = [f, bor(f) + 0.1], alza = 0.62 * e * Math.pow(cs(a), 2); var A = dir(ini[0], ini[1]), B = dir(fin[0], fin[1]), T = dir(a < 0 ? -PI / 2 : PI / 2, Math.abs(a) / 1.5 * ST * 0.36); F.push(function (u) { var g = deDir(uni(mas(mas([0, 0, 0], A, (1 - u) * (1 - u)), mas(mas([0, 0, 0], T, 2.6 * u * (1 - u)), B, u * u), 1))); return sobre(g[0], g[1], u < 0.015 ? 0.05 : 0.2 + alza * sn(PI * Math.pow(u, 0.42)) + 0.12 * Math.abs(cs(j * PI / 3)) * (1 - u)); }); })(j); hileras(F, false, true); }
      else if (est === 'clasico') { var ra = 0.75; [[1, 0.12], [-1, 0.5]].forEach(function (x) { var l = x[0], M = Math.round((l > 0 ? 18 : 24) * e), F = []; for (var j = 0; j <= M; j++) (function (j) { var p = j / M, s0 = bor(ra), at = ST * 0.3, d = mez(s0, -at, p), ini = [d > 0 ? ra : ra + PI, Math.abs(d)], f = l > 0 ? mez(ra + 0.12, PI + 0.0, Math.pow(p, 0.8)) : mez(ra - 1.75, -PI, Math.pow(p, 0.9)), fin = [f, bor(f) + 0.12 + 0.06 * sn(j * 2.7)], pl = 0.9 * sua((0.45 - p) / 0.4); if (ini[0] > PI && l < 0) ini[0] -= TAU; F.push(function (u) { var g = camino(ini, fin, u, pl); return sobre(g[0], g[1], u < 0.02 ? 0.05 : 0.2 + x[1] * e * sn(PI * Math.pow(u, 0.6)) * (1 - 0.5 * p) + 0.1 * Math.abs(cs(j * PI / 3))); }); })(j); hileras(F, false, true); }); }
      else if (est === 'flequillo') { var M2 = Math.round(TAU * Rh / W * 0.9), F2 = []; for (var j2 = 0; j2 < M2; j2++) (function (j) { var a = TAU * j / M2, r = Math.abs(Math.atan2(sn(a), cs(a))), fr = sua((1.15 - r) / 0.35), fin = [a, bor(a) + 0.12 + 0.55 * e * fr + 0.09 * sn(j * 2.6)]; F2.push(function (u) { var s = mez(0.12, fin[1], u); return sobre(a + 0.55 * (1 - u) * (1 - u) - 0.0, s, 0.2 + 0.2 * sn(PI * Math.pow(u, 0.8)) + 0.12 * fr * u + 0.1 * Math.abs(cs(j * PI / 3)) * u); }); })(j2); hileras(F2, true, true); }
      else if (est === 'rizos') bucles(Math.round(230 * e * e), 0.5, 0.55, function (a) { return bor(a) + 0.08; });
      out[pel.key] = { g: { q: q, extras: [] } };
    }
    var G;
    de('chongo').forEach(function (p) {
      var V = vueltas(p), y = 0, A = [{ r: 0.02, y: 0 }]; V.forEach(function (v, k) { var r = v.P / TAU, d = r - A[k].r; y += Math.sqrt(Math.max(v.h * v.h * 0.15, v.h * v.h - d * d)); A.push({ r: r, y: y }); });
      var dos = p.cantidad === 2; if (dos) for (var q = 0; q < 3; q++) { var S0 = A.map(function (e) { return e.r; }); for (var j = 1; j < A.length - 1; j++) A[j].r = (S0[j - 1] + 2 * S0[j] + S0[j + 1]) / 4; } // redondita
      var g = dos ? [1.6, ST * 0.25] : [PI, ST * 0.1], c = sobre(g[0], g[1], 0.05), o = uni(resta(sobre(g[0], g[1], 1), c)), x = uni(cruz(o, [0, 0.2, 1])), z = cruz(x, o);
      out[p.key] = { par: dos, g: malla(V, function (k, t) { var a = TAU * (t - 0.5); return mas(mas(mas(c, o, (y - A[k].y) * 0.95), x, A[k].r * sn(a)), z, A[k].r * cs(a)); }, function () { return mas(c, o, y / 2); }) };
    });
    if (PR) PR.resto(piezas, { C: C, N: N, nCue: nCue, en: en, ropa: ropa, out: out, U: U, S: S, th: th, Lb: Lb, Rb: Rb, yb: yb, cab: cab, ST: ST, Rh: Rh, top: top, estilo: est, sobre: sobre, dir: dir, ojos: { y: yOjo, r: cab(sOjo, 0).r, a: TAU * ((ca.cara || {}).sep || 8) / 2 / (vueltas(ca)[Math.round(ojo) - 1] || { n: 48 }).n } });
    return { piezas: out, cabezaY: cabezaY, Rh: Rh, tapa: 0.2 };
  }
  // Cejas de los cuerpos base (1-ene-2027): Jennifer escogió las rectas, gruesas y separadas del ojo, como en sus personalizados. Cada punto: [alto sobre el centro del ojo, hacia afuera], en diámetros de ojo
  var CEJA = [[1.08, -0.66], [1.13, -0.3], [1.12, 0.05], [1.02, 0.4]];
  function ceja(v, h, x, mm) { return { tipo: 'boca', puntos: CEJA.map(function (q) { return [v - h * q[0], x(q[1])]; }), w: 0.2 * Math.sqrt(mm / 12), color: '#3b2618' }; }
  // Pestañas: dos puntadas cortas que salen de la esquina de afuera del ojo. Las de antes cruzaban por encima, inclinadas, y parecían cejas bravas
  function pestanas(v, h, x) { return [[[0.5, 0.1], [0.44, 0.42], [0.56, 0.78]], [[0.26, 0.48], [0.28, 0.62], [0.36, 0.82]]].map(function (l) { return { tipo: 'boca', puntos: l.map(function (q) { return [v - h * q[0], x(q[1])]; }), w: 0.11, color: '#1d1a1c', sale: 0.12 }; }); }
  // Nariz (1-ene-2027, como la teje Jennifer): una sola vuelta de alto y dos puntos de ancho. filaNariz: cuántas vueltas debajo de la línea de los ojos va; n: puntos de la vuelta
  function filaNariz(h) { return Math.max(1, Math.round(h * 0.3 + 0.5)); }
  function nariz(v, h, n) { var c = v + filaNariz(h) - 0.5; return [[-0.24, 0.66, 0], [0, 1, 0], [0.24, 0.66, 0], [-0.11, 0.84, 0.1], [0.11, 0.84, 0.1], [0, 0.66, 0.2]].map(function (q) { return { tipo: 'boca', puntos: [-1, -0.5, 0, 0.5, 1].map(function (u) { return [c + q[0], 0.5 + u * q[1] * 0.86 / n]; }), w: 0.28, color: 'tejido', encima: q[2] }; }); }
  // Bigote (1-ene-2027): dos puntadas gruesas que salen del centro, debajo de la nariz, con el hilo de la barba
  function bigote(v, h, an, mm, color) { return [-1, 1].map(function (k) { return { tipo: 'boca', puntos: [[0.7, 0.02], [0.72, 0.22], [0.8, 0.46], [0.74, 0.74]].map(function (q) { return [v + h * q[0], 0.5 + k * q[1] * an]; }), w: 0.34 * mm / 12, color: color, sale: 0.1 }; }); }
  // cachetes rellenos: el tejido se abomba alrededor de los aumentos juntos (el relleno que se empuja ahí)
  function abomba(g, c, mm) {
    var an = g.anillos, v = Math.min(an.length - 1, c.v), i = Math.floor(v), y = an[i].y + (an[Math.min(i + 1, an.length - 1)].y - an[i].y) * (v - i), R = an[i].r, A = mm / 10 * 0.1, S = mm / 10 * 0.8;
    var sale = function (p) { var s = 0; [-1, 1].forEach(function (k) { var a = k * c.t * 2 * Math.PI, d2 = Math.pow(p[0] - R * Math.sin(a), 2) + Math.pow(p[1] - y, 2) + Math.pow(p[2] - R * Math.cos(a), 2); s += A * Math.exp(-d2 / 2 / S / S); }); var l = Math.hypot(p[0], p[2]) || 1; return [p[0] * (1 + s / l), p[1], p[2] * (1 + s / l)]; };
    g.q.forEach(function (q) { q.p = q.p.map(sale); }); (g.extras || []).forEach(function (e) { if (e.p) e.p = sale(e.p); if (e.pts) e.pts = e.pts.map(sale); if (e.a) { e.a = sale(e.a); e.b = sale(e.b); } }); return g;
  }
  var api = { poner: poner, abomba: abomba, ceja: ceja, pestanas: pestanas, bigote: bigote, nariz: nariz, filaNariz: filaNariz }; if (nodo) module.exports = api; else raiz.LRCuerpo3D = api;
})(typeof window !== 'undefined' ? window : this);
