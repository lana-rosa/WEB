/* Dónde se cose cada pieza (30-dic-2026, pedido de Jennifer). Mira el muñeco ya armado y dice qué borde de una pieza toca a la otra y en qué
   vueltas y puntos cae. No guarda nada en el diseño ni cambia las vueltas. Manda lo que dice el patrón («entre V12 y V15»); el dibujo solo pone
   lo que el patrón no dice. Si la pieza se movió con el dedo, manda el dibujo.
   calcula(caras, piezas, { armado, movidas }) -> [{ k: la pieza, en: donde va, unida: se teje junto y no se cose, movida, copias: [c] }], y en cada copia:
     de: quién pone el borde (casi siempre k; en el cuello, el cuerpo) · a: donde cae · borde: { v, fin, p } · junto: borde con borde
     v0 a v1: vueltas · i0 a i1: puntos de la V vm (n puntos) · toda: da toda la vuelta · N, C: hacia dónde mira y su centro
     linea y pines: [{ p, n: en «a»; q: en «de»; v, i: vuelta y punto de «a»; pj: punto del borde; donde: en palabras }]
   Es la medida del dibujo: aproximada, SIN comparar con un muñeco cosido. window.LRCostura; node: module.exports. */
(function (raiz) {
  'use strict';
  function mas(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function sub(a, b) { return mas(a, b, -1); }
  function pun(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
  function cruz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function uni(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function medio(l) { var s = [0, 0, 0]; l.forEach(function (p) { s = mas(s, p, 1 / l.length); }); return s; }

  function cerca(P, a, b, c) { // el punto del triángulo más cercano a P, con su reparto [a, b, c]
    var ab = sub(b, a), ac = sub(c, a), ap = sub(P, a), d1 = pun(ab, ap), d2 = pun(ac, ap); if (d1 <= 0 && d2 <= 0) return [1, 0, 0];
    var bp = sub(P, b), d3 = pun(ab, bp), d4 = pun(ac, bp); if (d3 >= 0 && d4 <= d3) return [0, 1, 0];
    var vc = d1 * d4 - d3 * d2, t; if (vc <= 0 && d1 >= 0 && d3 <= 0) { t = d1 / (d1 - d3 || 1); return [1 - t, t, 0]; }
    var cp = sub(P, c), d5 = pun(ab, cp), d6 = pun(ac, cp); if (d6 >= 0 && d5 <= d6) return [0, 0, 1];
    var vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { t = d2 / (d2 - d6 || 1); return [1 - t, 0, t]; }
    var va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { t = (d4 - d3) / (d4 - d3 + d5 - d6 || 1); return [0, 1 - t, t]; }
    var d = va + vb + vc || 1; return [va / d, vb / d, vc / d];
  }
  function enTejido(P, l) { // el sitio del tejido l más cercano a P
    var c = []; l.forEach(function (x) { var d = dist(P, x.m) - x.r; if (c.length < 8 || d < c[c.length - 1].d) { c.push({ d: d, x: x }); c.sort(function (a, b) { return a.d - b.d; }); if (c.length > 8) c.pop(); } });
    var m = null; c.forEach(function (o) {
      if (m && o.d > m.d) return; var p = o.x.c.p; [[0, 1, 2], [0, 2, 3]].forEach(function (t) {
        var w = cerca(P, p[t[0]], p[t[1]], p[t[2]]), q = [0, 0, 0], u = 0, h = 0; t.forEach(function (k, j) { q = mas(q, p[k], w[j]); u += w[j] * (k === 1 || k === 2 ? 1 : 0); h += w[j] * (k > 1 ? 1 : 0); });
        var d = dist(P, q); if (!m || d < m.d) m = { d: d, p: q, n: o.x.n, v: o.x.c.v, i: o.x.c.i, u: u, h: h };
      });
    }); return m;
  }
  function tejido(l) { return l.map(function (c) { var m = medio(c.p); return { c: c, m: m, r: Math.max(dist(m, c.p[0]), dist(m, c.p[2])), n: uni(c.n || cruz(sub(c.p[1], c.p[0]), sub(c.p[3], c.p[0]))) }; }); }
  function bordes(l, cerrada) { // los bordes abiertos de una copia: el del final y, si no empezó en anillo, el del comienzo
    var v1 = 1e9, v2 = 0, r = []; l.forEach(function (c) { v1 = Math.min(v1, c.v); v2 = Math.max(v2, c.v); });
    function uno(v, a, b, fin) {
      var q = l.filter(function (c) { return c.v === v; }).sort(function (x, y) { return x.i - y.i; }), p = q.map(function (c) { return { j: c.i, q: mas(c.p[a], sub(c.p[b], c.p[a]), 0.5) }; }), C = medio(p.map(function (x) { return x.q; }));
      return { v: v, fin: fin, p: p, r: p.reduce(function (s, x) { return s + dist(x.q, C); }, 0) / p.length };
    }
    var R = 0; for (var v = v1; v <= v2; v++) { var x = l.some(function (c) { return c.v === v; }) && uno(v, 3, 2); if (x) R = Math.max(R, x.r); }
    if (!cerrada) r.push(uno(v2, 3, 2, true)); var ini = uno(v1, 0, 1, false); if (ini.r > R * 0.35) r.push(ini); return r;
  }
  function cae(b, t) { var l = b.p.map(function (x) { var m = enTejido(x.q, t); m.q = x.q; m.j = x.j; return m; }), s = l.reduce(function (a, x) { return a + x.d; }, 0) / l.length; return { b: b, l: l, d: s }; }

  function regla(l) { // de «altura y lugar en la vuelta» a un sitio del tejido: y = 9,5 es la mitad de la V10; t va de 0 a 1
    var V = {}, ya = {}, v1 = 1e9, v2 = 0; l.forEach(function (c) { var id = c.v + ':' + c.i; if (ya[id]) return; ya[id] = 1; (V[c.v] = V[c.v] || []).push(c); v1 = Math.min(v1, c.v); v2 = Math.max(v2, c.v); });
    Object.keys(V).forEach(function (v) { V[v].sort(function (a, b) { return a.i - b.i; }); });
    return { v1: v1, v2: v2, n: function (v) { return (V[v] || []).length; }, en: function (y, t) {
      y = Math.max(v1 - 1, Math.min(v2 - 0.001, y)); var v = Math.floor(y) + 1, q = V[v], h = y - v + 1; if (!q) return null; t = ((t % 1) + 1) % 1; var f = t * q.length, i = Math.min(q.length - 1, Math.floor(f)), u = f - i, c = q[i], p = c.p;
      var a = mas(p[0], sub(p[1], p[0]), u), b = mas(p[3], sub(p[2], p[3]), u); return { p: mas(a, sub(b, a), h), n: uni(c.n || cruz(sub(p[1], p[0]), sub(p[3], p[0]))), v: v, i: i, u: u, h: h };
    } };
  }
  function vuelta(l, C) { // pone en orden, alrededor de su centro, puntos sueltos
    var N = uni(l.reduce(function (s, x) { return mas(s, x.n, 1); }, [0, 0, 0])), X = uni(cruz(Math.abs(N[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0], N)), Y = cruz(N, X); l.forEach(function (x) { var d = sub(x.p, C); x.g = Math.atan2(pun(d, Y), pun(d, X)); }); l.sort(function (a, b) { return a.g - b.g; }); return l;
  }
  // Pieza cerrada (una colita redonda): se cose por donde sale de la otra. sale: cuánto por encima del tejido
  function corte(mia, suya, R) {
    var ds = mia.map(function (x) { return x.c.p.map(function (P) { var id = P.join(); if (R[id]) return R[id]; var m = enTejido(P, suya); m.s = pun(sub(P, m.p), m.n) < 0 ? -m.d : m.d; m.q = P; return (R[id] = m); }); }), mn = 1e9, mx = -1e9;
    ds.forEach(function (q) { q.forEach(function (m) { mn = Math.min(mn, m.s); mx = Math.max(mx, m.s); }); }); if (mn > 1.2) return null; var Z = Math.max(0.05, mn + Math.min(0.35, (mx - mn) * 0.2)), l = [];
    mia.forEach(function (x, k) { [[0, 1], [1, 2]].forEach(function (e) { var a = ds[k][e[0]], b = ds[k][e[1]]; if ((a.s < Z) === (b.s < Z)) return; var P = mas(a.q, sub(b.q, a.q), (Z - a.s) / (b.s - a.s)), m = enTejido(P, suya); m.q = P; m.j = x.c.i; m.vj = x.c.v; l.push(m); }); });
    if (l.length < 4) return null; vuelta(l, medio(l.map(function (m) { return m.p; }))); if (l.length > 40) { var o = [], p = l.length / 40; for (var i = 0; i < 40; i++) o.push(l[Math.floor(i * p)]); l = o; } return l;
  }

  // ---------- quién va con quién ----------
  var CUERPO = [/^cuerpo-4$/, /^cuerpo$/, /^cabeza-entera/, /^torso$/, /^cuerpo/, /^mitad/], ALCUERPO = /^(cabeza($|-(hocico|persona))|brazos|patas|muslos|pies$|piernas|cola|caparazon|falda|vestido|ropa-cintura)/, ALACABEZA = /^(orejas|hocico|chongo|lazo$|media-bola|boton|melena)/;
  // Va puesta, va suelta o se explica mejor en el armado (el cabello se cose mechón por mechón)
  var PUESTA = /^(dino|armada|peluca|ropa|gorro|sombrero|capucha|capa$|mangas|perneras|panal|pretina|delantal|diadema|cuello|bufanda|zapatos-pie|chupo|ojos-|hojas|petalos|corona|lazo-cuello|gafas|bota-|sandalia-)/;
  function va(p, caras) { var c = p.cose || {}; if (p.papel === 'ropa-cintura') return true; return !p.suelta && !c.suelta && !PUESTA.test(p.papel || '') && !/^(funda|gorro)/.test(c.modo || '') && !(p.papel === 'otra') && !(((caras.pivotes || {})[p.key] || {}).fija); }

  // ---------- lo que dice el patrón: «Orejas… entre V12 y V15» ----------
  var raizDe = function (t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\([^)]*\)/g, ' '); };
  function patron(p, otra, armado) {
    if (p.cose && p.cose.fijo && p.cose.v) return { a: p.cose.v[0], b: p.cose.v[1] };
    var w = raizDe(p.nombre).match(/[a-zñ]+/g) || [], uno = (w[0] || '').replace(/(es|s)$/, ''), dos = /^(delanter|traser)/.test(w[1] || '') ? w[1].slice(0, 6) : '', r = null; if (uno.length < 3) return null;
    (armado || []).some(function (l) {
      var t = raizDe(l), k = t.match(/[a-zñ]+/g) || []; if ((k[0] || '').replace(/(es|s)$/, '') !== uno || dos && (k[1] || '').indexOf(dos) !== 0 || !dos && /^(delanter|traser)/.test(k[1] || '')) return false;
      var m = /entre (?:la )?v(\d+) y (?:la )?v(\d+)( de la cabeza| del cuerpo)?/.exec(t) || (/^(falda|ropa-cintura)/.test(p.papel) && /en la v(\d+)()/.exec(t)); if (!m) return false; if (m[3] && raizDe(otra.nombre).indexOf(m[3].slice(-6)) < 0 && !/^(torso|cuerpo|cabeza)/.test(otra.papel || '')) return false;
      r = { a: +m[1], b: +(m[2] || m[1]), una: !m[2] }; var c = /vuelta de (\d+) puntos, una centrada entre los puntos (\d+) y \d+ y la otra entre los puntos (\d+)/.exec(t); if (c) r.t = [c[2] / c[1], c[3] / c[1]]; return true;
    }); return r;
  }
  function alto(P) { return P.una ? P.a - 0.5 : P.b === P.a + 1 ? P.a : (P.a - 1 + P.b) / 2; } // altura del centro de la costura

  function lugar(m, n) { return (m.i + m.u) / n; }
  function gira(t) { return t - Math.round(t); } // de -0,5 a 0,5
  // op: { armado: [renglones], movidas: { pieza: true } }. Las movidas siguen al dibujo; las demás, a lo que dice el patrón
  function calcula(caras, piezas, op) {
    op = op || {}; var MV = raiz.LRMover || (typeof require === 'function' ? require('./mover.js') : null), P = {}, papel = {}, A = null, G = {}, R = []; piezas.forEach(function (p) { P[p.key] = p; papel[p.key] = p.papel || ''; });
    if (piezas.some(function (p) { return /^(dino|armada)/.test(p.papel || ''); })) return R;
    caras.forEach(function (c) { if (c.de == null || c.tipo || c.p.length !== 4 || !(c.v >= 1)) return; var g = G[c.de] || (G[c.de] = [[], []]); g[c.lado ? 1 : 0].push(c); });
    var cu = null, ca = piezas.find(function (p) { return /^cabeza/.test(p.papel || '') && G[p.key]; }); CUERPO.some(function (e) { cu = piezas.find(function (p) { return e.test(p.papel || '') && G[p.key]; }); return cu; });
    function padre(p) { if (p.cose && P[p.cose.sobre]) return p.cose.sobre; if (ALACABEZA.test(p.papel) && ca && ca !== p) return ca.key; if (cu && cu !== p && (ALCUERPO.test(p.papel) || ALACABEZA.test(p.papel))) return cu.key; if (cu === p || p.papel === 'cosida') return null; A = A || MV.arbol(caras, papel); return A.padre[p.key]; }
    piezas.forEach(function (p) {
      var k = p.key; if (!G[k] || !va(p, caras)) return; var en = padre(p); if (!en || !G[en] || en === k) return; var o = { k: k, en: en, copias: [], unida: false, movida: !!(op.movidas || {})[k], dice: null, lejos: 0 }, par = G[k][1].length > 0, dice = o.movida ? null : patron(p, P[en], op.armado), otroSitio = o.movida && !!patron(p, P[en], op.armado); o.contra = otroSitio; if (dice && dice.b > G[en][0].concat(G[en][1]).reduce(function (m, c) { return Math.max(m, c.v); }, 0)) dice = null; // el texto habla de una vuelta que esa pieza no tiene
      [0, 1].forEach(function (l) {
        if (!G[k][l].length) return; var l2 = 0, mia = tejido(G[k][l]), C = medio(mia.map(function (x) { return x.m; }));
        if (G[en][1].length) { var d = [0, 1].map(function (j) { return Math.min.apply(null, tejido(G[en][j]).map(function (x) { return dist(x.m, C); })); }); l2 = d[1] < d[0] ? 1 : 0; }
        var solo = !G[en][1].length, suya = tejido(G[en][l2]), bk = bordes(G[k][l], P[k].cerrada), be = solo ? bordes(G[en][0], P[en].cerrada) : [], c = { l: l, de: k, a: en, borde: null }, mejor = null, x, y;
        bk.forEach(function (b) { var q = cae(b, suya); if (!mejor || q.d < mejor.d) mejor = q; });
        // borde con borde: cuello con cabeza, piernas con cuerpo
        if (mejor && !p.cose) be.forEach(function (b) { var q = medio(b.p.map(function (z) { return z.q; })), Q = medio(mejor.b.p.map(function (z) { return z.q; })); if (c.junto || (par ? cae(mejor.b, suya).d > 0.6 : dist(q, Q) > 1.2 || Math.abs(b.r - mejor.b.r) > 0.6)) return;
          if (par) { if (b.fin || !P[en].n1 || P[en].n1 !== mejor.b.p.length * 2 || !/^piernas/.test(p.papel)) return; o.unida = true; } c.junto = b; });
        if (mejor && mejor.d < 1.1) { c.linea = mejor.l; c.borde = mejor.b; }
        else { mejor = null; if (!par) be.forEach(function (b) { var q = cae(b, mia); if (q.d < 1.1 && (!mejor || q.d < mejor.d)) mejor = q; }); if (mejor) { c.linea = mejor.l; c.borde = mejor.b; c.de = en; c.a = k; } else if (P[k].cerrada || !bk.length) c.linea = corte(mia, suya, {}); }
        if (!c.linea) return; var g = regla(c.a === en ? G[en][l2] : G[k][l]), nd = (c.borde ? c.borde.p.length : 0), esp = par && !l;
        if (c.junto) { // punto con punto: el del mismo lugar de la vuelta
          var n2 = c.junto.p.length; c.linea.forEach(function (m) { var z = c.junto.p.reduce(function (a, w) { return dist(w.q, m.q) < dist(a.q, m.q) ? w : a; }), e = g.en(c.junto.fin ? c.junto.v - 0.001 : c.junto.v - 1, (z.j + 0.5) / n2); m.p = z.q; m.n = e.n; m.v = c.junto.v; m.i = z.j; m.u = 0.5; m.h = c.junto.fin ? 1 : 0; });
        } else if (dice && c.a === en && g.n(Math.max(1, Math.min(g.v2, Math.ceil(alto(dice)))))) {
          var ys = c.linea.map(function (m) { return m.v - 1 + m.h; }), y0 = (Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2, dy = alto(dice) - y0, ts = c.linea.map(function (m) { return lugar(m, g.n(m.v)); }), t0 = ts[0], mt = ts.reduce(function (s, t) { return s + gira(t - t0); }, 0) / ts.length + t0, dt = 0;
          if (dice.t && par) { x = gira(dice.t[0] - mt); y = gira(dice.t[1] - mt); dt = Math.abs(x) < Math.abs(y) ? x : y; if (Math.abs(dt) > 0.12) dt = 0; }
          c.corre = [dy, dt]; o.dice = dice; if (Math.abs(dy) >= 2.6) { o.lejos = dy; var mn = Math.min.apply(null, ys), mx2 = Math.max.apply(null, ys); o.dibujo = [Math.floor(mn + 0.25) + 1, Math.max(Math.floor(mn + 0.25) + 1, Math.ceil(mx2 - 0.25))]; } if (Math.abs(dy) > 0.6 || Math.abs(dt) > 0.02) c.linea.forEach(function (m, i) { var e = g.en(ys[i] + dy, ts[i] + dt); if (e) ['p', 'n', 'v', 'i', 'u', 'h'].forEach(function (z) { m[z] = e[z]; }); });
        }
        c.linea.forEach(function (m) { m.t = lugar(m, g.n(m.v)); m.pj = c.borde ? (esp && c.de === k ? nd - 1 - m.j : m.j) + 1 : null; }); resume(c, g, par); o.copias.push(c);
      });
      if (o.copias.length) R.push(o);
    });
    return R;
  }
  function resume(c, g, par) { // vueltas y puntos que abarca, y los alfileres
    var L = c.linea, t0 = L[0].t, u = L.map(function (m) { return gira(m.t - t0); }), casillas = {}; L.forEach(function (m) { casillas[Math.floor(m.t * 8)] = 1; });
    var ys = L.map(function (m) { return m.v - 1 + m.h; }), a = Math.min.apply(null, ys), b = Math.max.apply(null, ys); c.v0 = Math.floor(a + 0.25) + 1; c.v1 = Math.ceil(b - 0.25); if (c.v1 < c.v0) c.v0 = c.v1 = L[0].v; if (c.junto) c.v0 = c.v1 = c.junto.v;
    c.C = medio(L.map(function (m) { return m.p; })); c.N = uni(L.reduce(function (s, m) { return mas(s, m.n, 1); }, [0, 0, 0])); c.toda = !!c.junto || Object.keys(casillas).length === 8 && b - a < 3; // toda la vuelta: cuello, cintura
    var tm = t0 + (Math.min.apply(null, u) + Math.max.apply(null, u)) / 2, an = Math.max.apply(null, u) - Math.min.apply(null, u), vm = Math.max(g.v1, Math.min(g.v2, Math.round((a + b) / 2 + 0.5))), n = g.n(vm); c.vm = vm; c.n = n; c.t = tm; c.ancho = an;
    if (!c.toda && an < 0.9) { c.i0 = Math.floor((((tm - an / 2) % 1 + 1) % 1) * n + 0.25) + 1; c.i1 = Math.ceil((((tm + an / 2) % 1 + 1) % 1) * n - 0.25) || n; c.i0 = Math.min(c.i0, n); }
    var pin = [], busca = function (f) { return L.reduce(function (x, y) { return f(y) > f(x) ? y : x; }); };
    if (c.toda) pin = [0.5, 0.75, 0, 0.25].map(function (t) { return busca(function (m) { return -Math.abs(gira(m.t - t)); }); });
    else {
      var X = null, Y, mx = 0; L.forEach(function (m) { L.forEach(function (w) { var d = dist(m.p, w.p); if (d > mx) { mx = d; X = sub(m.p, w.p); } }); }); if (!X || mx < 0.25) pin = [L[0]];
      else { X = uni(X); Y = uni(cruz(c.N, X)); var f = function (E, s) { return function (m) { return s * pun(sub(m.p, c.C), E); }; }, A = busca(f(X, 1)), B = busca(f(X, -1)), D = busca(f(Y, 1)), F = busca(f(Y, -1)), gr = pun(sub(D.p, F.p), Y); pin = gr > mx * 0.35 && mx > 1.4 ? [A, D, B, F] : mx > 1.4 ? [A, busca(function (m) { return -Math.abs(pun(sub(m.p, c.C), X)); }), B] : [A, B]; }
    }
    pin = pin.filter(function (m, i) { return pin.indexOf(m) === i; }); c.pines = pin.map(function (m) { return Object.assign({}, m); }); c.cuantos = {}; c.pines.forEach(function (m) { c.cuantos[m.v] = g.n(m.v); });
    if (c.pines.length > 1 && !c.toda) { var alt = c.pines.reduce(function (x, y, i) { return y.p[1] > c.pines[x].p[1] + 0.05 ? i : x; }, 0); if (c.pines.length === 4) c.pines = c.pines.slice(alt).concat(c.pines.slice(0, alt)); else if (alt === c.pines.length - 1) c.pines.reverse(); }
    nombra(c, par);
  }
  function nombra(c, par) { // dónde queda cada alfiler, mirando el muñeco de frente; ningún nombre se repite
    var l = []; c.pines.forEach(function (m, i) {
      m.donde = ''; if (c.pines.length === 3 && i === 1 && !c.toda) { m.donde = 'en la mitad'; return; } var d = sub(m.p, c.C), T = Math.hypot(d[0], d[1], d[2]) || 1, fuera = d[0] * c.C[0] > 0;
      [[d[1], 'arriba', 'abajo'], [d[2], 'adelante', 'atrás'], [par ? Math.abs(d[0]) * (fuera ? 1 : -1) : d[0], par ? 'hacia afuera' : 'a un lado', par ? 'hacia adentro' : 'al otro lado']].forEach(function (x) { if (Math.abs(x[0]) > T * 0.4) l.push({ m: m, w: Math.abs(x[0]) / T, t: x[0] > 0 ? x[1] : x[2] }); });
    });
    var ya = {}; l.sort(function (a, b) { return b.w - a.w; }).forEach(function (x) { if (x.m.donde || ya[x.t]) return; ya[x.t] = 1; x.m.donde = x.t; });
  }

  // ---------- el dibujo: puntadas en las dos piezas, hebras y alfileres; la pieza se separa para que se vea dónde va ----------
  function hijas(caras, piezas, R, k) { // lo que lleva encima se va con ella
    var papel = {}; piezas.forEach(function (p) { papel[p.key] = p.papel || ''; }); var MV = raiz.LRMover || require('./mover.js'), pa = MV.arbol(caras, papel).padre; R.forEach(function (o) { pa[o.k] = o.en; }); var s = [], c = [k];
    while (c.length) { var x = c.pop(); Object.keys(pa).forEach(function (h) { if (pa[h] === x && s.indexOf(h) < 0 && h !== k) { s.push(h); c.push(h); } }); } return s;
  }
  function separa(o, c, caras, alto) { // lo justo para que la pieza no tape su sitio al mirar de lado
    var N = c.N, r = 0; caras.forEach(function (x) { if (x.tipo || x.de !== o.k || (x.lado ? 1 : 0) !== c.l) return; var d = sub(x.p[0], c.C); r = Math.max(r, Math.hypot.apply(null, mas(d, N, -pun(d, N)))); });
    return Math.max(1.6, alto * 0.2, o.unida || c.toda || c.a !== o.en ? 0 : Math.min(r * 0.75, alto * 0.32));
  }
  function sale(o, c, tam) { // hacia dónde y cuánto se separa cada copia
    var N = c.a === o.en ? c.N : c.N.map(function (x) { return -x; }), v = Math.hypot(N[0], N[2]); if (o.unida) N = [0, -1, 0]; else if (c.toda) N = [0, 1, 0]; else if (N[1] < -0.3 && v > 0.3) N = uni([N[0], -0.3, N[2]]); return N.map(function (x) { return x * tam; });
  }
  // o: una costura de calcula(); aparte: [corrimiento de la copia 0, de la 1] o null si van juntas -> lo que recibe visor.hilvan()
  function dibujo(o, aparte, color, cual) {
    var h = { color: color, puntadas: [], hebras: [], pines: [] };
    o.copias.forEach(function (c, ix) {
      var D = aparte ? aparte[c.l] : null, enK = function (p, de) { return D && de === o.k ? mas(p, D, 1) : p; }, L = c.linea, n = L.length, cerrado = n > 2;
      function sobre(q, alza) { var a = L[(q + n - 1) % n], b = L[q], d = L[(q + 1) % n], p = n > 8 && !c.junto ? medio([a.p, b.p, b.p, d.p]) : b.p; return enK(mas(p, b.n, alza), c.a); }
      function borde(q, alza) { return enK(mas(L[q].q, uni(sub(L[q].q, medio(L.map(function (m) { return m.q; })))), alza), c.de); }
      var paso = Math.max(1, Math.round(n / 26)); for (var i = 0; i < n; i += paso) { var j = (i + paso) % n; if (!cerrado && i + paso >= n) break; if (paso > 1 && i + paso > n) j = 0; [sobre, borde].forEach(function (f) { if (f === borde && !D) return; var a = f(i, 0.16), b = f(j, 0.16); if (dist(a, b) > 0.05 && dist(a, b) < 3) h.puntadas.push([mas(a, sub(b, a), 0.14), mas(a, sub(b, a), 0.86)]); }); }
      if (ix !== cual) return; c.pines.forEach(function (m, i) {
        var t = String(i + 1), a = enK(mas(m.p, m.n, 0.4), c.a), b = enK(mas(m.q, uni(sub(m.q, medio(L.map(function (x) { return x.q; })))), 0.4), c.de); h.pines.push({ p: a, t: t }); if (D) { h.pines.push({ p: b, t: t }); h.hebras.push([a, b]); }
      });
    }); return h;
  }
  function foco(o, c, aparte, alto) { // a dónde mira la cámara: la costura completa y el espacio que la separa de su sitio
    var D = aparte && aparte[c.l], C = D ? mas(c.C, D, 0.5) : c.C, r = 0; c.linea.forEach(function (m) { r = Math.max(r, dist(m.p, c.C)); }); return { c: C, r: Math.max(alto * 0.27, r * 1.25 + (D ? Math.hypot(D[0], D[1], D[2]) * 0.75 : 0.6)) };
  }
  // ---------- en palabras ----------
  function limpio(n) { return String(n || '').replace(/\s*\([^)]*\)/g, '').trim(); }
  function con(p) { return /^(cuerpo|torso)/.test(p.papel) ? 'el cuerpo' : /^cabeza/.test(p.papel) ? 'la cabeza' : '«' + limpio(p.nombre) + '»'; }
  function del(p) { return con(p).replace(/^el /, 'del ').replace(/^(la |«)/, 'de $1'); }
  function entre(a, b, L) { return b > a ? 'entre la ' + L + a + ' y la ' + L + b : 'en la ' + L + a; }
  function frase(o, c, P) { // P: pieza por llave
    var k = P[o.k], en = P[o.en], L = 'V', a = c.v0, b = c.v1; if (o.dice) { a = o.dice.a; b = o.dice.b; }
    if (o.unida) return 'No se cose: el cuerpo se sigue tejiendo sobre las dos. Cada una pone ' + c.linea.length + ' puntos de la V1.';
    if (c.junto) return 'Borde con borde: la V' + c.borde.v + ' ' + del(k) + ' con la V' + c.junto.v + ' ' + del(en) + ', punto por punto.';
    if (c.toda && c.borde && c.de === o.k) return 'Cose la V' + c.borde.v + ' alrededor ' + del(en) + ', ' + entre(a, b, L) + '.';
    if (c.de === o.en) return 'Cose el borde ' + del(en) + ' (V' + c.borde.v + ') en ' + con(k) + ', ' + entre(a, b, L) + '.';
    if (!c.borde) return 'Va cerrada. Cósela alrededor de donde toca ' + con(en).replace(/^el /, 'al ').replace(/^(la |«)/, 'a $1') + ', ' + entre(a, b, L) + '.';
    return 'Cose el borde (V' + c.borde.v + ') en ' + con(en) + ', ' + entre(a, b, L) + '.';
  }
  function filas(o, c, P) { // un renglón por alfiler: [número, dónde queda, en la pieza de abajo, en el borde]. Si el dibujo no trae los mismos puntos del patrón, solo la vuelta
    var A = P[c.a], B = P[c.de], ok = function (p, v, n) { return !p.ns || p.ns[v - 1] === n; };
    return c.pines.map(function (m, i) { var n = c.cuantos[m.v]; return { t: i + 1, donde: m.donde, a: 'V' + m.v + (ok(A, m.v, n) ? ', punto ' + (m.i + 1) : ''), b: c.borde && m.pj ? (ok(B, c.borde.v, c.borde.p.length) ? 'punto ' + m.pj : '') : '' }; });
  }
  var api = { calcula: calcula, va: va, patron: patron, hijas: hijas, sale: sale, separa: separa, dibujo: dibujo, frase: frase, filas: filas, con: con, del: del, foco: foco, limpio: limpio };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.LRCostura = api;
})(typeof window !== 'undefined' ? window : this);
