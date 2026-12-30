/* Agrandar o achicar un patrón escrito (30-dic-2026, pedido de Jennifer). Funciones puras; la pantalla está en index.html («Hacerlo más grande o más pequeño»).
   La forma se conserva: cada pieza cambia igual a lo ancho (puntos) y a lo alto (vueltas), y las vueltas nuevas se cuentan otra vez.
   window.LREscala: pieza(w, s, op) -> { filas, mapa(v), avisos } con w = { filas: [{ops, col, cad, resto, heb}], cerrada, ida } y s = cuántas veces más grande.
     El comienzo en anillo mágico y el cierre conservan sus aumentos y disminuciones por vuelta: lo que cambia es cuántas vueltas duran.
   diseno(piezas, extra, s) -> todo el muñeco: también ojos, sitios de costura, mechones, piezas movidas y el texto del armado. */
(function (raiz) {
  'use strict';
  var M = raiz.LRMotor || (typeof require !== 'undefined' ? require('./motor.js') : null);
  var OJOS = [3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20, 22, 24]; // tamaños que se consiguen, en mm
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function lim(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function entra(o) { return o === 'dism3' ? 3 : o === 'cruz' || o.indexOf('dism') === 0 ? 2 : o === 'cad' ? 0 : 1; }
  function salen(ops) { return suma(ops, M.sale); }
  function suma(l, f) { return l.reduce(function (s, x) { return s + f(x); }, 0); }
  var SOBRE = /^(pina|puff|popcorn)\d?$|^(picot|cang|hueco)$/; // entra uno y sale uno: van encima de la vuelta corriente
  function base(o) { return SOBRE.test(o) ? 'pb' : o.replace(/^(?:aum|dism)\d?-/, '').replace(/^(?:aum|dism)\d?$/, 'pb'); }
  function crece(o) { var m = /^aum(\d?)/.exec(o); return m ? (+m[1] || 2) - 1 : 0; }
  function mengua(o) { return o === 'dism3' ? 2 : o.indexOf('dism') === 0 ? 1 : 0; }
  // Vueltas que no se pueden repartir punto por punto: saltos, cadenas en la mitad, cruzados, abanicos o puntos que quedan sin tejer
  function rara(f) { return !!f.resto || f.ops.some(function (o) { return o === 'salta' || o === 'cad' || o === 'cruz' || crece(o) > 2; }); }

  // Una lectura de la vuelta: dónde crece, dónde mengua, dónde van las piñas, y qué punto y qué hebra lleva cada lugar
  function mira(f, prev, ida) {
    var i = 0, r = { a: [], d: [], s: [], b: [], h: [], prev: prev, tres: false };
    f.ops.forEach(function (o, k) {
      var u = entra(o), p = ida ? i / Math.max(1, prev - u) : (i + u / 2) / Math.max(1, prev), c = crece(o), m = mengua(o), h = f.heb && f.heb[k] || '';
      if (c > 1) r.tres = true; while (c--) r.a.push(p); while (m-- > 0) r.d.push(p);
      if (SOBRE.test(o)) r.s.push({ p: p, o: o }); for (var j = 0; j < u; j++) { r.b.push(base(o)); r.h.push(h); } i += u;
    });
    return r;
  }
  function parejos(p) { // ¿van repartidos por toda la vuelta?
    if (p.length < 2) return false; var g = p.map(function (x, i) { return i ? x - p[i - 1] : x + 1 - p[p.length - 1]; });
    return Math.max.apply(null, g) <= Math.min.apply(null, g) * 1.35 + 0.045;
  }
  // q lugares con el mismo reparto que p (puede ser otro número): los del pie siguen en la punta, los del hocico siguen al frente
  function reparte(p, q, ida) {
    var m = p.length, gira = 0, l = p.slice(), i;
    if (!m) { for (i = 0; i < q; i++) l.push((i + 0.5) / q); return l; } if (q === m) return l;
    if (!ida && m > 1) { var g = -1, c = 0; for (i = 0; i < m; i++) { var z = i ? p[i] - p[i - 1] : p[0] + 1 - p[m - 1]; if (z > g + 1e-9) { g = z; c = i; } } gira = p[c]; l = p.map(function (_, k) { var x = p[(c + k) % m]; return x < gira - 1e-9 ? x + 1 : x; }); }
    var paso = m > 1 ? (l[m - 1] - l[0]) / (m - 1) : 0.05, sale = [];
    for (i = 0; i < q; i++) {
      var x = (i + 0.5) / q * m - 0.5, y = ida && q > 1 ? i / (q - 1) * (m - 1) : x, k = lim(Math.floor(y), 0, Math.max(0, m - 2)), v = m === 1 ? l[0] + (ida ? 0 : (y - 0) * paso) : l[k] + (y - k) * (l[k + 1] - l[k]);
      sale.push(ida ? lim(v, 0, 1) : v - Math.floor(v));
    }
    return sale.sort(function (a, b) { return a - b; });
  }
  function ponerEn(ocupa, p, u, ida) { // el lugar libre más cercano para algo que gasta u puntos; -1 si no hay
    var n = ocupa.length, x = Math.round(ida ? p * (n - u) : p * n - u / 2 - 1e-6); x = lim(x, 0, n - u);
    for (var k = 0; k < n; k++) for (var s = 0; s < 2; s++) { var i = s ? x - k : x + k; if (i < 0 || i + u > n) continue; for (var j = 0, ok = true; j < u; j++) if (ocupa[i + j]) ok = false; if (ok) return i; }
    return -1;
  }
  // Vuelta corriente: de prev a n puntos, con `mas` y `menos` aumentos y disminuciones
  function corriente(prev, n, mz, L, k0, de, s, ida, alrev) {
    var d = n - prev, A = mz + Math.max(d, 0), D = mz + Math.max(-d, 0), f = function (p) { return alrev ? p.map(function (x) { return 1 - x; }).reverse() : p; };
    var pa = f(de.a), pd = f(de.d), b0 = L.b[0], liso = L.b.every(function (x) { return x === b0; }), i, ops, usa = d > 0 ? 1 : 2, h = L.h.some(Boolean);
    var enIn = function (l, i, n) { var x = Math.min(l.length - 1, Math.floor((i + 0.5) / n * l.length)); return l[alrev ? l.length - 1 - x : x]; };
    if (!d && !mz && !L.s.length) { ops = []; for (i = 0; i < prev; i++) ops.push(liso ? b0 : enIn(L.b, i, prev)); }
    else if (liso && !mz && !ida && !L.s.length && (d > 0 ? !de.a.length || parejos(de.a) : !de.d.length || parejos(de.d)) && Math.abs(d) * usa <= prev) {
      var seg = prev / Math.abs(d), q = d > 0 ? pa : pd, fase = q.length && de.prev / q.length - usa >= 1 ? lim((q[0] * de.prev - usa / 2) / Math.max(1, de.prev / q.length - usa), 0, 1) : 1; // el aumento queda en el mismo lugar del grupo: al final, a la mitad o al comienzo
      ops = M.operaciones(prev, d, 0, Math.round(fase * Math.floor(seg - usa))).map(function (o) { return b0 === 'pb' ? o : o === 'pb' ? b0 : o + '-' + b0; });
    } else {
      var oc = [], tipo = []; for (i = 0; i < prev; i++) oc.push(0);
      reparte(pd, D, ida).forEach(function (p) { var x = ponerEn(oc, p, 2, ida); if (x < 0) throw new Error('no caben las disminuciones'); oc[x] = oc[x + 1] = 1; tipo[x] = 'dism'; });
      var ant = null; reparte(pa, A, ida).forEach(function (p) {
        if (L.tres && ant && Math.abs(ant.p - p) < 1e-6 && tipo[ant.x] === 'aum') { tipo[ant.x] = 'aum3'; ant = null; return; } // 3 en el mismo punto, como en el original
        var x = ponerEn(oc, p, 1, ida); if (x < 0) { x = tipo.findIndex(function (t) { return t === 'aum'; }); if (x < 0) throw new Error('no caben los aumentos'); tipo[x] = 'aum3'; return; }
        oc[x] = 1; tipo[x] = 'aum'; ant = { p: p, x: x };
      });
      var S = L.s, m = S.length < 3 ? S.length : Math.round(S.length * s), ps = f(S.map(function (x) { return x.p; })); if (S.length > prev * 0.4) m = Math.round(S.length / L.prev * prev);
      reparte(ps, m, ida).forEach(function (p, k) { var x = ponerEn(oc, p, 1, ida); if (x < 0) return; oc[x] = 1; tipo[x] = S[Math.min(S.length - 1, Math.floor((k + 0.5) / m * S.length))].o; });
      ops = []; for (i = 0; i < prev; i++) { var t = tipo[i], b = liso ? b0 : enIn(L.b, i, prev); if (!t) ops.push(b); else { ops.push(SOBRE.test(t) || b === 'pb' ? t : t + '-' + b); if (t === 'dism') i++; } }
    }
    var r = { ops: ops }; if (h) { var z = 0; r.heb = ops.map(function (o) { var x = enIn(L.h, z, prev); z += entra(o); return x; }); } return r;
  }
  function tramos(l) { var r = []; l.forEach(function (o) { var u = r[r.length - 1]; if (u && u.o === o) u.n++; else r.push({ o: o, n: 1 }); }); return r; }
  function especial(f, prev, s) { // se repite el mismo motivo más o menos veces; si no hay motivo, cada tramo cambia en proporción
    var ops = f.ops, L = ops.length, r = [], p, i, resto = f.resto ? Math.max(1, Math.round(f.resto * s)) : 0;
    if (!f.resto) for (p = 1; p <= L / 3; p++) { if (L % p) continue; for (i = p; i < L && ops[i] === ops[i - p]; i++); if (i === L) { var mot = ops.slice(0, p), c = suma(mot, entra), R = c ? Math.floor(prev / c) : 0, so = prev - R * c, u = base(mot.filter(function (o) { return !/^(salta|cad|cruz)$/.test(o); })[0] || 'pb'); if (!R) throw new Error('no cabe el motivo'); for (i = 0; i < R; i++) { r = r.concat(mot); if (Math.floor((i + 1) * so / R) > Math.floor(i * so / R)) for (var z = Math.floor((i + 1) * so / R) - Math.floor(i * so / R); z > 0; z--) r.push(u); } return { ops: r, sobra: so }; } }
    var t = tramos(ops).map(function (x) { return { o: x.o, n: x.o === 'cruz' || /^(aum|dism)/.test(x.o) ? x.n : Math.max(1, Math.round(x.n * s)) }; }), libre = t.filter(function (x) { return /^(pb|mpa|pa|pad|pd)$/.test(x.o); });
    var falta = prev - resto - suma(t, function (x) { return x.n * entra(x.o); }), g = 0;
    while (falta && libre.length && g++ < 999) { var may = libre.slice().sort(function (a, b) { return b.n - a.n; })[0], par = libre.filter(function (x) { return x.n === may.n; }), da = Math.abs(falta) >= par.length ? par : [par[par.length >> 1]]; da.forEach(function (x) { x.n += falta > 0 ? 1 : -1; }); falta = prev - resto - suma(t, function (x) { return x.n * entra(x.o); }); if (may.n < 1) break; }
    if (falta || libre.some(function (x) { return x.n < 1; })) throw new Error('una vuelta con saltos o cadenas no cuadra');
    t.forEach(function (x) { for (var j = 0; j < x.n; j++) r.push(x.o); }); return { ops: r, resto: resto || undefined };
  }

  function pieza(w, s, op) {
    op = op || {}; var F = w.filas, V = F.length, ida = !!w.ida, avisos = [], k, j; if (!V) return { filas: [], mapa: function (v) { return v; }, avisos: avisos };
    var N = [0], P = [0]; F.forEach(function (f, i) { N.push(f.col.length); P.push(i ? N[i] + (F[i - 1].resto || 0) : 0); });
    var n1 = N[1], cad = !ida && F[0].cad, anillo = !ida && !cad && (n1 <= 9 || n1 <= 12 && V > 1 && N[2] - n1 >= 4 || n1 <= 18 && /^pa/.test(F[0].ops[0]));
    if (V === 1 && anillo && s >= 1.5 && !rara(F[0])) { // un circulito de una sola vuelta crece con más vueltas, no con un anillo grande
      var tot1 = Math.round(n1 * s), z1 = [], q0 = 0; for (j = 1; j <= Math.round(s); j++) { var m0 = j === 1 ? n1 : Math.min(2 * q0, j === Math.round(s) ? tot1 : Math.min(tot1, n1 * j)), o0 = [], mas0 = m0 - q0; if (j === 1) o0 = F[0].ops.slice(); else for (var h = 0; h < q0; h++) o0.push(Math.floor((h + 1) * mas0 / q0) > Math.floor(h * mas0 / q0) ? 'aum' : 'pb'); z1.push({ ops: o0, col: Array.apply(null, Array(m0)).map(function (_, i) { return F[0].col[Math.min(n1 - 1, Math.floor((i + 0.5) / m0 * n1))]; }) }); q0 = m0; }
      return { filas: z1, mapa: function (v) { return v <= 1 ? v : z1.length + v - 1; }, avisos: avisos, gira: z1.length };
    }
    N[0] = anillo ? 0 : cad ? 2 * (cad - 1) : n1;
    var info = F.map(function (f, i) { return i ? mira(f, P[i + 1], ida) : null; }), dN = function (k) { return N[k] - P[k]; };
    // ¿se cierra? Entonces el final, mirado al revés, es otro comienzo
    var ul = V; while (ul > 1 && !dN(ul)) ul--; var cierra = !ida && V > 3 && N[V] <= (w.cerrada ? 12 : 8) && dN(ul) < 0 && N[V] < Math.max.apply(null, N) * 0.6, e = cierra ? lim(N[V] / -dN(ul), 0.5, 2) : 0;
    var T = V + e, V2 = V === 1 ? 1 : Math.max(2, Math.round(s * T - e)), falta = T - (V2 + e) / s;
    // el sobrante del redondeo se va en la parte recta más larga, donde no se nota
    var p0 = V / 2, p1 = V / 2 + 0.5, lar = 0, ini = 1; for (k = 2; k <= V + 1; k++) if (k > V || dN(k) || rara(F[k - 1])) { if (k - 1 - ini > lar) { lar = k - 1 - ini; p0 = ini; p1 = k - 1; } ini = k; }
    function t(j) { if (j <= 0) return 0; if (j >= V2) return cierra ? T - e / s : V; var a = j / s, b = T - (V2 + e - j) / s; if (a <= p0) return Math.min(a, T); if (b >= p1) return b; return lim(a + falta * lim((a - p0) / Math.max(1e-6, p1 - falta - p0), 0, 1), 0, T); }
    var tt = []; for (j = 0; j <= V2; j++) tt.push(t(j)); for (j = 1; j <= V2; j++) if (tt[j] < tt[j - 1]) tt[j] = tt[j - 1];
    // Vueltas que van una sola vez: saltos y cadenas, un doblez en una hebra, una vuelta de piñas o un volante
    function sola(k) {
      var f = F[k - 1], L = info[k - 1], x = function (q) { return q > 1 && q <= V ? info[q - 1] : null; }; if (k < 2) return false; if (rara(f)) return !tramosIguales(k); var a = x(k - 1), b = x(k + 1);
      if (L.h.some(Boolean) && !(a && a.h.some(Boolean)) && !(b && b.h.some(Boolean))) return true; if (L.s.length && !(a && a.s.length) && !(b && b.s.length)) return true;
      return s > 1 && Math.abs(dN(k)) >= P[k] * 0.45 && P[k] >= 18 && !(cierra && k > V - 3);
    }
    function tramosIguales(k) { var q = function (x) { var f = F[x - 1]; return f && rara(f) && !f.resto ? f.ops.filter(function (o, i) { return f.ops.indexOf(o) === i; }).sort().join() : ''; }, m = q(k); return !!m && !/\bcad\b/.test(m) && (m === q(k - 1) || m === q(k + 1)); } // el mismo motivo en varias vueltas seguidas
    var ev = {}, evK = [], ant = 1; for (k = 2; k <= V; k++) if (sola(k)) { var me = -1, md = 1e9; for (j = ant + 1; j <= V2; j++) { var c = Math.abs((tt[j - 1] + tt[j]) / 2 - k + 0.5); if (c < md) { md = c; me = j; } } if (me < 0 || md > 2.5 + 1 / s) throw new Error('quedan muy pocas vueltas para este tamaño'); if (k === V) me = V2; ev[me] = k; evK.push([k, me]); ant = me; }
    // las vueltas de antes de un salto miran solo hacia atrás, y las de después, solo hacia adelante
    function unaVez(k) { return evK.some(function (q) { return q[0] === k; }); }
    var cortes = evK.filter(function (q) { return rara(F[q[0] - 1]) || Math.abs(dN(q[0])) >= P[q[0]] * 0.45 && P[q[0]] >= 18; });
    function corta(j, x) { cortes.forEach(function (q) { if (j < q[1]) x = Math.min(x, q[0] - 1); else if (j >= q[1]) x = Math.max(x, q[0]); }); return x; }
    // un aumento o disminución suelto entre vueltas rectas (una mejilla, un cuello) se hace completo en una sola vuelta
    function escalon(k) { return k > 1 && k <= V && dN(k) && !(k > 2 ? dN(k - 1) : anillo) && !(k < V ? dN(k + 1) : 1) && Math.abs(dN(k)) * s <= P[k] * s * 0.3; }
    function enN(x) { var a = Math.floor(x), f = x - a; if (escalon(a + 1)) f = f >= 0.5 - 1e-9 ? 1 : 0; return a >= V ? N[V] * (e ? Math.max(0, 1 - (x - V) / e) : 1) : N[a] + (P[a + 1] + (N[a + 1] - P[a + 1]) - N[a]) * f; }
    // de cuántos en cuántos se cuenta: como el original (de a 6, de a 8…) o menos, si así el ancho queda mejor
    var n1b = op.primera || (anillo && V > 1 ? n1 : cad ? 2 * Math.max(2, Math.round((cad - 1) * s)) + n1 - 2 * (cad - 1) : ida ? Math.max(1, n1 % 2 + 2 * Math.round((n1 * s - n1 % 2) / 2)) : Math.max(Math.min(5, n1), Math.round(n1 * s)));
    var gT = N.slice(1).reduce(mcd, 0), gD = 0; for (k = 2; k <= V; k++) if (!rara(F[k - 1])) gD = mcd(gD, dN(k)); if (gD > 0 && ida && gD % 2 && n1b % 2) gD = gD; var res0 = ida || cad || op.primera || (gD && gT !== gD) ? n1b : 0, g = res0 ? gD || 1 : gT || 1;
    if (!res0 && !gD) { g = n1 % 6 === 0 ? 6 : n1 % 4 === 0 ? 4 : n1 % 2 === 0 ? 2 : 1; } if (res0 && !anillo && !cad && !ida && !op.primera && gT > 1) { res0 = 0; g = gT; }
    if (g > 12) g = mcd(g, 12); var prueba = [], u = 1, x; for (k = 1; k <= V; k++) if (k === V && !cierra || k > 1 && N[k] === N[k - 1] || N[k] === Math.max.apply(null, N)) prueba.push(N[k] * s);
    var red = function (v, q) { return res0 + q * Math.round((v - res0) / q); };
    for (x = g; x >= 1; x--) if (g % x === 0 && (x === 1 || prueba.every(function (v) { var z = Math.abs(red(v, x) - v); return z <= 1 || z / v <= 0.045; }))) { u = x; break; }
    var piso = ida ? 1 : Math.min(5, Math.min.apply(null, N.slice(1)));
    if (!res0 && !anillo && !cad && !op.primera) n1b = Math.max(piso, red(n1 * s, u));
    var llano = anillo && V > 1 && !dN(2) && !op.primera; if (llano) n1b = lim(red(n1 * s, u), Math.min(5, n1), Math.max(n1, 12)); // tubito que no crece: empieza ya con su ancho
    // ---- se teje otra vez ----
    var sale = [], prev = 0, cor = 0, delgada = false;
    function colores(k, n, alrev) { var c = F[k - 1].col, m = c.length, r = []; for (var i = 0; i < n; i++) { var x = Math.min(m - 1, Math.floor((i + 0.5) / n * m)); r.push(c[alrev ? m - 1 - x : x]); } return r; }
    for (j = 1; j <= V2; j++) {
      if (j === 1) { var o1 = F[0].ops, q1 = []; for (var i = 0; i < n1b; i++) q1.push(ida || !anillo ? base(o1[Math.floor((i + 0.5) / n1b * o1.length)]) : o1[i % o1.length]); var f1 = { ops: q1, col: colores(1, n1b, false) }; if (cad) f1.cad = Math.max(3, Math.round((cad - 1) * s) + 1); if (ida && F[0].ops.length !== N[1]) { var m1 = mira(F[0], suma(F[0].ops, entra), true), c1 = N[1] - m1.prev, pr = Math.max(1, n1b - c1); f1 = corriente(pr, n1b, 0, m1, 1, m1, s, true, false); f1.col = colores(1, n1b, false); } sale.push(f1); prev = n1b; if (F[0].heb && F[0].heb[0]) f1.heb = f1.ops.map(function () { return F[0].heb[0]; }); continue; }
      var a = tt[j - 1], b = tt[j], evk = ev[j], kc = evk || lim(Math.ceil((corta(j, a) + corta(j, b)) / 2 - 1e-9), 2, V), alrev = ida && (j - kc) % 2 !== 0, tono = kc, f, n, L; // tono: de qué vuelta sale el color
      if (!evk && unaVez(kc)) { var q0 = evK.filter(function (q) { return q[0] === kc; })[0], dir = j > q0[1] ? 1 : -1, k2 = kc; while (k2 > 1 && k2 <= V && unaVez(k2)) k2 += dir; if (k2 < 2 || k2 > V) { k2 = kc; while (k2 > 1 && k2 <= V && unaVez(k2)) k2 -= dir; } if (k2 > 1 && k2 <= V) kc = k2; } // las que van una vez no se repiten
      if (rara(F[kc - 1])) { f = especial(F[kc - 1], prev, s); f.col = colores(kc, salen(f.ops), false); if (F[kc - 1].heb) f.heb = f.ops.map(function (_, i) { return F[kc - 1].heb[Math.min(F[kc - 1].heb.length - 1, Math.floor((i + 0.5) / f.ops.length * F[kc - 1].heb.length))]; }); delete f.sobra; sale.push(f); prev = f.col.length + (f.resto || 0); continue; }
      L = info[kc - 1]; if (!evk && V > 1) { // una hebra o unas piñas que van una sola vez no pasan a las vecinas
        var limpia = unaVez(kc); if (limpia) L = Object.assign({}, L, { s: [], h: [] });
      }
      if (kc === 2 && unaVez(2) && !evk) L = Object.assign({}, L, { a: [], d: [], s: [], h: [] });
      var qs = [], ar = 0, dr = 0, tot = 0; var esCorte = evk && cortes.some(function (q) { return q[0] === evk; }); if (esCorte) qs = [evk]; else for (k = Math.max(2, Math.floor(corta(j, a)) + 1); k <= Math.min(V, Math.ceil(corta(j, b) - 1e-9)); k++) { if (cortes.some(function (q) { return q[0] === k; })) continue; var pes = Math.min(corta(j, b), k) - Math.max(corta(j, a), k - 1); if (pes < 1e-6) continue; qs.push(k); var am = Math.min(info[k - 1].a.length, info[k - 1].d.length); ar += pes * am; tot += pes; }
      var quieta = qs.length > 0 && !(j === 2 && llano) && !(cierra && corta(j, b) > V + 1e-6) && qs.every(function (k) { return !dN(k); }), mz = 0;
      if (esCorte) { n = s > 1 && P[evk] >= 18 && Math.abs(dN(evk)) >= P[evk] * 0.45 ? red(N[evk] / P[evk] * prev, u) : quieta ? prev : red(enN(corta(j, b)) * s, u); mz = Math.min(L.a.length, L.d.length); }
      else { n = quieta ? prev : red(enN(corta(j, b)) * s, u); cor += tot ? ar / tot : 0; mz = Math.floor(cor + 1e-6); if (mz && qs.some(function (k) { return Math.min(info[k - 1].a.length, info[k - 1].d.length); })) { var u2 = L.a.length && L.d.length ? Math.min(L.a.length, L.d.length) : 0; if (u2 > 1 && mz < u2 * 0.5) mz = 0; } else mz = 0; cor -= mz; }
      if (cierra && j === V2) n = N[V];
      if (n < piso) { n = piso; delgada = true; } var maxi = (L.tres || qs.some(function (k) { return info[k - 1].tres; }) ? 3 : 2) * prev; if (n > maxi) n = maxi; if (n < Math.ceil(prev / 2)) n = Math.ceil(prev / 2);
      var cerca = L, sg = n > prev ? 'a' : 'd'; if (n !== prev && !L[sg].length) for (var z = 1; z < Math.max(4, V) && !cerca[sg].length; z++) [kc - z, kc + z].forEach(function (k) { if (k > 1 && k <= V && !cerca[sg].length && !rara(F[k - 1]) && info[k - 1][sg].length) cerca = info[k - 1]; });
      while (mz > 0 && mz * 3 + Math.abs(n - prev) * 2 > prev) mz--;
      if (mz && !(L.a.length && L.d.length)) { var mk = qs.filter(function (k) { return info[k - 1].a.length && info[k - 1].d.length; })[0]; if (mk) cerca = info[mk - 1]; else mz = 0; }
      f = corriente(prev, n, mz, L, kc, cerca, s, ida, alrev); f.col = colores(tono, n, alrev);
      sale.push(f); prev = n;
    }
    // revisión: cada vuelta gasta lo que dejó la anterior
    sale.forEach(function (f, i) { var de = i ? sale[i - 1].col.length + (sale[i - 1].resto || 0) : null; if (salen(f.ops) !== f.col.length || i && suma(f.ops, entra) + (f.resto || 0) !== de) throw new Error('la V' + (i + 1) + ' no cuadra'); if (f.col.length > 400) throw new Error('pasa de 400 puntos en una vuelta'); });
    if (sale.length > 400) throw new Error('pasa de 400 vueltas');
    if (delgada) avisos.push('es muy delgada para achicarla más');
    if (F.some(function (f) { return f.col.some(function (c) { return c !== f.col[0]; }); })) avisos.push('tiene dibujo de colores');
    var tenia = {}, tiene = {}; F.forEach(function (f) { f.col.forEach(function (c) { tenia[c] = 1; }); }); sale.forEach(function (f) { f.col.forEach(function (c) { tiene[c] = 1; }); }); if (Object.keys(tenia).some(function (c) { return !tiene[c]; })) avisos.push('perdió un color que iba en muy pocos puntos');
    function mapa(v) { if (v <= 1) return v < 1 ? v : 1; if (v >= V) return V2 + (v - V); for (var q = 0; q < evK.length; q++) if (evK[q][0] === v) return evK[q][1]; var m = 1, d = 1e9; for (var j = 1; j <= V2; j++) { var x = Math.abs(tt[j] - v); if (x < d - 1e-9) { d = x; m = j; } } return m; }
    return { filas: sale, mapa: mapa, avisos: avisos, gira: V2 / V };
  }

  function ojo(mm, s) { var x = mm * s, m = OJOS[0]; OJOS.forEach(function (o) { if (Math.abs(o - x) < Math.abs(m - x)) m = o; }); return m; }
  function mechones(t, s) { return String(t).replace(/(\d+)(\s*[x×]\s*)(\d+)/g, function (_, a, x, b) { return (a > 3 ? Math.max(3, Math.round(a * s)) : a) + x + Math.max(2, Math.round(b * s)); }); }
  var pl = function (x) { return String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  /* piezas: [{ p: la pieza del diseño, w: sus vueltas o null si va por forma }]; extra = { ajustes, armado }.
     Devuelve { piezas: [{ p, w, antes, ahora, avisos }], ajustes, armado } o lanza un error que dice cuál pieza no se puede. */
  function diseno(piezas, extra, s) {
    var R = {}, porId = {}, orden = piezas.map(function (x) { porId[x.p.id] = x; return x.p.id; });
    function teje(id, op) { var x = porId[id]; if (!x.w) return { w: null, avisos: [], mapa: function (v) { return Math.max(1, Math.round(v * s)); } }; try { var r = pieza(x.w, s, op); } catch (e) { throw new Error(x.p.nombre + ': ' + e.message + '.'); } return r; }
    orden.forEach(function (id) { R[id] = teje(id); });
    // cuerpo que se teje sobre las dos piernas: su V1 lleva los puntos que dejan las piernas nuevas
    piezas.forEach(function (x) {
      if (!x.w || !/^cuerpo/.test(x.p.papel) || x.w.filas[0].col.length < 14 || x.w.filas[0].cad) return; var n1 = x.w.filas[0].col.length;
      piezas.forEach(function (q) { if (q === x || !q.w || (q.p.cantidad || 1) !== 2 || !(q.p.cose && q.p.cose.modo === 'debajo' && q.p.cose.sobre === x.p.id || /^piernas|^perneras/.test(q.p.papel))) return; var fin = q.w.filas[q.w.filas.length - 1].col.length, mas = n1 - 2 * fin; if (mas < 0 || mas > 10) return; var l = R[q.p.id].filas; R[x.p.id] = teje(x.p.id, { primera: 2 * l[l.length - 1].col.length + Math.round(mas * s / 2) * 2 }); });
    });
    // la vuelta v de una pieza (como la nombra el patrón) en el tamaño nuevo
    function va(id, v) { var x = porId[id]; if (!x) return v; var i = x.p.inicio || 1; return R[id].mapa(v - i + 1) + (i > 1 ? Math.round((i - 1) * s) : 0); }
    function par(id, l) { var a = va(id, l[0]), b = va(id, l[1]); return [a, l[1] > l[0] ? Math.max(a + 1, l[1] === l[0] + 1 ? a + 1 : b) : a]; }
    var salen = piezas.map(function (x) {
      var p = JSON.parse(JSON.stringify(x.p)), r = R[p.id], c = p.cara, z = p.cose;
      if (x.w) r.w = Object.assign({}, x.w, { filas: r.filas }); else ['ancho', 'alto', 'ancho2'].forEach(function (k) { if (p[k]) p[k] = Math.round(p[k] * s * 10) / 10; });
      if (x.w && x.w.adentro) r.w.adentro = r.mapa(x.w.adentro); if (x.w && x.w.tiras) r.w.tiras = Math.round(x.w.tiras * s);
      if (c) { if (c.v) c.v = r.mapa(c.v); if (c.sep) c.sep = Math.max(2, Math.round(c.sep * s)); if (c.ancho) c.ancho = Math.max(1, Math.round(c.ancho * s)); if (c.mm) c.mm = ojo(c.mm, s); }
      if (p.mechones) p.mechones = mechones(p.mechones, s);
      if (z && z.sobre) {
        if (z.v) z.v = par(z.sobre, z.v); if (z.entre) z.entre = Math.max(1, Math.round(z.entre * s)); if (z.delOjo) z.delOjo = Math.max(1, Math.round(z.delOjo * s)); if (z.ojo) z.ojo = { v: va(z.sobre, z.ojo.v), entre: Math.round(z.ojo.entre * s) };
        (z.aros || []).forEach(function (o) { if (o.v != null) o.v = va(z.sobre, o.v); ['radio', 'fuera', 'sube'].forEach(function (k) { if (typeof o[k] === 'number') o[k] = Math.round(o[k] * s * 1000) / 1000; }); });
      }
      if (p.inicio > 1) p.inicio = Math.round((p.inicio - 1) * s) + 1;
      return { p: p, w: r.w || null, avisos: r.avisos };
    });
    var aj = {}; Object.keys(extra.ajustes || {}).forEach(function (k) { var a = Object.assign({}, extra.ajustes[k]); ['x', 'y', 'z'].forEach(function (q) { if (a[q]) a[q] = Math.round(a[q] * s * 1000) / 1000; }); ['m', 'c'].forEach(function (q) { if (a[q]) a[q] = a[q].map(function (v, i) { return i < 3 ? v : v * s; }); }); aj[k] = a; });
    return { piezas: salen, ajustes: aj, armado: (extra.armado || []).map(function (t) { return renglon(t, piezas, porId, par, va, s); }) };
  }
  var DE_ANTES = ' (Estos números son del tamaño original.)';
  // Un paso del armado con las vueltas y los puntos nuevos. Si no se sabe de cuál pieza habla, el número queda igual y lo dice.
  function renglon(t, piezas, porId, par, va, s) {
    var l = pl(t), duda = false, una = function (f) { var x = piezas.filter(f); return x.length === 1 ? x[0].p : null; }, conW = piezas.filter(function (x) { return x.w; });
    function llama(txt) { // «de la cabeza», «al cuerpo», «sobre la taza»
      var m, re = /\b(?:del|de la|al|a la|sobre el|sobre la|en el|en la)\s+([a-z]{4,})/g, r = null; while ((m = re.exec(txt))) { var q = una(function (x) { return pl(x.p.nombre).split(/[ ,(]/)[0].replace(/s$/, '') === m[1].replace(/s$/, ''); }); if (q) r = q; } return r;
    }
    var ini = /^([^:.]{2,40}):/.exec(l), mia = ini && una(function (x) { return pl(x.p.nombre).split(' (')[0] === ini[1].replace(/\s*[×x]\s*\d+$/, '').trim(); });
    function duena(i) {
      var des = llama(l.slice(i, i + 60)); if (des) return des.id; var ant = llama(l.slice(0, i)); if (ant) return ant.id;
      if (mia && mia.cose && mia.cose.sobre) return mia.cose.sobre; if (/ojos?\b|nariz|boca|orejas?|cejas|hocico|labio/.test(l)) { var c = una(function (x) { return x.p.cara && x.p.cara.v; }) || una(function (x) { return /^cabeza/.test(x.p.papel); }); if (c) return c.id; }
      if (/brazo|cola|pierna|pata/.test(l)) { var b = una(function (x) { return /^cuerpo/.test(x.p.papel); }); if (b) return b.id; } return conW.length === 1 ? conW[0].p.id : null;
    }
    var o = t.replace(/\bV\s?(\d+)(\s*(?:a|y|-|–|hasta)\s*(?:la\s+)?V\s?)?(\d+)?/g, function (x, a, m, b, i) {
      if (m == null && b != null) { a = a + b; b = null; } var id = duena(i); if (!id || !porId[id] || !porId[id].w) { duda = true; return x; }
      if (b == null) return 'V' + va(id, +a) + (m || ''); var q = par(id, [+a, +b]); return 'V' + q[0] + m + q[1];
    });
    o = o.replace(/\bcon (\d+)( puntos? (?:entre|de separaci))/g, function (_, n, r) { return 'con ' + Math.max(1, Math.round(n * s)) + r; }).replace(/\ba (\d+)( puntos de cada ojo)/g, function (_, n, r) { return 'a ' + Math.max(1, Math.round(n * s)) + r; })
      .replace(/\b(ojos?[^.]{0,30}? de )(\d+)( ?mm)/gi, function (_, a, n, m) { return a + ojo(+n, s) + m; });
    if (/\d\s*(?:pb|pa|mpa|aumentos?|disminuciones|cad\w*|filas|vueltas)\b/i.test(o) || /\d+ puntos(?! (?:entre|de separaci|de cada ojo))/.test(o)) duda = true;
    return duda ? t + DE_ANTES : o; // o todo nuevo o todo como estaba: nunca mezclado
  }
  var api = { pieza: pieza, diseno: diseno, ojo: ojo, mechones: mechones };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.LREscala = api;
})(typeof window !== 'undefined' ? window : globalThis);
