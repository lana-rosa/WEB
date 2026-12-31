/* Visor 3D de Lana Rosa (paso 2). Sin librerías: cada punto bajo es un cuadrito
   pintado con su color sobre un lienzo (canvas), con luz y giro con el dedo.
   Cada vuelta es un anillo con radio = puntos × ancho del punto ÷ 2π.
   window.LRVisor3D.crear(canvas) -> { mostrar(piezas), ... } */
(function (raiz) {
  'use strict';
  var TAU = Math.PI * 2;

  // Anillos de una pieza en su propio espacio: eje +Y desde el anillo mágico.
  // La altura de cada anillo sale de la forma pedida (como queda rellena) y el radio,
  // de los puntos reales de esa vuelta: si cambia una vuelta, cambia la figura.
  function anillos(res) {
    var w = res.anchoPunto, h = res.altoVuelta, plana = res.resumen.plana, nV = res.vueltas.length, out = [{ r: 0, y: 0 }];
    var M = raiz.LRMotor || (typeof require === 'function' ? require('./motor.js') : null), alturaEn = null;
    if (M && res.pieza && res.pieza.forma) {
      var f = M.perfil(res.pieza), H = res.pieza.alto, N = 600, arco = [0], zs = [0];
      for (var i = 1; i <= N; i++) {
        var z0 = H * (i - 1) / N, z1 = H * i / N, dr = plana ? 0 : f(z1) - f(z0);
        arco.push(arco[i - 1] + Math.sqrt((z1 - z0) * (z1 - z0) + dr * dr)); zs.push(z1);
      }
      var S = arco[N];
      alturaEn = function (v) { // vuelta v (1..nV) -> altura en la forma
        var s = res.resumen.cerrada ? (v - 0.5) * S / nV : Math.min(S, (v - 0.5) * h);
        var lo = 0, hi = N; while (hi - lo > 1) { var m = (lo + hi) >> 1; if (arco[m] < s) lo = m; else hi = m; }
        var t = arco[hi] > arco[lo] ? (s - arco[lo]) / (arco[hi] - arco[lo]) : 0; return zs[lo] + (zs[hi] - zs[lo]) * t;
      };
    }
    var y = 0, prev = 0;
    res.vueltas.forEach(function (v, k) {
      var r = plana ? v.n * w / 4 : v.n * w / TAU;
      if (alturaEn) y = Math.max(y + h * 0.05, alturaEn(k + 1));
      else { var hv = h * (v.alto || 1); y += plana ? hv : Math.sqrt(Math.max(hv * hv * (res.resumen.ovalo && k < 3 ? 0.02 : 0.3), hv * hv - (r - prev) * (r - prev))); } // relleno: nada queda plano del todo
      prev = r; out.push({ r: r, y: y });
    });
    if (res.resumen.cerrada) out.push({ r: 0, y: alturaEn ? Math.max(y + h * 0.2, res.pieza.alto) : y + h * 0.4 });
    // el relleno estira el tejido: se suavizan un poco los escalones entre vueltas
    var suave = out.map(function (a, i) {
      if (i === 0 || i === out.length - 1 || plana) return a;
      return { r: (out[i - 1].r + 2 * a.r + out[i + 1].r) / 4, y: a.y };
    });
    return suave;
  }

  // Cuadritos (un punto = un cuadrito) en espacio local.
  // El relleno redondea la pieza: se suaviza el contorno (puntas, aumentos y cierres)
  // sin cambiar su ancho ni su largo.
  function redondear(an, cerrada, fiel, veces) { /* fiel: pieza escrita a mano; una punta larga se queda en punta */
    var maxR = 0, largo = an[an.length - 1].y; an.forEach(function (a) { if (a.r > maxR) maxR = a.r; });
    var p = an.map(function (a) { return { r: a.r, y: a.y }; });
    for (var it = 0; it < (veces || 6); it++) {
      var nuevo = p.map(function (a) { return { r: a.r, y: a.y }; });
      for (var i = 1; i < p.length - 1; i++) {
        nuevo[i].r = 0.5 * p[i].r + 0.25 * (p[i - 1].r + p[i + 1].r);
        nuevo[i].y = 0.5 * p[i].y + 0.25 * (p[i - 1].y + p[i + 1].y);
      }
      p = nuevo;
    }
    var mR = 0; p.forEach(function (a) { if (a.r > mR) mR = a.r; });
    var kr = mR > 0 ? maxR / mR : 1, ky = p[p.length - 1].y > 0 ? largo / p[p.length - 1].y : 1;
    p = p.map(function (a) { return { r: a.r * kr, y: a.y * ky }; });
    // El anillo mágico no queda en punta: el inicio (y el cierre) es una cúpula baja y redonda.
    function cupula(lista) {
      var tope = Math.max(2, Math.floor(lista.length * 0.4)), rMax = 0, k = 1;
      for (var i = 0; i < tope; i++) if (lista[i].r > rMax) rMax = lista[i].r;
      while (k < tope && lista[k].r < 0.8 * rMax) k++;
      if (fiel && lista[k].r < 0.8 * (lista[k].y - lista[0].y)) return lista;
      var rk = lista[k].r, Rc = Math.max(rk * 1.3, 0.01), cy = lista[k].y + Math.sqrt(Rc * Rc - rk * rk);
      for (var j = 0; j < k; j++) {
        var r = Math.min(lista[j].r, rk);
        lista[j] = { r: r, y: Math.min(lista[k].y, cy - Math.sqrt(Rc * Rc - r * r)) };
      }
      return lista;
    }
    if (fiel === 'dibujo') return p; // las puntas quedan como se dibujaron
    p = cupula(p);
    if (cerrada) { // el cierre, igual, mirando desde el otro lado
      var fin = p[p.length - 1].y, al = cupula(p.slice().reverse().map(function (a) { return { r: a.r, y: fin - a.y }; }));
      p = al.reverse().map(function (a) { return { r: a.r, y: fin - a.y }; });
    }
    return p;
  }
  // Pieza rellena escrita a mano: se infla como un globo de tela. Cada vuelta conserva su largo y su ancho de puntos;
  // si a una bola le falta largo, el relleno estira las vueltas hasta un 16 %. Así los aumentos seguidos no quedan planos.
  function inflado(res) {
    var w = res.anchoPunto, h = res.altoVuelta, R = [0], L = [0], k, S = 0, mx = 0;
    res.vueltas.forEach(function (v) { R.push(v.n * w / TAU); L.push(h * (v.alto || 1)); });
    if (res.resumen.cerrada) { L.push(Math.max(h * 0.6, R[R.length - 1] * 0.9)); R.push(0); }
    var n = R.length; for (k = 1; k < n; k++) { L[k] = Math.max(L[k], Math.min(R[k], 1.05 * Math.abs(R[k] - R[k - 1]))); S += L[k]; mx = Math.max(mx, R[k]); }
    var est = Math.max(1, Math.min(1.16, Math.PI * mx * (res.resumen.cerrada ? 0.93 : 0.75) / S)), r = R.slice(), y = [0];
    for (k = 1; k < n; k++) { L[k] *= est; y.push(y[k - 1] + Math.sqrt(Math.max(0.09 * L[k] * L[k], L[k] * L[k] - (R[k] - R[k - 1]) * (R[k] - R[k - 1])))); }
    for (var it = 0; it < 500; it++) {
      var pr = h * 0.05 * (it < 400 ? 1 : (500 - it) / 100), nr = r.slice(), ny = y.slice(), dr, dy, l, f;
      for (k = 0; k < n; k++) { var a = Math.max(0, k - 1), b = Math.min(n - 1, k + 1); dr = r[b] - r[a]; dy = y[b] - y[a]; l = Math.hypot(dr, dy) || 1; if (R[k] > 0) { nr[k] += pr * dy / l + (R[k] - r[k]) * 0.1; ny[k] -= pr * dr / l; } else ny[k] += k ? pr : -pr; }
      r = nr; y = ny;
      for (var j = 0; j < 6; j++) {
        for (k = 1; k < n; k++) { dr = r[k] - r[k - 1]; dy = y[k] - y[k - 1]; l = Math.hypot(dr, dy) || 1e-6; f = l > L[k] ? (l - L[k]) / l / 2 : l < L[k] * 0.9 ? (l - L[k] * 0.9) / l / 2 : 0; if (f) { r[k] -= dr * f; y[k] -= dy * f; r[k - 1] += dr * f; y[k - 1] += dy * f; } }
        for (k = 0; k < n; k++) r[k] = R[k] > 0 ? Math.min(R[k] * 1.03, Math.max(R[k] * 0.6, r[k])) : 0;
      }
    }
    for (it = 0; it < 2; it++) r = r.map(function (q, i) { return i && i < n - 1 ? (r[i - 1] + 2 * q + r[i + 1]) / 4 : q; });
    return r.map(function (q, i) { return { r: q, y: y[i] - y[0] }; });
  }
  // Relieve: cuando todos los aumentos van de un lado, ese lado sale y el de enfrente sigue derecho (el centro de la
  // vuelta se corre); si van seguidos, además forman un bultico (nariz) que se borra con las disminuciones de encima.
  function relieve(res, an) {
    var w = res.anchoPunto, C = [{ x: 0, z: 0 }], B = [[]], cx = 0, cz = 0, vivos = [], hay = false;
    res.vueltas.forEach(function (v) {
      var pos = 0, sig = [], sx = 0, sz = 0; if (v.v > 1 && v.ops) v.ops.forEach(function (o) {
        var d = o === 'dism3' ? -2 : /^aum\d/.test(o) ? +o[3] - 1 : o.indexOf('aum') === 0 ? 1 : o.indexOf('dism') === 0 || o === 'salta' ? -1 : 0, m = o === 'salta' ? 0 : o === 'cruz' ? 2 : 1 + Math.max(0, d);
        if (d) { var t = (pos + m / 2) / v.n, a = TAU * (t - 0.5); sx += d * Math.sin(a); sz += d * Math.cos(a); sig.push({ t: t, d: d, i: pos }); } pos += m;
      });
      cx += sx * w / TAU; cz += sz * w / TAU; if (Math.hypot(sx, sz) > 0.6) hay = true;
      vivos = vivos.map(function (b) { return { t: b.t, a: b.a * 0.78, s: b.s }; }).filter(function (b) { return b.a > 0.02 * w; });
      for (var i = 0; i < sig.length;) { // tandas de aumentos (o disminuciones) seguidos
        var j = i + 1, su = sig[i].d, st = sig[i].t; while (j < sig.length && sig[j].d * sig[i].d > 0 && sig[j].i - sig[j - 1].i <= 2) { su += sig[j].d; st += sig[j].t; j++; }
        if (Math.abs(su) > 1 && j - i < Math.max(3, v.n / 6)) { var tm = st / (j - i);
          if (su > 0) { vivos = vivos.filter(function (b) { return Math.abs(b.t - tm) > b.s + 0.05; }); vivos.push({ t: tm, a: Math.min(3, su) * 0.4 * w, s: Math.max(0.05, 1.6 * su / v.n) }); hay = true; }
          else vivos.forEach(function (b) { if (Math.abs(b.t - tm) < b.s * 1.5 + 0.03) b.a *= 0.35; }); }
        i = j;
      }
      C.push({ x: cx, z: cz }); B.push(vivos);
    });
    if (!hay) return null;
    while (C.length < an.length) { C.push(C[C.length - 1]); B.push([]); }
    for (var it = 0; it < 3; it++) C = C.map(function (c, k) { var a = C[Math.max(0, k - 1)], b = C[Math.min(C.length - 1, k + 1)]; return { x: (a.x + 2 * c.x + b.x) / 4, z: (a.z + 2 * c.z + b.z) / 4 }; });
    function bul(k, t) { var s = 0; (B[k] || []).forEach(function (b) { var d = Math.abs(t - b.t); d = Math.min(d, 1 - d) / b.s; s += b.a * Math.exp(-d * d / 2); }); return s; }
    function en(k, t) { return { x: C[k].x, z: C[k].z, b: an[k].r > 0 ? (bul(k - 1, t) + 2 * bul(k, t) + bul(k + 1, t)) / 4 : 0 }; }
    return function (k, t) {
      k = Math.max(0, Math.min(an.length - 1, k)); var k0 = Math.floor(k), f = k - k0, a = en(k0, t); if (!f) return a;
      var b = en(k0 + 1, t); return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f, b: a.b + (b.b - a.b) * f };
    };
  }
  // Flor de pétalos cosidos lado a lado: cada pétalo aplanado es un gajo; se ve la cara de afuera.
  function bulbo(p) {
    var g = p.geo, N = Math.max(3, p.cantidad || 6), n = {}, V = 0, S = 0, A = g.anillos, k;
    g.q.forEach(function (c) { n[c.v] = Math.max(n[c.v] || 0, c.i + 1); V = Math.max(V, c.v); });
    for (k = 1; k < A.length; k++) S += Math.hypot(A[k].r - A[k - 1].r, A[k].y - A[k - 1].y);
    var R = N * g.radio * 0.4, f0 = -46 * G, f1 = 82 * G, b = R * 0.66;
    function largo(b) { var s = 0, m = 40; for (var i = 0; i < m; i++) { var f = f0 + (f1 - f0) * (i + 0.5) / m; s += Math.hypot(R * Math.sin(f), b * Math.cos(f)) * (f1 - f0) / m; } return s; }
    while (b < R * 0.78 && largo(b) < S) b += R * 0.02;
    function pto(j, u, s) { var f = f0 + (f1 - f0) * s, az = TAU * (j + 0.5 + u / 2) / N, gajo = 0.83 + 0.17 * Math.sqrt(Math.max(0, 1 - u * u)), r = R * Math.cos(f) * gajo; return [r * Math.sin(az), b * Math.sin(f) * (0.94 + 0.06 * gajo), r * Math.cos(az)]; }
    var q = [];
    for (var j = 0; j < N; j++) g.q.forEach(function (c) {
      if (c.v < 1) return; var m = n[c.v], a = Math.max(-1, (c.i / m - 0.5) * 4), z = Math.min(1, ((c.i + 1) / m - 0.5) * 4); if (z <= a) return;
      var s0 = (c.v - 1) / V, s1 = c.v / V, me = pto(j, (a + z) / 2, (s0 + s1) / 2);
      var P4 = [pto(j, a, s0), pto(j, z, s0), pto(j, z, s1), pto(j, a, s1)], e1 = sub(P4[1], P4[0]), e2 = sub(P4[3], P4[0]);
      if (Math.hypot(e1[0], e1[1], e1[2]) < 1e-6) e1 = sub(P4[2], P4[3]);
      var nn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], l = Math.hypot(nn[0], nn[1], nn[2]) || 1, si = nn[0] * me[0] + nn[1] * me[1] + nn[2] * me[2] < 0 ? -1 : 1;
      q.push({ p: P4, c: c.c, n: nn.map(function (x) { return x * si / l; }), v: c.v, i: c.i });
    });
    return { q: q, extras: [], alto: b * 1.72, radio: R, b: b, anillos: [{ r: R, y: 0 }] };
  }
  // Hoja parada: la punta (V1) arriba, aplanada y un poco arqueada hacia afuera. s = [hacia el lado, hacia adelante] en grados.
  function hoja(L, s, y0, Rh) {
    var lado = s[0] * G, ad = s[1] * G, cl = Math.cos(lado), sl = Math.sin(lado), ca = Math.cos(ad), sa = Math.sin(ad), at = s[1] < 0 ? -1 : 1;
    return function (q) {
      var u = 1 - q[1] / L, x = q[0] * 1.3, y = L * u, z = q[2] * 0.4 + at * L * 0.16 * u * u, t; // u: 0 en la base, 1 en la punta
      t = y * ca - z * sa; z = y * sa + z * ca; y = t; t = x * cl + y * sl; y = -x * sl + y * cl; x = t;
      return [x + sl * Rh * 0.42, y + y0 - Rh * 0.28 * (1 - cl), z + sa * Rh * 0.6];
    };
  }
  // Panza tejida en filas: se acuesta sobre el frente del cuerpo; la F1 abajo.
  function sobrePanza(g, an) {
    var se = Math.sin(0.7), co = Math.cos(0.7), S = [0], k, q = [], alto = g.alto;
    for (k = 1; k < an.length; k++) S.push(S[k - 1] + Math.hypot(an[k].r - an[k - 1].r, an[k].y - an[k - 1].y));
    var T = S[S.length - 1], fin = T * 0.985, esc = Math.min(1, fin * 0.86 / alto), ini = fin - alto * esc;
    function en(s) { for (k = 1; k < S.length - 1 && S[k] < s; k++); var f = Math.max(0, Math.min(1, (s - S[k - 1]) / (S[k] - S[k - 1] || 1))), a = an[k - 1], b = an[k], dr = b.r - a.r, dy = b.y - a.y, l = Math.hypot(dr, dy) || 1; return { r: a.r + dr * f, y: a.y + dy * f, nr: dy / l, ny: -dr / l }; }
    function pto(p) { var y = p[1] * co - p[2] * se, e = en(ini + y * esc), a = Math.max(-1.35, Math.min(1.35, p[0] / Math.max(e.r, 0.3))), r = e.r + e.nr * 0.13; return { p: [r * Math.sin(a), e.y + e.ny * 0.13, r * Math.cos(a)], n: [e.nr * Math.sin(a), e.ny, e.nr * Math.cos(a)] }; }
    g.q.forEach(function (c) { if (c.n[1] * se + c.n[2] * co < 0) return; var P = c.p.map(pto); q.push({ p: P.map(function (x) { return x.p; }), c: c.c, n: P[0].n, v: c.v, i: c.i }); });
    return { q: q, extras: [], alto: alto, radio: g.radio, anillos: g.anillos };
  }
  // Disco redondo (botón) apoyado en el frente de una bola de radio R; el anillo mágico queda en el centro.
  function discoDe(g, fn) {
    var n = {}, q = []; g.q.forEach(function (c) { n[c.v] = Math.max(n[c.v] || 0, c.i + 1); });
    var mx = 0; Object.keys(n).forEach(function (v) { mx = Math.max(mx, n[v]); });
    var w = TAU * g.radio / mx, llega = 0; while (n[llega + 1] && n[llega + 1] > (n[llega] || 0)) llega++;
    g.q.forEach(function (c) {
      if (c.v < 1) return; var m = n[c.v], r0 = c.v > 1 ? n[c.v - 1] * w / TAU : 0, r1 = m * w / TAU, a0 = TAU * c.i / m, a1 = TAU * (c.i + 1) / m, d = Math.max(0, c.v - llega);
      var P = [fn(r0, a0, Math.max(0, d - 1), mx * w / TAU), fn(r0, a1, Math.max(0, d - 1), mx * w / TAU), fn(r1, a1, d, mx * w / TAU), fn(r1, a0, d, mx * w / TAU)];
      q.push({ p: P.map(function (x) { return x.p; }), c: c.c, n: P[2].n, v: c.v, i: c.i });
    });
    return { q: q, extras: [], alto: g.alto, radio: g.radio, anillos: g.anillos, w: w };
  }
  function enFrente(g, R, sale) {
    return discoDe(g, function (r, a, borde) { var t = r / R, d = [Math.sin(t) * Math.sin(a), Math.sin(t) * Math.cos(a), Math.cos(t)], q = R + sale + (borde ? -0.1 * borde : 0); return { p: d.map(function (x) { return x * q; }), n: d }; });
  }
  // Media bola que cubre la mitad de otra (sigue su contorno); al frente deja un medio círculo libre para el botón.
  function mediaBola(g, an, lado) {
    var V = 0, n = {}, q = [], S = [0], k, H = an[an.length - 1].y, R = 0; an.forEach(function (a) { R = Math.max(R, a.r); });
    var p = an.map(function (a) { return { r: a.r, y: a.y - H / 2 }; }); if (lado > 0) p.reverse();
    p = p.filter(function (a) { return a.y * lado > 0; }); p.push({ r: R, y: 0 });
    for (k = 1; k < p.length; k++) S.push(S[k - 1] + Math.hypot(p[k].r - p[k - 1].r, p[k].y - p[k - 1].y));
    var T = S[S.length - 1] - R * 0.075, libre = R * 0.36;
    g.q.forEach(function (c) { V = Math.max(V, c.v); n[c.v] = Math.max(n[c.v] || 0, c.i + 1); });
    function pto(v, a) {
      var s = T * v / V, i = 1; while (i < S.length - 1 && S[i] < s) i++; var f = (s - S[i - 1]) / (S[i] - S[i - 1] || 1), r = p[i - 1].r + (p[i].r - p[i - 1].r) * f, y = p[i - 1].y + (p[i].y - p[i - 1].y) * f, e = 1 + 0.2 / R;
      return [r * e * Math.sin(a), y * e, r * e * Math.cos(a)];
    }
    function dentro(b) { return b[2] > 0 && Math.hypot(b[0], b[1]) < libre; }
    function orilla(b) { if (!dentro(b)) return b; var d = Math.hypot(b[0], b[1]) || 1, x = b[0] * libre / d, y = b[1] * libre / d, r = Math.hypot(b[0], b[2]); return [x, y, Math.sqrt(Math.max(0, r * r - x * x))]; }
    g.q.forEach(function (c) {
      if (c.v < 1) return; var a0 = TAU * (c.i / n[c.v] - 0.5), a1 = TAU * ((c.i + 1) / n[c.v] - 0.5), P = [pto(c.v - 1, a0), pto(c.v - 1, a1), pto(c.v, a1), pto(c.v, a0)], me = pto(c.v - 0.5, (a0 + a1) / 2), l = Math.hypot(me[0], me[1], me[2]);
      if (P.every(dentro)) return; P = P.map(orilla); if (lado < 0) P = [P[1], P[0], P[3], P[2]];
      q.push({ p: P, c: c.c, n: me.map(function (x) { return x / l; }), v: c.v, i: c.i });
    });
    return { q: q, extras: [], alto: g.alto, radio: R, anillos: g.anillos };
  }
  // Pieza sin relleno o que se cierra aplanando el borde: el final queda plano. z = qué tan gruesa queda.
  function aplasta(tr, L, z, desde) { return function (q) { var u = Math.max(0, Math.min(1, (q[1] / L - desde) / (1 - desde))); return tr([q[0] * (1 + (z < 1 ? 0.25 : -0.1) * u), q[1], q[2] * z * (1 - 0.92 * u)]); }; }
  // Cola que se curva: sale hacia atrás desde el final de la pieza (lo que se cose) y sube; con más vuelta hace un caracol.
  function curva(L, giro, pot, y0, z0, z) {
    var C = [[0, 0]], N = 60, i, an = function (u) { return -0.15 + giro * Math.pow(u, pot); };
    for (i = 0; i < N; i++) { var t = an((i + 0.5) / N); C.push([C[i][0] + Math.sin(t) * L / N, C[i][1] - Math.cos(t) * L / N]); }
    return function (q) {
      var u = Math.max(0, Math.min(1, 1 - q[1] / L)), k = Math.min(N - 1, Math.floor(u * N)), f = u * N - k, t = an(u), y = C[k][0] + (C[k + 1][0] - C[k][0]) * f, zz = C[k][1] + (C[k + 1][1] - C[k][1]) * f, h = -q[2] * z;
      return [q[0], y0 + y + h * Math.cos(t), z0 + zz + h * Math.sin(t)];
    };
  }
  // Caparazón: el disco grande hace una cúpula en la espalda; las vueltas que ya no crecen son el borde.
  function concha(g) {
    var paso = TAU * g.radio / Math.max.apply(null, g.q.map(function (c) { return c.i + 1; }));
    return discoDe(g, function (r, a, borde, R) { var f = r / R, D = R * 0.42, z = -D * (1 - f * f), k = borde ? 1.05 : 1; return { p: [-r * k * Math.sin(a), r * k * Math.cos(a), z + borde * paso * 0.45], n: borde ? [-Math.sin(a), Math.cos(a), 0] : [-Math.sin(a) * f * 0.84, Math.cos(a) * f * 0.84, -Math.sqrt(1 - 0.7 * f * f)] }; });
  }
  // Corona de la flor: tubito abierto; la última vuelta hace puntas (una cada 3 puntos).
  function tubito(p) {
    var n = {}, V = 0, q = []; p.geo.q.forEach(function (c) { n[c.v] = Math.max(n[c.v] || 0, c.i + 1); V = Math.max(V, c.v); });
    var mx = Math.max.apply(null, Object.keys(n).map(function (k) { return n[k]; })), w = TAU * p.geo.radio / mx, pu = Math.max(3, Math.round(n[V] / 3));
    function pto(k, t) { // k = borde (0 = abajo)
      var on = k === V ? 0.5 - 0.5 * Math.cos(TAU * pu * t) : 0, r = (n[Math.max(1, k)] || mx) * w / TAU * (0.72 + 0.12 * k / V + 0.16 * on), a = TAU * (t - 0.5);
      return [r * Math.sin(a), w * 0.72 * (k === V ? k - 0.5 + 1.1 * on : k), r * Math.cos(a)];
    }
    p.geo.q.forEach(function (c) {
      var m = n[c.v], a = c.i / m, z = (c.i + 1) / m, P4 = [pto(c.v - 1, a), pto(c.v - 1, z), pto(c.v, z), pto(c.v, a)], an = TAU * ((a + z) / 2 - 0.5);
      q.push({ p: P4, c: c.c, n: [Math.sin(an), 0, Math.cos(an)], v: c.v, i: c.i });
      q.push({ p: [P4[1], P4[0], P4[3], P4[2]], c: c.c, n: [-Math.sin(an), 0, -Math.cos(an)], v: c.v, i: c.i });
    });
    return { q: q, extras: [], alto: V * w, radio: mx * w / TAU, anillos: [{ r: mx * w / TAU, y: 0 }] };
  }
  function cuadritos(res, hexDe, detalles, conRelieve) { // conRelieve: piezas escritas o pegadas; las plantillas siguen redondas
    var plana = res.resumen.plana, an = anillos(res), q = [], aplast = plana ? 0.3 : 1;
    var redonda = (detalles || []).some(function (d) { return d.tipo === 'redonda'; }); // oreja de oso: punta en medio círculo
    if (plana && (detalles || []).some(function (d) { return d.tipo === 'ovalada'; })) { // pieza plana ovalada (oreja caída): extremos en arco, no en pico
      var Ro = 0, kI = 0, kF = an.length - 1; an.forEach(function (a) { if (a.r > Ro) Ro = a.r; });
      while (kI < an.length - 1 && an[kI].r < Ro * 0.98) kI++; while (kF > 0 && an[kF].r < Ro * 0.98) kF--;
      var yI = an[kI].y, yF = an[kF].y, yE = an[an.length - 1].y, hF = Math.max(yE - yF, 1e-3);
      an = an.map(function (a, i) {
        if (i <= kI && yI > 0) { var t = 1 - a.y / yI; return { r: Ro * Math.sqrt(Math.max(0, 1 - t * t)), y: a.y }; }
        if (i >= kF) { var t2 = (a.y - yF) / hF; return { r: Ro * Math.sqrt(Math.max(0.2, 1 - t2 * t2 * 0.8)), y: a.y }; }
        return { r: Ro, y: a.y };
      });
    }
    var fiel = res.pieza && !res.pieza.forma;
    if (res.resumen.ovalo) ; else if (!plana && fiel && conRelieve === 'relleno' && res.vueltas.length > 2) an = inflado(res); else if (!plana) an = res.pieza && res.pieza.forma === 'dibujo' ? redondear(an, res.resumen.cerrada, 'dibujo', 2) : redondear(an, res.resumen.cerrada, fiel); /* la dibujada con el dedo conserva su silueta */ /* la suela en óvalo queda plana */ else if (redonda) { // medio círculo: ancho abajo (donde se cose) y redonda arriba; un poquito relleno
      var Lr = an[an.length - 1].y, Rr = 0; an.forEach(function (a) { if (a.r > Rr) Rr = a.r; });
      var sepa = detalles.some(function (d) { return d.tipo === 'separadas'; }); // oso: vueltas parejas sobre el arco, punta redonda y no en pico
      an = an.map(function (a) { var u = Lr > 0 ? a.y / Lr : 0; if (sepa) return { r: Rr * Math.sin(u * Math.PI / 2) * 0.9, y: Lr * (1 - Math.cos(u * Math.PI / 2)) * 1.15 }; return { r: Rr * Math.sqrt(Math.max(0, 1 - Math.pow(1 - u, 2))) * 0.9, y: a.y * 1.15 }; });
      aplast = 0.55;
    }
    if (res.resumen.adentro && raiz.LRArmado && an.length > res.resumen.adentro + 2) an = raiz.LRArmado.plegar(an, res.altoVuelta, res.resumen.adentro); // maceta: el comienzo se empuja hacia adentro
    // «aplanar»: pieza que se aplana y se cierra uniendo los dos lados (patas del perrito): el final queda plano y cerrado
    var aplanar = (detalles || []).some(function (d) { return d.tipo === 'aplanar'; }), kA = Math.floor(an.length * 0.72);
    function apl(k) { if (!aplanar || k == null || k < kA) return aplast; return aplast * (1 - 0.92 * Math.min(1, (k - kA) / Math.max(1, an.length - 1 - kA))); }
    var xs = (detalles || []).some(function (d) { return d.tipo === 'cuna'; }) ? 0.6 : 1; // cola en cuña: aplanada a los lados
    (detalles || []).forEach(function (d) { if (d.tipo === 'ovalo') { xs = d.x || 1; aplast *= d.z || 1; } }); // hocico ovalado
    var oL = (res.resumen.ovalo || 0) / 2; // inicio en óvalo sobre cadenas: medio largo recto, de adelante hacia atrás
    function ptO(r, y, t) { // recorre el contorno: medio círculo adelante, lado, medio círculo atrás, lado
      var rc = Math.max(r - 2 * oL / Math.PI, r * 0.25, 1e-6), P = TAU * rc + 4 * oL, s = (t - 0.5) * P, sg = s < 0 ? -1 : 1, q1 = Math.abs(s), c = rc * Math.PI / 2, a;
      if (q1 <= c) { a = q1 / rc; return [sg * rc * Math.sin(a), y, oL + rc * Math.cos(a)]; }
      if (q1 <= c + 2 * oL) return [sg * rc, y, oL - (q1 - c)];
      a = (q1 - c - 2 * oL) / rc; return [sg * rc * Math.cos(a), y, -oL - rc * Math.sin(a)];
    }
    var rel = conRelieve && fiel && !plana && !oL ? relieve(res, an) : null; // aumentos o disminuciones juntos: la pieza sale o entra por ese lado
    function pt(r, y, t, k, kr) {
      if (oL) return ptO(r, y, t); var a = TAU * (t - 0.5), e = rel ? rel(kr == null ? k : kr, t) : null; if (e) r += e.b;
      return [(r * Math.sin(a) + (e ? e.x : 0)) * xs, y, (r * Math.cos(a) + (e ? e.z : 0)) * apl(k)];
    }
    // normal suave de la banda entre dos anillos (para que la luz no marque escalones)
    function normal(k, t) {
      var a0 = an[Math.max(0, k - 1)], a1 = an[Math.min(an.length - 1, k + 2)], dr = a1.r - a0.r, dy = a1.y - a0.y, a = TAU * (t - 0.5);
      if (plana) return [0, 0, 1];
      if (rel) { var e0 = rel(Math.max(0, k - 1), t), e1 = rel(Math.min(an.length - 1, k + 2), t); dr += e1.b - e0.b + (e1.x - e0.x) * Math.sin(a) + (e1.z - e0.z) * Math.cos(a); }
      var nn = [dy * Math.sin(a), -dr, dy * Math.cos(a)], l = Math.hypot(nn[0], nn[1], nn[2]) || 1;
      return [nn[0] / l, nn[1] / l, nn[2] / l];
    }
    var vNum = 0;
    function banda(k, n, colores) {
      var abajo = an[k], arriba = an[k + 1];
      for (var i = 0; i < n; i++) {
        var t0 = i / n, t1 = (i + 1) / n;
        q.push({ p: [pt(abajo.r, abajo.y, t0, k), pt(abajo.r, abajo.y, t1, k), pt(arriba.r, arriba.y, t1, k + 1), pt(arriba.r, arriba.y, t0, k + 1)], c: hexDe(colores[i]), n: normal(k, (t0 + t1) / 2), v: vNum, i: i });
      }
    }
    res.vueltas.forEach(function (v, k) { vNum = v.v; banda(k, v.n, v.col); });
    if (res.resumen.cerrada) { var ult = res.vueltas[res.vueltas.length - 1]; vNum = ult.v; banda(an.length - 2, ult.n, ult.col); } // tapa final
    var maxR = 0; an.forEach(function (a) { if (a.r > maxR) maxR = a.r; });
    // Ojos, nariz y uñitas: v = vuelta (van entre la V v y la siguiente), t = lugar en la vuelta (0,5 = frente).
    var extras = [];
    function deLaPieza(p) { var u = res.vueltas[Math.max(0, Math.min(res.vueltas.length, Math.round(p[0])) - 1)]; return hexDe(u.col[Math.min(u.n - 1, Math.floor(p[1] * u.n))]); } // bordado con el mismo hilo de la pieza (la nariz)
    function contraste(h) { var z = parseInt(String(h).slice(1), 16); return ((z >> 16) * 3 + (z >> 8 & 255) * 6 + (z & 255)) / 10 < 85 ? '#f6f3ee' : '#2b2729'; } // bigotes y boca: hilo claro sobre un tejido muy oscuro
    function rosada(h) { var z = parseInt(String(h).slice(1), 16), r = z >> 16, g = z >> 8 & 255, b = z & 255; return r - g > 30 && r > 150 && b > g - 10 && b > 90 ? '#a8325a' : '#d9778f'; } // nariz bordada: más oscura si el tejido ya es rosado
    function sobre(k, t, sale) { var a = an[Math.max(0, Math.min(an.length - 1, k))], p0 = pt(a.r, a.y, t, null, k), nn = normal(Math.min(an.length - 2, k), t); return [p0[0] + nn[0] * sale, p0[1] + nn[1] * sale, p0[2] + nn[2] * sale]; }
    function sobreF(v, t, sale) {
      var k0 = Math.max(0, Math.min(an.length - 1, Math.floor(v))), k1 = Math.min(an.length - 1, k0 + 1), f = Math.max(0, Math.min(1, v - k0));
      var r = an[k0].r * (1 - f) + an[k1].r * f, y = an[k0].y * (1 - f) + an[k1].y * f, p0 = pt(r, y, t, null, v), nn = normalF(v, t);
      return [p0[0] + nn[0] * sale, p0[1] + nn[1] * sale, p0[2] + nn[2] * sale];
    }
    function normalF(v, t) { return normal(Math.max(0, Math.min(an.length - 2, Math.round(v))), t); }
    (detalles || []).forEach(function (d) {
      if (d.tipo === 'ojo') { var ro = d.mm / 20; extras.push({ tipo: 'bola', p: sobre(d.v, d.t, ro * (d.hundido ? -0.4 : 0.35)), r: ro, color: '#151316' }); }
      else if (d.tipo === 'hebra') extras.push({ tipo: 'linea', a: [0, an[0].y, 0], b: [d.b[0], an[0].y - d.b[1], d.b[2]], w: d.w || 0.07, color: d.color }); // hebra suelta que sale de la coronilla
      else if (d.tipo === 'nariz') { var rn = d.mm / 26; extras.push({ tipo: 'bola', p: sobre(d.v, d.t, rn * 0.3), r: rn, color: '#1d1a1c', ancho: 1.3 }); }
      else if (d.tipo === 'una') extras.push({ tipo: 'linea', a: sobre(d.v, d.t, 0.04), b: sobre(d.v2, d.t, 0.04), w: d.w || 0.09, color: d.color || '#2b2729' });
      // Bordados de la cara: rubor (cachete rosado), boca y cejas (puntos [v, t] sobre la pieza, con v decimal).
      else if (d.tipo === 'rubor') extras.push({ tipo: 'rubor', p: sobreF(d.v, d.t, d.sale || 0.03), solido: d.solido, n: normalF(d.v, d.t), r: d.r || 0.45, color: d.color || '#F28FC0' });
      else if (d.tipo === 'boca' || d.tipo === 'ceja') extras.push({ tipo: 'curva', pts: d.puntos.map(function (q) { return sobreF(q[0], q[1], d.sale || (d.sombra ? 0.07 : 0.03)); }), n: normalF(d.puntos[Math.floor(d.puntos.length / 2)][0], d.puntos[Math.floor(d.puntos.length / 2)][1]), w: d.w || 0.07, color: d.color === 'tejido' ? deLaPieza(d.puntos[0]) : d.color === 'contraste' ? contraste(deLaPieza(d.puntos[0])) : d.color === 'nariz' ? rosada(deLaPieza(d.puntos[0])) : d.color || '#3b2a31', sombra: !!d.sombra, encima: d.encima || 0, toque: d.color === 'tejido' });
    });
    var zonas = (detalles || []).filter(function (d) { return d.tipo === 'zonas'; })[0] || null;
    return { q: q, extras: extras, adentro: res.resumen.adentro || 0, alto: an[an.length - 1].y, radio: plana ? maxR * Math.PI / 2 : maxR, anillos: an, zonas: zonas, detalles: detalles || null };
  }

  // Radio de una pieza a cierta altura local.
  function radioEn(an, y) {
    for (var i = 1; i < an.length; i++) if (an[i].y >= y) return an[i].r;
    return an[an.length - 1].r;
  }

  // Transformaciones simples: rotaciones en grados y traslado; espejo en X.
  function mat(rx, ry, rz, tx, ty, tz, espejo) {
    var cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
    return function (p) {
      var x = p[0] * (espejo ? -1 : 1), y = p[1], z = p[2], t;
      t = y * cx - z * sx; z = y * sx + z * cx; y = t;           // X
      t = x * cz - y * sz; y = x * sz + y * cz; x = t;           // Z
      t = x * cy + z * sy; z = -x * sy + z * cy; x = t;          // Y
      return [x + tx, y + ty, z + tz];
    };
  }
  var G = Math.PI / 180;
  // Movimientos rígidos { R: 3x3, t } para las piezas que se mueven con el dedo (mover.js). En E.ajustes van como
  // [giro x, y, z en grados (eje por ángulo), corrimiento x, y, z en cm], alrededor del centro de la pieza.
  var RIG = (function () {
    var I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    function por(R, p) { return [0, 1, 2].map(function (i) { return R[i][0] * p[0] + R[i][1] * p[1] + R[i][2] * p[2]; }); }
    function mm(A, B) { return [0, 1, 2].map(function (i) { return [0, 1, 2].map(function (j) { return A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j]; }); }); }
    function trans(R) { return [0, 1, 2].map(function (i) { return [R[0][i], R[1][i], R[2][i]]; }); }
    function giro(e, a) { // eje unitario y ángulo en radianes
      var c = Math.cos(a), s = Math.sin(a), k = 1 - c, x = e[0], y = e[1], z = e[2];
      return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s], [y * x * k + z * s, c + y * y * k, y * z * k - x * s], [z * x * k - y * s, z * y * k + x * s, c + z * z * k]];
    }
    function deVector(v) { var a = Math.hypot(v[0], v[1], v[2]); return a < 1e-9 ? I : giro([v[0] / a, v[1] / a, v[2] / a], a * G); }
    function aVector(R) {
      var c = Math.max(-1, Math.min(1, (R[0][0] + R[1][1] + R[2][2] - 1) / 2)), a = Math.acos(c), s = Math.sin(a); if (a < 1e-7) return [0, 0, 0];
      if (s > 1e-4) return [R[2][1] - R[1][2], R[0][2] - R[2][0], R[1][0] - R[0][1]].map(function (x) { return x / (2 * s) * a / G; });
      var k = [0, 1, 2].reduce(function (m, i) { return R[i][i] > R[m][m] ? i : m; }, 0), e = [0, 1, 2].map(function (i) { return R[i][k] + (i === k ? 1 : 0); }), l = Math.hypot(e[0], e[1], e[2]); return e.map(function (x) { return x / l * a / G; }); // media vuelta
    }
    function espejo(v) { return [v[0], -v[1], -v[2], -v[3], v[4], v[5]]; } // el mismo movimiento visto en el espejo (la otra oreja)
    function de(v, P) { var R = deVector(v), q = por(R, P); return { R: R, t: [P[0] + v[3] - q[0], P[1] + v[4] - q[1], P[2] + v[5] - q[2]] }; }
    function a(T, P) { var g = aVector(T.R), q = por(T.R, P); return g.concat([0, 1, 2].map(function (i) { return q[i] + T.t[i] - P[i]; })); }
    function pasa(T, p) { var q = por(T.R, p); return [q[0] + T.t[0], q[1] + T.t[1], q[2] + T.t[2]]; }
    function junta(A, B) { return { R: mm(A.R, B.R), t: pasa(A, B.t) }; } // primero B, después A
    function inversa(T) { var R = trans(T.R), q = por(R, T.t); return { R: R, t: [-q[0], -q[1], -q[2]] }; }
    return { nada: { R: I, t: [0, 0, 0] }, giro: giro, por: por, espejo: espejo, de: de, a: a, pasa: pasa, junta: junta, inversa: inversa };
  })();

  function tiene(g, tipo) { return (g.detalles || []).some(function (d) { return d.tipo === tipo; }); }
  // Arma el muñeco: cada pieza tiene un papel (cuerpo, cabeza, orejas...).
  function armar(piezas) {
    var c = unirPatas(armarSin(piezas), piezas); if (piezas.some(function (p) { return p.relleno != null; })) c = (raiz.LRRelleno || require('./relleno.js')).aplica(c, piezas); // cuánto relleno lleva cada una
    return marcar(c, piezas);
  }
  // Patas unidas al cuerpo: el borde de arriba de cada pata sube hasta tocar el tejido (cosidas debajo);
  // en cuatro patas y con la pata cerrada arriba, el muslo se recuesta contra el costado. Solo cambia el dibujo, no las cuentas.
  function ladoCerrado(p, c4) { return p.escrita && /^patas-4/.test(p.papel) && p.geo.alto > c4.geo.radio * 1.7 && p.geo.anillos[p.geo.anillos.length - 1].r < p.geo.radio * 0.65; }
  function unirPatas(caras, piezas) {
    var c4 = piezas.find(function (p) { return p.papel === 'cuerpo-4'; }), porKey = {}, mapas = {}, suave = function (u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
    piezas.forEach(function (p) {
      if (c4 && ladoCerrado(p, c4)) porKey[p.key] = { en: c4.key, costado: true };
      else if (p.papel === 'cosida' && p.cose && p.cose.modo === 'debajo') porKey[p.key] = { en: p.cose.sobre };
    });
    if (!Object.keys(porKey).length) return caras;
    // Mapa del cuerpo: por debajo (altura de la barriga en cada lugar) o de lado a lado (ancho y centro en cada z)
    function mapa(key) {
      if (mapas[key]) return mapas[key];
      var C = 0.2, bajo = {}, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y1 = -1e9, i, j;
      caras.forEach(function (c) {
        if (c.key !== key || c.tipo) return; c.p.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[2]); z1 = Math.max(z1, p[2]); y1 = Math.max(y1, p[1]); });
        for (i = 0; i <= 4; i++) for (j = 0; j <= 4; j++) { var u = i / 4, v = j / 4, q = [0, 1, 2].map(function (k) { return (c.p[0][k] * (1 - u) + c.p[1][k] * u) * (1 - v) + (c.p[3][k] * (1 - u) + c.p[2][k] * u) * v; }), a = Math.round(q[0] / C) + ':' + Math.round(q[2] / C); if (!(bajo[a] <= q[1])) bajo[a] = q[1]; }
      });
      return (mapas[key] = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, tope: y1, alto: function (x, z) { // promedio de los cuadritos vecinos, para que el borde salga parejo
        var s = 0, n = 0, a = Math.round(x / C), b = Math.round(z / C); if (bajo[a + ':' + b] == null) return null;
        for (i = -2; i <= 2; i++) for (j = -2; j <= 2; j++) { var y = bajo[(a + i) + ':' + (b + j)]; if (y != null) { s += y; n++; } } return s / n;
      } });
    }
    var patas = {}; caras.forEach(function (c) { var o = porKey[c.key]; if (!o || c.tipo) return; var l = c.p[0][0] + c.p[2][0] < 0 ? 'i' : 'd', k = c.key + l, g = patas[k] || (patas[k] = { o: o, l: [], a: 1e9, b: -1e9 }); g.l.push(c); c.p.forEach(function (p) { g.a = Math.min(g.a, p[1]); g.b = Math.max(g.b, p[1]); }); });
    var eje = c4 && caras.reduce(function (e, c) { if (c.key === c4.key && !c.tipo) c.p.forEach(function (p) { e[0] = Math.min(e[0], p[1]); e[1] = Math.max(e[1], p[1]); e[2] = Math.min(e[2], p[2]); e[3] = Math.max(e[3], p[2]); }); return e; }, [1e9, -1e9, 1e9, -1e9]);
    Object.keys(patas).forEach(function (k) {
      var g = patas[k], H = g.b - g.a, m = g.o.costado ? null : mapa(g.o.en), ya = {};
      function mueve(p) {
        var id = p.join(); if (ya[id]) return ya[id]; var q = p.slice(), t;
        if (g.o.costado) { // el muslo sobresale cada vez menos hacia arriba
          var yc = (eje[0] + eje[1]) / 2, R = radioEn(c4.geo.anillos, q[2] - eje[2]), dy = q[1] - yc, d = Math.hypot(q[0], dy); t = suave((dy + R * 0.95) / (R * 0.95));
          if (d > R && t > 0) { var e = 0.12 + (d - R) * (1 - 0.72 * t), f = Math.min(d, R + e) / d; q[0] *= f; q[1] = yc + dy * f; }
        } else if ((t = Math.max(0, ((q[1] - g.a) / H - 0.2) / 0.8)) > 0) {
          var x = q[0], z = q[2], y = m.alto(x, z), n = 0; while (y == null && n++ < 40) { x = m.x + (x - m.x) * 0.97; z = m.z + (z - m.z) * 0.97; y = m.alto(x, z); }
          if (y != null) { var sube = Math.min(y, g.b + (m.tope - g.b) * 0.45) + 0.15 - g.b; q = [q[0] + (x - q[0]) * t, q[1] + Math.max(0, sube) * t, q[2] + (z - q[2]) * t]; }
        }
        return (ya[id] = q);
      }
      g.l.forEach(function (c) { c.p = c.p.map(mueve); });
    });
    return caras;
  }
  // Pone en cada cuadrito lo especial de su punto (relieve, hebra, abanico). La pieza lo trae en «marcas» = una lista por vuelta (LRMotor.marcas).
  function marcar(caras, piezas) {
    var P = {}; piezas.forEach(function (p) { if (!p.marcas || !p.marcas.some(Boolean)) return; var c = {}, n = {}; p.geo.q.forEach(function (q) { c[q.v + ':' + q.i] = q.c; n[q.v] = Math.max(n[q.v] || 0, q.i + 1); }); P[p.key] = { m: p.marcas, c: c, n: n, f: p.filasPlanas }; });
    caras.forEach(function (q) {
      var p = !q.tipo && P[q.key], m = p && p.m[q.v - 1] && p.m[q.v - 1][q.i]; if (!m) return;
      var cara = q.cara || 1; q.m = Object.assign({}, m, { atras: cara < 0 });
      if (p.f) { // en filas: las impares van de derecha a izquierda (el abanico y el cruzado se abren al contrario) y por el revés el cuadrito viene de cabeza
        if (q.v % 2) { if (m.f) q.m.f = [m.f[1] - 1 - m.f[0], m.f[1]]; if (m.e === 'cruz') q.m.j = 1 - m.j; }
        q.m.cabeza = (cara < 0) === (q.v % 2 === 1) && !!(m.e || m.f || m.h === 'A' || m.h === 'P');
      }
      if (m.h === 'A' || m.h === 'P') q.m.alza = (m.h === 'A' ? 1 : -1) * (p.f && q.v % 2 === 0 ? -1 : 1) * cara; // relieve: 1 = el palito sale por esta cara, -1 = se hunde
      else if (m.h) { // la hebra que queda libre es de la vuelta de abajo: lleva su color. En redondo se ve por fuera si se tejió en la trasera; en filas cambia de lado
        var b = p.n[q.v - 1] || 1, i = Math.min(b - 1, Math.floor((q.i + 0.5) / p.n[q.v] * b)); if (p.f && q.v % 2 === 0) i = b - 1 - i;
        q.m.raya = p.c[(q.v - 1) + ':' + i] || q.c; q.m.fuera = (m.h === 'T' ? 1 : -1) * (p.f && q.v % 2 === 0 ? -1 : 1) * cara > 0;
      }
    });
    return caras;
  }
  function armarSin(piezas) {
    if (piezas.length === 1 && piezas[0].caras) return piezas[0].caras; // diseño que ya viene armado (base cabezona)
    if (piezas.some(function (p) { return p.papel === 'dino-cuerpo' || p.papel === 'dino-cabezacuerpo'; })) return armarDino(piezas);
    var c4 = piezas.find(function (p) { return p.papel === 'cuerpo-4'; }), cuerpo = c4 || piezas.find(function (p) { return p.papel === 'cuerpo'; }) || piezas.find(function (p) { return /^cabeza-entera/.test(p.papel); });
    var AR = raiz.LRArmado || null; // piezas cosidas donde dice un patrón subido (armado.js)
    var cabeza = piezas.find(function (p) { return p.papel === 'cabeza' || p.papel === 'cabeza-hocico'; });
    var horizontal = cabeza && cabeza.papel === 'cabeza-hocico', Lh = cabeza ? cabeza.geo.alto : 4;
    var Hc = cuerpo ? cuerpo.geo.alto : 0, anC = cuerpo ? cuerpo.geo.anillos : [{ r: 2, y: 0 }];
    var Rh = cabeza ? cabeza.geo.radio : 2, Hh = cabeza ? cabeza.geo.alto : 4;
    var cabezaY = horizontal ? Hc + Rh * 0.7 : Hc + Hh * 0.47 - (cuerpo ? Hh * 0.08 : 0); // centro de la cabeza
    var LM = raiz.LRMuneca || (typeof require === 'function' ? require('./muneca3d.js') : null);
    var bm = LM && LM.base ? LM.base(piezas) : null; // vaquita (cuerpo desde la barriga) o erizo (dos mitades)
    if (bm && bm.tipo === 'mitad') { Hc = bm.Hc; anC = bm.an; cabezaY = horizontal ? Hc + Rh * 0.62 : Hc + Hh * 0.38; }
    var orejaZ = horizontal ? -Lh * 0.12 : 0;
    // En cuatro patas: el cuerpo va acostado detrás de la cabeza (que queda en z = 0) y las patas a los lados
    var pD = piezas.find(function (p) { return p.papel === 'patas-4a'; }), pT = piezas.find(function (p) { return p.papel === 'patas-4t'; }), flo = piezas.find(function (p) { return p.papel === 'petalos'; });
    var r4 = c4 ? c4.geo.radio : 3, L4 = c4 ? c4.geo.alto : 6, alLado = !!(c4 && (pD || pT) && ladoCerrado(pD || pT, c4)), y4 = pD || pT ? Math.max(alLado ? (pD || pT).geo.alto * 0.84 : (pD || pT).geo.alto + r4 * 0.25, r4 * 1.05) : r4, z4 = -(cabeza ? Rh * 0.78 : 0) - L4;
    if (c4) cabezaY = Math.max(Hh * 0.5, y4 + Hh * 0.08);
    if (bm && bm.tipo === 'panza') { r4 = bm.r4; L4 = bm.L4; z4 = bm.z4; cabezaY = bm.top + Hh * 0.36; }
    var gF = flo ? bulbo(flo) : null, yF = c4 ? y4 + r4 * 0.8 : Hc, zF = c4 ? z4 + L4 * 0.42 : 0, incF = c4 ? -9 * G : 0; if (gF) yF += gF.b * 0.6;
    // Persona de pie: piernas abajo, torso encima, cabeza sobre el cuello
    var torso = piezas.find(function (p) { return p.papel === 'torso'; }), pierna = piezas.find(function (p) { return p.papel === 'piernas-pie'; });
    var Lpie = pierna ? pierna.geo.alto * 0.97 : 0, rPie = pierna ? pierna.geo.radio : 1;
    var anT = torso ? torso.geo.anillos : [{ r: 2, y: 0 }], Ht = torso ? torso.geo.alto : 0, rT = 0;
    anT.forEach(function (a) { if (a.r > rT) rT = a.r; });
    var cabP = piezas.find(function (p) { return p.papel === 'cabeza-persona'; });
    var RhP = cabP ? cabP.geo.radio : 2, HhP = cabP ? cabP.geo.alto : 4, cabPY = Lpie - rT * 0.62 + Ht + HhP * 0.4;
    var mun = LM && piezas.some(function (p) { return p.papel === 'piernas-largas'; }) ? LM.poner(piezas) : null; // muñeca de pie con ropa
    if (mun) { cabezaY = mun.cabezaY; Rh = mun.Rh; }
    var postura = !c4 && !bm && LM && LM.lado && piezas.some(function (p) { return p.postura === 'lado'; }) ? 'lado' : '', ctxLado = { cab: cabeza, Hc: mun ? 0 : Hc, Rh: Rh, cabezaY: cabezaY };
    var salida = [], aparte = 0, mx;
    piezas.forEach(function (p) {
      if (p.puas && LM && p.papel !== 'mitad-atras') p = Object.assign({}, p, { geo: LM.puas(p.geo) });
      var g = p.geo, L = g.alto, r = g.radio, f = [];
      var dm = mun && mun.piezas[p.key]; if (dm) { g = dm.g; L = 0; f = dm.par ? [mat(0, 0, 0, 0, 0, 0, true), mat(0, 0, 0, 0, 0, 0)] : [mat(0, 0, 0, 0, 0, 0)]; }
      else if (AR && (mx = AR.colocar(p, piezas, { cabezaY: cabezaY, Hh: Hh }))) { g = mx.g; f = mx.f; }
      else if (LM && LM.pieza && (!mun || /^(orejas-lados|chupo|gorro-largo)$/.test(p.papel)) && (mx = LM.pieza(p, { mat: mat, radioEn: radioEn, base: bm, piezas: piezas, cabezaY: cabezaY, cab: cabeza, Hh: Hh, Rh: Rh, Hc: Hc, anC: anC, postura: postura }))) { g = mx.g; f = mx.f; }
      else switch (p.papel) {
        case 'cuerpo-4': f.push(mat(90 * G, 0, 0, 0, y4, z4)); break; // el comienzo es la cola y el final se cose a la cabeza
        case 'patas-4a': case 'patas-4t':
          var de = p.papel === 'patas-4a', zp = de ? z4 + L4 - r * 0.75 : z4 + r * (alLado ? 1.35 : 0.8);
          [-1, 1].forEach(function (s) { f.push(mat(0, s * 14 * G, s * 7 * G, s * (r4 * 0.72 + r * 0.45), 0, zp, s < 0)); }); break;
        case 'patas-pie': // de pie: suela en el piso, la parte aplanada cosida al lado de la barriga
          var rpp = radioEn(anC, Hc * 0.3);
          [-1, 1].forEach(function (s) { f.push(mat(0, s * 16 * G, s * 7 * G, s * (rpp * 0.72 + r * 0.42), -L * 0.42, rpp * 0.15, s < 0)); }); break;
        case 'zapatos': // piececitos acostados: el comienzo es la punta y va adelante
          var bz = cuerpo ? 0 : cabezaY - Hh * 0.5, xz = cuerpo ? radioEn(anC, Hc * 0.2) * 0.5 : Rh * 0.36;
          [-1, 1].forEach(function (s) { f.push(mat(-90 * G, s * 10 * G, 0, s * xz, bz - r * 0.55, L * 0.62, s < 0)); }); break;
        case 'hojas':
          var LH = piezas.filter(function (q) { return q.papel === 'hojas'; }), ant = 0, tot = 0; LH.forEach(function (q) { if (LH.indexOf(q) < LH.indexOf(p)) ant += q.cantidad || 1; tot += q.cantidad || 1; });
          var sitios = tot === 1 ? [[0, 0]] : tot === 2 ? [[-28, 0], [28, 0]] : [[0, 16], [-52, 4], [52, 4], [-25, -14], [25, -14], [0, -26], [-70, -20], [70, -20]];
          for (var nh = 0; nh < (p.cantidad || 1); nh++) f.push(hoja(L, sitios[(ant + nh) % sitios.length], cabezaY + Hh * 0.5 - L * 0.06, Rh)); break;
        case 'panza-plana': g = sobrePanza(g, anC); f.push(mat(0, 0, 0, 0, 0, 0)); break;
        case 'boton': case 'media-bola': case 'media-bola-abajo': // sobre la cabeza o, si no hay, sobre el cuerpo
          var Rb = cabeza ? Rh : cuerpo ? cuerpo.geo.radio : 3, yb0 = cabeza ? cabezaY : Hc * 0.5;
          if (p.papel === 'boton') g = enFrente(g, Rb, 0.12 + 0.1 * piezas.filter(function (q) { return q.papel === 'boton'; }).indexOf(p)); else g = mediaBola(g, (cabeza || cuerpo || p).geo.anillos, p.papel === 'media-bola' ? 1 : -1);
          f.push(mat(0, 0, 0, 0, yb0, 0)); break;
        case 'caparazon': g = concha(g); f.push(mat(-4 * G, 0, 0, 0, Hc * 0.52, -radioEn(anC, Hc * 0.5) * 0.62)); break;
        case 'petalos': g = gF; f.push(mat(incF, 0, 0, 0, yF, zF)); break;
        case 'corona': g = tubito(p); var yc4 = gF ? gF.b * 0.96 : Hc; f.push(mat(incF, 0, 0, 0, yF + yc4 * Math.cos(incF), zF + yc4 * Math.sin(incF))); break;
        case 'cuerpo': f.push(mat(0, 0, 0, 0, 0, 0)); break;
        case 'torso': f.push(mat(0, 0, 0, 0, Lpie - rT * 0.62, 0)); break;
        case 'piernas-pie': [-1, 1].forEach(function (s) { f.push(mat(0, 0, 0, s * Math.max(r * 1.02, rT * 0.42), 0, 0, s < 0)); }); break;
        case 'cabeza-persona': f.push(mat(0, 0, 180 * G, 0, cabPY + HhP / 2, 0)); break;
        case 'orejas-persona': [-1, 1].forEach(function (s) { f.push(mat(0, s * 90 * G, 0, s * RhP * 1.0, cabPY - RhP * 0.2 - L * 0.5, 0, s < 0)); }); break;
        case 'melena': f.push(mat(0, 0, 180 * G, 0, cabPY + HhP * 0.48, -RhP * 0.72)); break;
        case 'falda': case 'vestido': f.push(mat(0, 0, 180 * G, 0, Lpie - rT * 0.62 + Ht * (p.papel === 'vestido' ? 0.42 : 0.3), 0)); break;
        case 'brazos-persona':
          var yHombro = Lpie - rT * 0.62 + Ht * 0.84;
          [-1, 1].forEach(function (s) { f.push(mat(0, 0, s * 7 * G, s * (rT * 0.95 + r * 0.55), yHombro - L, 0, s < 0)); }); break;
        case 'cabeza': f.push(mat(0, 0, 180 * G, 0, cabezaY + Hh / 2, 0)); break; // anillo arriba
        case 'cabeza-hocico': f.push(mat(-90 * G, 0, 0, 0, cabezaY, Lh * 0.5)); break; // punta del hocico adelante
        case 'patas-delanteras':
          var abre = p.escrita;
          // la patita adelante en el piso y la parte de arriba (aplanada y cerrada) cosida al pecho
          var rp = radioEn(anC, Hc * 0.3), z0 = rp * 0.78 + r * 0.55, rTop = radioEn(anC, Math.min(Hc * 0.95, L)), z1 = rTop * 0.82 + r * 0.25;
          var incl = -Math.asin(Math.max(-0.6, Math.min(0.6, (z0 - z1) / L)));
          [-1, 1].forEach(function (s) { var m0 = mat(incl, 0, abre ? s * 7 * G : 0, s * rp * (abre ? 0.56 : 0.4), 0, z0, s < 0); f.push(abre ? aplasta(m0, L, 1, 0.7) : m0); }); break;
        case 'muslos':
          var rm = radioEn(anC, r), pie = !p.escrita && tiene(g, 'pie');
          if (pie) { // empieza por la punta del pie: la punta va adelante y el empeine arriba
            var vu = function (a) { return [a[0], L - a[1], -a[2]]; };
            g = Object.assign({}, g, { q: g.q.map(function (q) { return Object.assign({}, q, { p: q.p.map(vu), n: q.n && [q.n[0], -q.n[1], -q.n[2]] }); }), extras: g.extras.map(function (e) { return e.pts ? Object.assign({}, e, { pts: e.pts.map(vu), n: [e.n[0], -e.n[1], -e.n[2]] }) : e; }) });
          }
          if (pie) { // el tobillo se cose al costado del cuerpo; el pie sale en diagonal y toda la pata apoya en la mesa
            var anP = p.geo.anillos; [-1, 1].forEach(function (s) {
              var b0 = mat(90 * G, s * 50 * G, 0, s * rm * 0.8, r, rm * 0.2, s < 0);
              f.push(function (q) { var d = b0(q); if (q[1] < L * 0.6) d[1] -= r - radioEn(anP, L - q[1]); return d; });
            }); break;
          }
          if (p.escrita) { [-1, 1].forEach(function (s) { f.push(mat(90 * G, s * 38 * G, 0, s * rm * 0.5, r * 0.95, rm * 0.05, s < 0)); }); break; }
          [-1, 1].forEach(function (s) { f.push(mat(90 * G, 0, 0, s * (rm * 0.78 + r * 0.45), r * 1.05, -L * 0.62, s < 0)); }); break;
        case 'hocico': f.push(mat(-90 * G, 0, 0, 0, cabezaY - Rh * 0.2, Rh * 0.78 + L)); break;
        case 'orejas-caidas':
          if (p.escrita && !p.plana) { [-1, 1].forEach(function (s) { f.push(aplasta(mat(0, s * (horizontal ? 80 : 20) * G, s * 10 * G, s * Rh * (horizontal ? 1.16 : 1.08), cabezaY + Rh * 0.66 - L, orejaZ, s < 0), L, 0.38, 0.55)); }); break; }
          if (!p.escrita && horizontal && tiene(g, 'ovalada')) { // la oreja sigue la redondez de la cabeza y de la mitad para abajo cuelga
            var anH = cabeza.geo.anillos, tope = cabezaY + Rh * (tiene(g, 'arriba') ? 0.92 : 0.72); // conejo de orejas caídas: salen de arriba
            [-1, 1].forEach(function (s) { var b1 = mat(0, s * 90 * G, 0, 0, tope - L, orejaZ, s < 0); f.push(function (q) {
              var d = b1(q), y = d[1] - cabezaY, u = Math.min(1, Math.max(0, (tope - d[1]) / L) * 2.2), zc = orejaZ + (d[2] - orejaZ) * (0.6 + 0.4 * u);
              var rh = radioEn(anH, Math.max(0, Math.min(Lh, Lh * 0.5 - zc))) * 0.7 + Rh * 0.3;
              return [s * ((y > 0 ? Math.sqrt(Math.max(0, rh * rh - y * y)) : rh - y * 0.08) + 0.25) + d[0], d[1], zc];
            }); }); break;
          }
          [-1, 1].forEach(function (s) { f.push(mat(0, horizontal ? s * 90 * G : 0, s * -12 * G, s * Rh * (horizontal ? 0.98 : 0.92), cabezaY + Rh * 0.55 - L, orejaZ, s < 0)); }); break;
        case 'orejas-paradas':
          if (p.escrita && L < r * 1.8) { [-1, 1].forEach(function (s) { f.push(mat(0, 0, 180 * G + s * -30 * G, s * (Rh * 0.52 + L * 0.42), cabezaY + Hh * 0.5 - Rh * 0.2 + L * 0.72, orejaZ, s < 0)); }); break; } // cortas y anchas: hundidas en la cabeza
          if (tiene(g, 'altas')) { var aa = 13 * G; [-1, 1].forEach(function (s) { f.push(mat(0, 0, 180 * G - s * aa, s * (Rh * 0.4 + L * Math.sin(aa)), cabezaY + Rh * 0.8 + L * Math.cos(aa), orejaZ, s < 0)); }); break; } // conejo: juntas y casi derechas
          if (tiene(g, 'juntas')) { [-1, 1].forEach(function (s) { f.push(mat(0, 0, 180 * G + s * -24 * G, s * (Rh * 0.5 + L * 0.4), cabezaY + Rh * 0.74 + L * 0.86, orejaZ, s < 0)); }); break; } // gato: las esquinas no se salen de la cabeza
          [-1, 1].forEach(function (s) { f.push(mat(0, 0, 180 * G + s * -28 * G, s * Math.max(Rh * 0.62 + r * 0.35, Rh * 0.42 + L * 0.47), cabezaY + Rh * 0.72 + L * 0.9, orejaZ, s < 0)); }); break;
        case 'brazos':
          var yh = Hc * 0.85, rc = 0;
          for (var yy = Math.max(0, yh - L); yy <= yh; yy += 0.2) rc = Math.max(rc, radioEn(anC, yy));
          [-1, 1].forEach(function (s) { f.push(mat(0, 0, s * 8 * G, s * (rc * 0.92 + r), yh - L, rc * 0.15, s < 0)); }); break;
        case 'brazos-frente': // cosidos bajo el cuello, colgando sobre la panza
          var yf = Hc * 0.86, rf = 0;
          for (var yg = Math.max(0, yf - L); yg <= yf; yg += 0.2) rf = Math.max(rf, radioEn(anC, yg));
          [-1, 1].forEach(function (s) { f.push(mat(-6 * G, s * 38 * G, 0, s * (rf + r * 0.35) * 0.62, yf - L, (rf + r * 0.35) * 0.79, s < 0)); }); break;
        case 'piernas':
          var rb = radioEn(anC, Hc * 0.2);
          [-1, 1].forEach(function (s) { f.push(mat(-90 * G, 0, 0, s * rb * 0.5, r, rb * 0.55 + L, s < 0)); }); break;
        case 'pies': // para pararse: la suela abajo, bajo el cuerpo, un poco hacia adelante
          var rpi = radioEn(anC, Hc * 0.15);
          [-1, 1].forEach(function (s) { f.push(mat(0, s * 8 * G, 0, s * rpi * 0.48, -L * 0.3, rpi * 0.42, s < 0)); }); break;
        case 'orejas-redondas':
          var sep = (g.detalles || []).filter(function (d) { return d.tipo === 'separadas'; })[0]; // oso: cada una donde dice el patrón, con la base entera sobre la cabeza
          if (sep) { var gs = sep.grados * G, gi = gs * 0.92, Lo = L * 1.15; [-1, 1].forEach(function (s) { f.push(mat(0, 0, 180 * G - s * gi, s * (Rh * 0.82 * Math.sin(gs) + Lo * Math.sin(gi)), cabezaY + Rh * 0.82 * Math.cos(gs) + Lo * Math.cos(gi), orejaZ, s < 0)); }); break; }
          [-1, 1].forEach(function (s) { f.push(mat(0, 0, 180 * G + s * -14 * G, s * Rh * 0.6, cabezaY + Rh * 0.72 + L * 1.05, horizontal ? -Lh * 0.12 : 0, s < 0)); }); break;
        case 'cola-bolita':
          var yb = Hc * 0.16, rbol = radioEn(anC, yb) * (p.escrita ? 0.92 : 0.74);
          f.push(mat(-90 * G, 0, 0, 0, yb, -(rbol + L * 0.25))); break;
        case 'cola-plana': // parada detrás: la última vuelta se cose abajo en la espalda y el comienzo queda arriba
          var ycp = Hc * 0.13, ac = 8 * G, az = 194 * G, zcp = 0, yq; // recostada sobre la espalda sin hundirse, inclinada hacia un lado
          for (yq = ycp; yq < Hc * 0.95; yq += 0.2) zcp = Math.max(zcp, radioEn(anC, yq) - (yq - ycp) * Math.tan(ac));
          f.push(mat(ac, 0, az, L * Math.cos(ac) * Math.sin(az), ycp - L * Math.cos(ac) * Math.cos(az), -zcp - L * Math.sin(ac))); break;
        case 'cola-curva': case 'cola-caracol':
          var yk = Hc * 0.14, ck = p.papel === 'cola-caracol', co = piezas.filter(function (q) { return q.papel === 'caparazon'; })[0], zc = co ? co.geo.radio * 0.3 : 0; if (co) yk = Hc * 0.05; f.push(curva(L, (ck ? 430 : 105) * G, ck ? 1.5 : 1.1, yk + r * 0.3, -Math.max(radioEn(anC, yk) * 0.8, zc ? cuerpo.geo.radio * 0.55 + zc : 0), ck ? 0.6 : 1)); break;
        case 'cola':
          var yc = Hc * 0.2, rcol = radioEn(anC, yc) * 0.9;
          if (!p.escrita && tiene(g, 'sube')) { f.push(curva(L, 62 * G, 1, yc, -rcol, 1)); break; }
          f.push(mat(110 * G, 0, 0, 0, yc + 0.34 * L, -(rcol + 0.94 * L))); break;
        default:
          aparte += r + 1.5; f.push(mat(0, 0, 0, (radioEn(anC, Hc * 0.5) || 2) + aparte, 0, 0)); aparte += r;
      }
      // Ajuste a mano (Jennifer acomoda la pieza): subir, separar (en pares, hacia afuera) y adelante.
      var aj = p.ajuste || {}, par = f.length === 2; if (dm && dm.quieta) aj = {}; // la ropa ya se bajó o subió siguiendo el cuerpo
      if (aj.r) f = f.map(function (tr0, ix) { var ar = aj.r * G * (par && ix === 0 ? -1 : 1), cr = Math.cos(ar), sr = Math.sin(ar); return function (q) { return tr0([q[0] * cr + q[2] * sr, q[1], q[2] * cr - q[0] * sr]); }; }); // girar sobre sí misma
      if (aj.g) f = f.map(function (tr0, ix) { // inclinar: gira alrededor de donde se cose (el final de la pieza)
        var piv = tr0([0, L, 0]), an0 = aj.g * G * (par && ix === 0 ? 1 : -1), cg = Math.cos(an0), sg = Math.sin(an0);
        return function (q) { var w = tr0(q), dx = w[0] - piv[0], dy = w[1] - piv[1]; return [piv[0] + dx * cg - dy * sg, piv[1] + dx * sg + dy * cg, w[2]]; };
      });
      if (aj.x || aj.y || aj.z) f = f.map(function (tr0, ix) {
        var sx = par ? (ix === 0 ? -1 : 1) : 1;
        return function (q) { var w = tr0(q); return [w[0] + sx * (aj.x || 0), w[1] + (aj.y || 0), w[2] + (aj.z || 0)]; };
      });
      if (g.q.length) { // movida con el dedo: «m» es de la pieza (en pares, la otra va en espejo) y «c» lo que se movió con la pieza donde está cosida
        var cen = [0, 0, 0]; g.q.forEach(function (c) { for (var k = 0; k < 3; k++) cen[k] += (c.p[0][k] + c.p[2][k]) / 2 / g.q.length; });
        var Ps = f.map(function (tr0) { return tr0(cen); }), Pm = [0, 1, 2].map(function (k) { return Ps.reduce(function (s, P) { return s + P[k]; }, 0) / Ps.length; }); if (!par) Ps = Ps.map(function () { return Pm; });
        (salida.pivotes = salida.pivotes || {})[p.key] = { p: Ps, medio: Pm, par: par, fija: !!(dm && dm.quieta) };
        if (aj.m || aj.c) f = f.map(function (tr0, ix) {
          var T = aj.m ? RIG.de(par && ix === 0 ? RIG.espejo(aj.m) : aj.m, Ps[ix]) : RIG.nada; if (aj.c) T = RIG.junta(RIG.de(aj.c, Pm), T);
          return function (q) { return RIG.pasa(T, tr0(q)); };
        });
      }
      f.forEach(function (tr, lado) {
        var desde = salida.length;
        g.q.forEach(function (c) {
          var p0 = tr(c.p[0]), nn = c.n ? sub(tr([c.p[0][0] + c.n[0], c.p[0][1] + c.n[1], c.p[0][2] + c.n[2]]), p0) : null;
          salida.push({ p: c.p.map(tr), c: c.c, n: nn, key: p.key, v: c.v, i: c.i, cara: c.cara });
        });
        (g.extras || []).forEach(function (x) {
          if (x.tipo === 'bola') salida.push({ tipo: 'bola', p: [tr(x.p)], r: x.r, c: x.color, ancho: x.ancho || 1 });
          else if (x.tipo === 'rubor' || x.tipo === 'curva') {
            var base = x.tipo === 'rubor' ? x.p : x.pts[Math.floor(x.pts.length / 2)], b0 = tr(base);
            salida.push({ tipo: x.tipo, p: x.tipo === 'rubor' ? [b0] : x.pts.map(tr), r: x.r, w: x.w, c: x.color, sombra: x.sombra, encima: x.encima, toque: x.toque, solido: x.solido, n: sub(tr([base[0] + x.n[0], base[1] + x.n[1], base[2] + x.n[2]]), b0) });
          }
          else salida.push({ tipo: 'linea', p: [tr(x.a), tr(x.b)], w: x.w, c: x.color });
        });
        for (var k = desde; k < salida.length; k++) { salida[k].de = p.key; salida[k].lado = lado; } // de qué pieza y de cuál copia es (también ojos y bordados)
      });
    });
    if (postura) { // acostado de lado, mirando a quien lo ve, con la cabeza a la izquierda
      var bL = LM.lado(ctxLado).b, gz = mat(0, 0, 90 * G - bL, 0, 0, 0), bajo = 1e9; salida.forEach(function (c) { c.p = c.p.map(gz); if (c.n) c.n = gz(c.n); c.p.forEach(function (q) { bajo = Math.min(bajo, q[1] - (c.tipo === 'bola' ? c.r : 0)); }); });
      salida.forEach(function (c) { c.p = c.p.map(function (q) { return [q[0], q[1] - bajo, q[2]]; }); });
    }
    return salida;
  }


  // Dinosaurio de pie (plantilla dinosaurioDePie): cada pieza se pone con un origen y dos direcciones.
  function armarDino(piezas) {
    var salida = [], P = {};
    piezas.forEach(function (p) { P[p.papel] = p; });
    var add = function (a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }, mul = function (a, k) { return [a[0] * k, a[1] * k, a[2] * k]; };
    var dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }, nor = function (a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    var crz = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };
    var rEn = function (an, y) { for (var i = 1; i < an.length; i++) if (an[i].y >= y) return an[i].r; return an[an.length - 1].r; };
    function poner(p, origen, Y, Z, recolor) {
      if (!p) return; var g = p.geo; Y = nor(Y); Z = nor(sub(Z, mul(Y, dot(Z, Y)))); var X = crz(Y, Z);
      var T = function (q) { return add(origen, add(add(mul(X, q[0]), mul(Y, q[1])), mul(Z, q[2]))); }, R = function (q) { return add(add(mul(X, q[0]), mul(Y, q[1])), mul(Z, q[2])); };
      g.q.forEach(function (c) { salida.push({ p: c.p.map(T), c: recolor ? recolor(c) : c.c, n: c.n ? R(c.n) : null, key: p.key, v: c.v, i: c.i }); });
    }
    if (P['dino-cabezacuerpo']) return armarDinoUno(P, salida, poner, add, mul, dot, nor, crz, rEn);
    var cue = P['dino-cuerpo'], cab = P['dino-cabeza'], pie = P['dino-pierna'], bra = P['dino-brazo'], cola = P['dino-cola'];
    var Lp = pie ? pie.geo.alto : 6, yB = Lp * 0.45; var Hb = cue.geo.alto, an = cue.geo.anillos;
    // panza: se pinta encima del cuerpo, en la barriga (solo en el 3D; en el patrón es una pieza aparte)
    var pz = P['dino-panza'], colP = null, colB = null, nPor = {}, vMax = 0;
    if (pz) { var qz = pz.geo.q; colP = qz[0].c; colB = qz[qz.length - 1].c; pz.geo.q.forEach(function (c) { if (c.v > vMax) vMax = c.v; }); }
    cue.geo.q.forEach(function (c) { nPor[c.v] = Math.max(nPor[c.v] || 0, c.i + 1); });
    var nV = Object.keys(nPor).length, hwMax = pz ? 0.55 * (pz.geo.radio) / (Hb / nV) : 0;
    var panza = pz ? function (c) {
      var u = (c.v - nV * 0.2) / (nV * 0.62); if (u < 0 || u > 1) return c.c;
      var n = nPor[c.v], d = Math.abs((c.i + 0.5) / n - 0.5) * n, hw = n * 0.27 * Math.sqrt(Math.max(0, 1 - Math.pow(2 * u - 1, 2))) * (1.08 - 0.2 * u);
      return d < hw - 1.2 ? colP : d < hw ? colB : c.c;
    } : null;
    // pierna en «L»: el pie va hacia adelante (desde la punta) y la pierna sube desde el talón
    function ponerPie(p, sx) {
      var g = p.geo, an2 = g.anillos, nP = {}, Mx = 0, vU = 0, fR = 0;
      g.q.forEach(function (c) { nP[c.v] = Math.max(nP[c.v] || 0, c.i + 1); });
      Object.keys(nP).forEach(function (v) { if (nP[v] > Mx) Mx = nP[v]; });
      Object.keys(nP).forEach(function (v) { if (nP[v] === Mx && +v > vU) vU = +v; });
      an2.forEach(function (a) { if (a.r > fR) fR = a.r; });
      var vPie = vU - 1, Lf = an2[Math.min(an2.length - 1, vPie)].y, zToe = Lf * 0.75, oy = fR * 0.85;
      var O2 = [sx, oy * 0.7, zToe - Lf + fR * 0.9];
      g.q.forEach(function (c) {
        var pie = c.v <= vPie;
        var T = pie ? function (q) { return [sx + q[0], oy + q[2], zToe - q[1]]; } : function (q) { return [O2[0] + q[0], O2[1] + (q[1] - Lf), O2[2] + q[2]]; };
        var R = pie ? function (q) { return [q[0], q[2], -q[1]]; } : function (q) { return q; };
        salida.push({ p: c.p.map(T), c: c.c, n: c.n ? R(c.n) : null, key: p.key, v: c.v, i: c.i });
      });
      return O2[1] + (an2[an2.length - 1].y - Lf);
    }
    if (pie) { var topePie = 0; [-1, 1].forEach(function (s) { topePie = ponerPie(pie, s * pie.geo.radio * 1.2); }); yB = topePie * 0.6; }
    poner(cue, [0, yB, 0], [0, 1, 0], [0, 0, 1], panza);
    var yTop = yB + Hb, rCab = 0; cab.geo.anillos.forEach(function (a) { if (a.r > rCab) rCab = a.r; });
    var Lc = cab.geo.alto, cH = [0, yTop + rCab * 0.4, rCab * 0.55], punta = add(cH, [0, -rCab * 0.08, Lc * 0.5]);
    poner(cab, punta, [0, 0.08, -1], [0, 1, 0.08]); // cabeza echada hacia adelante sobre el cuello
    // ojos grandes (círculo blanco + ojo café) y sonrisa
    var ojo = P['dino-ojo'], blanco = ojo ? ojo.geo.q[0].c : '#ffffff', rO = ojo ? ojo.geo.radio * 0.5 : rCab * 0.33;
    [-1, 1].forEach(function (s) {
      var e = add(cH, [s * rCab * 0.4, rCab * 0.85, Lc * 0.12]);
      salida.push({ tipo: 'bola', p: [e], r: rO, c: blanco, ancho: 1 });
      salida.push({ tipo: 'bola', p: [add(e, [s * rO * 0.1, 0.03, rO * 0.68])], r: rO * 0.55, c: '#4a2a14', ancho: 1 });
      var sm = [];
      for (var k = 0; k <= 6; k++) { var u = k / 6; sm.push(add(punta, [s * rCab * (0.13 + 0.58 * u), -rCab * 0.2 + rCab * 0.3 * u * u, -rCab * (0.13 + 0.66 * u)])); }
      salida.push({ tipo: 'curva', p: sm, w: rCab * 0.05, c: P['dino-petalo-g'] ? P['dino-petalo-g'].geo.q[0].c : '#f5c518', n: [s * 0.6, 0, 0.8] });
    });
    // brazos: uno en la cintura y el otro levantado
    if (bra) {
      var yH = yB + Hb * 0.7, rH = rEn(an, Hb * 0.7), La = bra.geo.alto;
      var hombroI = [-rH * 0.9, yH, 0], manoI = add(hombroI, mul(nor([-0.75, -0.75, 0.45]), La * 0.85));
      poner(bra, manoI, sub(hombroI, manoI), [0, 0, 1]);
      var hombroD = [rH * 0.9, yH, 0], manoD = add(hombroD, mul(nor([1, 0.55, 0.15]), La * 0.85));
      poner(bra, manoD, sub(hombroD, manoD), [0, 0, 1]);
    }
    // cola
    var rC = rEn(an, Hb * 0.25), base = [0, yB + Hb * 0.25, -rC * 0.55], dirC = nor([0, 0.3, -1]), Lco = cola ? cola.geo.alto : 8, tip = add(base, mul(dirC, Lco * 0.95));
    if (cola) poner(cola, tip, mul(dirC, -1), [0, 1, 0.2]); // cuña: de la punta a la base abierta, cosida ancha contra el cuerpo
    // cresta y hojitas
    var pet = function (papel, p, n) { var q = P[papel]; if (q) poner(q, add(p, mul(n, q.geo.alto * 0.8)), mul(n, -1), [1, 0, 0]); };
    for (var k1 = 0; k1 < 5; k1++) { var f = (-35 + k1 * 32) * Math.PI / 180, nn = [0, Math.cos(f), -Math.sin(f)]; pet('dino-petalo-g', add(cH, mul(nn, rCab * 0.9)), nn); }
    for (var k2 = 0; k2 < 6; k2++) { var yy = Hb * (0.97 - k2 * 0.1), rr = rEn(an, yy); pet('dino-petalo-m', [0, yB + yy, -rr * 0.92], nor([0, 0.2, -1])); }
    if (cola) {
      var up = nor(crz([1, 0, 0], dirC)), rCo = cola.geo.radio;
      for (var k3 = 0; k3 < 5; k3++) { var uu = 0.2 + k3 * 0.15, rr3 = rEn(cola.geo.anillos, Lco * uu); pet('dino-petalo-c', add(add(base, mul(dirC, Lco * uu)), mul(up, rr3 * 0.95)), up); }
      [20, 45, 70].forEach(function (a) { var r = a * Math.PI / 180, d = nor(add(mul(dirC, Math.cos(r)), mul(up, Math.sin(r)))); var h = P['dino-hoja']; if (h) poner(h, add(tip, mul(d, h.geo.alto * (a === 45 ? 1.6 : 1.3))), mul(d, -1), [1, 0, 0]); });
    }
    return salida;
  }

  // Dinosaurio con cabeza, cuello y cuerpo en una sola pieza (de arriba hacia abajo).
  function armarDinoUno(P, salida, poner, add, mul, dot, nor, crz, rEn) {
    var cc = P['dino-cabezacuerpo'], g = cc.geo, an = g.anillos, Z = g.zonas || { vHf: 11, vCf: 17, vBf: 29, vOjo: 4 };
    var pie = P['dino-pierna'], bra = P['dino-brazo'], cola = P['dino-cola'];
    var ent = function (v, k) { v = Math.max(0, Math.min(an.length - 1, v)); var a = Math.floor(v), b = Math.min(an.length - 1, a + 1), f = v - a; return an[a][k] * (1 - f) + an[b][k] * f; };
    var yAt = function (v) { return ent(v, 'y'); }, rAt = function (v) { return ent(v, 'r'); };
    var yH = yAt(Z.vHf), yN = yAt(Z.vCf), L = g.alto, rCab = 0; for (var v0 = 0; v0 <= Z.vHf; v0++) rCab = Math.max(rCab, rAt(v0));
    // piernas en «L»: el pie acostado hacia adelante (planta aplanada por el cartón) y la pierna derecha que entra en el cuerpo
    var topePie = 0, rPierna = 0, pies = [];
    function ponerPie(p, sx, adelante) {
      var g2 = p.geo, an2 = g2.anillos, nP = {}, Mx = 0, vU = 0, fR = 0;
      g2.q.forEach(function (c) { nP[c.v] = Math.max(nP[c.v] || 0, c.i + 1); });
      Object.keys(nP).forEach(function (v) { if (nP[v] > Mx) Mx = nP[v]; });
      Object.keys(nP).forEach(function (v) { if (nP[v] === Mx && +v > vU) vU = +v; });
      an2.forEach(function (a) { if (a.r > fR) fR = a.r; });
      rPierna = an2[an2.length - 1].r;
      if (P['dino-dedo']) return ponerPieL(p, sx, vU);
      var vPie = vU - 1, Lf = an2[Math.min(an2.length - 1, vPie)].y, aP = 0.78, oy = fR * aP, zToe = Lf * 0.9 + adelante, O2 = [sx, oy * 0.55, zToe - Lf + fR * 0.95];
      g2.q.forEach(function (c) {
        var es = c.v <= vPie, T = es ? function (q) { return [sx + q[0] * 1.05, oy + q[2] * aP, zToe - q[1]]; } : function (q) { return [O2[0] + q[0], O2[1] + (q[1] - Lf), O2[2] + q[2]]; };
        var R = es ? function (q) { return [q[0], q[2], -q[1]]; } : function (q) { return q; };
        salida.push({ p: c.p.map(T), c: c.c, n: c.n ? R(c.n) : null, key: p.key, v: c.v, i: c.i });
      });
      var y0 = 1e9; g2.q.forEach(function (c) { if (c.v <= vPie) c.p.forEach(function (q) { if (q[1] < y0) y0 = q[1]; }); });
      pies.push({ x: sx, oy: oy, z: zToe - y0, r: fR, aP: aP });
      return O2[1] + (an2[an2.length - 1].y - Lf);
    }
    // v15: el pie sale de los 3 deditos, el talón gira 90° alrededor del empeine (las filas cortas van todas atrás) y la pierna sube derecha
    function ponerPieL(p, sx, vU) {
      var g2 = p.geo, an2 = g2.anillos, vP = vU - 2, y0 = an2[1].y, yF = an2[vP].y, yT = an2[vP + 1].y, R = an2[vP].r, aF = 0.78, e = 0.25, H = 2 * R * aF + e, zA = 0;
      var rY = function (y) { for (var k = 2; k < an2.length; k++) if (an2[k].y >= y) { var u = (y - an2[k - 1].y) / (an2[k].y - an2[k - 1].y || 1); return an2[k - 1].r * (1 - u) + an2[k].r * u; } return an2[an2.length - 1].r; };
      var nV = {}; g2.q.forEach(function (c) { nV[c.v] = Math.max(nV[c.v] || 0, c.i + 1); }); var vM = vP + 4; while (nV[vM + 1] === nV[vM]) vM++; // última vuelta derecha del muslo
      var rP = an2[Math.max(vP + 3, vM - 1)].r; rPierna = rP; zA = e + 2 * R - rP - rAt(Z.vBf) * 0.6; // la pierna queda un poco atrás del centro del cuerpo: así el talón frena la caída hacia atrás
      var largo = yF - y0, fren = function (y) { return Math.max(0, Math.min(1, (y - y0) / (largo * 0.75))); };
      var pieT = function (q) { var u = fren(q[1]), a = 0.5 + (aF - 0.5) * u, b = 1.2 - 0.15 * u, r = Math.max(rY(q[1]), an2[1].r); return [sx + q[0] * b, (r + q[2]) * a, zA + yF - Math.max(q[1], y0)]; };
      var talon = function (q, t) { var s = Math.sin(t), a = aF + (1 - aF) * s * s, d = e + (R - q[2]) * a; return [sx + q[0] * (1.05 - 0.05 * s), H - d * Math.pow(Math.cos(t), 0.62), zA - d * Math.pow(s, 0.62)]; }; // el cartón de la planta aplana el talón
      var piernaT = function (q) { return [sx + q[0], H + q[1] - yT, zA - e - 2 * R + Math.max(rP, rY(q[1])) + q[2]]; };
      var gira = function (n, t) { var c = Math.cos(t), s = Math.sin(t); return n && [n[0], n[2] * c + n[1] * s, n[2] * s - n[1] * c]; };
      var cel = {}; g2.q.forEach(function (c) { (cel[c.v] = cel[c.v] || []).push(c); });
      Object.keys(cel).map(Number).sort(function (x, y) { return x - y; }).forEach(function (v) {
        if (v !== vP + 1) return cel[v].forEach(function (c) { salida.push({ p: c.p.map(v <= vP ? pieT : piernaT), c: c.c, n: gira(c.n, v <= vP ? 0 : Math.PI / 2), key: p.key, v: c.v, i: c.i }); });
        for (var k = 0; k < 9; k++) cel[v].forEach(function (c) { // talón: 9 tramos
          var pt = function (j, m) { return talon(c.p[j], Math.PI / 2 * m / 9); };
          salida.push({ p: [pt(0, k), pt(1, k), pt(1, k + 1), pt(0, k + 1)], c: c.c, n: gira(c.n, Math.PI / 2 * (k + 0.5) / 9), key: p.key, v: c.v, i: c.i });
        });
      });
      pies.push({ x: sx, oy: R * aF, z: zA + largo, r: R, aP: aF });
      return H + an2[vM].y - yT;
    }
    var rBot = rAt(Z.vBf), sxP = rBot * 0.8; // piernas a los lados del cuerpo (como en el dibujo), no por delante
    if (pie) [-1, 1].forEach(function (s) { topePie = ponerPie(pie, s * sxP, P['dino-dedo'] ? -rBot * 0.12 : rBot * 0.15); });
    var vS0 = Z.vBf; while (vS0 < an.length - 1 && rAt(vS0) > sxP) vS0 += 0.1;          // dónde la base del cuerpo pasa por encima de la pierna
    // la base lleva un círculo de cartón: el fondo queda casi plano (se aplasta en el dibujo)
    var yBf = yAt(Z.vBf), yE = function (y) { return y <= yBf ? y : yBf + (y - yBf) * 0.45; }, Le = yE(L);
    var yB = pie ? Math.max(rPierna * 0.3, topePie - rPierna * 1.1 - (Le - yE(yAt(vS0)))) : 0, yTop = yB + Le;
    // deditos: 2 líneas bordadas en la punta de cada pie
    var colDedo = cc.geo.q[0].c;
    var dedo = P['dino-dedo']; // v15: 3 deditos tejidos en la punta de cada pie
    if (dedo) pies.forEach(function (f) { var rD = dedo.geo.radio, Ld = dedo.geo.alto; [-1, 0, 1].forEach(function (d) { poner(dedo, [f.x + d * rD * 2.1, rD * 0.98, f.z + Ld * 0.92 - (d ? rD * 0.3 : 0)], [d * -0.12, 0.05, -1], [0, 1, 0]); }); });
    if (!dedo) pies.forEach(function (f) { [-0.3, 0.3].forEach(function (d) { var lin = []; for (var k = 0; k <= 6; k++) { var yy = -0.15 + 0.75 * k / 6, xx = d, rr = Math.min(0.97, xx * xx + yy * yy); lin.push([f.x + xx * f.r, f.oy + yy * f.r * f.aP, f.z - f.r * 0.85 * (1 - Math.sqrt(1 - rr)) + 0.02]); } salida.push({ tipo: 'curva', p: lin, w: f.r * 0.07, c: '#0d3d16', n: [0, 0, 1] }); }); });
    // cabeza un poco echada hacia adelante (el hocico va cosido aparte)
    // cabeza en óvalo (empieza en cadeneta): de lado a lado es angosta y de atrás hacia adelante larga; el mentón
    // se cierra solo al frente, así la nuca sigue derecha con la espalda y el hocico queda adelante, sobre el cuello
    var nPor = {}; g.q.forEach(function (c) { nPor[c.v] = Math.max(nPor[c.v] || 0, c.i + 1); });
    var nDe = function (v) { var k = Math.max(1, Math.min(an.length - 1, Math.round(v))); while (k > 1 && !nPor[k]) k--; return nPor[k] || 6; };
    var vDeY = function (y) { for (var k = 1; k < an.length; k++) if (an[k].y >= y) { var d = an[k].y - an[k - 1].y; return k - 1 + (d > 0 ? (y - an[k - 1].y) / d : 0); } return an.length - 1; };
    var c0 = Z.c0 || 7, rN = rAt(Z.vCf);
    var ovalo = function (v) {
      var r = Math.max(rAt(v), 1e-3), gg = v <= Z.vHf ? 1 : (v >= Z.vCf ? 0 : 1 - (v - Z.vHf) / (Z.vCf - Z.vHf)), P = 2 * Math.PI * r;
      var phi = Math.min(0.85, 2 * (c0 - 2) / nDe(v + 1)) * gg, S = phi * P / 2, d = (P - 2 * S) / Math.PI;
      return { sx: (d / 2) / r, sz: ((S + d) / 2) / r, a: (S + d) / 2 };
    };
    var aH = ovalo(Z.vHf).a, cH = aH - rN;
    var rMaxB = rAt(Z.vBf), vMi = Z.vMi || 0, rCr = vMi ? rAt(vMi - 1) : 0;
    // trompa y barriga: los aumentos van al frente, así que la nuca y la espalda siguen derechas y el frente sale (perfil en «S»)
    var cz = function (v) {
      if (vMi) { if (v < vMi - 1) return -rN + rCr; if (v < Z.vCf) return -rN + rAt(v); }
      else { if (v <= Z.vHf) return cH; if (v < Z.vCf) return -rN + ovalo(v).a; }
      return 0.65 * (Math.min(rAt(v), rMaxB) - rN);
    };
    function T(q) { var v = vDeY(q[1]), o = ovalo(v); return [q[0] * o.sx, yTop - yE(q[1]), q[2] * o.sz + cz(v)]; }
    function Rn(n) { return [n[0], -n[1], n[2]]; }
    // panza pintada encima (en el patrón es pieza aparte)
    var pz = P['dino-panza'], colP = pz ? pz.geo.q[0].c : null, colB = pz ? pz.geo.q[pz.geo.q.length - 1].c : null;
    var dimP = (pz && (pz.detalles || pz.geo.detalles || []).filter(function (d) { return d.tipo === 'panza'; })[0]) || { largo: 12, ancho: 7 };
    g.q.forEach(function (c) {
      var col = c.c;
      if (pz) { // del tamaño real de la pieza (largo × ancho del patrón), desde justo debajo del mentón
        var n = nPor[c.v], rr = Math.max(rAt(c.v - 0.5), 0.1), wP = 2 * Math.PI * rr / n, hV = Math.max(1e-3, (yAt(Z.vBf) - yAt(Z.vCf)) / Math.max(1, Z.vBf - Z.vCf));
        var aV = dimP.largo / hV / 2, vc = Z.vCf + 0.2 + aV, t = (c.v - 0.5 - vc) / aV;
        if (Math.abs(t) < 1) {
          var nBo = dimP.bordes || 1, bS = nBo * hV / wP, hw = (dimP.ancho / 2) / wP * Math.sqrt(1 - t * t), d = Math.abs((c.i + 0.5) / n - 0.5) * n, borde = Math.abs(t) > 1 - nBo * 1.05 / aV;
          col = d < hw - bS && !borde ? colP : d < hw ? colB : c.c;
        }
      }
      salida.push({ p: c.p.map(T), c: col, n: c.n ? Rn(c.n) : null, key: cc.key, v: c.v, i: c.i });
    });
    var sobre = function (v, t, sale) { var y = yAt(v), r = rAt(v) + (sale || 0), a = 2 * Math.PI * (t - 0.5); return T([r * Math.sin(a), y, r * Math.cos(a)]); };
    // hocico cosido al frente, con la sonrisa encima; ojos grandes justo arriba
    var ojo = P['dino-ojo'], blanco = ojo ? ojo.geo.q[0].c : '#ffffff', rO = ojo ? ojo.geo.radio * 0.5 : rCab * 0.3;
    var amar = P['dino-cresta'] ? P['dino-cresta'].geo.q[0].c : '#f5c518';
    var sm = []; for (var k = 0; k <= 12; k++) { var u = k / 6 - 1; sm.push(sobre(Z.vHf - 0.4 + 0.9 * (1 - u * u), 0.5 + u * 0.13, 0.04)); }
    salida.push({ tipo: 'curva', p: sm, w: rCab * 0.05, c: amar, n: [0, -0.2, 1] });
    [-1, 1].forEach(function (s) {
      // ojos al frente y juntos, como en el dibujo: el círculo blanco tejido queda plano contra la cara y el ojo café, grande, mira al frente
      var e = sobre(Z.vOjo + 0.9, 0.5 + s * 0.065, rO * 0.12);
      salida.push({ tipo: 'bola', p: [e], r: rO, c: blanco, ancho: 1, prof: 0.45, tejido: !!(ojo && tiene(ojo.geo, 'bordado')) });
      if (ojo && tiene(ojo.geo, 'bordado')) { // para bebé: el mismo círculo tejido, con la pupila en puntadas acostadas y dos puntaditas de brillo
        var otro = [-e[0], e[1], e[2]], cae = function (o, x, y) { var a = (x - o[0]) / rO, b = (y - o[1]) / rO; return o[2] + 0.45 * rO * Math.sqrt(Math.max(0, 1 - a * a - b * b)); }; // los dos círculos se montan un poco: la puntada va sobre el que quede encima
        var pun = function (y, x0, x1, w, c, alza) { var l = []; for (var k = 0; k <= 6; k++) { var x = x0 + (x1 - x0) * k / 6; var X = e[0] + rO * x, Y = e[1] + rO * y; l.push([X, Y, Math.max(cae(e, X, Y), cae(otro, X, Y)) + rO * alza]); } salida.push({ tipo: 'curva', p: l, w: rO * w, c: c, n: [0, 0, 1], fijo: true }); };
        for (var pf = 0; pf < 11; pf++) { var py = (pf + 0.5) / 11 * 2 - 1, pa = 0.6 * Math.sqrt(1 - py * py); pun(-0.05 + 0.6 * py, -s * 0.08 - pa, -s * 0.08 + pa, 0.15, '#4a2a14', 0.02); }
        [0.2, 0.32].forEach(function (y, q) { pun(y, -s * 0.2 - 0.12 + q * 0.03, -s * 0.2 + 0.12 - q * 0.03, 0.12, '#ffffff', 0.09); });
        return;
      }
      salida.push({ tipo: 'bola', p: [add(e, [-s * rO * 0.08, -rO * 0.05, rO * 0.32])], r: rO * 0.62, c: '#4a2a14', ancho: 1, prof: 0.55 });
      salida.push({ tipo: 'bola', p: [add(e, [-s * rO * 0.2, rO * 0.22, rO * 0.62])], r: rO * 0.13, c: '#ffffff', ancho: 1, prof: 0.5 });
    });
    // bordados: medialuna en cada cachete (al final de la sonrisa) y «S» verdes sobre la panza
    [-1, 1].forEach(function (s) {
      var ml = []; for (var k = 0; k <= 8; k++) { var u = k / 8, a = Math.PI * (u - 0.5); ml.push(sobre(Z.vHf - 0.6 + 1.3 * Math.sin(a), 0.5 + s * (0.155 + 0.025 * Math.cos(a)), 0.05)); }
      salida.push({ tipo: 'curva', p: ml, w: rCab * 0.06, c: amar, n: [s * 0.5, 0, 0.85] });
    });
    if (dedo) [-1, 1].forEach(function (s) { [[-0.2, 0.1], [0.35, 0.125], [-0.35, 0.145]].forEach(function (q) { // 3 pecas debajo de cada ojo
      salida.push({ tipo: 'curva', p: [sobre(Z.vHf - 1.9 + q[0], 0.5 + s * q[1], 0.05), sobre(Z.vHf - 1.6 + q[0], 0.5 + s * (q[1] + 0.004), 0.05)], w: rCab * 0.055, c: amar, n: [0, 0, 1] }); }); });
    if (pz) {
      var hVs = Math.max(1e-3, (yAt(Z.vBf) - yAt(Z.vCf)) / Math.max(1, Z.vBf - Z.vCf)), aVs = dimP.largo / hVs / 2, vcS = Z.vCf + 0.2 + aVs, verdeS = '#1f5a33';
      [[-0.55, -0.045], [-0.15, 0.05], [0.2, -0.03], [0.55, 0.045], [-0.3, 0.012], [0.38, 0.0]].forEach(function (q) {
        var v0 = vcS + q[0] * aVs, t0 = 0.5 + q[1], pts = [];
        for (var k = 0; k <= 10; k++) { var u = k / 10; pts.push(sobre(v0 - 0.8 + 1.6 * u, t0 + 0.017 * Math.sin(2 * Math.PI * u), 0.04)); }
        salida.push({ tipo: 'curva', p: pts, w: rCab * 0.05, c: verdeS, n: [0, 0, 1] });
      });
    }
    // brazos: uno en la cintura y otro levantado
    if (bra) {
      var vS = Z.vCf + 3, yS = yTop - yAt(vS), rS = rAt(vS), La = bra.geo.alto, ye = La * 0.48;
      // brazo doblado en el codo: la parte de arriba (hombro a codo) y la de abajo (codo a mano) son tramos rectos
      var doblar = function (hombro, dSup, dInf, ref) {
        var E = add(hombro, mul(dSup, La - ye)), Y1 = mul(dSup, -1), Y2 = mul(dInf, -1);
        var mk = function (Y) { var Zz = nor(sub(ref, mul(Y, dot(ref, Y)))); return { Y: Y, Z: Zz, X: crz(Y, Zz) }; }, F1 = mk(Y1), F2 = mk(Y2);
        bra.geo.q.forEach(function (c) {
          var map = function (q) { var arr = q[1] >= ye, F = arr ? F1 : F2, base = add(E, mul(F.Y, q[1] - ye)); return add(base, add(mul(F.X, q[0]), mul(F.Z, q[2]))); };
          var yc = (c.p[0][1] + c.p[2][1]) / 2, F = yc >= ye ? F1 : F2;
          salida.push({ p: c.p.map(map), c: c.c, n: c.n ? add(add(mul(F.X, c.n[0]), mul(F.Y, c.n[1])), mul(F.Z, c.n[2])) : null, key: bra.key, v: c.v, i: c.i });
        });
      };
      doblar([-rS * 0.72, yS, rS * 0.05], nor([-0.85, -0.5, -0.05]), nor([0.75, -0.25, 0.6]), [0, 0, 1]);   // mano en la cintura
      doblar([rS * 0.72, yS, rS * 0.05], nor([1, -0.05, 0.25]), nor([-0.05, 1, 0.15]), [0, 0, 1]);       // mostrando el músculo
    }
    // cola: sale de la espalda baja hacia atrás, casi tocando el piso, y se curva hacia arriba (los aumentos van juntos abajo)
    var vT = Z.vBf - 2, Lco = cola ? cola.geo.alto : 8, base = [0, yTop - yE(yAt(vT)), -rAt(vT) * 0.72], giroC = 1.1; // cosida atrás (no debajo), a media altura baja de la espalda // pegada atrás: sale de la espalda baja y sube pegadita al cuerpo
    var dirS = function (sv) { var a = -0.25 + giroC * Math.pow(sv / Lco, 1.6); return [0, Math.sin(a), -Math.cos(a)]; };
    var upS = function (sv) { var d = dirS(sv); return [0, -d[2], d[1]]; };
    var camino = []; (function () { var pnt = base.slice(), N = 40; for (var k = 0; k <= N; k++) { camino.push(pnt.slice()); var d = dirS(k * Lco / N); pnt = add(pnt, mul(d, Lco / N)); } })();
    var enCola = function (sv) { var f = Math.max(0, Math.min(40, sv / Lco * 40)), k = Math.min(39, Math.floor(f)), u = f - k; return add(mul(camino[k], 1 - u), mul(camino[k + 1], u)); };
    var tip = enCola(Lco), dirC = dirS(Lco), up = upS(Lco);
    if (cola) cola.geo.q.forEach(function (c) {
      var map = function (q) { var sv = Lco - q[1], o = enCola(sv); return add(o, add([q[0], 0, 0], mul(upS(sv), q[2]))); };
      var sm = Lco - (c.p[0][1] + c.p[2][1]) / 2, d = dirS(sm), uS = upS(sm);
      salida.push({ p: c.p.map(map), c: c.c, n: c.n ? add(add([c.n[0], 0, 0], mul(d, -c.n[1])), mul(uS, c.n[2])) : null, key: cola.key, v: c.v, i: c.i });
    });
    // cresta: grandes sobre la cabeza (de la frente a la nuca), medianos por la espalda, chicos por la cola
    // camino por el centro: de la frente (mitad de la vuelta) por la coronilla y la nuca, bajando por la espalda
    var caminoC = [];
    for (var vf = Math.max(1, Z.vOjo - 1.5); vf > 0.4; vf -= 0.2) caminoC.push({ p: sobre(vf, 0.5, 0), q: sobre(vf, 0.5, -0.4) });
    for (var vb = 0.4; vb <= Z.vBf - 1; vb += 0.2) caminoC.push({ p: sobre(vb, 0, 0), q: sobre(vb, 0, -0.4) });
    var lc = [0]; for (var ic = 1; ic < caminoC.length; ic++) lc.push(lc[ic - 1] + Math.hypot.apply(null, sub(caminoC[ic].p, caminoC[ic - 1].p)));
    var enCamino = function (s) { var k = 1; while (k < lc.length - 1 && lc[k] < s) k++; var u = (s - lc[k - 1]) / Math.max(1e-6, lc[k] - lc[k - 1]); return { p: add(mul(caminoC[k - 1].p, 1 - u), mul(caminoC[k].p, u)), n: nor(sub(caminoC[k].p, caminoC[k].q)) }; };
    var tira = P['dino-cresta'];
    if (tira) { // tira de ondas: cada punto es un tramo con su alto (pb, mpa, pa, mpa, pb, pd)
      var cam = caminoC.map(function (c) { return { p: c.p, n: nor(sub(c.p, c.q)) }; });
      if (cola) {
        var arribaC = function (s) { return add(enCola(s), mul(upS(s), rEn(cola.geo.anillos, Lco - s) * 0.97)); }, y1 = arribaC(0.8)[1], corte = cam.length;
        for (var kc = Math.round(cam.length / 3); kc < cam.length; kc++) if (cam[kc].p[1] < y1 + 0.3) { corte = kc; break; }
        cam = cam.slice(0, corte); for (var sT = 1; sT < Lco - 2.9; sT += 0.2) cam.push({ p: arribaC(sT), n: upS(sT) });
      }
      for (var pas = 0; pas < 6; pas++) cam = cam.map(function (c, k) { var a = cam[Math.max(0, k - 1)], b = cam[Math.min(cam.length - 1, k + 1)]; return { p: mul(add(add(a.p, b.p), mul(c.p, 2)), 0.25), n: nor(add(add(a.n, b.n), mul(c.n, 2))) }; });
      cam.forEach(function (c, k) { var t = nor(sub(cam[Math.min(cam.length - 1, k + 1)].p, cam[Math.max(0, k - 1)].p)); c.n = nor([0, -t[2], t[1]]); }); // hacia afuera del camino
      var lt = [0]; for (var it = 1; it < cam.length; it++) lt.push(lt[it - 1] + Math.hypot.apply(null, sub(cam[it].p, cam[it - 1].p)));
      var LT = lt[lt.length - 1], det = (tira.detalles || tira.geo.detalles || []).filter(function (d) { return d.tipo === 'cresta'; })[0], nT = det ? det.puntos : 48, hV1 = (yAt(Z.vBf) - yAt(Z.vBf - 1)) || 0.9, colT = tira.geo.q[0].c;
      salida.largoCresta = LT;
      var ALT = [1, 1.5, 2.05, 1.5, 1, 0.45], altoP = function (x) { var a = Math.floor(x - 0.5), u = x - 0.5 - a, f = function (k) { return ALT[((k % 6) + 6) % 6]; }; u = u * u * (3 - 2 * u); return x < 0.5 ? 0.7 : (f(a) * (1 - u) + f(a + 1) * u); };
      var anT = function (x) {
        var s = LT * x / nT, k = 1; while (k < lt.length - 1 && lt[k] < s) k++; var u = (s - lt[k - 1]) / Math.max(1e-6, lt[k] - lt[k - 1]);
        var p = add(mul(cam[k - 1].p, 1 - u), mul(cam[k].p, u)), n = nor(add(mul(cam[k - 1].n, 1 - u), mul(cam[k].n, u))), H = altoP(x) * hV1 + 0.35, o = add(p, mul(n, H / 2 - 0.35)), r = [];
        for (var i = 0; i < 12; i++) { var a = 2 * Math.PI * i / 12; r.push({ p: add(o, add([0.36 * Math.sin(a), 0, 0], mul(n, H / 2 * Math.cos(a)))), n: nor(add([Math.sin(a), 0, 0], mul(n, 0.3 * Math.cos(a)))) }); }
        return r;
      };
      for (var x2 = 0; x2 < nT * 2; x2++) { var r0 = anT(x2 / 2), r1 = anT((x2 + 1) / 2); for (var i2 = 0; i2 < 12; i2++) { var j2 = (i2 + 1) % 12; salida.push({ p: [r0[i2].p, r0[j2].p, r1[j2].p, r1[i2].p], c: colT, n: r0[i2].n, key: 'cresta', v: x2 + 1, i: i2 }); } }
    }
    if (cola) {
      // espiga (21-dic): 7 hojitas tejidas, planas; la larga en la punta y 3 pares bajando, inclinadas hacia la punta, como en el diseño
      var hq = P['dino-hoja'];
      if (hq) {
        var hcol = hq.geo.q[0].c, wH = 0.5, sd = nor(crz(dirC, up));
        var hojaDe = function (cu) { return cuadritos({ anchoPunto: wH, altoVuelta: wH, pieza: { forma: null, cerrada: true }, resumen: { plana: false, cerrada: true },
          vueltas: cu.map(function (n, k) { var c = []; for (var t = 0; t < n; t++) c.push('C'); return { v: k + 1, n: n, col: c }; }) }, function () { return hcol; }); };
        var hL = hojaDe([6, 10, 14, 16, 16, 16, 16, 14, 12, 10, 8, 6]), hC = hojaDe([6, 10, 14, 16, 16, 16, 16, 16, 14, 12, 10, 8, 6]);
        var ponerHoja = function (g, base, eje) {
          var Y = nor(eje), Zr = nor(sub(sd, mul(Y, dot(sd, Y)))), X = crz(Y, Zr);
          var T = function (p) { return add(base, add(add(mul(X, p[0]), mul(Y, p[1])), mul(Zr, p[2] * 0.38))); };
          var R = function (v) { return add(add(mul(X, v[0]), mul(Y, v[1])), mul(Zr, v[2])); };
          g.q.forEach(function (c) { salida.push({ p: c.p.map(T), c: c.c, n: c.n ? R(c.n) : null, key: 'hoja', v: c.v, i: c.i }); });
        };
        // la espiga sube derecha desde la punta de la cola (en el diseño queda casi vertical)
        var E = nor(add(mul(dirC, 0.35), [0, 1, 0])), Sv = nor(crz(sd, E)), b0 = add(tip, mul(dirC, -0.4));
        [2.6, 1.5, 0.5].forEach(function (sp, kp) { // cosidas sobre la punta de la cola, no en el aire
          var bT = enCola(Lco - sp), rT2 = rEn(cola.geo.anillos, sp) * 0.75;
          [1, -1].forEach(function (lado) { ponerHoja(hL, add(bT, mul(Sv, lado * rT2)), add(mul(E, 0.8), mul(Sv, lado * (0.62 - kp * 0.06)))); });
        });
        ponerHoja(hC, b0, E);
      }
    }
    return salida;
  }
  function juntar(armados) {
    if (armados.length === 1) return armados[0];
    var n = armados.length, giro = 14 * G, sep = 0.8, salida = [];
    var cajas = armados.map(function (a, k) {
      var ang = n === 2 ? (k === 0 ? giro : -giro) : 0, c = Math.cos(ang), s = Math.sin(ang), mn = 1e9, mx = -1e9, zc = 0, cnt = 0;
      var rot = function (p) { return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; };
      a.forEach(function (f) { f.p.forEach(function (p) { var q = rot(p); if (q[0] < mn) mn = q[0]; if (q[0] > mx) mx = q[0]; zc += q[2]; cnt++; }); });
      return { rot: rot, mn: mn, mx: mx, zc: cnt ? zc / cnt : 0 };
    });
    var total = cajas.reduce(function (t, b) { return t + (b.mx - b.mn); }, 0) + sep * (n - 1), x = -total / 2;
    armados.forEach(function (a, k) {
      var b = cajas[k], dx = x - b.mn, dz = -b.zc; x += (b.mx - b.mn) + sep;
      a.forEach(function (f) {
        var g = Object.assign({}, f, { p: f.p.map(function (p) { var q = b.rot(p); return [q[0] + dx, q[1], q[2] + dz]; }), key: f.key != null ? 'f' + k + ':' + f.key : f.key });
        if (f.n) g.n = b.rot(f.n);
        salida.push(g);
      });
    });
    return salida;
  }
  // Lo que se resalta al tocar un punto: los cuadritos de su misma vuelta que están seguidos en la lista (así un par de patas no se marca doble)
  // y cuántos puntos distintos dibuja esa vuelta. h = { key, v, i, q: lugar en la lista }; null si la lista ya es otra.
  function deVuelta(caras, h) {
    var es = function (c) { return c && !c.tipo && c.key === h.key && c.v === h.v; }, a = h.q, b = h.q, ya = {}, n = 0; if (!es(caras[a]) || caras[a].i !== h.i) return null;
    while (es(caras[a - 1])) a--; while (es(caras[b + 1])) b++;
    for (var k = a; k <= b; k++) if (!ya[caras[k].i]) { ya[caras[k].i] = 1; n++; }
    return { desde: a, hasta: b, puntos: n };
  }
  var MARCA = ['#E3227A', '#1F5FD0']; // rosado; azul si el tejido es rosado o rojo
  function colorMarca(hex) { var c = rgb(hex); return c[0] > 150 && c[0] - c[1] > 45 && c[2] > c[1] - 20 ? MARCA[1] : MARCA[0]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }

  function hallado(caras, h) { var d = deVuelta(caras, h); h.puntos = d ? d.puntos : 0; return h; }
  // Un toque: el dedo baja y sube casi en el mismo sitio. Arrastrar gira y no cuenta; con dos dedos tampoco.
  function toque(canvas, alTocar) {
    var de = null;
    canvas.addEventListener('pointerdown', function (e) { de = e.isPrimary === false || e.button > 0 ? null : { x: e.clientX, y: e.clientY }; });
    canvas.addEventListener('pointermove', function (e) { if (de && Math.hypot(e.clientX - de.x, e.clientY - de.y) > 8) de = null; });
    canvas.addEventListener('pointercancel', function () { de = null; });
    canvas.addEventListener('pointerup', function (e) { if (de) { de = null; alTocar(e); } });
  }
  function crear(canvas) {
    var ctx = canvas.getContext('2d'), caras = [], centro = [0, 0, 0], radio = 1, piso = 0, ancho = 1;
    var yaw = -0.3, pitch = 0.2, zoom = 1, girando = false, ult = 0, arrastre = null, enfocado = false, antesDe = null;
    function preparar(lista) {
      caras = lista; hil = null; simb = null; foco = 0; centro0 = null; var mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
      caras.forEach(function (c) { c.p.forEach(function (p) { for (var k = 0; k < 3; k++) { if (p[k] < mn[k]) mn[k] = p[k]; if (p[k] > mx[k]) mx[k] = p[k]; } }); c.rgb = rgb(c.c); });
      antesDe = null; if (api.quieto && enfocado) { dibujar(); return; } enfocado = true; // quieto: la cámara no se corre mientras se mueven piezas
      centro = [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2];
      piso = mn[1]; ancho = Math.max(mx[0] - mn[0], mx[2] - mn[2]);
      radio = Math.max(1, Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / 2);
      dibujar();
    }
    var pausa = false;
    function dibujar() {
      if (pausa) return;
      var dpr = Math.min(2, window.devicePixelRatio || 1), W = canvas.clientWidth, H = canvas.clientHeight;
      if (!W || !H) return;
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
      var t0 = performance.now();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      var esc = zoom * Math.min(W, H) * 0.46 / (foco || radio), dist = radio * 4;
      // sombra suave en el piso, debajo del muñeco
      (function () {
        var y = piso - centro[1], y2 = y * cp, z2 = y * sp, f = dist / (dist - z2), sx = W / 2, sy2 = H / 2 - y2 * esc * f;
        var rx = ancho * 0.62 * esc * f, ry = Math.max(4, rx * Math.abs(sp) * 0.9 + rx * 0.12);
        var g = ctx.createRadialGradient(sx, sy2, 0, sx, sy2, rx);
        g.addColorStop(0, 'rgba(60,20,40,.28)'); g.addColorStop(0.6, 'rgba(60,20,40,.12)'); g.addColorStop(1, 'rgba(60,20,40,0)');
        ctx.save(); ctx.translate(sx, sy2); ctx.scale(1, ry / rx); ctx.translate(-sx, -sy2);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy2, rx, 0, TAU); ctx.fill(); ctx.restore();
      })();
      var L = [0.45, 0.6, 0.66], vis = [];
      for (var i = 0; i < caras.length; i++) {
        var c = caras[i], pr = [];
        for (var k = 0; k < c.p.length; k++) {
          var x = c.p[k][0] - centro[0], y = c.p[k][1] - centro[1], z = c.p[k][2] - centro[2];
          var x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
          var y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
          var f = dist / (dist - z2);
          pr.push([W / 2 + x1 * esc * f, H / 2 - y2 * esc * f, z2]);
        }
        if (c.tipo === 'rubor' || c.tipo === 'curva') { // bordado: solo si mira hacia la cámara
          var bn = c.n, bnz = -bn[0] * sy * cp + bn[2] * cy * cp + bn[1] * sp, bl = Math.hypot(bn[0], bn[1], bn[2]) || 1;
          if (!c.sombra && bnz / bl < 0.15) continue;
          if (c.tipo === 'curva' && pr.length > 2) { // cada tramo con su profundidad (si no, el tejido lo tapa)
            for (var sg = 0; sg < pr.length - 1; sg++) vis.push({ tipo: 'curva', pr: [pr[sg], pr[sg + 1]], z: (pr[sg][2] + pr[sg + 1][2]) / 2 + 0.04, c: c.rgb, sombra: c.sombra, w: c.w ? Math.max(1, c.w * esc) : 0 });
            continue;
          }
          var zb = 0; pr.forEach(function (q) { zb += q[2]; }); zb = zb / pr.length + 0.04;
          vis.push({ tipo: c.tipo, pr: pr, z: zb, c: c.rgb, sombra: c.sombra, s: c.solido, r: c.r ? c.r * esc * dist / (dist - pr[0][2]) : 0, w: c.w ? Math.max(1, c.w * esc) : 0, cara: bnz / bl });
          continue;
        }
        if (c.tipo) { // ojo, nariz o uñita: se ordena junto con los puntos por su profundidad
          var zz = 0; pr.forEach(function (q) { zz += q[2]; }); zz = zz / pr.length + (c.tipo === 'bola' ? c.r * 0.6 : 0.05);
          vis.push({ tipo: c.tipo, pr: pr, z: zz, c: c.rgb, r: c.r ? c.r * esc * dist / (dist - pr[0][2]) : 0, ancho: c.ancho, w: c.w ? Math.max(0.8, c.w * esc) : 0 });
          continue;
        }
        // se pintan todas las caras de atrás hacia adelante (sirve también para piezas abiertas y en espejo)
        var n = c.n || cross(sub(c.p[2], c.p[0]), sub(c.p[3], c.p[1])), ln = Math.hypot(n[0], n[1], n[2]) || 1;
        // normal girada igual que la cámara
        var nx = n[0] * cy + n[2] * sy, nz1 = -n[0] * sy + n[2] * cy, ny = n[1] * cp - nz1 * sp, nz = n[1] * sp + nz1 * cp;
        if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; } // la cara que se ve mira a la cámara
        // luz más natural: luz de arriba y de frente, cielo que aclara lo que mira arriba,
        // lo que mira al piso queda más oscuro, y cada punto con una leve diferencia de tono (hilo real)
        var arriba = (c.n ? c.n[1] : n[1]) / ln; if (nz === 0) arriba = 0;
        var dif = Math.max(0, (nx * L[0] + ny * L[1] + nz * L[2]) / ln);
        var hemi = 0.3 + 0.14 * (arriba + 1) / 2;
        var borde = Math.pow(1 - Math.min(1, nz / ln), 3) * 0.12; // contorno con un poco de luz por detrás
        var ruido = c.v != null ? (((c.v * 73856093) ^ (c.i * 19349663)) % 1000) / 1000 : 0.5;
        var luz = (hemi + 0.58 * dif + borde) * (0.96 + 0.08 * ruido);
        vis.push({ pr: pr, z: (pr[0][2] + pr[1][2] + pr[2][2] + pr[3][2]) / 4, c: c.rgb, l: luz, key: c.key, v: c.v, i: c.i, m: c.m, q: i });
      }
      if (hil) { var PT = api.pantalla(), junto = function (a, b, g, col, dz) { a = PT(a); b = PT(b); vis.push({ tipo: 'hilvan', pr: [a, b], z: (a[2] + b[2]) / 2 + dz, w: g, col: col }); }; // costuras
        hil.puntadas.forEach(function (x) { junto(x[0], x[1], 3.4, hil.color, 0.16); }); hil.hebras.forEach(function (x) { junto(x[0], x[1], 1.6, hil.color, 0.3); }); hil.pines.forEach(function (x) { var a = PT(x.p); vis.push({ tipo: 'alfiler', pr: [a], z: a[2] + 0.8, t: x.t, col: hil.color }); }); }
      if (simb) { var PS = api.pantalla(); simb.forEach(function (x) { // símbolos de los puntos (simbolos.js): solo los que miran hacia acá
        var a = PS(x.p), n = x.n, f = n ? (-n[0] * sy + n[2] * cy) * cp + n[1] * sp : 1, t = x.t * esc * dist / (dist - a[2]); if (f < 0.2) return; vis.push({ tipo: 'simbolo', pr: [a], z: a[2] + 0.45, s: x.s, col: x.c, t: Math.min(36, Math.max(t, Math.min(x.min, t * 2.2))), a: (x.suave ? 0.5 : 1) * Math.min(1, (f - 0.2) / 0.22) }); }); }
      vis.sort(function (a, b) { return a.z - b.z; });
      dibujados = vis;
      ctx.lineJoin = 'round'; ctx.lineWidth = 0.7;
      var tejido = api.tejido && !rapido, elDe = null;
      for (var j = 0; j < vis.length; j++) {
        var v = vis[j];
        if (v.tipo === 'bola') { bola(v); continue; }
        if (v.tipo === 'hilvan') { ctx.lineCap = 'round'; [['#fff', v.w + 2.4], [v.col, v.w]].forEach(function (e) { ctx.strokeStyle = e[0]; ctx.lineWidth = e[1]; ctx.beginPath(); ctx.moveTo(v.pr[0][0], v.pr[0][1]); ctx.lineTo(v.pr[1][0], v.pr[1][1]); ctx.stroke(); }); ctx.lineWidth = 0.7; continue; }
        if (v.tipo === 'alfiler') { ctx.beginPath(); ctx.arc(v.pr[0][0], v.pr[0][1], 11, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.beginPath(); ctx.arc(v.pr[0][0], v.pr[0][1], 9.4, 0, TAU); ctx.fillStyle = v.col; ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '700 13px "Hanken Grotesk",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(v.t, v.pr[0][0], v.pr[0][1] + 0.5); continue; }
        if (v.tipo === 'simbolo') { ctx.save(); ctx.globalAlpha = v.a; ctx.translate(v.pr[0][0] - v.t / 2, v.pr[0][1] - v.t / 2); ctx.scale(v.t / 100, v.t / 100); raiz.LRSimbolos.traza(ctx, v.s, v.col, '#fff'); ctx.restore(); continue; }
        if (v.tipo === 'rubor') { rubor(v); continue; }
        if (v.tipo === 'curva') { ctx.strokeStyle = v.sombra ? 'rgba(35,18,8,.5)' : tono(v.c, 1, 1); ctx.lineWidth = v.w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); v.pr.forEach(function (q, k) { if (k) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.stroke(); ctx.lineWidth = 0.7; continue; }
        if (v.tipo === 'linea') { ctx.strokeStyle = tono(v.c, 1, 1); ctx.lineWidth = v.w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(v.pr[0][0], v.pr[0][1]); ctx.lineTo(v.pr[1][0], v.pr[1][1]); ctx.stroke(); ctx.lineWidth = 0.7; continue; }
        if (!tejido) {
          var col = tono(v.c, v.l, 1);
          ctx.fillStyle = col; ctx.strokeStyle = col; ctx.beginPath();
          ctx.moveTo(v.pr[0][0], v.pr[0][1]); ctx.lineTo(v.pr[1][0], v.pr[1][1]); ctx.lineTo(v.pr[2][0], v.pr[2][1]); ctx.lineTo(v.pr[3][0], v.pr[3][1]);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        } else puntoBajo(v);
        if (sel && v.q >= sel.desde && v.q <= sel.hasta) { ctx.strokeStyle = sel.color; ctx.lineWidth = 2; [[0, 1], [3, 2]].forEach(function (e) { ctx.beginPath(); ctx.moveTo(v.pr[e[0]][0], v.pr[e[0]][1]); ctx.lineTo(v.pr[e[1]][0], v.pr[e[1]][1]); ctx.stroke(); }); ctx.lineWidth = 0.7; if (v.q === sel.q) elDe = v.pr; }
      }
      if (elDe) { ctx.beginPath(); elDe.forEach(function (q, k) { if (k) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath(); ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = sel.color; ctx.stroke(); ctx.lineWidth = 0.7; }
      if (tejido) api.costo = performance.now() - t0;
    }
    // Cachete rosado: mancha suave que se desvanece en los bordes.
    function rubor(v) {
      var x = v.pr[0][0], y = v.pr[0][1], r = Math.max(2, v.r), a = 0.75 * Math.min(1, v.cara * 1.5);
      if (v.s) { ctx.fillStyle = 'rgb(' + v.c.join(',') + ')'; ctx.beginPath(); ctx.ellipse(x, y, r * Math.max(0.3, v.cara), r, 0, 0, TAU); ctx.fill(); return; } // disco tejido
      ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.62);
      var g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, 'rgba(' + v.c[0] + ',' + v.c[1] + ',' + v.c[2] + ',' + a + ')'); g.addColorStop(1, 'rgba(' + v.c[0] + ',' + v.c[1] + ',' + v.c[2] + ',0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.restore();
    }
    // Ojo o nariz de seguridad: bola oscura y brillante, con un reflejo de luz.
    function bola(v) {
      var x = v.pr[0][0], y = v.pr[0][1], r = Math.max(1.5, v.r), ax = v.ancho || 1;
      ctx.save(); ctx.translate(x, y); ctx.scale(ax, 1);
      var g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
      g.addColorStop(0, 'rgb(' + Math.min(255, v.c[0] + 90) + ',' + Math.min(255, v.c[1] + 90) + ',' + Math.min(255, v.c[2] + 90) + ')');
      g.addColorStop(0.45, tono(v.c, 1, 1)); g.addColorStop(1, 'rgb(0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(-r * 0.35, -r * 0.38, r * 0.2, 0, TAU); ctx.fill();
      ctx.restore();
    }
    // En hilos oscuros se suma un poco de luz a las patitas para que se vea el tejido.
    function tonoHilo(c, l, k, extra) {
      var lum = (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255, sube = (1 - lum) * (1 - lum) * extra * l;
      return 'rgb(' + Math.min(255, Math.round((c[0] + 12) * l * k + sube)) + ',' + Math.min(255, Math.round((c[1] + 12) * l * k + sube)) + ',' + Math.min(255, Math.round((c[2] + 12) * l * k + sube)) + ')';
    }
    function tono(c, l, k) { return 'rgb(' + Math.min(255, Math.round((c[0] + 12) * l * k)) + ',' + Math.min(255, Math.round((c[1] + 12) * l * k)) + ',' + Math.min(255, Math.round((c[2] + 12) * l * k)) + ')'; }
    // Un punto bajo visto de frente: dos «patitas» que forman una V, con sombra entre punto y punto.
    var PATA = [[0.52, 0.0], [0.27, 0.1], [0.02, 0.5], [0.0, 0.98], [0.2, 1.06], [0.42, 0.86], [0.56, 0.38]];
    var BRILLO = [[0.44, 0.16], [0.14, 0.82]];
    function puntoBajo(v) {
      var p = v.pr;
      function P(u, w) { // u: de izquierda a derecha, w: de abajo hacia arriba
        u = u + 0.12 * (w - 0.5); // los puntos en espiral se inclinan un poquito, como en el tejido real
        var ax = p[0][0] + (p[1][0] - p[0][0]) * u, ay = p[0][1] + (p[1][1] - p[0][1]) * u;
        var bx = p[3][0] + (p[2][0] - p[3][0]) * u, by = p[3][1] + (p[2][1] - p[3][1]) * u;
        return [ax + (bx - ax) * w, ay + (by - ay) * w];
      }
      var fondo = tonoHilo(v.c, v.l, 0.62, 0);
      ctx.fillStyle = fondo; ctx.strokeStyle = fondo; ctx.beginPath();
      ctx.moveTo(p[0][0], p[0][1]); ctx.lineTo(p[1][0], p[1][1]); ctx.lineTo(p[2][0], p[2][1]); ctx.lineTo(p[3][0], p[3][1]);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      var tam = Math.abs(p[2][0] - p[0][0]) + Math.abs(p[2][1] - p[0][1]);
      if (tam < 2.5) return; // muy chiquito: basta la sombra
      if (v.m && v.m.r && !v.m.atras) { bulto(v, P, tam); return; }
      if (v.m && (v.m.e || v.m.alza)) { if (especial(v, P, tam)) return; }
      ctx.fillStyle = tonoHilo(v.c, v.l, 1.04, 62); ctx.strokeStyle = tonoHilo(v.c, v.l, 0.8, 20); ctx.lineWidth = Math.min(0.8, tam / 14);
      [0, 1].forEach(function (lado) {
        ctx.beginPath();
        PATA.forEach(function (q, k) {
          var pt = P(lado ? 1 - q[0] : q[0], q[1]);
          if (k === 0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]);
        });
        ctx.closePath(); ctx.fill(); if (tam > 6) ctx.stroke();
        if (tam > 9) { // brillo del hilo a lo largo de la patita
          var a1 = P(lado ? 1 - BRILLO[0][0] : BRILLO[0][0], BRILLO[0][1]), a2 = P(lado ? 1 - BRILLO[1][0] : BRILLO[1][0], BRILLO[1][1]);
          ctx.save(); ctx.strokeStyle = tonoHilo(v.c, v.l, 1.22, 110); ctx.globalAlpha = 0.55; ctx.lineWidth = Math.max(0.6, tam / 18);
          ctx.beginPath(); ctx.moveTo(a1[0], a1[1]); ctx.lineTo(a2[0], a2[1]); ctx.stroke(); ctx.restore();
          ctx.strokeStyle = tonoHilo(v.c, v.l, 0.8, 20);
        }
      });
      if (v.m && v.m.fuera) { // hebra libre de la vuelta de abajo
        var r0 = P(0.02, 0.08), r1 = P(0.98, 0.08), cr = rgb(v.m.raya); ctx.lineCap = 'round';
        ctx.strokeStyle = tonoHilo(cr, v.l, 0.6, 0); ctx.lineWidth = Math.max(1.2, tam * 0.16); ctx.beginPath(); ctx.moveTo(r0[0], r0[1]); ctx.lineTo(r1[0], r1[1]); ctx.stroke();
        ctx.strokeStyle = tonoHilo(cr, v.l, 1.15, 90); ctx.lineWidth = Math.max(0.8, tam * 0.1); ctx.beginPath(); ctx.moveTo(r0[0], r0[1]); ctx.lineTo(r1[0], r1[1]); ctx.stroke();
      }
    }
    // Cruzado, calado y relieve en el dibujo liviano. Devuelve true si ya dibujó todo el punto.
    function especial(v, P0, tam) {
      var P = v.m.cabeza ? function (u, w) { return P0(u, 1 - w); } : P0;
      function palo(a, b, g, k) { a = P(a[0], a[1]); b = P(b[0], b[1]); ctx.lineCap = 'round'; ctx.strokeStyle = tonoHilo(v.c, v.l, 0.6 * k, 0); ctx.lineWidth = Math.max(1.2, tam * g); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.strokeStyle = tonoHilo(v.c, v.l, 1.1 * k, 70); ctx.lineWidth = Math.max(0.8, tam * g * 0.72); ctx.stroke(); ctx.lineWidth = 0.7; }
      if (v.m.e === 'hueco') { var h = [P(0.06, 0.08), P(0.94, 0.08), P(0.94, 0.74), P(0.06, 0.74)]; ctx.fillStyle = tonoHilo(v.c, v.l, 0.3, 0); ctx.beginPath(); h.forEach(function (x, i) { if (i) ctx.lineTo(x[0], x[1]); else ctx.moveTo(x[0], x[1]); }); ctx.fill(); palo([0.02, 0.88], [0.98, 0.88], 0.13, 1); return true; }
      if (v.m.e === 'cruz') { var d = v.m.j ? -1 : 1; palo([0.5 - d * 0.3, 0.04], [0.5 + d * 0.62, 0.9], 0.15, v.m.j ? 1 : 0.85); palo([0.05, 0.94], [0.95, 0.94], 0.1, 1); return true; }
      if (v.m.e === 'cang') { palo([0.1, 0.2], [0.9, 0.8], 0.2, 1.05); return true; }
      if (v.m.alza > 0) { palo([0.5, -0.12], [0.5, 1.02], 0.28, 1.12); return true; }
      if (v.m.alza < 0) { palo([0.5, 0.05], [0.5, 0.75], 0.16, 0.78); palo([0.05, 0.92], [0.95, 0.92], 0.11, 1); return true; }
      return false;
    }
    // Piña, puff o popcorn: una bolita con las hebras marcadas, más grande que el punto
    function bulto(v, P, tam) {
      var a = P(0.5, 0.5), b = P(1, 0.5), d = P(0.5, 1), rx = Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.3, ry = Math.hypot(d[0] - a[0], d[1] - a[1]) * 1.3, gi = Math.atan2(b[1] - a[1], b[0] - a[0]), n = v.m.r === 'puff' ? 3 : 5; rx = Math.max(rx, ry * 0.75); ry = Math.max(ry, rx * 0.75); // de lado también es una bolita
      ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(gi); ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fillStyle = tonoHilo(v.c, v.l, 1.08, 62); ctx.fill(); ctx.strokeStyle = tonoHilo(v.c, v.l, 0.6, 0); ctx.lineWidth = Math.max(0.6, tam / 20); ctx.stroke();
      if (tam > 6) for (var k = 1; k < n; k++) { ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(rx * (2 * k / n - 1)) || 0.1, ry * 0.92, 0, k * 2 < n ? Math.PI / 2 : -Math.PI / 2, k * 2 < n ? Math.PI * 1.5 : Math.PI / 2); ctx.strokeStyle = tonoHilo(v.c, v.l, 0.78, 10); ctx.stroke(); }
      ctx.restore(); ctx.lineWidth = 0.7;
    }
    var rapido = false, tLento = null, dibujados = [], sel = null, hil = null, simb = null, foco = 0, centro0 = null;
    // ¿Qué punto quedó bajo el dedo? (el de más adelante que contenga el punto tocado)
    function dentro(px, py, pr) {
      var s = 0;
      for (var k = 0; k < 4; k++) { var a = pr[k], b = pr[(k + 1) % 4], c = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]); if (c !== 0) { if (s && Math.sign(c) !== s) return false; s = Math.sign(c); } }
      return s !== 0; // un cuadrito sin tamaño (relleno, o lo que falta en la película) no se puede tocar
    }
    function tocado(e) {
      var rc = canvas.getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top;
      for (var j = dibujados.length - 1; j >= 0; j--) { var d = dibujados[j]; if (!d.tipo && d.key != null && dentro(x, y, d.pr)) return { key: d.key, v: d.v, i: d.i }; }
      return null;
    }
    function puntoEn(e) { // como tocado, pero un ojo tapa lo que hay detrás
      var rc = canvas.getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top;
      for (var j = dibujados.length - 1; j >= 0; j--) { var d = dibujados[j]; if (d.tipo === 'bola' && Math.hypot(x - d.pr[0][0], y - d.pr[0][1]) < d.r) return null; if (!d.tipo && dentro(x, y, d.pr)) return d.key == null ? null : hallado(caras, { key: d.key, v: d.v, i: d.i, q: d.q }); }
      return null;
    }
    function moviendo() { rapido = true; clearTimeout(tLento); tLento = setTimeout(function () { rapido = false; dibujar(); }, 180); }
    function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
    function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    function bucle(t) {
      if (!girando) return;
      if (ult) yaw += (t - ult) * 0.0006;
      ult = t; if (api.costo > 45) moviendo(); dibujar(); requestAnimationFrame(bucle);
    }
    var pintando = false;
    canvas.addEventListener('pointerdown', function (e) {
      canvas.setPointerCapture(e.pointerId); api.girar(false);
      if (api.pincel) { pintando = true; var h = tocado(e); if (h) api.pincel(h); return; }
      arrastre = [e.clientX, e.clientY];
    });
    toque(canvas, function (e) { if (!api.pincel && api.alTocar) api.alTocar(puntoEn(e)); });
    canvas.addEventListener('pointermove', function (e) {
      if (pintando && api.pincel) { var h = tocado(e); if (h) api.pincel(h); return; }
      if (!arrastre) return;
      yaw += (e.clientX - arrastre[0]) * 0.01; pitch = Math.max(-1.3, Math.min(1.3, pitch + (e.clientY - arrastre[1]) * 0.01));
      arrastre = [e.clientX, e.clientY]; moviendo(); dibujar();
    });
    ['pointerup', 'pointercancel'].forEach(function (ev) { canvas.addEventListener(ev, function () { arrastre = null; pintando = false; if (api.alSoltar) api.alSoltar(); }); });
    var ro = new ResizeObserver(function () { dibujar(); }); ro.observe(canvas);
    var api = {
      tejido: true, costo: 0, pincel: null, alSoltar: null, alTocar: null, quieto: false,
      caras: function () { return antesDe || caras; },
      pantalla: function () { // de un punto del muñeco a su lugar en el lienzo: [x, y, qué tan cerca está]
        var W = canvas.clientWidth, H = canvas.clientHeight, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), esc = zoom * Math.min(W, H) * 0.46 / (foco || radio), dist = radio * 4;
        return function (p) { var x = p[0] - centro[0], y = p[1] - centro[1], z = p[2] - centro[2], x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp, f = dist / (dist - z2); return [W / 2 + x1 * esc * f, H / 2 - y2 * esc * f, z2]; };
      },
      // Mientras se arrastra: mueve[pieza][copia] = { R, t }; elegida: la pieza que se aclara. No vuelve a armar el muñeco.
      previa: function (mueve, elegida) {
        antesDe = antesDe || caras; mueve = mueve || {};
        caras = antesDe.map(function (c) {
          var T = mueve[c.de] && mueve[c.de][c.lado], o = c; if (!T && c.de !== elegida) return c; o = Object.assign({}, c);
          if (T) { o.p = c.p.map(function (q) { return RIG.pasa(T, q); }); if (c.n) o.n = RIG.por(T.R, c.n); }
          if (c.de === elegida && !c.tipo) o.rgb = [c.rgb[0] * 0.62 + 97, c.rgb[1] * 0.62 + 30, c.rgb[2] * 0.62 + 57]; return o;
        }); moviendo(); dibujar();
      },
      marcar: function (h) { var d = h && deVuelta(caras, h); sel = d ? { q: h.q, desde: d.desde, hasta: d.hasta, color: colorMarca(caras[h.q].c) } : null; dibujar(); },
      deUna: function (f) { pausa = true; try { f(); } finally { pausa = false; dibujar(); } }, // varios cambios y un solo dibujo
      enfocar: function (h) { centro0 = centro0 || centro; centro = h ? h.c : centro0; foco = h ? h.r : 0; dibujar(); }, // acerca la cámara a un sitio: { c, r }; null vuelve a todo el muñeco
      hilvan: function (h) { hil = h || null; dibujar(); }, // costuras (costura.js): { color, puntadas: [[a, b]], hebras: [[a, b]], pines: [{ p, t }] }; null las quita
      simbolos: function (l) { simb = l && l.length ? l : null; dibujar(); }, // lista de simbolos.js (lugares); null los quita
      mostrar: function (piezas) { preparar(armar(piezas)); },
      // Parejas: varios muñecos en una sola escena, uno al lado del otro y un poquito girados hacia el centro.
      mostrarVarios: function (grupos) { preparar(juntar(grupos.map(armar))); },
      zoom: function (f) { zoom = Math.max(0.4, Math.min(6, zoom * f)); dibujar(); },
      verTejido: function (si) { api.tejido = si; dibujar(); },
      girar: function (si) { girando = si; ult = 0; if (si) requestAnimationFrame(bucle); return girando; },
      estaGirando: function () { return girando; },
      vista: function (y, p) { yaw = y; pitch = p; dibujar(); }
    };
    return api;
  }

  var exp = { crear: crear, cuadritos: cuadritos, armar: armar, juntar: juntar, deVuelta: deVuelta, hallado: hallado, colorMarca: colorMarca, toque: toque, rigido: RIG };
  if (typeof module !== 'undefined' && module.exports) module.exports = exp; else raiz.LRVisor3D = exp;
})(this);
