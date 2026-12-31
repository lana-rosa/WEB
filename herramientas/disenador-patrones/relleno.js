/* Relleno de cada pieza (30-dic-2026, pedido de Jennifer): se escoge cuánto relleno lleva y el 3D muestra cómo cambia su forma.
   Se guarda aparte, en E.relleno = { pieza: 0 | 30 | 60 | 120 }; sin nada es «bien rellena» (100), que es como se ha dibujado siempre.
   Las vueltas NO cambian. Regla de la forma: el tejido no se encoge ni se alarga, así que cada vuelta conserva su contorno; con menos relleno
   se aplana (menos fondo) y se ensancha. Una bola se ensancha poco, porque el tejido la frena de arriba abajo; un tubo, bastante.
   Es un cálculo aproximado, SIN comparar con piezas tejidas. Lo que va cosido o puesto encima sigue a la pieza donde está.
   aplica(caras, piezas) lo llama visor3d.js al final de armar(); si ninguna pieza trae «relleno», devuelve las caras tal cual.
   window.LRRelleno; node: module.exports. */
(function (raiz) {
  'use strict';
  var NIVELES = [
    { n: 0, t: 'Sin relleno', p: 'sin relleno', d: 'Queda como una funda: plana y blandita.' },
    { n: 30, t: 'Poquito', p: 'poquito relleno', d: 'Blandita y aplanada. No se sostiene sola.' },
    { n: 60, t: 'Medio', p: 'relleno a medias', d: 'Suave al apretarla y un poco más plana.' },
    { n: 100, t: 'Bien rellena', p: 'bien rellena', d: 'Redonda y firme. Así se calculan las medidas del patrón.' },
    { n: 120, t: 'Apretada', p: 'relleno apretado', d: 'El tejido se estira: se pueden abrir los puntos y verse el relleno.' }
  ];
  // Lo que no se rellena: ropa, cabello, gorros, hojas, orejas planas y las piezas del dinosaurio (se arma aparte)
  var NO = /^(ropa|peluca|gorro|sombrero|capucha|capa$|caparazon|delantal|mangas|perneras|panal|pretina|lazo|corbatin|bolso|diadema|cuello|orejas-(lados|persona)|gafas|zapatos-pie|media-bola|ojos-|melena|armada|dino|chupo|panza-plana|hojas|petalos|corona|boton|falda|bufanda)/;
  function sirve(it) {
    var r = it && it.res, s = r && r.resumen; if (!s || s.plana || s.filas || s.esquinas || it.suelta || r.vueltas.length < 4 || NO.test(it.papel || '')) return false;
    if (/^(cosida|otra)$/.test(it.papel || '') && !s.cerrada && !s.ovalo && r.vueltas[0].n > 12) return false; // tubo abierto por los dos lados: funda, manga, collar
    return !(it.escrita && /^orejas/.test(it.papel || ''));
  }
  function nivel(n) { return NIVELES.find(function (x) { return x.n === n; }) || NIVELES[3]; }
  function de(R, k) { var n = R && R[k]; return typeof n === 'number' && isFinite(n) ? Math.max(0, Math.min(120, n)) : 100; }

  // ---------- forma ----------
  var lim = function (x, a, b) { return Math.max(a, Math.min(b, x)); }, sua = function (x) { x = lim(x, 0, 1); return x * x * (3 - 2 * x); };
  function mas(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function pun(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
  function uni(a) { var l = Math.hypot(a[0], a[1], a[2]); return l < 1e-9 ? null : [a[0] / l, a[1] / l, a[2] / l]; }
  function cruz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function contorno(a, b) { return Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b))); }
  function ancha(f) { // medio ancho de un aro de radio 1 que se aplana hasta f sin cambiar su contorno
    var lo = 1, hi = 1.6; for (var i = 0; i < 24; i++) { var m = (lo + hi) / 2; if (contorno(m, f) < 2 * Math.PI) lo = m; else hi = m; } return lo;
  }
  function plano(n, mx) { var q = n / 100, f0 = Math.max(0.2, Math.min(0.75, 0.3 / mx)); return q > 1 ? 1 + (q - 1) * 0.25 : f0 + (1 - f0) * Math.pow(q, 0.8); } // fondo que queda, de 0 a 1
  // Una copia de la pieza: sus aros (centro y radio) y hacia dónde se aplana
  function molde(l, n, papel, par) {
    var A = {}, N = 0; l.forEach(function (c) { // cada cuadrito va de la vuelta v-1 a la v; la tapa final repite la última
      var f = c.f, w = c.p[0], z = c.p[2], nada = w[0] === z[0] && w[1] === z[1] && w[2] === z[2]; // «nada»: punto que aún no se ha tejido en la película, encogido en su sitio
      (nada ? [[f, 0]] : [[f, 0], [f, 1], [f + 1, 2], [f + 1, 3]]).forEach(function (x) { var a = A[x[0]] || (A[x[0]] = { p: [], c: [0, 0, 0], m: 0 }); a.p.push(c.p[x[1]]); a.c = mas(a.c, c.p[x[1]], 1); }); N = Math.max(N, f + 1);
    });
    var R = []; for (var i = 0; i <= N; i++) if (A[i]) { var a = A[i]; a.c = a.c.map(function (x) { return x / a.p.length; }); a.r = a.p.reduce(function (s, p) { return s + dist(p, a.c); }, 0) / a.p.length; R.push(a); }
    if (R.length < 3) return null;
    var K = R.length - 1, L = [0], mx = 0, eje = uni(mas(R[K].c, R[0].c, -1)); for (i = 1; i <= K; i++) L.push(L[i - 1] + dist(R[i].c, R[i - 1].c)); R.forEach(function (a) { mx = Math.max(mx, a.r); });
    if (!eje || mx < 0.1 || L[K] < 0.1) return null;
    var q = n / 100, corta = L[K] < 1.9 * mx, frente = Math.abs(eje[1]) < 0.6, alFrente = Math.abs(eje[2]) > 0.7, gordo = alFrente && /^cabeza/.test(papel), hunde = alFrente && corta && !gordo && !/^(cuerpo|patas|muslos|pies|piernas|brazos|zapatos)/.test(papel), d0 = frente ? [0, 1, 0] : [0, 0, 1];
    var f = gordo && !corta ? Math.max(0.4, plano(n, mx)) : plano(n, mx), k = lim((L[K] / (2 * mx) - 0.6) / 1.8, 0.22, 0.85);
    return { R: R, L: L, K: K, mx: mx, eje: eje, d0: d0, f: f, k: k, q: q, hunde: hunde, gordo: gordo, piso: frente && !hunde && !gordo, fin: [null, null], panza: /^cuerpo-panza/.test(papel), par: par, abre: [R[0].r > mx * 0.35, R[K].r > mx * 0.35], y0: Math.min.apply(null, R.map(function (a) { return a.c[1] - (frente ? a.r : 0); })), alto: 1e-6 + Math.max.apply(null, R.map(function (a) { return a.c[1]; })) - Math.min.apply(null, R.map(function (a) { return a.c[1]; })), lado: 0 };
  }
  // Cuánto se corre un punto (de la pieza o de algo que tiene encima). Afuera del tejido se corre lo mismo que el tejido de debajo
  function corre(M, p, suelto) {
    var i, m = null; for (i = 0; i < M.K; i++) { var a = M.R[i].c, b = M.R[i + 1].c, s = mas(b, a, -1), l = pun(s, s), t = l > 1e-9 ? lim(pun(mas(p, a, -1), s) / l, 0, 1) : 0, d = dist(p, mas(a, s, t)); if (!m || d < m.d) m = { d: d, i: i, t: t }; }
    var A = M.R[m.i], B = M.R[m.i + 1], C = mas(A.c, mas(B.c, A.c, -1), m.t), r = A.r + (B.r - A.r) * m.t, u = (M.L[m.i] + (M.L[m.i + 1] - M.L[m.i]) * m.t) / M.L[M.K], v = mas(p, C, -1), ro = Math.hypot(v[0], v[1], v[2]);
    if (M.hunde) { // hocico o bolita que sale al frente: se hunde hacia donde está cosida
      var base = M.abre[1] || !M.abre[0] ? M.K : 0, h = pun(mas(p, M.R[base].c, -1), M.eje), H = M.L[M.K]; return { v: M.eje.map(function (x) { return x * lim(h, -H, H) * (Math.max(M.f, 0.3) - 1); }), n: null };
    }
    if (M.panza) { // cuerpo que empieza en la barriga: baja el lomo y la barriga sigue en su sitio
      var hb = Math.max(0, p[1] - M.y0), gp = M.q > 1 ? M.f : 1 + (ancha(M.f) - 1) * 0.15; return { v: mas([0, Math.min(hb, M.alto) * (Math.max(M.f, 0.45) - 1), 0], [v[0], 0, v[2]], (gp - 1) * (suelto && ro > r ? r / ro : 1)), n: null };
    }
    if (M.gordo) { // cabeza que empieza en el centro de la cara: se aplana de adelante hacia atrás, alrededor de su centro
      var ce = M.R.reduce(function (s, a) { return s + pun(a.c, M.eje); }, 0) / M.R.length, hh = pun(p, M.eje) - ce, me = M.L[M.K] / 2, gg = M.q > 1 ? M.f : 1 + (ancha(M.f) - 1) * 0.22, cc = suelto && ro > r ? r / ro : 1, o1 = M.eje.map(function (x) { return x * lim(hh, -me, me) * (M.f - 1); });
      return { v: mas(o1, mas(v, M.eje, -pun(v, M.eje)), (gg - 1) * cc), n: null };
    }
    // la boca abierta va cosida a otra pieza: ahí se queda como la otra (redonda si la otra está bien rellena, plana si no)
    var e = 1, a0 = M.abre[0] || M.fin[0] != null ? 1 - sua(u / 0.35) : 0, a1 = M.abre[1] || M.fin[1] != null ? 1 - sua((1 - u) / 0.35) : 0, fb = 1 - (1 - M.f) * 0.2; e = 1 - 0.8 * Math.max(a0, a1);
    var baja = M.piso ? 0 : (0.5 - lim((C[1] - M.y0) / M.alto, 0, 1)) * 0.22 * Math.max(0, 1 - M.q) * (M.alto > M.mx ? 1 : 0); // el relleno se asienta abajo
    var f = M.q > 1 ? 1 + (M.f - 1) * e : lim(M.f + baja * M.q * 2, 0.12, 1); if (M.q <= 1) { f += (Math.min(fb, M.fin[0] == null ? fb : M.fin[0]) - f) * a0; f += (Math.min(fb, M.fin[1] == null ? fb : M.fin[1]) - f) * a1; } var g = M.q > 1 ? f : 1 + (ancha(f) - 1) * M.k;
    var D = uni(mas(M.d0, M.eje, -pun(M.d0, M.eje))), W = cruz(M.eje, D), c = suelto && ro > r ? r / ro : 1, x = pun(v, W), z = pun(v, D), o = mas(mas([0, 0, 0], W, x * (g - 1) * c), D, z * (f - 1) * c);
    if (M.q < 1) { // blandita: el tejido flojo hace ondas suaves; las dos caras se mueven juntas y no se cruzan
      o = mas(o, D, 0.09 * M.mx * Math.pow(1 - M.q, 1.4) * e * Math.sin(2.1 * u * M.L[M.K] / M.mx + 1.3 * x / M.mx + 0.6));
      if (M.piso) o = mas(o, D, -(1 - f) * M.mx); // acostada: lo de abajo sigue en su sitio y baja lo de arriba
      if (M.lado) o[0] += M.lado * (g - 1) * r; // en los pares se ensancha hacia afuera, para no meterse en el cuerpo
    }
    return { v: o, n: { W: W, D: D, g: g, f: f } };
  }
  function aplica(caras, piezas) {
    var R = {}, papel = {}, hay = false; piezas.forEach(function (p) { papel[p.key] = p.papel || ''; if (p.relleno != null && p.relleno !== 100 && !/^dino/.test(p.papel || '')) { R[p.key] = p.relleno; hay = true; } });
    if (!hay) return caras;
    var MV = raiz.LRMover || (typeof require === 'function' ? require('./mover.js') : null), T = MV.arbol(caras, papel), G = {}, orden = [], cola = [T.raiz]; if (T.raiz == null) return caras;
    caras.forEach(function (c) { if (c.de == null) return; var g = G[c.de] || (G[c.de] = [[], []]); g[c.lado ? 1 : 0].push(c); });
    while (cola.length) { var k = cola.shift(); orden.push(k); Object.keys(T.padre).forEach(function (h) { if (T.padre[h] === k) cola.push(h); }); }
    // Molde de cada copia; una pieza bien rellena también lo necesita si va cosida a una floja, para que la unión quede igual
    var MO = {}; orden.forEach(function (key) {
      var ve = Object.keys(T.padre).filter(function (h) { return T.padre[h] === key; }).concat(T.padre[key] || []).some(function (x) { return R[x] != null && R[x] < 100; }); MO[key] = [null, null]; if (R[key] == null && (!ve || NO.test(papel[key]) || /^orejas/.test(papel[key]))) return;
      [0, 1].forEach(function (l) {
        var q = G[key][l].filter(function (c) { return !c.tipo && c.p.length === 4 && c.v >= 1; }); if (!q.length) return; var v1 = q.reduce(function (m, c) { return Math.min(m, c.v); }, 1e9), ya = {}; // la tapa final repite v e i: va un aro más arriba
        var M = MO[key][l] = molde(q.map(function (c) { var id = c.v + ':' + c.i, f = c.v - v1 + (ya[id] ? 1 : 0); ya[id] = 1; return { f: f, p: c.p }; }), R[key] == null ? 100 : R[key], papel[key], G[key][1].length > 0);
        if (M && G[key][1].length && !M.piso && !M.hunde && Math.abs(M.eje[0]) < 0.7) { var cx = M.R.reduce(function (s, a) { return s + a.c[0]; }, 0) / M.R.length; M.lado = cx < -0.05 ? -1 : cx > 0.05 ? 1 : 0; }
      });
    });
    orden.forEach(function (key) { MO[key].forEach(function (M) {
      if (!M || G[key][1].length) return; M.abre.forEach(function (si, b) { // el cuello: se amolda a la cabeza (la pieza única que toca esa punta)
        if (!si) return; var C = M.R[b ? M.K : 0], x = orden.filter(function (h) { return (T.padre[h] === key || T.padre[key] === h) && !G[h][1].length && MO[h][0] && !MO[h][0].hunde; }).map(function (h) { return { M: MO[h][0], d: Math.min.apply(null, MO[h][0].R.map(function (a) { return Math.max(0, dist(a.c, C.c) - a.r); })) }; }).sort(function (a, b) { return a.d - b.d; })[0];
        if (x && x.d < C.r && x.M.q < 1 && x.M.mx > C.r * 0.6) M.fin[b] = Math.min(1, x.M.f * x.M.mx / C.r * 0.75);
      });
    }); });
    var F = {}; // F[pieza][copia](punto) = lo que se corre ese punto; todo se mide sobre el muñeco bien relleno
    var med = function (c) { return [0, 1, 2].map(function (j) { return (c.p[0][j] + c.p[1][j] + c.p[2][j] + c.p[3][j]) / 4; }); }, pocos = function (l, n) { var p = Math.max(1, l.length / n), o = []; for (var i = 0; i < l.length; i += p) o.push(l[Math.floor(i)]); return o; };
    orden.forEach(function (key) {
      var g = G[key], pa = T.padre[key]; F[key] = [];
      [0, 1].forEach(function (l) {
        var q = g[l].filter(function (c) { return !c.tipo && c.p.length === 4 && c.v >= 1; }); if (!q.length) { F[key][l] = F[key][0] || null; return; }
        var lleva = null, M = null;
        if (pa != null && F[pa]) { // sigue a la pieza donde va: lo que la envuelve (ropa, cabello) se amolda; lo cosido se corre entero
          var mias = pocos(q, 90).map(med), suyas = [0, 1].map(function (j) { return pocos(G[pa][j].filter(function (c) { return !c.tipo && c.p.length === 4; }), 260).map(med); });
          var ds = mias.map(function (p) { var b = { d: 1e9, j: 0 }; suyas.forEach(function (s, j) { s.forEach(function (x) { var y = dist(p, x); if (y < b.d) b = { d: y, j: j, h: x }; }); }); b.p = p; return b; });
          var mn = Math.min.apply(null, ds.map(function (x) { return x.d; })), cer = ds.filter(function (x) { return x.d < 1; }).length / ds.length, toca = ds.filter(function (x) { return x.d <= mn + 0.6; }), un = toca.filter(function (x) { return x.j; }).length > toca.length / 2 ? 1 : 0, f = F[pa][un];
          if (f && (/^(peluca|ropa|gorro|sombrero|capucha|capa|delantal|diadema|cuello|mangas|perneras|panal|pretina)/.test(papel[key]) || cer > 0.55 && R[key] == null)) lleva = function (p) { return f(p, true); };
          else if (f) { var s = [0, 0, 0]; toca.forEach(function (x) { var y = f(x.h, true).v; s = mas(s, y, 1 / toca.length); }); lleva = function () { return { v: s, n: null }; }; }
        }
        M = MO[key][l]; if (M && R[key] == null && M.fin[0] == null && M.fin[1] == null) M = null;
        F[key][l] = !M && !lleva ? null : function (p, suelto) { var a = M ? corre(M, p, suelto) : { v: [0, 0, 0], n: null }, b = lleva ? lleva(p) : null; return b ? { v: mas(a.v, b.v, 1), n: a.n || b.n } : a; };
      });
    });
    var memo = {}; caras.forEach(function (c) {
      var fs = c.de == null ? null : F[c.de], f = fs && fs[c.lado ? 1 : 0]; if (!f) return;
      var va = function (p) { var id = c.de + '|' + (c.lado ? 1 : 0) + '|' + (c.tipo ? 1 : 0) + p.join(); return memo[id] || (memo[id] = f(p, !!c.tipo)); }, r = c.p.map(va), n = r[0].n;
      if (c.n && n) { var a = pun(c.n, n.W), b = pun(c.n, n.D), o = mas(mas(c.n, n.W, a / n.g - a), n.D, b / n.f - b), l = Math.hypot(o[0], o[1], o[2]) || 1, l0 = Math.hypot(c.n[0], c.n[1], c.n[2]) || 1; c.n = o.map(function (x) { return x * l0 / l; }); }
      c.p = c.p.map(function (p, i) { return mas(p, r[i].v, 1); });
    });
    return caras;
  }

  // ---------- palabras para el armado y avisos ----------
  function dice(items, R) {
    var l = items.filter(function (it) { return sirve(it) && de(R, it.key) !== 100; }); if (!l.length) return [];
    return ['Relleno. ' + l.map(function (it) { return it.nombre + ': ' + nivel(de(R, it.key)).p; }).join('. ') + '. Lo demás, bien relleno. Las medidas de cada vuelta son con la pieza bien rellena.'];
  }
  function aviso(it, n) {
    if (n < 60 && /^(piernas|patas|muslos|pies|cuerpo|torso|cabeza-entera|mitad)/.test(it.papel || '')) return 'Con tan poco relleno esta pieza no sostiene el muñeco.';
    if (n < 60 && /^cabeza/.test(it.papel || '')) return 'Con tan poco relleno la cabeza se cae hacia un lado y la cara se hunde.';
    return '';
  }
  var api = { NIVELES: NIVELES, sirve: sirve, nivel: nivel, de: de, aplica: aplica, dice: dice, aviso: aviso, ancha: ancha, contorno: contorno };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.LRRelleno = api;
})(typeof window !== 'undefined' ? window : this);
