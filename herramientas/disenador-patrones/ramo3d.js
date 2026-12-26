/* Flores, ramos y asas: piezas que van varias alrededor de otra, o un tubo que se cose por las dos puntas.
   Lo llama armado.js (colocar) cuando la pieza trae cose.modo:
   «corona»: cose.aros = [{n, radio, abre, gira, alto | v, sube, curva}], cada aro reparte n copias alrededor del eje de la pieza de abajo.
       radio en cm o 'piel' (la superficie) · abre: 0 = sigue el eje, 90 = sale hacia afuera · gira: 0 = al frente · alto: 0 abajo, 1 arriba · v = vuelta de la pieza de abajo
       fuera: cm por encima de la piel · tuerce: grados de lado sobre la superficie (90 = acostada, para un bigote)
       curva: cuántos grados más se abre hasta la punta. cose.reves: la V1 va abajo (si no, se cose la última vuelta). cose.aplasta, ancho y grueso: escala.
       Si la pieza de abajo también va en corona (un tallo), hay una corona en cada copia: así cada tallo lleva su flor.
   «asa»: cose.a y cose.b = [alto, gira, sube en grados], los dos sitios donde se cose; el arco sale del largo real de la pieza.
   Navegador: window.LRRamo; node: module.exports. */
(function (raiz) {
  'use strict';
  var G = Math.PI / 180, N = 24;
  function mas(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function cruz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function pto(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function uni(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  // Camino por una tabla de N + 1 lugares {p, a (hacia dónde va), n (frente)}; por fuera sigue derecho
  function camino(T, L) {
    return function (t) {
      var u = L > 0 ? t / L * N : 0, k = Math.max(0, Math.min(N - 1, Math.floor(u))), f = Math.max(0, Math.min(1, u - k)), A = T[k], B = T[k + 1], p = mas(A.p, mas(B.p, A.p, -1), f), a = uni(mas(A.a, mas(B.a, A.a, -1), f)), n = mas(A.n, mas(B.n, A.n, -1), f);
      if (t < 0) p = mas(p, a, t); else if (t > L) p = mas(p, a, t - L); return { p: p, a: a, n: uni(mas(n, a, -pto(n, a))) };
    };
  }
  function radioEn(an, y) { for (var i = 1; i < an.length; i++) if (an[i].y >= y) { var a = an[i - 1], b = an[i], f = b.y > a.y ? (y - a.y) / (b.y - a.y) : 1; return a.r + (b.r - a.r) * Math.max(0, Math.min(1, f)); } return an[an.length - 1].r; }
  // Pieza abierta o de borde marcado (borde de taza, funda, tapa, ala): cada vuelta con su ancho exacto, sin redondear. cose.tubo: 1 = tubo abierto, 2 = empieza en un círculo plano.
  function recta(p) {
    if (!p.cose || !p.cose.tubo) return p.geo; var n = [0], q = [], visto = {}; p.geo.q.forEach(function (c) { if (c.v >= 1) n[c.v] = Math.max(n[c.v] || 0, c.i + 1); });
    var an = n.map(function (z) { return { r: z * p.w / (2 * Math.PI), y: 0 }; }); if (p.cose.tubo === 1) an[0].r = an[1].r;
    for (var k = 1; k < an.length; k++) { var h = p.h * ((p.altos || [])[k - 1] || 1), d = an[k].r - an[k - 1].r; an[k].y = an[k - 1].y + Math.sqrt(Math.max(h * h * 0.01, h * h - d * d)); }
    p.geo.q.forEach(function (c) {
      if (c.pua || c.v < 1 || visto[c.v + ':' + c.i]) return; visto[c.v + ':' + c.i] = 1;
      var A = an[c.v - 1], B = an[c.v], t = function (a, z) { var g = 2 * Math.PI * (z / n[c.v] - 0.5); return [a.r * Math.sin(g), a.y, a.r * Math.cos(g)]; }, P = [t(A, c.i), t(A, c.i + 1), t(B, c.i + 1), t(B, c.i)], g = 2 * Math.PI * ((c.i + 0.5) / n[c.v] - 0.5), m = uni([(B.y - A.y) * Math.sin(g), A.r - B.r, (B.y - A.y) * Math.cos(g)]);
      q.push({ p: P, c: c.c, n: m, v: c.v, i: c.i }, { p: [P[1], P[0], P[3], P[2]].map(function (z) { return mas(z, m, -0.08); }), c: c.c, n: m.map(function (z) { return -z; }), v: c.v, i: c.i });
    });
    return { q: q, extras: [], alto: an[an.length - 1].y, radio: Math.max.apply(null, an.map(function (a) { return a.r; })), anillos: an };
  }
  // Por dónde va cada copia de una pieza: [{L, en(t), radio(t), deV(v)}]; t = 0 donde se apoya
  function ejes(p, piezas, hondo) {
    var ge = recta(p), an = ge.anillos, L = ge.alto, c = p.cose;
    if (!c || c.modo !== 'corona') return [{ L: L, en: function (t) { return { p: [0, t, 0], a: [0, 1, 0], n: [0, 0, 1] }; }, radio: function (t) { return radioEn(an.filter(function (_, i) { return i >= (p.geo.adentro || 0); }), t); }, deV: function (v) { return an[Math.max(0, Math.min(an.length - 1, v))].y; } }];
    var h = piezas.find(function (q) { return q.key === c.sobre; }); if (!h || hondo > 4) return [];
    var k = c.aplasta || 1, Lk = L * k, out = [];
    ejes(h, piezas, (hondo || 0) + 1).forEach(function (H) {
      (c.aros || [{ n: 1 }]).forEach(function (o) {
        for (var i = 0; i < (o.n || 1); i++) {
          var t0 = o.v != null ? H.deV(o.v) : (o.alto == null ? 1 : o.alto) * H.L, B = H.en(t0), X = cruz(B.a, B.n), fi = ((o.gira || 0) + 360 * i / (o.n || 1)) * G;
          var ro = mas(B.n.map(function (z) { return z * Math.cos(fi); }), X, Math.sin(fi)), R = o.radio === 'piel' ? H.radio(t0) + (o.fuera || 0) : o.radio || 0, tw = (o.tuerce || 0) * G, ax = tw ? mas(B.a.map(function (z) { return z * Math.cos(tw); }), cruz(ro, B.a), Math.sin(tw)) : B.a, q = mas(mas(B.p, B.a, o.sube || 0), ro, R), T = [];
          for (var j = 0; j <= N; j++) {
            var al = ((o.abre || 0) + (o.curva || 0) * j / N) * G, a = mas(ax.map(function (z) { return z * Math.cos(al); }), ro, Math.sin(al)), n = mas(ro.map(function (z) { return z * Math.cos(al); }), ax, -Math.sin(al));
            if (o.cara === -1) n = n.map(function (z) { return -z; }); if (j) q = mas(q, a, Lk / N); T.push({ p: q, a: a, n: n });
          }
          out.push({ L: Lk, en: camino(T, Lk), radio: function (t) { return radioEn(an, c.reves ? t / k : L - t / k); }, deV: function (v) { var y = an[Math.max(0, Math.min(an.length - 1, v))].y; return (c.reves ? y : L - y) * k; } });
        }
      });
    });
    return out;
  }
  function asa(p, h) {
    var H = ejes(h, [], 0)[0], c = p.cose, L = p.geo.alto, punta = function (s) { var t = s[0] * H.L, f = (s[1] || 0) * G, e = (s[2] || 0) * G, r = H.radio(t); return { p: [r * Math.sin(f), t, r * Math.cos(f)], n: [Math.cos(e) * Math.sin(f), Math.sin(e), Math.cos(e) * Math.cos(f)] }; }, A = punta(c.a), B = punta(c.b);
    var curva = function (k) { var P = [A.p, mas(A.p, A.n, k), mas(B.p, B.n, k), B.p], l = [], s = 0, ant = null; for (var i = 0; i <= 96; i++) { var u = i / 96, w = 1 - u, q = [0, 1, 2].map(function (j) { return w * w * w * P[0][j] + 3 * w * w * u * P[1][j] + 3 * w * u * u * P[2][j] + u * u * u * P[3][j]; }); if (ant) s += Math.hypot(q[0] - ant[0], q[1] - ant[1], q[2] - ant[2]); l.push({ s: s, p: q }); ant = q; } return l; };
    var lo = 0, hi = L * 3; for (var i = 0; i < 30; i++) { var m = (lo + hi) / 2; if (curva(m)[96].s < L) lo = m; else hi = m; }
    var l = curva(lo), tot = l[96].s || 1, plano = uni(cruz(mas(B.p, A.p, -1), mas(A.n, B.n, 1))), T = [];
    for (var j = 0; j <= N; j++) { var s = tot * j / N, k = 0; while (k < 95 && l[k + 1].s < s) k++; var f = (s - l[k].s) / ((l[k + 1].s - l[k].s) || 1); T.push({ p: mas(l[k].p, mas(l[k + 1].p, l[k].p, -1), f), n: plano }); }
    T.forEach(function (z, q) { z.a = uni(mas(T[Math.min(N, q + 1)].p, T[Math.max(0, q - 1)].p, -1)); });
    return [{ L: L, en: camino(T, L) }];
  }
  function colocar(p, piezas) {
    var c = p.cose, h = piezas.find(function (q) { return q.key === c.sobre; }); if (!h) return null;
    var g = recta(p), es = c.modo === 'asa' ? asa(p, h) : ejes(p, piezas, 0), L = g.alto, k = c.aplasta || 1, w = c.ancho || 1, gr = c.grueso || 1;
    return { g: g, f: es.map(function (e) { return function (q) { var m = e.en((c.reves ? q[1] : L - q[1]) * k), X = cruz(m.a, m.n); return mas(mas(m.p, X, q[0] * w * (c.reves ? 1 : -1)), m.n, q[2] * gr); }; }) };
  }
  var api = { colocar: colocar, modos: /^(corona|asa)$/ };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; raiz.LRRamo = api;
})(typeof window !== 'undefined' ? window : this);
