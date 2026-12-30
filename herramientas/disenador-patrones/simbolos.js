/* Símbolos de los puntos sobre el 3D (30-dic-2026, pedido de Jennifer): leer el patrón mirando el muñeco.
   Primera parte: qué símbolo lleva cada punto de una vuelta y dónde va en el dibujo; sin pantalla, se prueba con probar_simbolos.js.
   Segunda parte (crear): la pantalla «Símbolos», que usa juego.js. No guarda nada en el diseño ni cambia las vueltas.
   Los símbolos son los mismos del muestrario (puntos.js); aumento = V y disminución = Λ, como en los diagramas de amigurumi.
   window.LRSimbolos; node: module.exports. */
(function (raiz) {
  'use strict';
  // ---------- los símbolos, en un cuadro de 100 × 100 (y hacia abajo). d: trazos; f: relleno ----------
  var RAYAS = { pb: 0, pd: 0, mpa: 0, pa: 1, pad: 2, pat: 3 };
  function n1(x) { return Math.round(x * 10) / 10; }
  function raya(a, b, c, d) { return 'M' + n1(a) + ' ' + n1(b) + 'L' + n1(c) + ' ' + n1(d); }
  function ovalo(x, y, rx, ry) { return 'M' + (x - rx) + ' ' + y + 'a' + rx + ' ' + ry + ' 0 1 0 ' + 2 * rx + ' 0a' + rx + ' ' + ry + ' 0 1 0 ' + -2 * rx + ' 0'; }
  function palito(x0, y0, x1, y1, base, techo) { // un palito con sus rayitas: 1 en el pa, 2 en el pad, 3 en el pat
    var s = raya(x0, y0, x1, y1), k = RAYAS[base] || 0, L = Math.hypot(x1 - x0, y1 - y0) || 1, u = (x1 - x0) / L, w = (y1 - y0) / L;
    for (var j = 0; j < k; j++) { var t = 0.42 + (j - (k - 1) / 2) * 0.17, x = x0 + (x1 - x0) * (1 - t), y = y0 + (y1 - y0) * (1 - t); s += raya(x - 11 * -w - 5 * u, y - 11 * u - 5 * w, x + 11 * -w + 5 * u, y + 11 * u + 5 * w); }
    return techo ? s + raya(x1 - 15, y1, x1 + 15, y1) : s;
  }
  function abre(k, base, arriba) { // k puntos que salen del mismo (V) o que se cierran juntos (Λ)
    var s = '', an = k > 3 ? 42 : 30; for (var j = 0; j < k; j++) { var x = 50 + (k > 1 ? (j / (k - 1) - 0.5) * 2 * an : 0); s += arriba ? palito(x, 80, 50, 20, base) : palito(50, 80, x, 20, base); } return s;
  }
  var EQUIS = raya(24, 24, 76, 76) + raya(76, 24, 24, 76);
  var FIJOS = {
    pb: { d: EQUIS }, pd: { f: ovalo(50, 50, 17, 17) }, cad: { d: ovalo(50, 50, 32, 18) }, hueco: { d: ovalo(50, 50, 32, 18) }, salta: { d: 'M22 40Q50 72 78 40' },
    pina: { d: 'M50 84C16 62 20 32 50 18C80 32 84 62 50 84' + raya(50, 84, 50, 18) + raya(34, 18, 66, 18) },
    popcorn: { d: 'M50 88C16 66 20 42 50 30C80 42 84 66 50 88' + raya(50, 88, 50, 30) + ovalo(50, 19, 20, 9) },
    puff: { d: 'M50 84C10 60 18 30 50 18C82 30 90 60 50 84' },
    cruz: { d: palito(24, 82, 76, 20, 'pa') + palito(76, 82, 24, 20, 'pa') + raya(12, 20, 36, 20) + raya(64, 20, 88, 20) },
    cang: { d: raya(28, 14, 72, 58) + raya(72, 14, 28, 58) + 'M22 80Q36 64 50 80T78 80' },
    picot: { d: raya(28, 46, 72, 90) + raya(72, 46, 28, 90) + ovalo(32, 27, 11, 8) + ovalo(68, 27, 11, 8) + ovalo(50, 13, 11, 8) }
  };
  var HEB = { T: raya(18, 92, 82, 92), D: raya(18, 92, 42, 92) + raya(58, 92, 82, 92), A: 'M50 80H72V60H58', P: 'M50 80H28V60H42' };
  var cache = {};
  // Nombre del símbolo: «aum», «aum3», «aum5-pa», «dism», «pb:T» (en la hebra trasera)…
  function cual(op, heb) {
    var m = /^(aum|dism)(\d?)(?:-(\w+))?$/.exec(op), s = op; if (m) s = m[1] + (+m[2] > 2 ? m[2] : '') + (m[3] && m[3] !== 'pb' ? '-' + m[3] : ''); else if (/^(pina|puff|popcorn)/.test(op)) s = op.replace(/\d+$/, '');
    return s + (HEB[heb] ? ':' + heb : '');
  }
  function glifo(s) {
    if (cache[s]) return cache[s]; var p = s.split(':'), m = /^(aum|dism)(\d?)(?:-(\w+))?$/.exec(p[0]), g;
    if (m) g = { d: abre(+m[2] || 2, m[3], m[1] === 'dism') }; else if (FIJOS[p[0]]) g = FIJOS[p[0]]; else if (p[0] in RAYAS) g = { d: palito(50, 82, 50, 20, p[0], true) }; else g = { f: ovalo(50, 50, 12, 12) };
    return (cache[s] = { d: (g.d || '') + (HEB[p[1]] || ''), f: g.f || '', p: null });
  }
  function clase(s) { return /^aum/.test(s) ? 'mas' : /^dism/.test(s) ? 'menos' : /^pb$/.test(s) ? 'pb' : 'otro'; }
  var TINTA = { mas: '#C2185B', menos: '#1A4FC4', otro: '#5B2FB5', pb: '#2b2228' };
  function color(s) { return TINTA[clase(s)]; }
  function svg(s) { var g = glifo(s); return '<svg class="si si-' + clase(s) + '" viewBox="0 0 100 100" aria-hidden="true">' + (g.d ? '<path d="' + g.d + '"/>' : '') + (g.f ? '<path class="f" d="' + g.f + '"/>' : '') + '</svg>'; }
  function traza(x, s, tinta, borde) { // en un lienzo, con el cuadro de 100 × 100 ya puesto: primero el borde y encima el símbolo
    var g = glifo(s); if (!g.p) g.p = [g.d && new raiz.Path2D(g.d), g.f && new raiz.Path2D(g.f)]; x.lineCap = x.lineJoin = 'round';
    [[borde, 27], [tinta, 11.5]].forEach(function (e) { if (!e[0]) return; x.strokeStyle = x.fillStyle = e[0]; if (g.p[0]) { x.lineWidth = e[1]; x.stroke(g.p[0]); } if (g.p[1]) { x.fill(g.p[1]); if (e[1] > 20) { x.lineWidth = 15; x.stroke(g.p[1]); } } });
  }

  // ---------- la vuelta en símbolos ----------
  // [{ s, op, heb, a: primer punto que deja (desde 0), n: cuántos deja }], o null si la cuenta no se deja leer
  function deVuelta(v, M) { var l = [], van = 0; if (v.tira) return null; (v.ops || []).forEach(function (o, i) { var h = v.heb && v.heb[i] || '', n = M.sale(o); l.push({ s: cual(o, h), op: o, heb: h, a: van, n: n }); van += n; }); return van === v.n && l.length ? l : null; }
  function dePieza(res, M) { // vs: cada vuelta; base: el punto de siempre en la pieza (casi siempre pb). Lo demás es «lo que cambia»
    var vs = res.vueltas.map(function (v) { return deVuelta(v, M); }), c = {}, base = 'pb', m = 0; vs.forEach(function (l) { (l || []).forEach(function (x) { if (clase(x.s) !== 'mas' && clase(x.s) !== 'menos') c[x.s] = (c[x.s] || 0) + 1; }); }); Object.keys(c).forEach(function (s) { if (c[s] > m) { m = c[s]; base = s; } });
    return { vs: vs, base: base, n: res.vueltas.map(function (v) { return v.n; }), lee: vs.some(Boolean) };
  }
  function usados(p) { var l = [], ya = {}; p.vs.forEach(function (v) { (v || []).forEach(function (x) { if (!ya[x.s]) { ya[x.s] = 1; l.push(x); } }); }); return l; }
  function resumida(l) { // la vuelta como se escribe: un grupo de símbolos y cuántas veces se repite. { g: [[símbolo, cuántos]], x: veces }
    var t = l.length, p = 1; for (; p < t; p++) if (t % p === 0 && l.every(function (y, i) { return y.s === l[i % p].s; })) break;
    if (p === 1) return { g: [[l[0].s, t, l[0]]], x: 1 }; var g = []; l.slice(0, p).forEach(function (y) { var u = g[g.length - 1]; if (u && u[0] === y.s) u[1]++; else g.push([y.s, 1, y]); }); return { g: g, x: t / p };
  }

  // ---------- dónde va cada símbolo en el dibujo ----------
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mas(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function pun(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function largo(a) { return Math.hypot(a[0], a[1], a[2]); }
  function cruz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function uni(a) { var l = largo(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function medio(l) { return l.reduce(function (s, p) { return mas(s, p, 1 / l.length); }, [0, 0, 0]); }
  function tiras(caras) { // cada vuelta de cada copia, con sus puntos en orden; la tapa del cierre repite la última vuelta y no cuenta
    var r = [], t = null; caras.forEach(function (c) {
      if (c.tipo || c.key == null || !(c.v >= 1) || c.p.length !== 4) { t = null; return; }
      if (!t || t.key !== c.key || t.v !== c.v || t.lado !== (c.lado ? 1 : 0) || c.i < t.i) { var tapa = t && t.key === c.key && t.v === c.v && t.lado === (c.lado ? 1 : 0); t = { key: c.key, v: c.v, lado: c.lado ? 1 : 0, l: [], tapa: tapa }; if (!tapa) r.push(t); }
      t.i = c.i; if (!t.tapa) (t.l[c.i] = t.l[c.i] || []).push(c);
    });
    // las púas (erizo, flores de argollitas) son hojitas paradas sobre cada punto, con su misma vuelta: nacen en la mitad del cuadrito y no son puntos
    var ya = {}, id = function (p) { return p.map(function (x) { return x.toFixed(2); }).join(); };
    r = r.filter(function (t) { var l = t.l.filter(Boolean), pua = l.some(function (cs) { return ya[t.key + t.v + ':' + id(cs[0].p[0])]; }); if (!pua) l.forEach(function (cs) { var p = cs[0].p; ya[t.key + t.v + ':' + id(mas([0, 0, 0], mas(p[0], p[3], 1), 0.5))] = 1; }); return !pua; });
    r.forEach(function (t) {
      var C = 0, k = 0; t.l = t.l.filter(Boolean).map(function (cs) { var c = cs[Math.floor(cs.length / 2)], U = sub(mas(c.p[1], c.p[2], 1), mas(c.p[0], c.p[3], 1)), W = sub(mas(c.p[3], c.p[2], 1), mas(c.p[0], c.p[1], 1)); return { m: medio(c.p), w: largo(U) / 2, h: largo(W) / 2, N: uni(cruz(U, W)), n: c.n }; });
      // hacia dónde es «afuera»: lejos del centro de la vuelta; en lo plano (comienzo y cierre), lo que diga el dibujo
      C = medio(t.l.map(function (x) { return x.m; })); t.l.forEach(function (x) { k += pun(x.N, uni(sub(x.m, C))); }); k /= t.l.length || 1; if (Math.abs(k) < 0.3) { k = 0; t.l.forEach(function (x) { if (x.n) k += pun(x.N, x.n); }); } if (k < 0) t.l.forEach(function (x) { x.N = mas([0, 0, 0], x.N, -1); });
    }); return r;
  }
  // piezas: { llave: dePieza() + filas }. op: { todos, key, v }: la vuelta escogida lleva todos sus símbolos y las demás quedan suaves
  // -> [{ p, n: hacia dónde mira (null: se ve por los dos lados), t: tamaño en cm, min: lo menos que mide en pantalla, s, c: color, suave, key, v, a }]
  function lugares(caras, piezas, op) {
    var r = [], ojos = []; op = op || {}; if (!op.key) caras.forEach(function (c) { if (c.tipo === 'bola') ojos.push(c); }); // en el muñeco completo, los ojos se ven: el símbolo que queda debajo no se pone
    tiras(caras).forEach(function (t) {
      var P = piezas[t.key], l = P && P.vs[t.v - 1], hay = t.l.length; if (!l || !hay) return; var n = P.n[t.v - 1], esta = op.v === t.v && op.key === t.key;
      l.forEach(function (x) {
        var cambia = x.s !== P.base; if (!x.n || !cambia && !op.todos && !esta || !cambia && hay < n) return; // si el dibujo trae menos puntos, solo lo que cambia, en proporción
        var a = hay === n ? x.a : Math.floor(x.a * hay / n), b = Math.max(a + 1, hay === n ? x.a + x.n : Math.ceil((x.a + x.n) * hay / n)), q = t.l.slice(a, b); if (!q.length) return;
        var w = q.reduce(function (s, y) { return s + y.w; }, 0), h = q.reduce(function (s, y) { return s + y.h; }, 0) / q.length, N = uni(q.reduce(function (s, y) { return mas(s, y.N, 1); }, [0, 0, 0])); if (w < 1e-3 || h < 1e-3) return;
        var z = Math.min(h * 1.15, w * (q.length > 1 ? 0.95 : 1.05)) * (cambia ? 1.2 : 0.86);
        var p = mas(medio(q.map(function (y) { return y.m; })), N, Math.min(h, w) * 0.45); if (ojos.some(function (o) { return largo(sub(o.p[0], p)) < o.r * 1.25; })) return;
        r.push({ p: p, n: P.filas ? null : N, t: z, min: cambia ? 11 : esta ? 7 : 0, s: x.s, c: color(x.s), suave: op.v && !esta ? 1 : 0, key: t.key, v: t.v, a: x.a });
      });
    }); return r;
  }
  var voltea = function (l) { // con la mano derecha se teje de derecha a izquierda mirando por fuera; el 3D lo dibuja al contrario (igual que en la guía punto por punto)
    if (l.filasPlanas) return l; var e = function (a) { return a && [-a[0], a[1], a[2]]; }, g = l.geo;
    return Object.assign({}, l, { geo: Object.assign({}, g, { extras: (g.extras || []).map(function (x) { return Object.assign({}, x, x.p && { p: e(x.p) }, x.n && { n: e(x.n) }, x.a && { a: e(x.a) }, x.b && { b: e(x.b) }, x.pts && { pts: x.pts.map(e) }); }), q: g.q.map(function (q) { return Object.assign({}, q, { p: [1, 0, 3, 2].map(function (k) { return e(q.p[k]); }) }, q.n && { n: e(q.n) }); }) }) });
  };

  // ---------- pantalla ----------
  function crear(D, G) { // D: el diseñador (index.html). G: lo que presta el juego (juego.js)
    var M = D.M, GU = raiz.LRGuia, esc = D.esc, jg = G.jg, K = '*', V = 1, todos = false, caras = null, visto = null, punto = null, giro = 0, sirven = [], P = {};
    function activa() { return document.body.dataset.jp === 'simbolos'; }
    function lee() { P = {}; sirven = D.items().filter(function (it) { if (!it.res) return false; var p = dePieza(it.res, M); p.filas = !!it.res.resumen.filas; if (p.lee) P[it.key] = p; return p.lee; }); if (K !== '*' && !P[K]) K = '*'; if (sirven.length === 1) K = sirven[0].key; }
    function pieza() { return K === '*' ? null : sirven.find(function (x) { return x.key === K; }); }
    function limpio(t) { return String(t).replace(/\s*\([^)]*\)/g, '').trim(); }
    function dice(x) { var t = x.s === 'aum' ? 'Aumento: 2 en uno' : x.s === 'dism' ? 'Disminución: 2 juntos' : GU.nombre(x.op.replace(/^(pina|puff|popcorn)\d+$/, '$1'), 1, x.heb).replace(/^1 /, ''); return t.charAt(0).toUpperCase() + t.slice(1); }
    function pinta(nueva) {
      lee(); if (!sirven.length) { G.pon('camino'); return; } var it = pieza();
      if (nueva || !jg.querySelector('.jg-simbolos')) {
        G.aSuLugar(); jg.innerHTML = G.cab(G.red('sale', 'atras', 'Volver'), 'Símbolos', '<span class="vac"></span>') + G.tira() + '<div class="jg-dos jg-simbolos"><div class="jg-escena">' + G.TAP + '<div class="jg-abajo"><button type="button" class="jg-min" data-j="sitodos" aria-pressed="false">Todos los puntos</button><button type="button" class="jg-min" data-j="sizoom" data-d="0.8" aria-label="Alejar" title="Alejar">−</button><button type="button" class="jg-min" data-j="sizoom" data-d="1.25" aria-label="Acercar" title="Acercar">+</button></div></div><div class="jg-bandeja"></div></div>'; G.alEscenario(); visto = null; punto = null; if (nueva) acerca = 1;
      }
      if (it) V = Math.max(1, Math.min(it.res.vueltas.length, V)); bandeja(it); dibuja(it);
    }
    var acerca = 1;
    function dibuja(it) {
      D.visor.deUna(function () {
        var h = it ? JSON.stringify([K, it.res.vueltas.map(function (v) { return v.texto; }), it.mapa]) : '*';
        if (!it) { if (D.modo() !== 'muneco') D.ponerModo('muneco'); D.ver3d(); if (visto !== h) D.visor.vista(-0.45, 0.12); }
        else if (visto !== h) { D.visor.marcar(null); D.visor.mostrar(D.listaVer(it).map(voltea)); }
        if (visto !== h && acerca !== 1) { D.visor.zoom(1 / acerca); acerca = 1; }
        visto = h; caras = D.visor.caras(); D.visor.simbolos(lugares(caras, P, { todos: todos, key: it && K, v: it && V })); if (it) senala(it);
      }); var b = jg.querySelector('[data-j=sitodos]'); b.setAttribute('aria-pressed', todos); G.pisar();
    }
    function senala(it) { // la vuelta entre dos rayitas y un marco en el punto (el primero, o el que se tocó); el tejido gira para que se vea
      var i = punto ? punto.i : 0, q = caras.findIndex(function (c) { return !c.tipo && c.key === K && c.v === V && c.i === i; }), c = caras[q]; D.visor.marcar(c ? { key: K, v: V, i: i, q: q } : null); if (!c || punto) return;
      var de = caras.filter(function (x) { return !x.tipo && x.key === K && x.v === V; }), fila = it.res.resumen.filas, m = c.n && Math.hypot(c.n[0], c.n[2]) > 0.3 ? c.n : medio(c.p);
      var NY = 0, nk = 0; if (!fila) tiras(de).forEach(function (t) { t.l.forEach(function (x) { NY += x.N[1]; nk++; }); }); NY = Math.max(-1, Math.min(1, NY / (nk || 1))); // qué tanto mira la vuelta hacia arriba o hacia abajo
      giro = fila ? 0 : Math.atan2(m[0], m[2]) - 0.6; D.visor.vista(-giro, fila ? 0.1 : Math.max(-1.05, Math.min(1.15, 0.08 + Math.asin(NY) * 0.8))); // el primer punto queda a la derecha: desde ahí se lee hacia la izquierda, como se teje
    }
    function strip(l) { var r = resumida(l), g = r.g.map(function (x) { return '<li>' + (x[1] > 1 ? '<b>' + x[1] + '</b>' : '') + svg(x[0]) + '</li>'; }).join(''); return '<ol class="si-fila' + (r.g.length > 12 ? ' chica' : '') + '" aria-hidden="true">' + (r.x > 1 ? '<li class="p">(</li>' : '') + g + (r.x > 1 ? '<li class="p">)</li><li class="x">×' + r.x + '</li>' : '') + '</ol>'; }
    function leyenda(l) { return '<ul class="si-que">' + l.map(function (x) { return '<li>' + svg(x.s) + '<span>' + esc(dice(x)) + '</span></li>'; }).join('') + '</ul>'; }
    function bandeja(it) {
      var b = jg.querySelector('.jg-bandeja'), y = (b.querySelector('.jg-rueda') || {}).scrollLeft || 0, h = '', f = document.activeElement && b.contains(document.activeElement) && document.activeElement.dataset, fj = f && f.j ? '[data-j="' + f.j + '"]' + (f.d ? '[data-d="' + f.d + '"]' : f.k ? '[data-k="' + CSS.escape(f.k) + '"]' : '') : '';
      if (sirven.length > 1) h = '<div class="jg-rueda" role="group" aria-label="Qué pieza"><button type="button" class="jg-min" data-j="sipieza" data-k="*" aria-pressed="' + !it + '">Todo</button>' + sirven.map(function (x) { return '<button type="button" class="jg-min" data-j="sipieza" data-k="' + esc(x.key) + '" aria-pressed="' + (x.key === K) + '">' + esc(limpio(x.nombre)) + '</button>'; }).join('') + '</div>';
      if (!it) { var ya = {}, l = []; sirven.forEach(function (x) { usados(P[x.key]).forEach(function (u) { if (!ya[u.s]) { ya[u.s] = 1; l.push(u); } }); }); h += '<div class="si-cuerpo"><p class="jg-dice">Toca una pieza para leerla vuelta por vuelta.</p>' + leyenda(l) + '</div><div class="jg-pie"><button type="button" class="jg-gran si" data-j="sale">Listo</button></div>'; }
      else {
        var fi = it.res.resumen.filas, G1 = fi ? 'Fila' : 'Vuelta', v = it.res.vueltas[V - 1], s = P[K].vs[V - 1], tot = it.res.vueltas.length, x = punto && s && s.find(function (y) { return punto.i >= y.a && punto.i < y.a + y.n; }), t = D.renglon(v, fi, function (c) { return D.hexId(it.mapa[c]); });
        h += '<div class="si-nav">' + G.red('sivuelta', 'atras', G1 + ' anterior', ' data-d="-1"' + (V > 1 ? '' : ' disabled')) + '<p><b>' + G1 + ' ' + V + '</b> de ' + tot + '<small>' + v.n + ' puntos</small></p>' + G.red('sivuelta', 'sig', G1 + ' siguiente', ' data-d="1"' + (V < tot ? '' : ' disabled')) + '</div>';
        h += '<div class="si-cuerpo" aria-live="polite">' + (s ? strip(s) : '<p class="jg-dice">Esta ' + G1.toLowerCase() + ' se lee mejor en palabras.</p>') + '<p class="si-texto">' + t + '</p>' + (x ? '<p class="jg-aviso">Punto ' + (punto.i + 1) + ': ' + esc(GU.nombre(x.op, 1, x.heb).replace(/^1 /, '')) + '.</p>' : '') + leyenda(usados(P[K])) + '<p class="jg-dice nota">' + (x ? 'El marco es el punto que tocaste.' : fi ? 'El marco es el primer punto del dibujo.' : 'El marco es el primer punto. Se lee hacia la izquierda, como tejes.') + '</p></div><div class="jg-pie"><button type="button" class="jg-gran si" data-j="sale">Listo</button></div>';
      }
      b.innerHTML = h; var e = b.querySelector('.jg-rueda'), q = e && e.querySelector('[aria-pressed=true]'); if (e) { e.scrollLeft = y; if (q && (q.offsetLeft < y || q.offsetLeft + q.offsetWidth > y + e.clientWidth)) e.scrollLeft = q.offsetLeft - 14; } if (fj && (q = b.querySelector(fj)) && !q.disabled) q.focus({ preventScroll: true });
    }
    function abre(k, v) { K = k; V = v || 1; punto = null; }
    return {
      pinta: pinta, abre: abre, activa: activa,
      sale: function () { D.visor.deUna(function () { D.visor.simbolos(null); D.visor.marcar(null); if (acerca !== 1) D.visor.zoom(1 / acerca); acerca = 1; D.visor.vista(-0.45, 0.12); D.ver3d(); }); caras = null; visto = null; punto = null; },
      toco: function (h) { if (!h || !P[h.key]) return; G.suena('toca'); if (K !== h.key) { abre(h.key, h.v); pinta(); return; } V = h.v; punto = h.puntos === P[K].n[V - 1] ? { i: h.i } : null; pinta(); },
      hace: { sipieza: function (t) { abre(t.dataset.k); pinta(); }, sivuelta: function (t) { V += +t.dataset.d; punto = null; pinta(); }, sitodos: function () { todos = !todos; pinta(); }, sizoom: function (t) { var a = Math.max(0.64, Math.min(4, acerca * +t.dataset.d)); D.visor.zoom(a / acerca); acerca = a; G.pisar(); } }
    };
  }
  var api = { cual: cual, glifo: glifo, clase: clase, color: color, svg: svg, traza: traza, deVuelta: deVuelta, dePieza: dePieza, usados: usados, resumida: resumida, lugares: lugares, voltea: voltea, crear: crear };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.LRSimbolos = api;
})(typeof window !== 'undefined' ? window : this);
