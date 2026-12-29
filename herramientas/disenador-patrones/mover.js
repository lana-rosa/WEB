/* Mover piezas con el dedo (29-dic-2026, pedido de Jennifer). Se toca una pieza del muñeco armado y se desliza pegada a lo que tiene debajo;
   lo que va cosido a ella la sigue (al mover la cabeza van las orejas) y en los pares la otra se mueve como en un espejo.
   Solo cambia E.ajustes[pieza].m y .c (ver «rigido» en visor3d.js): las vueltas del patrón no cambian.
   window.LRMover.crear({ visor, marco, ajustes() -> {pieza: ajuste}, pone({pieza: ajuste nuevo}), alElegir(pieza) }) -> { prender(si), elegir(k), paso(que, d), original(), elegida(), puede(k) } */
(function (raiz) {
  'use strict';
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cruz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function uni(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
  function medio(c) { return [0, 1, 2].map(function (k) { return (c.p[0][k] + c.p[1][k] + c.p[2][k] + c.p[3][k]) / 4; }); }
  function salteado(l, n) { if (l.length <= n) return l; var o = [], p = l.length / n; for (var i = 0; i < n; i++) o.push(l[Math.floor(i * p)]); return o; }
  var RAIZ = [/^cuerpo-4$/, /^cuerpo$/, /^cabeza-entera/, /^torso$/, /^piernas-largas$/, /^cuerpo/, /^mitad/];

  // Quién va cosido a quién: se parte del cuerpo y cada pieza se cuelga de la que más la toca.
  function arbol(caras, papeles) {
    var P = {}, l = [];
    caras.forEach(function (c) { if (c.tipo || c.de == null || c.p.length !== 4) return; var o = P[c.de] || (P[c.de] = { k: c.de, m: [], q: [] }); if (!o.m.length && l.indexOf(o) < 0) l.push(o); o.q.push(c); o.m.push(medio(c)); });
    if (!l.length) return { raiz: null, padre: {}, P: P };
    l.forEach(function (o) { o.par = o.q.some(function (c) { return c.lado !== o.q[0].lado; }); o.pocos = salteado(o.m, 70); o.mas = salteado(o.m, 320); var a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; o.m.forEach(function (p) { for (var k = 0; k < 3; k++) { a[k] = Math.min(a[k], p[k]); b[k] = Math.max(b[k], p[k]); } }); o.vol = (b[0] - a[0] + 0.1) * (b[1] - a[1] + 0.1) * (b[2] - a[2] + 0.1); });
    var r = null; RAIZ.some(function (e) { r = l.filter(function (o) { return e.test(papeles[o.k] || ''); }).sort(function (a, b) { return b.vol - a.vol; })[0]; return r; }); r = r || l.slice().sort(function (a, b) { return b.vol - a.vol; })[0];
    function va(a, b) { var n = 0, mn = 1e9; a.pocos.forEach(function (p) { var d = 1e9; b.mas.forEach(function (q) { var x = dist(p, q); if (x < d) d = x; }); if (d < 0.7) n++; if (d < mn) mn = d; }); return n / a.pocos.length + 0.001 / (mn + 0.01); }
    var padre = {}, listos = [r], faltan = l.filter(function (o) { return o !== r; }), mejor = {}; faltan.forEach(function (o) { mejor[o.k] = [-1, null]; });
    while (faltan.length) {
      var u = listos[listos.length - 1]; faltan.forEach(function (o) { var s = Math.max(va(o, u), va(u, o)) * (u.par && !o.par ? 0.01 : 1); // una sola no se cuelga de un par (el cabello va en la cabeza, no en las orejas)
        if (s > mejor[o.k][0]) mejor[o.k] = [s, u.k]; });
      faltan.sort(function (a, b) { return mejor[b.k][0] - mejor[a.k][0]; }); var x = faltan.shift(); padre[x.k] = mejor[x.k][1]; listos.push(x);
    }
    return { raiz: r.k, padre: padre, P: P };
  }
  // Muñeco que se teje otra vez (Vestir): lo que es nuevo y va sobre una pieza movida se corre con ella. caras: el muñeco sin nada movido
  function hereda(caras, papeles, ajustes, nuevas) {
    var R = raiz.LRVisor3D.rigido, A = arbol(caras, papeles), P = caras.pivotes || {}, n = {};
    nuevas.forEach(function (k) {
      var x = A.padre[k], q = P[k]; if (!q || q.fija) return; while (x && !((ajustes[x] || {}).m || (ajustes[x] || {}).c)) x = A.padre[x]; if (!x || P[x].par) return;
      var a = ajustes[x], T = a.m ? R.de(a.m, P[x].medio) : R.nada; if (a.c) T = R.junta(R.de(a.c, P[x].medio), T); n[k] = R.a(T, q.medio).map(function (v) { return Math.round(v * 1000) / 1000 || 0; });
    });
    return n;
  }
  function hijas(A, k) { var s = [], c = [k]; while (c.length) { var x = c.pop(); Object.keys(A.padre).forEach(function (h) { if (A.padre[h] === x) { s.push(h); c.push(h); } }); } return s; }

  function crear(o) {
    var R = raiz.LRVisor3D.rigido, on = false, sel = null, A = null, deCaras = null, ar = null, dedos = 0;
    function caras() { return o.visor.caras(); }
    function mira() { var c = caras(); if (c !== deCaras) { deCaras = c; A = arbol(c, o.papeles()); } return A; }
    function piv(k) { return (caras().pivotes || {})[k]; }
    function puede(k) { var p = piv(k); return !!p && !p.fija && k !== mira().raiz; }

    // movimiento que hoy tiene una copia de la pieza (sobre su lugar de fábrica)
    function mundo(k, lado, aj) { var p = piv(k), T = aj.m ? R.de(p.par && !lado ? R.espejo(aj.m) : aj.m, p.p[lado] || p.medio) : R.nada; return aj.c ? R.junta(R.de(aj.c, p.medio), T) : T; }
    function corto(v) { return v.map(function (x) { return Math.round(x * 1000) / 1000 || 0; }); }
    // Lo que cambia al mover la copia «lado» de la pieza k con D: ajustes nuevos de ella y de lo que lleva cosido, y cómo se ve mientras tanto
    function aplica(k, lado, D) {
      var aj = o.ajustes(), p = piv(k), nuevos = {}, ver = {}, T = {};
      function con(x, campo, v) { nuevos[x] = Object.assign({}, aj[x], nuevos[x]); nuevos[x][campo] = corto(v); }
      function propio(x, l, Dx) { // la pieza misma; si es par, la otra copia va en espejo
        var q = piv(x), a = aj[x] || {}, C = a.c ? R.de(a.c, q.medio) : R.nada, esp = q.par && !l, m = a.m ? R.de(esp ? R.espejo(a.m) : a.m, q.p[l] || q.medio) : R.nada;
        var v = R.a(R.junta(R.junta(R.junta(R.inversa(C), Dx), C), m), q.p[l] || q.medio); con(x, 'm', esp ? R.espejo(v) : v);
      }
      propio(k, lado, D);
      hijas(mira(), k).forEach(function (h) {
        var q = piv(h); if (!q || q.fija) return;
        if (!p.par) con(h, 'c', R.a(R.junta(D, (aj[h] || {}).c ? R.de(aj[h].c, q.medio) : R.nada), q.medio));
        else if (q.par) propio(h, cerca(h, k, lado), D); // botitas en los pies: cada una sigue al suyo
      });
      Object.keys(nuevos).forEach(function (x) { ver[x] = piv(x).p.map(function (z, l) { return R.junta(mundo(x, l, nuevos[x]), R.inversa(mundo(x, l, aj[x] || {}))); }); });
      T.nuevos = nuevos; T.ver = ver; return T;
    }
    function centro(k, l) { var s = [0, 0, 0], n = 0; mira().P[k].q.forEach(function (c) { if (c.lado !== l) return; var m = medio(c); n++; for (var i = 0; i < 3; i++) s[i] += m[i]; }); return s.map(function (x) { return x / (n || 1); }); }
    function cerca(h, k, l) { var c = centro(k, l); return dist(centro(h, 0), c) < dist(centro(h, 1), c) ? 0 : 1; }

    // ---------- dónde toca a la de abajo ----------
    function normal(l, C, radio) { // hacia dónde mira el tejido en ese sitio, promediado para que no brinque de punto en punto
      var s = [0, 0, 0]; l.forEach(function (x) { var d = dist(x.m, C); if (d > radio) return; var w = 1 - d / radio; w *= w * x.a; s[0] += x.n[0] * w; s[1] += x.n[1] * w; s[2] += x.n[2] * w; });
      return Math.hypot(s[0], s[1], s[2]) > 1e-6 ? uni(s) : null;
    }
    function apoyo(k, lado) {
      var mueven = {}; mueven[k] = 1; hijas(mira(), k).forEach(function (h) { mueven[h] = 1; });
      var cen = {}, L = [], pa = A.padre[k]; Object.keys(A.P).forEach(function (x) { if (!mueven[x]) A.P[x].q.forEach(function (c) { var n = c.n ? uni(c.n) : uni(cruz(sub(c.p[1], c.p[0]), sub(c.p[3], c.p[0]))); L.push({ c: c, m: medio(c), n: n, a: dist(c.p[0], c.p[1]) * dist(c.p[1], c.p[2]) || 0.01, k: x }); }); });
      var mias = A.P[k].q.filter(function (c) { return c.lado === lado; }).map(medio), del = L.filter(function (x) { return x.k === pa; }); if (!del.length) return null;
      var po = salteado(mias, 160), ds = po.map(function (p) { var d = 1e9; del.forEach(function (x) { var y = dist(p, x.m); if (y < d) d = y; }); return d; }), mn = Math.min.apply(null, ds), G = [0, 0, 0], n = 0;
      po.forEach(function (p, i) { if (ds[i] > mn + 0.6) return; n++; for (var j = 0; j < 3; j++) G[j] += p[j]; }); G = G.map(function (x) { return x / n; });
      var C = del.reduce(function (a, x) { return dist(x.m, G) < dist(a.m, G) ? x : a; }), rad = Math.max(0.9, Math.sqrt(del.reduce(function (s, x) { return s + x.a; }, 0) / 12.6) * 0.45);
      return { L: L, C: C.m, k: pa, rad: rad, tam: rad / 0.45, largo: Math.max.apply(null, po.map(function (p) { return dist(p, C.m); })), N: normal(del, C.m, rad) || C.n };
    }
    function enTri(S, a, b, c) { // lugar de S en el triángulo (coordenadas de reparto) o null si queda fuera
      var d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(d) < 1e-6) return null;
      var u = ((b[1] - c[1]) * (S[0] - c[0]) + (c[0] - b[0]) * (S[1] - c[1])) / d, v = ((c[1] - a[1]) * (S[0] - c[0]) + (a[0] - c[0]) * (S[1] - c[1])) / d; return u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6 ? [u, v, 1 - u - v] : null;
    }
    function mezcla(p, w) { return [0, 1, 2].map(function (k) { return p.reduce(function (s, q, i) { return s + q[k] * w[i]; }, 0); }); }
    function enCuadro(S, x) { // { d: a cuántos pixeles queda el dedo, p: el punto del tejido }
      var s = x.s, P = x.c.p, w = enTri(S, s[0], s[1], s[2]); if (w) return { d: 0, p: mezcla([P[0], P[1], P[2]], w) }; w = enTri(S, s[0], s[2], s[3]); if (w) return { d: 0, p: mezcla([P[0], P[2], P[3]], w) };
      var mejor = null; for (var i = 0; i < 4; i++) { var a = s[i], b = s[(i + 1) % 4], ux = b[0] - a[0], uy = b[1] - a[1], l = ux * ux + uy * uy, t = l ? Math.max(0, Math.min(1, ((S[0] - a[0]) * ux + (S[1] - a[1]) * uy) / l)) : 0, d = Math.hypot(S[0] - a[0] - ux * t, S[1] - a[1] - uy * t); if (!mejor || d < mejor.d) mejor = { d: d, i: i, t: t }; }
      return { d: mejor.d, p: mezcla([P[mejor.i], P[(mejor.i + 1) % 4]], [1 - mejor.t, mejor.t]) };
    }

    // ---------- el dedo ----------
    function lugar(e) { var c = o.marco.querySelector('canvas:not([hidden])').getBoundingClientRect(); return [e.clientX - c.left, e.clientY - c.top]; }
    function tocada(S) { // la pieza de adelante; si cae en el cuerpo pero al borde de una pieza pequeña, gana la pequeña
      var pr = o.visor.pantalla(), delante = null, junto = null; mira();
      caras().forEach(function (c) {
        if (c.de == null) return;
        if (c.tipo) { if (c.tipo !== 'bola') return; var b = pr(c.p[0]), r = pr([c.p[0][0], c.p[0][1] + c.r, c.p[0][2]]); if (Math.hypot(S[0] - b[0], S[1] - b[1]) <= Math.hypot(r[0] - b[0], r[1] - b[1]) && (!delante || b[2] > delante.z)) delante = { k: c.de, l: c.lado, z: b[2] }; return; }
        var x = { c: c, s: c.p.map(pr) }, z = (x.s[0][2] + x.s[2][2]) / 2, q = enCuadro(S, x); if (!q.d) { if (!delante || z > delante.z) delante = { k: c.de, l: c.lado, z: z }; } else if (q.d < 16 && puede(c.de) && (!junto || q.d < junto.d)) junto = { k: c.de, l: c.lado, d: q.d, z: z };
      });
      if (delante && puede(delante.k)) return delante; return junto && (!delante || junto.z > delante.z - 1.2) ? junto : null;
    }
    function baja(e) {
      if (!on) return; dedos++; if (e.button > 0 || !e.isPrimary || !e.target.closest('canvas')) return; var S = lugar(e), t = tocada(S); if (!t) return;
      e.stopPropagation(); e.preventDefault(); o.visor.girar(false); try { o.marco.setPointerCapture(e.pointerId); } catch (x) {}
      ar = { id: e.pointerId, k: t.k, l: t.l, S: S, va: false }; elegir(t.k);
    }
    function empieza() {
      var a = apoyo(ar.k, ar.l), pr = o.visor.pantalla(); if (!a) { ar = null; return false; }
      a.L.forEach(function (x) { x.s = x.c.p.map(pr); }); a.S0 = pr(a.C); a.px = Math.max.apply(null, [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(function (d) { var q = pr([a.C[0] + d[0], a.C[1] + d[1], a.C[2] + d[2]]); return Math.hypot(q[0] - a.S0[0], q[1] - a.S0[1]); })) || 10;
      a.ult = a.C; ar.a = a; ar.va = true; return true;
    }
    function lleva(S) { // busca en el tejido el sitio que queda bajo el dedo, sin brincar al otro lado del muñeco
      var a = ar.a, X = [a.S0[0] + S[0] - ar.S[0], a.S0[1] + S[1] - ar.S[1]], mejor = null, tope = 1e9;
      a.L.forEach(function (x) {
        var d3 = dist(x.m, a.ult) + (x.k === a.k ? 0 : a.tam * 0.25); if (d3 >= tope) return;
        var q = enCuadro(X, x), v = q.d / a.px * 5 + dist(q.p, a.ult) + (x.k === a.k ? 0 : a.tam * 0.25); if (v < tope) { tope = v; mejor = { x: x, p: q.p }; }
      });
      if (!mejor) return; a.ult = mejor.p; a.k = mejor.x.k; var N = normal(a.L.filter(function (x) { return x.k === a.k; }), mejor.p, a.rad) || mejor.x.n, eje = cruz(a.N, N), s = Math.hypot(eje[0], eje[1], eje[2]), fre = Math.min(1, Math.pow(1.2 * a.tam / a.largo, 2)), // una pieza grande sobre una base pequeña (cabeza en el cuello) se corre casi sin voltearse; para eso están los botones
        ang = Math.min(Math.atan2(s, dot(a.N, N)), 1.2 * dist(mejor.p, a.C) / a.tam) * fre, G = s > 1e-6 ? R.giro(uni(eje), ang) : R.nada.R, c = R.por(G, a.C);
      ar.T = aplica(ar.k, ar.l, { R: G, t: sub(mejor.p, c) }); o.visor.previa(ar.T.ver, ar.k);
    }
    var pend = null;
    function mueve(e) {
      if (!ar || e.pointerId !== ar.id) return; e.stopPropagation(); var S = lugar(e); if (!ar.va && (Math.hypot(S[0] - ar.S[0], S[1] - ar.S[1]) < 5 || !empieza())) return;
      if (!pend) requestAnimationFrame(function () { var x = pend; pend = null; if (ar && ar.va) lleva(x); }); pend = S;
    }
    function suelta(e) {
      if (on) dedos = Math.max(0, dedos - 1); if (!ar || e.pointerId !== ar.id) return; e.stopPropagation(); if (pend && ar.va && e.type === 'pointerup') lleva(lugar(e)); pend = null;
      var a = ar; ar = null; if (e.type === 'pointerup' && a.T) o.pone(a.T.nuevos); pinta();
    }
    o.marco.addEventListener('pointerdown', baja, true); o.marco.addEventListener('pointermove', mueve, true); o.marco.addEventListener('pointerup', suelta, true); o.marco.addEventListener('pointercancel', suelta, true);

    function pinta() { o.visor.previa({}, sel); }
    function elegir(k) { sel = k && puede(k) ? k : null; if (on) pinta(); o.alElegir(sel); }
    // Botones: girar y inclinar en grados, sacar en cm (negativo = hundir). En los pares se toma la copia de la derecha.
    function paso(que, d) {
      if (!sel) return; var l = piv(sel).par ? 1 : 0, a = apoyo(sel, l); if (!a) return; var N = a.N, D;
      if (que === 'sacar') D = { R: R.nada.R, t: [N[0] * d, N[1] * d, N[2] * d] };
      else { var G = R.giro(que === 'girar' ? N : Math.abs(N[2]) > 0.8 ? [1, 0, 0] : [0, 0, 1], d * Math.PI / 180); D = { R: G, t: sub(a.C, R.por(G, a.C)) }; }
      o.pone(aplica(sel, l, D).nuevos); pinta();
    }
    function original() { // vuelve a su sitio de fábrica; lo que lleva cosido vuelve con ella
      if (!sel) return; var n = {}, aj = o.ajustes(); if (!(aj[sel] || {}).m) return; var p = piv(sel), a = Object.assign({}, aj[sel]); delete a.m;
      var l = p.par ? 1 : 0, C = a.c ? R.de(a.c, p.medio) : R.nada, D = R.junta(C, R.inversa(mundo(sel, l, aj[sel]))), T = aplica(sel, l, D); n = T.nuevos; delete n[sel].m; o.pone(n); pinta();
    }
    return {
      prender: function (si) { on = si; dedos = 0; ar = null; if (!si) { sel = null; o.visor.previa({}, null); } o.visor.quieto = si; o.marco.classList.toggle('moviendo', si); }, prendido: function () { return on; }, libre: function (si) { o.visor.quieto = !si; },
      elegir: elegir, elegida: function () { return sel; }, puede: puede, movida: function (k) { return !!(o.ajustes()[k] || {}).m; }, paso: paso, original: original, refresca: function () { if (on) { if (sel && !puede(sel)) sel = null; pinta(); } }
    };
  }
  var api = { crear: crear, arbol: arbol, hereda: hereda };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.LRMover = api;
})(typeof window !== 'undefined' ? window : this);
