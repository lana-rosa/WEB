/* Dibujar una pieza con el dedo (30-dic-2026, pedido de Jennifer): del borde dibujado salen las vueltas.
   Primera parte: cuentas sin pantalla (probar_silueta.js). La silueta se guarda en la pieza: forma «dibujo», trazo = medio ancho de 0 a 100
   en alturas parejas, de abajo hacia arriba; ancho y alto en cm; arriba = se empieza por arriba; plana; cerrada. Las vueltas las saca motor.js.
   Segunda parte (crear): la pantalla «Dibuja tu pieza».
   window.LRSilueta; node: module.exports. */
(function (raiz) {
  'use strict';
  var N = 48; // partes en que se divide el alto
  function lim(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function maximo(l) { return Math.max.apply(null, l); }
  function suaviza(r, veces) { // quita el temblor del dedo sin correr las puntas ni achicar la pieza
    var a = r.slice(), m = maximo(r); for (var k = 0; k < veces; k++) a = a.map(function (x, i) { return i === 0 || i === a.length - 1 ? x : (a[i - 1] + 2 * x + a[i + 1]) / 4; });
    var n = maximo(a) || 1; return a.map(function (x) { return x * m / n; });
  }
  // Del recorrido del dedo a la silueta. pts: [[x, y]…] con y hacia arriba; eje: la x de la línea del centro.
  // Sirve medio borde (el otro lado sale igual) o el contorno entero (se promedia, porque el tejido en redondo sale parejo).
  // -> { y0, y1, r: [medio ancho en cada altura], entera } o null si es muy corto
  function deTrazo(pts, eje, minimo) {
    var l = pts.filter(function (p, i) { return !i || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 1e-6; }); if (l.length < 3) return null;
    var y0 = 1e9, y1 = -1e9, a = 0, b = 0, largo = 0; l.forEach(function (p, i) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); a = Math.max(a, eje - p[0]); b = Math.max(b, p[0] - eje); if (i) largo += Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]); });
    var f = l[l.length - 1], cierra = Math.hypot(f[0] - l[0][0], f[1] - l[0][1]) < largo * 0.18, entera = cierra || Math.min(a, b) > 0.3 * Math.max(a, b);
    if (y1 - y0 < (minimo || 0)) return null;
    var r = [], lado = b >= a ? 1 : -1, c = entera ? l.concat([l[0]]) : l;
    for (var k = 0; k <= N; k++) {
      var y = y0 + (y1 - y0) * lim(k / N, 0.004, 0.996), xs = [];
      for (var i = 1; i < c.length; i++) { var p = c[i - 1], q = c[i]; if ((p[1] - y) * (q[1] - y) <= 0 && p[1] !== q[1]) xs.push(p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1])); }
      r.push(!xs.length ? null : entera ? (maximo(xs) - Math.min.apply(null, xs)) / 2 : Math.max(0, maximo(xs.map(function (x) { return (x - eje) * lado; }))));
    }
    r = r.map(function (x, i) { if (x != null) return x; for (var d = 1; d <= N; d++) { if (r[i - d] != null) return r[i - d]; if (r[i + d] != null) return r[i + d]; } return 0; });
    r = suaviza(r, 4); return maximo(r) < (minimo || 0) / 6 ? null : { y0: y0, y1: y1, r: r, entera: entera };
  }
  // Mover el borde: lo que se arrastra a la altura «y» se va con el dedo y lo de alrededor lo sigue
  function empuja(s, y, medio) {
    var u = lim((y - s.y0) / (s.y1 - s.y0), 0, 1), i = u * N, j = Math.min(N - 1, Math.floor(i)), hoy = s.r[j] + (s.r[j + 1] - s.r[j]) * (i - j), d = Math.max(0, medio) - hoy;
    return Object.assign({}, s, { r: s.r.map(function (x, k) { var t = (k - i) / N / 0.085; return Math.max(0, x + d * Math.exp(-t * t / 2)); }) });
  }
  function trazo(r) { var m = maximo(r) || 1; return r.map(function (x) { return Math.round(x / m * 1000) / 10; }); }
  function proporcion(s) { return 2 * maximo(s.r) / (s.y1 - s.y0); } // ancho ÷ alto
  // La pieza que ya tiene una forma (bola, pera, oreja…) como silueta, para cambiarla con el dedo
  function dePieza(p, M, arriba) {
    if (p.forma === 'dibujo' && p.trazo) return { r: p.trazo.map(function (x) { return x * p.ancho / 200; }), alto: p.alto };
    var f = M.perfil(p), r = [], plana = p.forma === 'oreja'; for (var k = 0; k <= N; k++) r.push(f(p.alto * lim(k / N, 0.002, 0.998)) * (plana ? Math.PI / 2 : 1)); if (arriba) r.reverse(); return { r: r, alto: p.alto };
  }
  // ¿Conviene cerrarla? Si el final del dibujo es ancho, queda abierta para coserla
  function seCierra(r, arriba) { return (arriba ? r[0] : r[N]) < maximo(r) * 0.45; }

  // Cómo queda tejida: el ancho sale de los puntos de cada vuelta y la altura, de lo que recorren las vueltas sobre la forma
  // (igual que en el 3D). [{ y, r, va }] en cm desde donde se empieza; va = medio ancho que pedía el dibujo ahí
  function tejida(p, res, M) {
    var w = res.anchoPunto, h = res.altoVuelta, f = M.perfil(p), H = p.alto, K = 800, arco = [0], nV = res.vueltas.length, esc = p.plana ? Math.PI / 2 : 1, j = 0;
    for (var i = 1; i <= K; i++) arco.push(arco[i - 1] + Math.hypot(H / K, p.plana ? 0 : f(H * i / K) - f(H * (i - 1) / K)));
    var S = arco[K], l = [{ y: 0, r: 0, va: 0 }];
    res.vueltas.forEach(function (v, k) { var s = res.resumen.cerrada ? (k + 0.5) * S / nV : Math.min(S, (k + 0.5) * h); while (j < K && arco[j] < s) j++; l.push({ y: H * j / K, r: v.n * w / (p.plana ? 4 : 2 * Math.PI), va: f(H * j / K) * esc }); });
    l.push(res.resumen.cerrada ? { y: H, r: 0, va: 0 } : { y: H, r: l[nV].r, va: l[nV].va }); return l;
  }
  // Lo que hay que decirle: dónde el tejido no alcanza a seguir el dibujo. p = pieza con forma «dibujo»
  function revisa(p, res, M) {
    var l = tejida(p, res, M), w = res.anchoPunto, dice = [], peor = 0, donde = 0, n = res.vueltas.length, flaca = false;
    for (var k = 1; k <= n; k++) { var d = l[k].r - l[k].va; if (Math.abs(d) > Math.abs(peor)) { peor = d; donde = k; } if (k > 2 && k < n - 1 && res.vueltas[k - 1].n === 6 && d > w * 0.25) flaca = true; }
    if (res.resumen.maximo < 12) dice.push('Está muy delgada: con esta muestra solo caben ' + res.resumen.maximo + ' puntos en la parte más ancha. Hazla más grande.');
    else if (flaca) dice.push('La parte más delgada queda de 6 puntos, un poco más gruesa que tu dibujo: con menos no se puede tejer bien.');
    if (n < 5) dice.push('Salen solo ' + n + ' vueltas: a este tamaño casi no se nota la forma.');
    else if (Math.abs(peor) > Math.max(w * 1.3, p.ancho * 0.08) && !flaca) dice.push(donde < 5 && peor < 0 ? 'Donde empiezas queda más ' + (p.plana ? 'redonda' : 'angosta') + ' que en tu dibujo: el tejido se abre poco a poco.' : 'Cerca de la vuelta ' + donde + ' el tejido no alcanza a ' + (peor < 0 ? 'abrirse' : 'cerrarse') + ' tan rápido como tu dibujo: ahí queda más ' + (peor < 0 ? 'angosta' : 'ancha') + '.');
    return { l: l, alto: p.alto, ancho: res.resumen.anchoReal, peor: peor, donde: donde, dice: dice };
  }
  // En el 3D, el comienzo de la pieza queda donde ella lo dibujó. En estos papeles el 3D pone el comienzo arriba; en los otros, abajo.
  var COMIENZO_ARRIBA = /^(cabeza|cabeza-entera|orejas-paradas|orejas-redondas)$/, SIN_VOLTEAR = /^(cabeza-hocico|hocico|piernas|piernas-largas|cola.*|muslos|zapatos.*|cuerpo-4|cosida)$/;
  function comienzaArriba(papel) { return COMIENZO_ARRIBA.test(papel || ''); }
  function hayQueVoltear(p, papel) { return !!p && p.forma === 'dibujo' && !SIN_VOLTEAR.test(papel) && !!p.arriba !== comienzaArriba(papel); }
  function voltear(g) { // media vuelta mirando de frente: el frente sigue al frente
    var L = g.alto, v = function (a) { return [-a[0], L - a[1], a[2]]; }, u = function (a) { return a && [-a[0], -a[1], a[2]]; };
    return Object.assign({}, g, { q: g.q.map(function (q) { return Object.assign({}, q, { p: q.p.map(v), n: u(q.n) }); }),
      extras: (g.extras || []).map(function (e) { var x = Object.assign({}, e); if (e.p) x.p = v(e.p); if (e.pts) x.pts = e.pts.map(v); if (e.a) x.a = v(e.a); if (e.b) x.b = v(e.b); if (e.n) x.n = u(e.n); return x; }),
      anillos: g.anillos && g.anillos.map(function (a) { return Object.assign({}, a, { y: L - a.y }); }).reverse() });
  }

  // ---------- la pantalla ----------
  // D: { M, muestra(), color() -> hex }. abrir({ pieza, nueva, alListo(cambios) }): cambios = { forma, trazo, ancho, alto, arriba, plana, cerrada }
  function crear(D) {
    var doc = raiz.document, M = D.M, d = doc.createElement('dialog'); d.id = 'dlg-silueta'; d.setAttribute('aria-labelledby', 'si-tit');
    var I = { cierra: 'M6 6l12 12M18 6L6 18', undo: 'M9 5L4 10l5 5M4 10h10a5.5 5.5 0 0 1 0 11h-3', menos: 'M5 12h14', mas: 'M5 12h14M12 5v14' }, i = function (n) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="' + I[n] + '"/></svg>'; };
    d.innerHTML = '<div class="si-cab"><button type="button" class="si-red" data-si="cerrar" aria-label="Cerrar sin guardar" title="Cerrar">' + i('cierra') + '</button><h2 id="si-tit">Dibuja tu pieza</h2><button type="button" class="si-red" data-si="undo" aria-label="Deshacer el último trazo" title="Deshacer">' + i('undo') + '</button></div>' +
      '<div class="si-todo"><div class="si-hoja"><canvas aria-label="Hoja para dibujar la pieza con el dedo" role="img"></canvas><p class="si-guia" id="si-guia"></p></div>' +
      '<div class="si-lado"><p id="si-dice" role="status"></p>' +
      '<div class="si-op"><div class="si-alto"><span id="si-alto-t">Alto</span><button type="button" class="si-red" data-si="menos" aria-label="Más pequeña">' + i('menos') + '</button><label><input id="si-alto" type="number" inputmode="decimal" min="1" max="60" step="0.5" aria-labelledby="si-alto-t"> cm</label><button type="button" class="si-red" data-si="mas" aria-label="Más grande">' + i('mas') + '</button></div>' +
      seg('plana', 'Cómo va', [['', 'Rellena'], ['si', 'Plana, sin relleno']]) + seg('arriba', 'Por dónde se empieza a tejer', [['', 'Empieza abajo'], ['si', 'Empieza arriba']]) + seg('cerrada', 'Cómo termina', [['', 'Queda abierta'], ['si', 'Se cierra']]) + '</div>' +
      '<div class="si-pie"><button type="button" class="sec" data-si="otra">Dibujar otra vez</button><button type="button" data-si="listo">Sacar las vueltas</button></div></div></div>';
    doc.body.append(d);
    function seg(k, t, l) { return '<div class="si-seg" role="group" aria-label="' + t + '">' + l.map(function (x) { return '<button type="button" data-si="' + k + '" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
    var q = function (s) { return d.querySelector(s); }, c = q('canvas'), x = c.getContext('2d'), S, W = 0, H = 0, dedo = null, pts = [], pide = 0;
    // S: { s: silueta en la hoja (0 a 1 del alto, eje en 0), alto en cm, plana, arriba, cerrada, toco: ella escogió abierta o cerrada, antes: [] }
    function esc() { return H * 0.86; } // píxeles por unidad de la hoja
    function aHoja(e) { var b = c.getBoundingClientRect(); return [(e.clientX - b.left - W / 2) / esc(), (H * 0.93 - (e.clientY - b.top)) / esc()]; }
    function px(a, y) { return [W / 2 + a * esc(), H * 0.93 - y * esc()]; }
    function tope() { return (W / 2 - 8) / esc(); }
    function pieza() { if (!S.s) return null; var a = S.alto * proporcion(S.s); return { nombre: 'x', forma: 'dibujo', trazo: trazo(S.s.r), ancho: Math.round(a * 10) / 10, alto: S.alto, arriba: S.arriba, plana: S.plana, cerrada: S.cerrada && !S.plana, color: 'A', franjas: [], manchas: [] }; }
    function calcula() { S.res = S.rev = S.p = null; S.mal = ''; var p = pieza(); if (!p) return; if (p.ancho < 0.8 || p.ancho > 60) { S.mal = p.ancho < 1 ? 'Está muy delgada para tejerla. Hazla más grande o mueve el borde.' : 'Queda de más de 60 cm de ancho. Hazla más pequeña.'; return; } S.p = p; try { S.res = M.generar(p, D.muestra()); S.rev = revisa(p, S.res, M); } catch (e) { S.mal = 'Con esa forma no salen las vueltas. Prueba con otro dibujo.'; } }
    function guarda() { S.antes.push(JSON.stringify({ s: S.s, cerrada: S.cerrada })); if (S.antes.length > 40) S.antes.shift(); }
    function cm(n) { return String(Math.round(n * 10) / 10).replace('.', ','); }
    function textos() {
      var g = q('#si-guia'), t = q('#si-dice'), r = S.res; g.hidden = !!S.s || !!dedo; g.innerHTML = 'Dibuja aquí el borde de <b>un lado</b>, de arriba abajo.<br>El otro lado sale igual.';
      t.innerHTML = S.mal ? S.mal : r ? '<b>' + cm(S.rev.alto) + ' cm de alto por ' + cm(S.rev.ancho) + ' de ancho</b><span>' + r.vueltas.length + ' vueltas, ' + r.resumen.maximo + ' puntos en la más ancha</span>' + (S.rev.dice.length ? '<em>' + S.rev.dice.join(' ') + '</em>' : '<small>Aproximado, con tu muestra de ' + cm(D.muestra().pb4) + ' puntos por ' + cm(D.muestra().v4) + ' vueltas en 4 cm. Para corregir, arrastra el borde.</small>') : '<small>También puedes dibujar el contorno completo. Si no queda parejo, la pieza sale con el promedio de los dos lados.</small>';
      d.classList.toggle('sin-dibujo', !S.s); // la hoja, lo más grande posible mientras se dibuja
      if (doc.activeElement !== q('#si-alto')) q('#si-alto').value = S.alto;
      d.querySelectorAll('.si-seg button').forEach(function (b) { var k = b.dataset.si; b.setAttribute('aria-pressed', !!S[k] === !!b.dataset.v); if (k === 'cerrada') b.disabled = S.plana; if (k === 'arriba') b.parentNode.hidden = S.fija; }); // la cabeza siempre se empieza por arriba: así la cara queda en su lugar
      q('[data-si=undo]').disabled = !S.antes.length; q('[data-si=otra]').disabled = !S.s; q('[data-si=listo]').disabled = !S.res; q('[data-si=listo]').textContent = S.nueva ? 'Sacar las vueltas' : 'Cambiar las vueltas';
    }
    function pinta() { if (!pide) pide = raiz.requestAnimationFrame(function () { pide = 0; if (d.open) dibuja(); }); }
    function mide() { var b = c.getBoundingClientRect(), k = Math.min(3, raiz.devicePixelRatio || 1); if (!b.width) return; W = b.width; H = b.height; c.width = Math.round(W * k); c.height = Math.round(H * k); x.setTransform(k, 0, 0, k, 0, 0); dibuja(); }
    function camino(l) { x.beginPath(); l.forEach(function (p, k) { var a = px(p[0], p[1]); if (k) x.lineTo(a[0], a[1]); else x.moveTo(a[0], a[1]); }); }
    function dibuja() {
      var e = raiz.getComputedStyle(c), tinta = e.color, suave = e.borderTopColor, borde = e.borderBottomColor, papel = e.backgroundColor, s = S.s, y; x.clearRect(0, 0, W, H); x.lineJoin = x.lineCap = 'round';
      var g = esc() * (s ? (s.y1 - s.y0) / S.alto : 1 / 10); while (g < 9) g *= 5; // un cuadrito = 1 cm (o 5, si es muy grande)
      x.strokeStyle = suave; x.lineWidth = 1; x.beginPath(); var by = s ? px(0, s.y0)[1] : H * 0.93; for (y = by % g; y < H; y += g) { x.moveTo(0, y); x.lineTo(W, y); } for (y = W / 2 % g; y < W; y += g) { x.moveTo(y, 0); x.lineTo(y, H); } x.stroke();
      if (s && !(dedo && dedo.que === 'traza')) {
        var K = N, izq = [], der = []; s.r.forEach(function (r, k) { var h = s.y0 + (s.y1 - s.y0) * k / K; der.push([r, h]); izq.unshift([-r, h]); });
        if (S.res) { // la pieza como queda tejida: cada vuelta, una franja
          var l = S.rev.l, esq = (s.y1 - s.y0) / S.alto, T = l.map(function (o) { return [o.r * esq, S.arriba ? s.y1 - o.y * esq : s.y0 + o.y * esq]; }), col = D.color();
          x.fillStyle = col; camino(T.concat(T.slice().reverse().map(function (o) { return [-o[0], o[1]]; }))); x.closePath(); x.fill(); x.strokeStyle = oscuro(col) ? '#ffffff66' : '#2b222840'; x.lineWidth = 1.2; T.slice(1).forEach(function (o) { camino([[-o[0], o[1]], [o[0], o[1]]]); x.stroke(); });
          x.strokeStyle = oscuro(col) ? '#ffffffaa' : '#2b222888'; camino(T.concat(T.slice().reverse().map(function (o) { return [-o[0], o[1]]; }))); x.closePath(); x.stroke();
        }
        x.strokeStyle = tinta; x.lineWidth = 3.5; if (S.res) x.setLineDash([9, 7]); camino(der.concat(izq)); x.closePath(); x.stroke(); x.setLineDash([]);
        var m = px(0, S.arriba ? s.y1 : s.y0); x.fillStyle = tinta; x.beginPath(); x.arc(m[0], m[1], 6, 0, 7); x.fill(); x.font = '700 14px "Hanken Grotesk",system-ui,sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle'; var ty = lim(m[1] + (S.arriba ? -16 : 17), 12, H - 10); etiqueta('Empieza aquí', m[0] + 10, ty, tinta, papel);
        if (dedo && dedo.que === 'mueve') { x.fillStyle = tinta; [1, -1].forEach(function (z) { var b = px(z * dedo.r, dedo.y); x.beginPath(); x.arc(b[0], b[1], 9, 0, 7); x.fill(); }); }
      } else {
        x.strokeStyle = borde; x.lineWidth = 2; x.setLineDash([3, 8]); x.beginPath(); x.moveTo(W / 2, 6); x.lineTo(W / 2, H - 6); x.stroke(); x.setLineDash([]);
        if (pts.length) { x.strokeStyle = tinta; x.lineWidth = 5; camino(pts); x.stroke(); var A = 0, B = 0; pts.forEach(function (p) { A = Math.max(A, -p[0]); B = Math.max(B, p[0]); }); if (Math.min(A, B) <= 0.3 * Math.max(A, B)) { x.globalAlpha = 0.35; camino(pts.map(function (p) { return [-p[0], p[1]]; })); x.stroke(); x.globalAlpha = 1; } }
      }
    }
    function etiqueta(t, a, b, tinta, papel) { var w = x.measureText(t).width; a = Math.min(a, W - w - 8); x.lineWidth = 5; x.strokeStyle = papel; x.strokeText(t, a, b); x.fillStyle = tinta; x.fillText(t, a, b); }
    function oscuro(h) { var z = parseInt(String(h).slice(1), 16); return ((z >> 16) * 3 + (z >> 8 & 255) * 6 + (z & 255)) / 10 < 110; }
    c.addEventListener('pointerdown', function (e) {
      if (dedo || e.button > 0) return; e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (z) {} var p = aHoja(e);
      if (S.s) { var a = Math.abs(p[0]), k = lim((p[1] - S.s.y0) / (S.s.y1 - S.s.y0), 0, 1), r = S.s.r[Math.round(k * N)]; dedo = { id: e.pointerId, que: 'mueve', y: S.s.y0 + k * (S.s.y1 - S.s.y0), dif: a - r, de: S.s, r: r, ya: false }; } // no salta: se mueve lo que se mueva el dedo
      else { dedo = { id: e.pointerId, que: 'traza' }; pts = [p]; }
      textos(); pinta();
    });
    c.addEventListener('pointermove', function (e) {
      if (!dedo || e.pointerId !== dedo.id) return; e.preventDefault(); var l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (l.length ? l : [e]).forEach(function (v) { var p = aHoja(v), t = tope(); p[0] = lim(p[0], -t, t); p[1] = lim(p[1], -0.05, 1.05);
        if (dedo.que === 'traza') { var u = pts[pts.length - 1]; if (Math.hypot(p[0] - u[0], p[1] - u[1]) > 0.004) pts.push(p); } else { if (!dedo.lado) dedo.lado = p[0] < 0 ? -1 : 1; var r = lim(p[0] * dedo.lado - dedo.dif, 0, t); if (!dedo.ya && Math.abs(r - dedo.r) < 0.008) return; if (!dedo.ya) { dedo.ya = true; guarda(); } dedo.r = r; } });
      if (dedo.que === 'mueve' && dedo.ya) { S.s = empuja(dedo.de, dedo.y, dedo.r); calcula(); textos(); } pinta();
    });
    function suelta(e) {
      if (!dedo || e.pointerId !== dedo.id) return; var era = dedo; dedo = null;
      if (era.que === 'traza') { var s = e.type === 'pointercancel' ? null : deTrazo(pts, 0, 0.12); pts = []; if (s) { guarda(); S.s = { y0: s.y0, y1: s.y1, r: s.r }; if (!S.toco) S.cerrada = seCierra(s.r, S.arriba); } calcula(); textos(); if (!s) q('#si-dice').innerHTML = '<em>El trazo quedó muy corto. Pasa el dedo sin levantarlo, de una punta de la pieza a la otra.</em>'; }
      else { calcula(); textos(); } pinta();
    }
    c.addEventListener('pointerup', suelta); c.addEventListener('pointercancel', suelta);
    function alto(v) { v = Math.round(lim(v, 1, 60) * 2) / 2; if (!(v > 0)) return; S.alto = v; calcula(); textos(); pinta(); }
    d.addEventListener('click', function (e) {
      var b = e.target.closest('[data-si]'); e.stopPropagation(); if (!b || b.disabled) return; var k = b.dataset.si;
      if (k === 'cerrar') d.close(); else if (k === 'undo') { var o = JSON.parse(S.antes.pop()); S.s = o.s; S.cerrada = o.cerrada; }
      else if (k === 'otra') { guarda(); S.s = null; } else if (k === 'menos' || k === 'mas') { alto(S.alto + (k === 'mas' ? 0.5 : -0.5)); return; }
      else if (k === 'plana') { S.plana = !!b.dataset.v; if (S.plana && !S.dir) S.arriba = true; } // lo plano se empieza por la punta
      else if (k === 'arriba') { S.arriba = !!b.dataset.v; S.dir = true; if (S.s && !S.toco) S.cerrada = seCierra(S.s.r, S.arriba); } else if (k === 'cerrada') { S.cerrada = !!b.dataset.v; S.toco = true; }
      else if (k === 'listo') { var p = S.p; if (!S.res || !p) return; d.close(); S.alListo({ forma: 'dibujo', trazo: p.trazo, ancho: p.ancho, alto: p.alto, arriba: p.arriba, plana: p.plana, cerrada: p.cerrada }); return; }
      if (d.open) { calcula(); textos(); pinta(); }
    });
    q('#si-alto').addEventListener('input', function (e) { e.stopPropagation(); var v = parseFloat(e.target.value); if (v >= 1 && v <= 60) { S.alto = v; calcula(); textos(); pinta(); } });
    q('#si-alto').addEventListener('change', function (e) { e.stopPropagation(); e.target.blur(); alto(parseFloat(e.target.value) || S.alto); });
    q('#si-alto').addEventListener('keydown', function (e) { if (e.key === 'Enter') e.target.blur(); });
    d.addEventListener('close', function () { dedo = null; pts = []; if (S.alCerrar) S.alCerrar(); });
    new raiz.ResizeObserver(function () { if (d.open) mide(); }).observe(c);
    return { abrir: function (o) {
      var p = o.pieza, s = null, arriba = !!(p && (p.forma === 'dibujo' ? p.arriba : comienzaArriba(p.papel) || p.forma === 'oreja'));
      if (p && !o.nueva) { var z = dePieza(p, M, arriba), k = Math.min(0.94 / z.alto, 0.42 / maximo(z.r)); s = { y0: 0.5 - z.alto * k / 2, y1: 0.5 + z.alto * k / 2, r: z.r.map(function (a) { return a * k; }) }; }
      var pl = !!p && !o.nueva && (p.forma === 'dibujo' ? !!p.plana : p.forma === 'oreja');
      S = { fija: !!p && p.papel === 'cabeza', s: s, alto: p && !o.nueva ? p.alto : 6, plana: pl, arriba: arriba, dir: !!p && !o.nueva, cerrada: p && !o.nueva ? !!p.cerrada : true, toco: !!p && !o.nueva, antes: [], nueva: !!o.nueva, alListo: o.alListo, alCerrar: o.alCerrar };
      q('#si-tit').textContent = o.nueva ? 'Dibuja tu pieza' : 'Cambiar el dibujo'; calcula(); textos(); d.showModal(); mide();
    } };
  }
  var exp = { N: N, deTrazo: deTrazo, empuja: empuja, trazo: trazo, proporcion: proporcion, dePieza: dePieza, seCierra: seCierra, tejida: tejida, revisa: revisa, hayQueVoltear: hayQueVoltear, comienzaArriba: comienzaArriba, voltear: voltear, crear: crear };
  if (typeof module !== 'undefined' && module.exports) module.exports = exp; else raiz.LRSilueta = exp;
})(typeof window !== 'undefined' ? window : globalThis);
