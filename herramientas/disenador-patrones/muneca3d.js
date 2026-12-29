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
  // Las medidas fijas de cuerpo3d.js (grueso del cabello, holgura de la ropa) son para el punto del macramé: con otro hilo se dibuja a esa escala y se devuelve a la suya
  function aEscala(piezas, f, dibuja) {
    if (Math.abs(f - 1) < 1e-6) return dibuja(piezas);
    var r = dibuja(piezas.map(function (p) { return Object.assign({}, p, { w: p.w / f, h: p.h / f, ovalo: (p.ovalo || 0) / f, geo: Object.assign({}, p.geo, { anillos: (p.geo.anillos || []).map(function (a) { return Object.assign({}, a, { r: a.r / f, y: a.y / f }); }) }) }); })), x = function (p) { return p.map(function (z) { return z * f; }); };
    Object.keys(r.piezas).forEach(function (k) { var g = r.piezas[k].g; g.q.forEach(function (q) { q.p = q.p.map(x); }); (g.extras || []).forEach(function (e) { ['p', 'a', 'b'].forEach(function (c) { if (Array.isArray(e[c])) e[c] = x(e[c]); }); if (e.pts) e.pts = e.pts.map(x); ['r', 'w'].forEach(function (c) { if (e[c]) e[c] *= f; }); }); });
    return Object.assign(r, { cabezaY: r.cabezaY * f, Rh: r.Rh * f, tapa: r.tapa * f });
  }
  function poner(piezas) {
    var de = function (x) { return piezas.filter(function (p) { return p.papel === x; }); }, out = {}, pi = de('piernas-largas')[0], cu = de('cuerpo')[0], ca = de('cabeza')[0];
    if (cu && (cu.ajuste || {}).parejo) return aEscala(piezas, cu.w / 0.4, function (l) { return (raiz.LRCuerpo3D || require('./cuerpo3d.js')).poner(l, { vueltas: vueltas, malla: malla, pierna: pierna }); }); // cuerpo base para vestir (cuerpo-lr.js)
    var k, vp = vueltas(pi), pr = pierna(vp, (pi.ovalo || 0) / 2, null, 0, 0), Lp = pr.alto, rt = pr.A[pr.A.length - 1].r, xp = rt * 1.04;
    out[pi.key] = { par: true, g: malla(vp, function (k, t) { return pr.pos(k, t, xp); }, function (k) { return [xp, pr.A[k].y + (k < 3 ? 1 : 0), pr.A[k].z]; }) };
    // cuerpo: óvalo ancho sobre las dos piernas, que se va redondeando hasta el cuello
    var C = [], hom = 0, vc = cu ? vueltas(cu) : [], med = vc.map(function (v) { return v.P; }).slice(Math.floor(vc.length * 0.35), Math.floor(vc.length * 0.7)).sort(function (a, b) { return a - b; })[Math.floor(vc.length * 0.17)] || 0;
    if (cu) {
      var y = Lp - 0.15, ant = 0; C.push({ a: xp + rt * 0.9, b: rt * 0.9, y: y });
      vc.forEach(function (v, i) { if (v.P >= med * 0.97) hom = i; });
      vc.forEach(function (v, i) { var u = i / vc.length, q = i <= hom ? 1.5 - 0.12 * u / Math.max(hom / vc.length, 0.1) : 1.38 - 0.38 * (i - hom) / Math.max(1, vc.length - 1 - hom), b = v.P / (Math.PI * (q + 1)), d = ant ? b * (1 + q) / 2 - ant : 0; ant = b * (1 + q) / 2; y += Math.sqrt(Math.max(v.h * v.h * 0.2, v.h * v.h - d * d)) * 0.97; C.push({ a: q * b, b: b, y: y }); });
      out[cu.key] = { g: malla(vc, function (k, t) { var e = C[k], a = TAU * (t - 0.5); return [e.a * Math.sin(a), e.y, e.b * Math.cos(a)]; }, function (k) { return [0, C[k].y, 0]; }) };
      if (cu.bordado === 'botones') [0.42, 0.72].forEach(function (u) { var e = C[Math.round(u * (C.length - 1))]; out[cu.key].g.extras.push({ tipo: 'rubor', solido: true, p: [0, e.y, e.b + 0.06], n: [0, 0.1, 1], r: 0.34, color: cu.bordadoColor || '#ffffff' }); });
    } else C = [{ a: 1, b: 1, y: Lp }, { a: 1, b: 1, y: Lp + 1 }];
    var yC = C[C.length - 1].y, yHom = C[Math.max(0, hom - 1)].y, aHom = C[Math.max(0, hom - 1)].a;
    function cuerpoEn(y) { // óvalo del cuerpo a cierta altura; más abajo, las dos piernas juntas
      if (y <= C[0].y) { var m = pr.A[pr.A.length - 1]; for (var j = 1; j < pr.A.length; j++) if (pr.A[j].y >= y) { m = pr.A[j]; break; } return { a: xp + m.r, b: m.r }; }
      for (var i = 1; i < C.length; i++) if (C[i].y >= y) { var f = (y - C[i - 1].y) / Math.max(C[i].y - C[i - 1].y, 1e-3); return { a: C[i - 1].a + (C[i].a - C[i - 1].a) * f, b: C[i - 1].b + (C[i].b - C[i - 1].b) * f }; }
      return C[C.length - 1];
    }
    // ropa: baja por encima del cuerpo; si tiene más puntos que el contorno se abre, y lo que sobra hace ondas (boleros)
    var telas = [], capaN = 0;
    piezas.filter(function (p) { return /^ropa-|^capa$|^delantal$/.test(p.papel); }).forEach(function (p) {
      var V = vueltas(p), sale = 0.15 + 0.13 * capaN++, capa = p.papel === 'capa', atras = p.papel === 'delantal', bata = atras || p.papel === 'ropa-abierta', arc = bata ? 0.84 : 1; if (bata) V = V.map(function (v) { return Object.assign({}, v, { P: v.P / arc }); });
      var abre = capa ? 0.35 : V.length > 24 ? 0.24 : 0.72, y = (p.papel === 'ropa-cuello' || bata || capa ? yHom + (yC - yHom) * 0.52 : p.papel === 'ropa-pecho' ? yHom + 0.15 : C[0].y + (yHom - C[0].y) * 0.52) + ((p.ajuste || {}).y || 0), y0 = y, A = [], e = 0;
      if (capa) sale += 0.35;
      for (k = 0; k <= V.length; k++) {
        var v = V[Math.max(0, k - 1)], H = k ? v.h : 0, c0 = cuerpoEn(y), Pf = Math.PI * (c0.a + c0.b + 2 * sale), P = capa ? v.P * 1.75 : Math.min(v.P, V.slice(k).reduce(function (m, x) { return Math.min(m, x.P); }, 1e9) + (p.papel === 'ropa-cuello' || bata ? 1.2 : 1e9)), q = Math.max(0, (P - Pf) / TAU), e1 = k ? lim(q, e - 0.7 * H, e + abre * H) : Math.min(q, 0.15), pa = A[k - 1], c = c0;
        if (k) { var yy = y, lon = 0; do { yy -= 0.02; c = cuerpoEn(yy); lon = Math.hypot(c.a + e1 - pa.a + sale, yy - y); } while (lon < H && y - yy < H); y = yy; }
        e = e1; var a = c.a + sale + e, b = c.b + sale + e; if (pa) { a = Math.max(a, pa.a - 0.45 * H); b = Math.max(b, pa.b - 0.45 * H); }
        if (bata) telas.forEach(function (T) { if (!T.capa) for (var w = 1; w < T.A.length; w++) if (T.A[w].y <= y + 0.25 && T.A[w - 1].y >= y - 0.25) { a = Math.max(a, T.A[w].a + T.A[w].on + 0.16); b = Math.max(b, T.A[w].b + T.A[w].on + 0.16); } }); // va por encima de la otra ropa
        var per = Math.PI * (a + b), sob = capa ? 0 : Math.max(0, P / per - 1.04), m = Math.max(6, Math.round(per / 2)); // m ondas de unos 2 cm
        A.push({ a: a, b: b, y: y, m: m, on: Math.min(0.55, 2 * per / TAU / m * Math.sqrt(sob)) });
      }
      var bot = p.bordado === 'botones' ? [0.22, 0.42, 0.62].map(function (u) { var e = A[Math.max(1, Math.round(u * (A.length - 1)))]; return { tipo: 'rubor', solido: true, p: [0, e.y, e.b + 0.16], n: [0, 0.1, 1], r: 0.24, color: p.bordadoColor || '#ffffff' }; }) : [];
      var mm = A[A.length - 1].m, arco = capa ? 0.6 : 1;
      telas.push({ A: A, capa: capa });
      out[p.key] = { quieta: 'y', g: malla(V, function (k, t) { var e = A[k], a = capa || bata && !atras ? Math.PI + TAU * (bata ? arc : arco) * (t - 0.5) : TAU * arc * (t - 0.5), o = 1 + e.on * Math.sin(mm * a) / Math.max(e.a, 1); return [e.a * o * Math.sin(a), Math.max(0.05, e.y), e.b * o * Math.cos(a) + (e.on ? 0.3 * e.on * Math.sin(mm * a) * Math.cos(a) : 0)]; }, function (k) { return [0, A[k].y + (k < 2 ? -0.3 : 0), 0]; }, true) }; out[p.key].g.extras = out[p.key].g.extras.concat(bot);
    });
    // brazos: cuelgan del hombro y se abren lo necesario para no meterse en la falda
    var br = de('brazos')[0], vb = br ? vueltas(br) : null, Lb = 0, rb = 0.5, th = 13 * G, S = [aHom * 0.93, yHom, 0], Rb = [0.02], yb = [0];
    var cono = cu && !(pi.ovalo > 0) && vc[hom].P < 0.87 * Math.max.apply(null, vc.map(function (v) { return v.P; })); if (cono) { var kS = Math.round((C.length - 1) * 0.84); S = [C[kS].a * 0.92, C[kS].y, 0]; } // cuerpo que se angosta desde abajo: los brazos van junto al cuello
    if (br) {
      vb.forEach(function (v, i) { var r = v.P / TAU, d = r - Rb[i]; Lb += Math.sqrt(Math.max(v.h * v.h * 0.25, v.h * v.h - d * d)); Rb.push(r); yb.push(Lb); }); rb = Rb[Rb.length - 1]; S[1] -= rb * 0.3;
      for (k = 0; k < 40; k++) { var choca = (cono ? telas.concat([{ A: C.map(function (e) { return { a: e.a, y: e.y }; }) }]) : telas).some(function (T) { return T.A.some(function (e) { var d = (S[1] - e.y) / Math.cos(th); return d > Lb * 0.25 && d < Lb && e.a + rb * 0.9 > S[0] + d * Math.sin(th); }); }); if (!choca) break; th += 1 * G; }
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
      var atados = [], peina = /lado|medio/i.test(p.mechones || ''), raya = /lado/i.test(p.mechones || '') ? 0.6 : 0, grupos = String(p.mechones || '').split('|').map(function (g) { var L = []; (g.match(/\d+\s*[x×]\s*\d+(?:\s*(?:riz|tren|col)\w*)?/gi) || []).forEach(function (m) { var a = /(\d+)\D+(\d+)(.*)/.exec(m), at = /tren|col/i.exec(a[3]); if (at) { atados.push({ n: Math.min(120, +a[2]), tr: /tren/i.test(at[0]), una: +a[1] === 1 }); return; } for (var i = 0; i < Math.min(60, +a[1]); i++) L.push({ n: Math.min(120, +a[2]), riz: /riz/i.test(a[3]) }); }); return L; }), color = V[V.length - 1].col[0], sF = s[s.length - 1];
      grupos.forEach(function (L, gi) {
        if (!L.length) return; var mn = Math.min.apply(null, L.map(function (x) { return x.n; })), Mx = Math.max.apply(null, L.map(function (x) { return x.n; })), corto = mn < Mx * 0.7, cc = 0, N = L.length, ini = Math.max(0.6, sF - 0.15 - gi * p.h * 1.3);
        if (corto) { var sm = 0; L.forEach(function (x, i) { if (x.n <= mn * 1.15) { cc += i; sm++; } }); cc = cc / sm; } // el flequillo va al frente
        L.forEach(function (x, i) {
          var largo = x.n * p.w, az = peina && !corto ? TAU * (i + 0.5) / N + raya : corto || Mx < 14 ? TAU * (i - cc) / N : (i + 0.5) / N * (TAU - 1.6) + 0.8, sale = 0.24 + gi * 0.26 + (i % 2) * 0.05, an0; az = Math.atan2(Math.sin(az), Math.cos(az)); an0 = az;
          var borde = 1.12, sg = az < raya ? -1 : 1, lleva = Math.abs(az) < borde && largo > Rh * 1.75 ? sg * (borde + Math.abs(az) * 0.12) : null, col = { n: 1, col: [color], h: p.w }, F = [], sMax = Sx[an.reduce(function (m, a, j) { return a.r > an[m].r ? j : m; }, 0)] + 0.7, rCae = null, yCae = 0, j;
          for (j = 0; j <= x.n; j++) {
            var d = j * p.w, so = ini + d, az1 = lleva == null ? az : az + (lleva - az) * (peina ? Math.pow(sua(d / (Rh * (1.35 + 0.55 * Math.max(0, 1 - Math.abs(az - raya) / 1.7)))), 1.6) : sua(d / (Rh * 0.95))), P;
            if (so < sMax || largo + ini < sMax + 1.2) P = cab(so, sale); else { if (rCae == null) { var c1 = cab(sMax, sale); rCae = c1.r; yCae = c1.y; } P = { r: rCae - 0.12 * Math.min(1, so - sMax), y: yCae - (so - sMax) }; }
            telas.forEach(function (T) { if (T.capa && Math.abs(az1) < 1.2) return; for (var u = 1; u < T.A.length; u++) if (T.A[u].y <= P.y && T.A[u - 1].y >= P.y - 0.3) { var e = T.A[u - 1].a > T.A[u].a ? T.A[u - 1] : T.A[u], re = 1 / Math.hypot(Math.sin(az1) / e.a, Math.cos(az1) / e.b) + e.on * 0.6 + 0.22 + gi * 0.2; if (re > P.r) P.r = re; } });
            if (x.riz) { var fz = TAU * d / 1.9 + i * 1.7, am = 0.3 * sua(d / 2.5); az1 += am * Math.sin(fz) / Math.max(P.r, 1); P = { r: P.r + am * Math.cos(fz) * 0.8, y: P.y }; }
            F.push([P, az1]);
          }
          for (j = 0; j < x.n; j++) {
            var m = (peina ? Math.max(p.h, Math.min(p.h * 1.3, TAU * (Rh + 0.35) / N / 2)) : p.h) * (j > x.n - 2 ? 0.7 : 1), pt = function (f, l) { var a = f[1] + l * m / Math.max(f[0].r, 0.8); return [f[0].r * Math.sin(a), Math.max(0.1, f[0].y), f[0].r * Math.cos(a)]; }, a = F[j], b = F[j + 1], nx = [Math.sin(a[1]), lim((a[0].y - cabezaY) / Rh, -0.2, 0.9), Math.cos(a[1])], ln = Math.hypot(nx[0], nx[1], nx[2]), Q = [pt(a, -1), pt(a, 1), pt(b, 1), pt(b, -1)];
            q.push({ p: Q, c: col.col[0], n: nx.map(function (z) { return z / ln; }), v: V.length, i: 0 });
            if (a[0].y < cabezaY + 0.6) q.push({ p: [Q[1], Q[0], Q[3], Q[2]].map(function (z) { return [z[0] * 0.98, z[1], z[2] * 0.98]; }), c: col.col[0], n: nx.map(function (z) { return -z / ln; }), v: V.length, i: 0 });
          }
        });
      });
      // trenzas (tres cabos que se cruzan) y coletas (manojo que cae desde arriba de la oreja), una a cada lado
      function cabo(F, m) { // F: puntos por donde va el cabo; m: medio ancho
        for (var j = 0; j < F.length - 1; j++) { var a = F[j], b = F[j + 1], n = [a[3], 0.05, a[4]], l = Math.hypot(n[0], n[1], n[2]) || 1; n = n.map(function (z) { return z / l; }); var tx = n[2] * m, tz = -n[0] * m, e = j > F.length - 3 ? 0.6 : 1, Q = [[a[0] - tx, a[1], a[2] - tz], [a[0] + tx, a[1], a[2] + tz], [b[0] + tx * e, b[1], b[2] + tz * e], [b[0] - tx * e, b[1], b[2] - tz * e]];
          q.push({ p: Q, c: color, n: n, v: V.length, i: 0 }, { p: [Q[1], Q[0], Q[3], Q[2]].map(function (z) { return [z[0] - n[0] * 0.12, z[1], z[2] - n[2] * 0.12]; }), c: color, n: n.map(function (z) { return -z; }), v: V.length, i: 0 }); }
      }
      atados.forEach(function (x) { (x.una ? [0] : [-1, 1]).forEach(function (sg) {
        var az = sg ? sg * (x.tr ? 1.12 : 1.45) : Math.PI, y0 = cabezaY + Rh * (x.tr ? -0.72 : 0.62), largo = x.n * p.w * (x.tr ? 0.85 : 1), N = Math.max(6, Math.round(largo / (x.tr ? 0.5 : 0.24))), Nc = x.tr ? 4 : 9, rt = 0;
        for (var c = 0; c < Nc; c++) { var F = [];
          for (var j = 0; j <= N; j++) {
            var d = largo * j / N, y, r, lat, fon, u = Math.min(1, d / 1.6);
            if (x.tr) { lat = [0, 0.4, 0, -0.4][c]; fon = [0.3, 0, -0.3, 0][c]; y = y0 - d; /* las V grandes del punto se ven como el cruce de los tres cabos */ r = rEn(y) + 0.55 - 0.2 * sua((y0 - y - Rh * 0.5) / 2); }
            else { var g = TAU * c / Nc, ab = 0.5 * sua(d / 1.5); lat = ab * Math.cos(g) * (c ? 1 : 0); fon = ab * Math.sin(g) * 0.8; y = y0 + 0.5 * Math.sin(Math.PI * u) * (d < 1.6 ? 1 : 0) - Math.max(0, d - 0.8); r = rEn(y0) + 0.25 + 1.35 * sua(d / 1.5); }
            telas.forEach(function (T) { for (var w = 1; w < T.A.length; w++) if (T.A[w].y <= y && T.A[w - 1].y >= y - 0.3) { var e = T.A[w - 1], re = 1 / Math.hypot(Math.sin(az) / e.a, Math.cos(az) / e.b) + 0.55; if (re > r) r = re; } });
            if (x.tr) { r = j ? Math.max(rt - 0.22, Math.min(rt + 0.22, r)) : r; rt = r; }
            var sn = Math.sin(az), cs = Math.cos(az), R = r + fon; F.push([R * sn + lat * cs, Math.max(0.1, y), R * cs - lat * sn, x.tr ? [sn, cs, -sn, -cs][c] : sn + Math.cos(TAU * c / Nc) * cs, x.tr ? [cs, -sn, -cs, sn][c] : cs - Math.cos(TAU * c / Nc) * sn]);
          }
          cabo(F, x.tr ? (c % 2 ? 0.34 : 0.46) : p.h * 0.55);
        }
      }); });
      out[p.key] = { g: { q: q, extras: [] } };
    });
    de('diadema').forEach(function (p) { // tira cosida de oreja a oreja, por encima del pelo
      var V = vueltas(p), K = V.length, L = Math.min(V[0].n * p.w / 2, ST * 0.56), s1 = de('peluca').length ? 0.62 : 0.2;
      out[p.key] = { g: malla(V, function (k, t) { var u = (t - 0.5) * 2 * L, c = cab(Math.abs(u), s1); return [(u < 0 ? -1 : 1) * c.r, c.y, (k - K / 2) * p.h * 1.15 + 0.25]; }, function () { return [0, cabezaY, 0]; }, true) };
    });
    de('lazo').concat(de('lazo-cuello')).forEach(function (p) { // aro aplanado y amarrado en la mitad: dos orejas que se angostan en el centro
      var V = vueltas(p), K = V.length, W = V[0].P / 4, alto = K * p.h, cuello = p.papel === 'lazo-cuello', xk = cuello ? Math.min(1, 1.5 / W) : 1, fz, y0, z0, c = p.bordadoColor || V[0].col[0];
      if (cuello) { y0 = yC - (yC - yHom) * 0.3; z0 = cuerpoEn(y0).b; telas.forEach(function (T) { for (var w = 1; w < T.A.length; w++) if (T.A[w].y <= y0 && T.A[w - 1].y >= y0) z0 = Math.max(z0, T.A[w].b); }); z0 += 0.35; } else { y0 = top + 0.1 - Rh * 0.1; z0 = Rh * 0.62; }
      fz = Math.min(W * 0.32, 1.1) * xk;
      var pL = function (k, t) { var a = TAU * (t - 0.5), s = Math.sin(a), u = Math.abs(s), v = (k / K - 0.5) * alto * xk; return [W * xk * s, y0 + v * (0.3 + 0.7 * Math.pow(u, 0.6)) + (cuello ? 0 : 0.12 * W * u * u), z0 + fz * Math.cos(a) * Math.min(1, u * 1.6 + 0.12)]; }, g = malla(V, pL, function (k) { return [0, y0, z0]; }, true), m = Math.max(0.22, alto * xk * 0.19), n = Math.max(0.2, W * xk * 0.1);
      [-1, 0, 1].forEach(function (i) { var f = 0.32 * fz + 0.14, Q = function (z, s) { return [[-n * s, y0 + (i / 3 - 1 / 6) * m * 2, z], [n * s, y0 + (i / 3 - 1 / 6) * m * 2, z], [n * s, y0 + (i / 3 + 1 / 6) * m * 2, z], [-n * s, y0 + (i / 3 + 1 / 6) * m * 2, z]]; }; g.q.push({ p: Q(z0 + f, 1), c: c, n: [0, 0, 1], v: K, i: 0 }, { p: Q(z0 - f, -1), c: c, n: [0, 0, -1], v: K, i: 0 }); });
      out[p.key] = { g: g };
    });
    de('chongo').forEach(function (p) { // moño recogido: bolita sobre la coronilla, un poco hacia atrás
      var V = vueltas(p), y = 0, A = [{ r: 0.02, y: 0 }]; V.forEach(function (v, k) { var r = v.P / TAU, d = r - A[k].r; y += Math.sqrt(Math.max(v.h * v.h * 0.15, v.h * v.h - d * d)); A.push({ r: r, y: y }); });
      if (p.cantidad === 2) { // dos moñitos: uno a cada lado de la coronilla, inclinados hacia afuera
        var ic = 0.72, R0 = Rh + 0.05, cen = [Math.sin(ic) * R0, cabezaY + Math.cos(ic) * R0]; // punto de costura
        out[p.key] = { par: true, g: malla(V, function (k, t) { var a = TAU * (t - 0.5), u = y - A[k].y, l = A[k].r * Math.sin(a); return [cen[0] + l * Math.cos(ic) + u * Math.sin(ic), cen[1] - l * Math.sin(ic) + u * Math.cos(ic), A[k].r * Math.cos(a) - Rh * 0.1]; }, function () { return [cen[0] + y / 2 * Math.sin(ic), cen[1] + y / 2 * Math.cos(ic), -Rh * 0.1]; }) };
        return;
      }
      out[p.key] = { g: malla(V, function (k, t) { var a = TAU * (t - 0.5); return [A[k].r * Math.sin(a), top + 0.1 + y - A[k].y, A[k].r * Math.cos(a) - Rh * 0.2]; }, function (k) { return [0, top + 0.1 + y / 2, -Rh * 0.2]; }) };
    });
    de('bolso').forEach(function (p) { // bolsito cruzado: va sobre la cadera y la tira pasa por el hombro del otro lado
      var V = vueltas(p), y0 = C[0].y + 0.9, frente = function (y, x) { var e = cuerpoEn(y), z = e.b * Math.sqrt(Math.max(0.1, 1 - Math.pow(x / (e.a + 0.8), 2))); telas.forEach(function (T) { for (var w = 1; w < T.A.length; w++) if (T.A[w].y <= y && T.A[w - 1].y >= y) z = Math.max(z, T.A[w].b * Math.sqrt(Math.max(0.05, 1 - Math.pow(x / T.A[w].a, 2)))); }); return z; };
      telas.forEach(function (T) { var h = T.A[T.A.length - 1].y; if (h < y0 && h > y0 - 2.2) y0 = h + 2.2; }); // falda corta: el bolso va encima, no debajo del ruedo
      var xb = 0.75, zb = frente(y0 - 0.6, xb) + 0.4, alto = [0]; V.forEach(function (v, k) { alto.push(alto[k] + (k > 0 && v.P <= V[k - 1].P ? v.h : 0.12)); }); var H = alto[alto.length - 1], q = malla(V, function (k, t) { var a = TAU * (t - 0.5), P = k ? V[k - 1].P : 0.1, b = Math.min(0.32, P / 8), an = Math.max(0.04, (P - 4 * b) / 4 + b * 0.5); return [xb + an * Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.6), y0 - H + alto[k], zb + b * Math.cos(a)]; }, function (k) { return [xb, y0 - H + alto[k] + (k < 2 ? 0.5 : 0), zb]; }, true).q, c = V[V.length - 1].col[0], x1 = -S[0] * 0.62, y1 = yC - (yC - yHom) * 0.45, N = 26;
      for (var j = 0; j < N; j++) { var pt = function (u, l) { var x = xb + (x1 - xb) * u, y = y0 + (y1 - y0) * u; return [x + 0.13 * l, y + 0.09 * l, frente(y, x) + 0.17 + 0.2 * Math.pow(1 - u, 3)]; }; q.push({ p: [pt(j / N, -1), pt(j / N, 1), pt((j + 1) / N, 1), pt((j + 1) / N, -1)], c: c, n: [0, 0.1, 0.99], v: V.length, i: 0 }); }
      out[p.key] = { g: { q: q, extras: [{ tipo: 'rubor', solido: true, p: [xb, y0 - H * 0.45, zb + 0.36], n: [0, 0, 1], r: 0.13, color: '#d4a72c' }] } };
    });
    de('sombrero').forEach(function (p) {
      var V = vueltas(p), y = top + 0.55, A = [{ r: 0.02, y: y }];
      V.forEach(function (v, k) { var r = v.P / TAU, d = r - A[k].r; y -= Math.sqrt(Math.max(v.h * v.h * 0.1, v.h * v.h - d * d)); A.push({ r: Math.max(r, k > 3 ? rEn(y) + 0.42 : 0), y: y }); });
      var RM = Math.max.apply(null, A.map(function (a) { return a.r; })), kR = A.findIndex(function (a) { return a.r > RM - 0.05; }), yR = A[kR].y; if (RM > Rh + 0.8 && V[V.length - 1].P < 0.97 * TAU * RM) A.forEach(function (a, k) { if (k < kR) a.y = yR + 1.5 * Math.sqrt(Math.max(0, 1 - Math.pow(a.r / (RM * 1.03), 2))); }); // boina: copa redondeada
      out[p.key] = { g: malla(V, function (k, t) { var a = TAU * (t - 0.5); return [A[k].r * Math.sin(a), A[k].y, A[k].r * Math.cos(a)]; }, function (k) { return [0, A[k].y - 1.2, 0]; }, true) };
    });
    de('capucha').forEach(function (p) { // en filas desde el cuello: rodea la cabeza, deja libre la cara y se cierra arriba
      var V = vueltas(p), K = V.length, ab = function (u) { return 66 * G * sua((1 - u) / 0.32) * (1 - 0.25 * sua((0.25 - u) / 0.25)); };
      out[p.key] = { g: malla(V, function (k, t) { var u = k / K, c = cab(ST * 0.95 * (1 - u) + 0.02, 0.78), a0 = ab(u), a = a0 + (TAU - 2 * a0) * t; if (u < 0.55 && u > 0.08) c.r = Math.max(c.r, (Rh + 0.62) * (0.86 + 0.14 * sua((u - 0.08) / 0.2))); return [c.r * Math.sin(a), c.y, c.r * Math.cos(a)]; }, function () { return [0, cabezaY, 0]; }, true) };
    });
    return { piezas: out, cabezaY: cabezaY, Rh: Rh + (de('capucha').length ? 0.8 : de('sombrero').length ? 0.5 : de('peluca').length ? 0.3 : 0), tapa: de('capucha').length || de('sombrero').length ? 0.6 : 0.2 };
  }
  // ---------- mascotas: piezas que se cosen distinto a un muñeco sentado ----------
  // Púas del erizo: una argollita parada sobre cada punto (si la pieza tiene dos colores, solo en el segundo)
  function puas(g) {
    var base = g.q.length ? g.q[0].c : '', dos = g.q.some(function (c) { return c.c !== base; }), q = g.q.slice();
    g.q.forEach(function (c, j) {
      if (!c.n || (dos && c.c === base) || c.pua) return; var P = c.p, n = c.n, l = 0.42 + 0.1 * Math.sin(j * 12.9898), d = 0.16 * Math.sin(j * 78.233);
      var a = [0, 1, 2].map(function (i) { return (P[0][i] + P[3][i]) / 2; }), b = [0, 1, 2].map(function (i) { return (P[1][i] + P[2][i]) / 2; }), u = [0, 1, 2].map(function (i) { return (P[3][i] - P[0][i]) * 0.5; });
      var s = function (x, k) { return x.map(function (y, i) { return y + n[i] * l * k + u[i] * d * 6 * k; }); }, ul = Math.hypot(u[0], u[1], u[2]) || 1;
      q.push({ p: [a, b, s(b, 1), s(a, 1)], c: c.c, n: u.map(function (x) { return -x / ul; }), v: c.v, i: c.i, pua: true });
    });
    return Object.assign({}, g, { q: q });
  }
  // Cuerpo en cuatro patas que empieza en la barriga (óvalo de cadenas): sube por los lados y se cose en el lomo; adelante queda el cuello
  function panza(p) {
    var V = vueltas(p), o0 = (p.ovalo || 0) / 2, mx = 0, A = [{ r: 0.02, o: o0, y: 0 }], y = 0, n = V.length, km = 0; V.forEach(function (v, i) { if (v.P >= mx) { mx = v.P; km = i; } });
    var rm = Math.max(0.3, (mx - 4 * o0) / TAU);
    V.forEach(function (v, i) { var r = Math.max(0.12, (v.P - 4 * o0) / TAU), o = o0; if (i > km) { r = Math.max(r, rm - (rm - r) * 0.6); o = Math.max(0, (v.P - TAU * r) / 4); } var d = r - A[i].r; y += Math.sqrt(Math.max(v.h * v.h * (i > 1 ? 0.3 : 0.01), v.h * v.h - d * d)); A.push({ r: r, o: o, y: y }); });
    var F = o0 + rm, fin = A[n], rc = Math.min(fin.r, 1.6); A.forEach(function (a, k) { a.z = k > km ? (F - a.o - a.r) * 0.75 : 0; });
    var zc = fin.z + fin.o + fin.r - rc;
    return { alto: y, radio: rm, largo: 2 * F, cuello: zc, g: malla(V, function (k, t) {
      var a = A[k], P = TAU * a.r + 4 * a.o, s = (t - 0.5) * P, g = s < 0 ? -1 : 1, q = Math.abs(s), c = a.r * Math.PI / 2, x, z, e;
      if (q <= c) { e = q / a.r; x = a.r * Math.sin(e); z = a.o + a.r * Math.cos(e); } else if (q <= c + 2 * a.o) { x = a.r; z = a.o - (q - c); } else { e = (q - c - 2 * a.o) / a.r; x = a.r * Math.cos(e); z = -a.o - a.r * Math.sin(e); }
      var u = lim((k - (n - 4)) / 4, 0, 1), w = 1 - sua((z + a.z - (zc - rc * 1.6)) / (rc * 1.1)); // el lomo se cierra cosido
      return [g * x * Math.sqrt(1 - 0.99 * u * u * w), a.y - (1 - w) * 0, z + a.z];
    }, function (k) { return [0, A[k].y + (k < 3 ? 1 : 0), A[k].z]; }) };
  }
  // Pieza en tapa o cuenco, con el eje +Y desde el anillo; D: cuánto se abomba
  function tapa(V, D, oL, doble) {
    var A = [{ r: 0.02, y: 0 }], R = 0, y = 0; var rDe = function (v) { return V.length === 1 ? v.h * 0.92 : (v.P - 4 * oL) / TAU; }; V.forEach(function (v) { R = Math.max(R, rDe(v)); }); // una sola vuelta: disquito
    V.forEach(function (v, i) { var r = Math.max(0.1, rDe(v)), d = r - A[i].r, u = r / R, dom = D * (1 - Math.sqrt(Math.max(0, 1 - u * u * 0.98))); y = Math.max(dom, y + (Math.abs(d) < v.h * 0.6 ? Math.sqrt(v.h * v.h - d * d) : v.h * 0.12)); A.push({ r: r, y: y }); });
    return { R: R, alto: y, A: A, g: malla(V, function (k, t) { // óvalo ancho hacia los lados
      var a = A[k], P = TAU * a.r + 4 * oL, s = (t - 0.5) * P, g = s < 0 ? -1 : 1, q = Math.abs(s), c = a.r * Math.PI / 2;
      if (q <= oL) return [g * q, a.y, a.r]; if (q <= oL + 2 * c) { var e = (q - oL) / a.r; return [g * (oL + a.r * Math.sin(e)), a.y, a.r * Math.cos(e)]; } return [g * (2 * oL + 2 * c - q), a.y, -a.r];
    }, function (k) { return [0, y + 1, 0]; }, doble) };
  }
  // Medidas del cuerpo de la mascota para que la cabeza y lo demás se acomoden
  function base(piezas) {
    var pz = piezas.filter(function (p) { return p.papel === 'cuerpo-panza'; })[0], mt = piezas.filter(function (p) { return /^mitad-/.test(p.papel); });
    if (pz) { var c = panza(pz), pt = piezas.filter(function (p) { return /^patas-4/.test(p.papel); })[0], y0 = pt ? pt.geo.alto * 0.72 : 0; return { tipo: 'panza', c: c, y0: y0, r4: c.radio, L4: c.largo, z4: -c.cuello - c.largo / 2, top: y0 + c.alto }; }
    if (mt.length) { var R = 0; mt.forEach(function (p) { R = Math.max(R, tapa(vueltas(p), 1, 0).R); }); var an = []; for (var i = 0; i <= 12; i++) { var yy = 2 * R * i / 12; an.push({ y: yy, r: Math.sqrt(Math.max(0.01, R * R - (yy - R) * (yy - R))) * 0.8 }); } return { tipo: 'mitad', R: R, an: an, Hc: 2 * R }; }
    return null;
  }
  // Lleva una pieza (eje +Y) del punto a hacia el punto b
  function hacia(a, b, espejo) {
    var y = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(y[0], y[1], y[2]) || 1; y = y.map(function (v) { return v / l; });
    var u = Math.abs(y[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0], x = [u[1] * y[2] - u[2] * y[1], u[2] * y[0] - u[0] * y[2], u[0] * y[1] - u[1] * y[0]], lx = Math.hypot(x[0], x[1], x[2]) || 1; x = x.map(function (v) { return v / lx; });
    var z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
    return function (p) { var q = [0, 1, 2].map(function (i) { return a[i] + p[0] * x[i] + p[1] * y[i] + p[2] * z[i]; }); return espejo ? [-q[0], q[1], q[2]] : q; };
  }
  // Encaje: arquitos de cadenas a lo largo de un borde. P(u) = punto del borde y D(u) = hacia dónde sale (u de 0 a 1)
  function encaje(P, D, n, color, largo) {
    var pts = [], m = 6; for (var i = 0; i < n * m + 1; i++) { var u = i / (n * m), a = P(u), d = D(u), l = Math.hypot(d[0], d[1], d[2]) || 1, s = largo * Math.abs(Math.sin(Math.PI * i / m)); pts.push([0, 1, 2].map(function (j) { return a[j] + d[j] / l * s; })); }
    return { tipo: 'curva', w: 0.2, color: color || '#ffffff', n: D(0.5), pts: pts };
  }
  var conEncaje = function (p) { return /encaje/.test(p.bordado || ''); };
  // Acostado de lado: cuánto se inclina el cuerpo (la cabeza es más ancha), hacia dónde es «arriba» y dónde está el piso, en medidas del muñeco parado
  function lado(x) {
    var b = x.cab && x.Hc ? 7 * G : 0; return { b: b, up: [Math.cos(b), Math.sin(b), 0], piso: x.cabezaY * Math.sin(b) - x.Rh - 0.45 };
  }
  // Piernita doblada del bebé: cadera, rodilla y pie
  function dobla(x) {
    var L = function (n, d) { var p = x.piezas.filter(function (q) { return q.papel === n; })[0]; return p ? p.geo.alto : d; }, R = x.Hc ? x.radioEn(x.anC, x.Hc * 0.3) : 2;
    var H = [R * 0.5, R * 0.62, R * 0.5], K = [0.72, 0.02, 0.69].map(function (v, i) { return H[i] + v * (L('muslo-bebe', 2) + 0.35); }), P = [-0.5, -0.16, 0.85].map(function (v, i) { return K[i] + v * (L('pantorrilla-bebe', 2.4) + 0.1); });
    if (x.postura === 'lado') { // de lado: las dos rodillas hacia adelante y los pies juntos
      H = [R * 0.62, R * 0.7, R * 0.45]; K = [0.3, 0.12, 0.95].map(function (v, i) { return H[i] + v * (L('muslo-bebe', 2) + 0.35); }); P = [-0.22, -0.93, 0.3].map(function (v, i) { return K[i] + v * (L('pantorrilla-bebe', 2.4) + 0.1); });
    }
    return { H: H, K: K, P: P, R: R };
  }
  // Devuelve { g, f: [posiciones] } si la pieza se acomoda de una manera especial, o null
  function pieza(p, x) {
    // radio de la cabeza a la altura y (contada desde su centro): el hocico y los gorros se apoyan ahí
    var rCab = function (y) { return x.cab && x.cab.papel === 'cabeza' ? x.radioEn(x.cab.geo.anillos, x.Hh / 2 - y) : x.Rh; };
    var M = x.mat, b = x.base, par = function (h) { return [h(-1), h(1)]; }, V, t, esF = p.geo.q.length && p.geo.filas;
    switch (p.papel) {
      case 'cuerpo-panza': return { g: b.c.g, f: [M(0, 0, 0, 0, b.y0, -b.c.cuello)] };
      case 'patas-4a': case 'patas-4t': // tejidas con el cuerpo: justo debajo, en las cuatro esquinas
        if (!b || b.tipo !== 'panza') return null; var rp = p.geo.radio, ad = p.papel === 'patas-4a'; return { g: p.geo, f: par(function (s) { return M(0, 0, 0, s * (b.r4 - rp * 1.3), 0, ad ? b.z4 + b.L4 - rp * 1.7 : b.z4 + rp * 1.7, s < 0); }) };
      case 'mitad-frente': t = tapa(vueltas(p), b.R * 0.62, 0); return { g: t.g, f: [M(-90 * G, 0, 0, 0, b.R, t.alto * 0.92)] };
      case 'mitad-atras': t = tapa(vueltas(p), b.R * 0.95, 0); return { g: p.puas ? puas(t.g) : t.g, f: [M(90 * G, 0, 0, 0, b.R, -t.alto * 0.94)] };
      case 'brazos-frente': if (!b || b.tipo !== 'mitad') return null; return { g: p.geo, f: par(function (s) { return M(-60 * G, 0, 0, s * b.R * 0.62, b.R * 1.62, b.R * 0.26 + p.geo.alto, s < 0); }) };
      case 'piernas': if (!b && p.ovalo > 0 && x.Hc) { var rq = x.radioEn(x.anC, x.Hc * 0.2), al = p.geo.alto; return { g: p.geo, f: par(function (s) { return M(-90 * G, s * 27 * G, 0, s * (rq * 0.42 + al * 0.45), p.geo.radio, rq * 0.45 + al * 0.89, s < 0); }) }; } // con pie en óvalo: abiertas
        if (!b || b.tipo !== 'mitad') return null; return { g: p.geo, f: par(function (s) { return M(-90 * G, 0, 0, s * b.R * 0.52, b.R * 0.42, b.R * 0.24 + p.geo.alto, s < 0); }) };
      case 'ojos-arriba': t = tapa(vueltas(p), 0.55, 0, true);
        if (p.cara !== 'redonda') t.g.extras = [{ tipo: 'curva', w: 0.13, color: '#1d1a1c', n: [0, -1, 0], pts: [[-0.42, -0.02, -0.3], [-0.2, -0.06, 0.08], [0, -0.08, 0.42], [0.2, -0.06, 0.08], [0.42, -0.02, -0.3]] }];
        return { g: t.g, f: par(function (s) { return M(-90 * G, 0, 0, s * t.R * 0.98, x.cabezaY + x.Hh * 0.36, x.Rh * 0.6 + t.alto, s < 0); }) };
      case 'orejas-lados': // abiertas hacia los lados, a la altura de la frente; la segunda va por dentro de la primera
        V = vueltas(p); if (V.length === 1 && V[0].n < 6) V = [Object.assign({}, V[0], { n: V[0].n * 2, col: V[0].col.reduce(function (l, c) { return l.concat([c, c]); }, []) })]; // orejita de 3 o 4 puntos altos: redonda
        t = tapa(V, 0.35, 0, true); var otras = x.piezas.filter(function (q) { return q.papel === 'orejas-lados'; }), j = otras.indexOf(p), R0 = tapa(vueltas(otras[0]), 0.35, 0).R;
        t.g.q = t.g.q.map(function (c) { return Object.assign({}, c, { p: c.p.map(function (q) { return [q[0] * 1.18, -q[1], q[2] * 0.82]; }), n: [c.n[0], -c.n[1], c.n[2]] }); });
        if (p.bordado === 'arete') { var ao = []; for (var io = 0; io <= 14; io++) ao.push([0.2 * Math.sin(TAU * io / 14), -0.16, -t.R * 0.8 + 0.2 * Math.cos(TAU * io / 14)]); t.g.extras = [{ tipo: 'curva', w: 0.12, color: p.bordadoColor || '#b9bcc2', n: [0, -1, 0], pts: ao }]; }
        if (p.bordado === 'topito') t.g.extras = [{ tipo: 'bola', p: [0, -0.12, -t.R * 0.7], r: 0.09, color: p.bordadoColor || '#d4a72c' }];
        return { g: t.g, f: par(function (s) { return M(-90 * G, 0, s * -12 * G, s * (x.Rh * 0.92 + R0 * (x.postura === 'lado' && s < 0 ? 0.2 : 0.95)), x.cabezaY + x.Hh * 0.13, 0.25 + j * 0.16, s < 0); }) };
      case 'hocico': if (!(p.ovalo > 0)) return null;
        V = vueltas(p); t = tapa(V, 0.5, p.ovalo / 2); var hy = x.Hh * (p.ovalo > 2 ? 0.29 : 0.17); var oL = p.ovalo / 2, rr = t.R, ex = [], ca = p.cara || {};
        if (ca.nariz) { ex.push({ tipo: 'bola', p: [0, 0.0, rr * 0.42], r: 0.24, color: '#1d1a1c', ancho: 1.6 }, { tipo: 'curva', w: 0.1, color: '#1d1a1c', n: [0, -1, 0], pts: [[0, -0.04, rr * 0.4], [0, -0.05, 0], [0, -0.03, -rr * 0.4]] }); }
        if (p.bordado === 'hoyitos') [-1, 1].forEach(function (s) { ex.push({ tipo: 'curva', w: 0.17, color: p.bordadoColor || '#6b4226', n: [0, -1, 0], pts: [[s * oL * 0.75, -0.03, rr * 0.45], [s * oL * 0.9, -0.05, rr * 0.2], [s * oL * 0.95, -0.03, -rr * 0.05]] }); });
        t.g.extras = ex; return { g: t.g, f: [M(-90 * G, 0, 0, 0, x.cabezaY - hy, (p.ovalo > 2 ? rCab(-hy) - 0.05 : Math.min(rCab(-hy), rCab(-hy - t.R)) + 0.05) + t.alto)] };
      case 'brazos': if (x.postura !== 'lado' || !x.Hc) return null; // de lado: las manos se juntan frente a la carita
        var La = p.geo.alto, rh = x.radioEn(x.anC, x.Hc * 0.72); return { g: p.geo, f: par(function (s) { var S0 = [rh + 0.45, x.Hc * 0.72, 0.5], di = [-0.42, s > 0 ? 0.36 : -0.02, 0.83]; return hacia([0, 1, 2].map(function (i) { return S0[i] + di[i] * La; }), S0, s < 0); }) };
      case 'muslo-bebe': var d1 = dobla(x); return { g: p.geo, f: [hacia(d1.H, d1.K), hacia(d1.H, d1.K, true)] };
      case 'pantorrilla-bebe': var d2 = dobla(x); return { g: p.geo, f: [hacia(d2.P, d2.K), hacia(d2.P, d2.K, true)] };
      case 'rodilla-bebe': // se teje alrededor de la unión y se cierra hacia afuera
        var d3 = dobla(x), fu = [0, 1, 2].map(function (i) { return (d3.K[i] - d3.H[i]) + (d3.K[i] - d3.P[i]); }), lf = Math.hypot(fu[0], fu[1], fu[2]); V = vueltas(p); var Kr = V.length, rk = V[0].P / TAU * 0.86;
        t = malla(V, function (k, tt) { var u = k / Kr, a = TAU * tt, r = rk * Math.sqrt(Math.max(0.003, 1 - Math.pow(u, 2.4))); return [r * Math.sin(a), rk * 1.25 * u - rk * 0.55, r * Math.cos(a)]; }, function () { return [0, 0, 0]; });
        var ha = [0, 1, 2].map(function (i) { return d3.K[i] + fu[i] / lf; }); return { g: t, f: [hacia(d3.K, ha), hacia(d3.K, ha, true)] };
      case 'panal': // en filas: de la cintura de adelante, por debajo, hasta la cintura de atrás
        V = vueltas(p); var Rp = x.radioEn(x.anC, x.Hc * 0.3) + 0.2, F = V.length;
        var pp = function (k, tt) { var fi = Math.PI * k / F, v = V[Math.max(0, Math.min(F, Math.ceil(k)) - 1)], ps = (tt - 0.5) * v.P / Rp, c = Math.cos(ps); return [Rp * Math.sin(ps), Rp - Rp * Math.sin(fi) * c, Rp * Math.cos(fi) * c]; }, gp = malla(V, pp, function () { return [0, Rp, 0]; }, true);
        if (conEncaje(p)) [0, 1].forEach(function (z) { gp.extras.push(encaje(function (u) { return pp(u * F, z); }, function (u) { var a = pp(u * F, z), c = pp(u * F, 0.5); return [(z ? 1 : -1) * 1.1, a[1] - Rp + 0.4, a[2] * 0.8]; }, F, p.bordadoColor, 0.5)); }); // el borde de cada pierna
        return { g: gp, f: [M(0, 0, 0, 0, 0, 0)] };
      case 'pretina': V = vueltas(p); var Rq = x.radioEn(x.anC, x.Hc * 0.3) + 0.24, yq = [0]; V.forEach(function (v) { yq.push(yq[yq.length - 1] + v.h * 0.95); });
        var pq = function (k, tt) { var a = TAU * (tt - 0.5), r = Math.max(x.radioEn(x.anC, Rq + yq[k]) + 0.2, V[Math.max(0, k - 1)].P / TAU * 0.9); return [r * Math.sin(a), Rq - 0.35 + yq[k], r * Math.cos(a)]; }, gq = malla(V, pq, function (k) { return [0, Rq + yq[k], 0]; }, true), nq = V.length;
        if (conEncaje(p)) gq.extras.push(encaje(function (u) { return pq(nq, u); }, function (u) { var a = pq(nq, u); return [a[0], 1.5, a[2]]; }, V[nq - 1].n, p.bordadoColor, 0.42));
        return { g: gq, f: [M(0, 0, 0, 0, 0, 0)] };
      case 'chupo': t = tapa(vueltas(p), 0.12, 0, true); var ar = []; for (var ia = 0; ia <= 14; ia++) ar.push([0.3 * Math.sin(TAU * ia / 14), -0.18 - 0.1 * Math.sin(Math.PI * ia / 14), 0.3 * Math.cos(TAU * ia / 14) - 0.12]);
        t.g.extras = [{ tipo: 'bola', p: [0, -0.1, 0], r: 0.17, color: '#ffffff' }, { tipo: 'curva', w: 0.12, color: p.geo.q[0].c, n: [0, -1, 0], pts: ar }];
        return { g: t.g, f: [M(-90 * G, 0, 0, 0, x.cabezaY - x.Hh * 0.2, rCab(-x.Hh * 0.2) + 0.12 + t.alto)] };
      case 'gorro-largo': // gorro de dormir: la punta larga cae hacia un lado; si el muñeco está acostado, baja al piso y da la vuelta hacia adelante
        V = vueltas(p); var N = V.length, E = [], libre = false, ri = [0.03], cen = [0, x.cabezaY + x.Hh * 0.1, -0.1], an0 = 0, ec = conEncaje(p), rH = function (y) { return x.radioEn(x.cab.geo.anillos, x.cabezaY + x.Hh / 2 - y); }; V.forEach(function (v) { ri.push(v.P / TAU); });
        var acost = x.postura === 'lado', la = lado(x), T = [0, 1, 0], X = [1, 0, 0], Z = [0, 0, 1], giro = 0, pto = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }, uni = function (a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return a.map(function (v) { return v / l; }); }, ahe = [-la.up[1], la.up[0], 0];
        for (var g1 = N; g1 >= 0; g1--) { // del borde a la punta
          var v1 = V[Math.min(N - 1, g1)], rr = ri[g1], dl = 0; libre = libre || cen[1] > x.cabezaY + x.Hh * 0.5 + 0.1; if (g1 < N) {
            var dr = Math.abs(ri[g1 + 1] - ri[g1]); dl = Math.sqrt(Math.max(v1.h * v1.h * 0.35, v1.h * v1.h - dr * dr));
            if (acost) { if (libre && rr < 2.2) { // primero cae, después queda apoyada y se curva
              var alto = pto(cen, la.up) - la.piso - rr, baja = lim(alto / 1.7, 0, 0.97), sb = Math.max(-T[0] * la.up[0] - T[1] * la.up[1], 0); sb = lim(baja, sb - dl * 0.75, sb + dl * 0.6); if (alto < 2.2) giro = Math.min(giro + dl * 0.36, Math.PI * 1.02);
              var ch = Math.sqrt(1 - sb * sb); T = uni([0, 1, 2].map(function (i) { return -sb * la.up[i] + ch * (Math.cos(giro) * ahe[i] + (i === 2 ? Math.sin(giro) : 0)); }));
              X = uni(X.map(function (v, i) { return v - T[i] * pto(X, T); })); Z = [X[1] * T[2] - X[2] * T[1], X[2] * T[0] - X[0] * T[2], X[0] * T[1] - X[1] * T[0]]; } }
            else { if (libre && rr < 1.7) an0 = Math.min(an0 + dl * (cen[0] < x.Rh + 0.9 && an0 > 80 * G ? 0.05 : 0.6), 174 * G); T = [Math.sin(an0), Math.cos(an0), 0]; X = [Math.cos(an0), -Math.sin(an0), 0]; }
            cen = [0, 1, 2].map(function (i) { return cen[i] + dl * T[i]; }); }
          E[g1] = { c: cen, X: X, Z: Z, T: T, r: g1 === 0 ? 0.03 : libre ? rr : Math.max(rr, rH(cen[1]) + 0.18), on: g1 === N ? 0.1 : 0 };
        }
        var pg = function (k, tt) { var e = E[k], a = TAU * (tt - 0.5), r = e.r + e.on * Math.sin(16 * a), q = r * Math.sin(a), z = r * Math.cos(a); return [0, 1, 2].map(function (i) { return e.c[i] + q * e.X[i] + z * e.Z[i] + (i === 1 && k > N - 2 ? 0.12 * Math.cos(a) : 0); }); }, gg = malla(V, pg, function (k) { return E[k].c; }, true);
        if (ec) gg.extras.push(encaje(function (u) { return pg(N, u); }, function (u) { var a = TAU * (u - 0.5), o = 0.5 * Math.sin(20 * a); return [Math.sin(a) * (0.75 + o), -0.9, Math.cos(a) * (0.75 + o)]; }, V[N - 1].n, p.bordadoColor, 0.6));
        if (/pompon/.test(p.bordado || '')) gg.extras.push({ tipo: 'bola', p: [0, 1, 2].map(function (i) { return E[0].c[i] + 0.35 * E[0].T[i] + (acost ? 0.42 * la.up[i] : 0); }), r: 0.72, color: p.bordadoColor || '#ffffff' });
        return { g: gg, f: [M(0, 0, 0, 0, 0, 0)] };
      case 'corbatin': // tejido plano amarrado en la mitad
        var a0 = [1e9, 1e9], a1 = [-1e9, -1e9]; p.geo.q.forEach(function (c) { c.p.forEach(function (q) { [0, 1].forEach(function (i) { a0[i] = Math.min(a0[i], q[i]); a1[i] = Math.max(a1[i], q[i]); }); }); });
        var w = a1[0] - a0[0], h = a1[1] - a0[1], do_ = function (q) { var u = (q[0] - a0[0]) / w * 2 - 1, v = (q[1] - a0[1]) / h * 2 - 1, k = Math.pow(Math.abs(u), 0.7); return [u * Math.max(w, 1.6) * 0.66, v * h * 0.5 * (0.26 + 0.74 * k) * (1 - 0.3 * Math.pow(Math.abs(u), 6)), (q[2] || 0) + 0.28 * Math.sin(Math.PI * Math.min(1, Math.abs(u))) ]; };
        var gc = { q: p.geo.q.map(function (c) { return Object.assign({}, c, { p: c.p.map(do_) }); }), extras: [{ tipo: 'linea', a: [0, -h * 0.17, 0.1], b: [0, h * 0.17, 0.1], w: 0.42, color: p.geo.q[0].c }] };
        return { g: gc, f: [M(0, 0, 0, 0, x.cabezaY - x.Hh * 0.5 + (x.Hc ? -0.05 : -0.3), x.Hc ? Math.max(x.radioEn(x.anC, x.Hc * 0.82) + 0.5, x.Rh * 0.66) : x.Rh * 0.42)] };
      case 'sombrero': t = tapa(vueltas(p), 0.7, 0, true); t.g.q.forEach(function (c) { c.p = c.p.map(function (q) { return [q[0], q[1] * 0.72, q[2]]; }); }); return { g: t.g, f: [M(0, 0, 180 * G - 20 * G, x.Rh * 0.42, x.cabezaY + x.Hh * 0.5 + t.alto * 0.3, 0)] };
      case 'cola': case 'cola-curva': if (!b || b.tipo !== 'panza') return null;
        var L = 0, n = 0, c0 = p.geo.q[0].c; p.geo.q.forEach(function (c) { n = Math.max(n, c.i + 1); }); L = p.filasPlanas ? n * p.w : p.geo.alto; n = Math.max(4, Math.round(L / p.h)); V = []; for (var i = 0; i < n; i++) V.push({ n: 4, col: [c0, c0, c0, c0], h: L / n, P: 1.4 });
        var eje = function (k) { var u = k / n; return [0, L * 0.42 * Math.sin(u * 2.2), -L * 0.86 * u]; }, gt = malla(V, function (k, tt) { var e = eje(k), an = TAU * tt, r = 0.24; return [r * Math.sin(an), e[1] + r * Math.cos(an) * 0.9, e[2] + r * Math.cos(an) * 0.4]; }, eje);
        gt.q.forEach(function (c) { c.v = 1; }); var pu = eje(n); if (p.bordado === 'borla') for (i = 0; i < 9; i++) gt.extras.push({ tipo: 'linea', a: pu, b: [Math.sin(i * 2.4) * 0.4, pu[1] + 0.1 + Math.cos(i * 1.9) * 0.4, pu[2] - 1.15], w: 0.13, color: p.bordadoColor || '#e79ab8' });
        return { g: gt, f: [M(0, 0, 0, 0, b.y0 + b.c.alto * 0.68, b.z4 + b.r4 * 0.16)] };
    }
    return null;
  }
  var API = { poner: poner, puas: puas, base: base, pieza: pieza, lado: lado };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else raiz.LRMuneca = API;
})(typeof window !== 'undefined' ? window : this);
