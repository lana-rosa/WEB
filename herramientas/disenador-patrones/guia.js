/* Guía de tejido punto por punto con medidor de tiempo.
   Primera parte (LRGuia.pasos, ritmo, cuentas…): solo cuentas, sin pantalla; se prueba con probar_guia.js.
   Segunda parte (LRGuia.crear): la pantalla «Punto por punto» y la ventana «Minutos de cada pieza», que usa juego.js.
   Lo medido vive en el diseño: E.tejido = { clave de la pieza: { n: cuál de las iguales (0, 1…), p: [vuelta, paso] donde va,
     s: [ { vuelta: [segundos, puntos] } por cada una ] } }. puntos = 0 mientras la vuelta está a medias; si después cambia el patrón y ya
   no coincide con los puntos de la vuelta, esa medida no se usa. Solo se escribe al usar la guía. No entra en deshacer. */
(function (raiz) {
  'use strict';
  var UNO = { pb: ['punto bajo', 'puntos bajos'], pd: ['punto deslizado', 'puntos deslizados'], mpa: ['medio punto alto', 'medios puntos altos'], pa: ['punto alto', 'puntos altos'], pad: ['punto alto doble', 'puntos altos dobles'], pat: ['punto alto triple', 'puntos altos triples'], aum: ['aumento', 'aumentos'], dism: ['disminución', 'disminuciones'], dism3: ['disminución de 3', 'disminuciones de 3'], pina: ['piña', 'piñas'], puff: ['puff', 'puff'], popcorn: ['popcorn', 'popcorn'], cruz: ['cruzado', 'cruzados'], hueco: ['calado', 'calados'], cang: ['punto cangrejo', 'puntos cangrejo'], picot: ['punto bajo con picot', 'puntos bajos con picot'], cad: ['cadena', 'cadenas'] };
  var CORTO = { pina: 'piña', hueco: 'calado', cruz: 'cruz.', cang: 'cangr.', dism3: 'dism 3', aum3: 'aum 3' };
  var HEBRA = { A: ' en relieve por delante', P: ' en relieve por detrás', T: ' en la hebra trasera', D: ' en la hebra delantera' };
  function nombre(op, k, heb) { // «3 puntos bajos», «1 aumento»
    var m, t; if (op === 'salta') return 'salta ' + k + (k === 1 ? ' punto' : ' puntos');
    if ((m = /^aum(\d)?(?:-(\w+))?$/.exec(op)) && (m[1] > 2 || m[2])) { var u = UNO[m[2] || 'pb'] || [m[2], m[2]]; t = +m[1] > 2 ? m[1] + ' ' + u[1] + ' en el mismo punto' : (k > 1 ? k + ' aumentos de ' : '1 aumento de ') + u[0]; if (+m[1] > 2 && k > 1) t += ', ' + k + ' veces'; }
    else if ((m = /^dism-(\w+)$/.exec(op))) t = k + (k > 1 ? ' disminuciones de ' : ' disminución de ') + (UNO[m[1]] || [m[1]])[0];
    else { var x = UNO[op] || UNO[op.replace(/\d+$/, '')] || [op, op]; t = k + ' ' + x[k > 1 ? 1 : 0]; if ((m = /^(?:pina|popcorn|puff)(\d+)$/.exec(op))) t += ' de ' + m[1]; }
    return t + (HEBRA[heb] || '');
  }
  function corto(op) { return CORTO[op] || CORTO[op.replace(/\d+$/, '')] || (/^aum\d/.test(op) ? 'aum ' + op.charAt(3) : op.replace(/-.*/, '')); }
  // Los pasos de una vuelta: uno por cada cosa que hace la mano. { op, k: 1, de, a: puntos que deja (de 1 en adelante), c, c2: colores, heb }
  function pasos(v, M) {
    var l = [], van = 0; (v.ops || []).forEach(function (o, i) { var n = M.sale(o); l.push({ op: o, k: 1, de: van + (n ? 1 : 0), a: van + n, c: v.col[Math.min(van, v.n - 1)], c2: v.col[Math.max(0, Math.min(van + n, v.n) - 1)], heb: v.heb && v.heb[i] || '' }); van += n; });
    return van === v.n && l.length && !v.tira ? l : [{ op: '', k: 1, de: 1, a: v.n, c: v.col[0], c2: v.col[v.n - 1], entera: true }]; // si la cuenta no se deja leer, la vuelta va entera
  }
  function igual(a, b) { return a && b && a.op === b.op && a.heb === b.heb && a.c === b.c && a.c2 === b.c2 && a.c === a.c2; }
  // Desde el paso i, hasta dónde llega un toque. modo: 'uno', 'grupo' (los iguales seguidos) o 'vuelta'
  function hasta(l, i, modo) { if (modo === 'vuelta') return l.length; var f = i + 1; if (modo === 'grupo') while (f < l.length && igual(l[i], l[f])) f++; return Math.min(f, l.length); }
  function peso(v, M) { var m = M.marcas(v); return m ? m.reduce(function (s, x) { return s + M.gasto(x); }, 0) : v.n; } // una piña gasta más hilo y más tiempo que un punto bajo
  function medida(T, c, v) { var x = T && T.s && T.s[c] && T.s[c][v.v]; return x && x[1] === v.n ? x[0] : null; }
  function ritmo(E, items, M) { // segundos por punto bajo, con lo medido en este diseño; null si aún no hay una vuelta completa
    var s = 0, p = 0, T = E.tejido || {}; items.forEach(function (it) { if (it.res && T[it.key]) (T[it.key].s || []).forEach(function (_, c) { it.res.vueltas.forEach(function (v) { var x = medida(T[it.key], c, v); if (x != null) { s += x; p += peso(v, M); } }); }); });
    return p >= 6 && s > 0 ? s / p : null;
  }
  function cuenta(E, it, M, R) { // minutos de una pieza
    var T = (E.tejido || {})[it.key], vs = it.res ? it.res.vueltas : [], n = T && T.s ? T.s.length : 0, comp = [], med = 0, vm = 0, c, todo = R ? vs.reduce(function (s, v) { return s + peso(v, M) * R; }, 0) : null;
    var una = null, faltan = 0; for (c = 0; c < n; c++) { var s = 0, k = 0, f = 0; vs.forEach(function (v) { var x = medida(T, c, v); if (x != null) { s += x; k++; } else { var y = T.s[c][v.v], g = y && !y[1] ? y[0] : 0; med += g; f += Math.max(g, peso(v, M) * (R || 0)); } }); med += s; /* la vuelta a medias también suma */ vm += k; if (k === vs.length && k) comp.push(s); else if (k && (una == null || f < faltan)) { una = s + f; faltan = f; } }
    var pieza = comp.length ? comp.reduce(function (a, b) { return a + b; }, 0) / comp.length : una != null ? una : todo;
    return { medido: med, vueltas: vm, total: vs.length, completas: comp.length, pieza: pieza, todas: pieza == null ? null : pieza * it.cantidad, real: comp.length >= it.cantidad };
  }
  function falta(E, it, M, R, van, hechos, l) { // segundos que quedan de la pieza que se está tejiendo
    if (!R) return null; var vs = it.res.vueltas, s = 0; for (var k = van; k < vs.length; k++) s += peso(vs[k], M) * R; if (vs[van] && hechos) s -= peso(vs[van], M) * R * hechos / l.length; return Math.max(0, s);
  }
  function reloj(s) { s = Math.floor(s); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  function dura(s) { if (s < 60) return Math.round(s) + ' s'; var m = Math.round(s / 60), h = Math.floor(m / 60); return h ? h + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : '') : m + ' min'; }
  function dec(x) { return x.toFixed(1).replace('.', ','); }

  // ---------- pantalla ----------
  var LIVE = 'lrGuia', MODO = 'lrGuiaModo';
  function crear(D, G) { // D: el diseñador (index.html). G: lo que presta el juego (juego.js)
    var M = D.M, esc = D.esc, jg = G.jg, anda = false, t0 = 0, seg = 0, duda = 0, i = 0, l = [], K = null, V = 0, dicho = '', tic = null, vela = null, modo = 'uno', seguro = null, de = null;
    try { modo = localStorage.getItem(MODO) || 'uno'; } catch (e) {} if (!/^(uno|grupo|vuelta)$/.test(modo)) modo = 'uno';
    function activa() { return document.body.dataset.jp === 'guia'; }
    function pz() { return G.pieza(); }
    function T(k) { var E = D.E; E.tejido = E.tejido || {}; var x = E.tejido[k] = E.tejido[k] || { n: 0, s: [{}] }; while (x.s.length <= x.n) x.s.push({}); return x; }
    function lee(k) { return (D.E.tejido || {})[k]; }
    function tope() { var R = ritmo(D.E, D.items(), M), p = pz(), v = p && p.it.res.vueltas[p.van]; return Math.max(600, R && v ? 2 * R * peso(v, M) : 0); } // más de esto sin un toque: se pregunta
    function junta() { // pasa al contador lo corrido desde la última vez. false: pasó demasiado y hay que preguntar
      if (!anda) return true; var a = Date.now(), d = (a - t0) / 1000; if (d < 0) { t0 = a; return true; }
      if (d > tope()) { duda = d; anda = false; apaga(); return false; } seg += d; t0 = a; return true;
    }
    function vivo() { try { if (K == null) localStorage.removeItem(LIVE); else localStorage.setItem(LIVE, JSON.stringify({ d: D.E.disenoId, k: K, v: V, i: i, s: Math.round(seg * 10) / 10, t: anda ? t0 : duda ? Date.now() - duda * 1000 : 0 })); } catch (e) {} } // en este aparato, a cada toque: si la página se cierra sola, no se pierde nada
    function guarda(nube) { // al diseño: al terminar la vuelta, al parar y al salir
      if (K == null || !D.E.disenoId || de !== D.E.disenoId) return; var hay = lee(K); if (!hay && !seg && !i) return;
      var x = T(K); x.p = [V, i]; if (seg > 0) x.s[x.n][V] = [Math.round(seg * 10) / 10, 0]; if (nube !== false) D.guardar();
    }
    function carga() { // la vuelta que sigue en la pieza abierta
      var p = pz(), E = D.E; anda = false; apaga(); K = p.it.key; V = p.van + 1; de = E.disenoId; i = 0; seg = 0; duda = 0; seguro = null; l = [];
      if (p.van >= p.tot) { V = p.tot; return; } l = pasos(p.it.res.vueltas[p.van], M);
      var x = lee(K), g = x && x.s[x.n] && x.s[x.n][V], w = null; if (g) seg = g[0]; if (x && x.p && x.p[0] === V) i = x.p[1];
      try { w = JSON.parse(localStorage.getItem(LIVE)); } catch (e) {} if (w && w.d === E.disenoId && w.k === K && w.v === V && w.s >= seg) { seg = w.s; i = w.i; if (w.t) { anda = true; t0 = w.t; if (junta()) prende(); } }
      i = Math.max(0, Math.min(l.length - 1, i | 0));
    }
    function prende() { if (!tic) tic = setInterval(late, 1000); try { if (navigator.wakeLock && !vela) navigator.wakeLock.request('screen').then(function (x) { if (!anda) { x.release(); return; } vela = x; x.addEventListener('release', function () { vela = null; }); }, function () {}); } catch (e) {} } // que no se apague la pantalla mientras teje
    function apaga() { clearInterval(tic); tic = null; if (vela) { try { vela.release(); } catch (e) {} vela = null; } }
    function late() { if (!activa()) return; if (!junta()) { vivo(); bandeja(); return; } var e = jg.querySelector('.gu-reloj b'); if (e) e.textContent = reloj(total()); }
    function total() { var x = lee(K), s = 0; if (x && x.s[x.n]) Object.keys(x.s[x.n]).forEach(function (v) { if (+v !== V || !l.length) s += x.s[x.n][v][0]; }); return s + (l.length ? seg : 0); }
    function para() { if (anda) { junta(); anda = false; } apaga(); vivo(); }

    function pinta(nueva) {
      var p = pz(); if (!p || !p.tot) { G.pon('camino'); return; }
      if (nueva || !jg.querySelector('.jg-guia')) { G.aSuLugar(); jg.innerHTML = G.cab(G.red('guiasale', 'atras', 'Volver a la pieza'), G.nom(p), G.red('minutos', 'reloj', 'Minutos de cada pieza')) + '<div class="jg-dos jg-guia"><div class="jg-escena">' + G.TAP + '</div><div class="jg-bandeja"></div></div>'; G.alEscenario(); if (D.modo() !== 'pieza') D.ponerModo('pieza'); dicho = ''; }
      if (nueva || K !== p.it.key || de !== D.E.disenoId || V !== Math.min(p.van + 1, p.tot) || !l.length !== (p.van >= p.tot)) carga(); else l = p.van < p.tot ? pasos(p.it.res.vueltas[p.van], M) : [];
      if (l.length) i = Math.min(i, l.length - 1); bandeja(); dibuja(true);
    }
    function dibuja(otra) { var p = pz(); if (!l.length) { D.ver3d(); G.pisar(); return; } var x = l[i]; D.hastaPunto(V, x.de - 1, x.op === 'salta' ? x.de - 1 : (modo === 'uno' ? x.a : l[hasta(l, i, modo) - 1].a), p.it.res.vueltas[V - 1].n, otra); G.tapiz(); }
    function bolitas(p) { // la vuelta en una fila de puntos: lo hecho, lo que sigue y lo que falta
      var f = hasta(l, i, modo), a = Math.max(0, Math.min(i - 2, l.length - 9)), h = ''; if (l[0].entera) return '';
      for (var k = a; k < Math.min(l.length, a + 9); k++) { var x = l[k]; h += '<li class="' + (k < i ? 'ya' : k < f ? 'va' : '') + '"><i style="background:' + D.hexId(p.it.mapa[x.c]) + '">' + (k < i ? '<svg class="i" viewBox="0 0 24 24"><path d="M5 13l5 5L20 7"/></svg>' : '') + '</i>' + esc(corto(x.op)) + '</li>'; }
      return '<ol class="gu-fila" aria-hidden="true">' + h + '</ol>';
    }
    function avisos(p, v, f) {
      var r = p.it.res.resumen, prox = l[f] || null, c = l[f - 1].c2, h = [], sig = p.it.res.vueltas[V]; if (!prox && sig) prox = { c: sig.col[0] };
      if (i === 0) { var ant = V > 1 && p.it.res.vueltas[V - 2]; if (r.cerrada && r.rellenar === V) h.push('Rellena antes de esta ' + p.l + '.'); if (V === 1) h.push(v.cad ? 'Primero haz ' + v.cad + ' cadenas.' : r.filas ? '' : 'Va dentro del anillo mágico.'); else if (r.filas) h.push('Haz 1 cadena y gira el tejido.'); if (ant && ant.col[ant.n - 1] !== l[0].c && l[0].c) h.push('Desde aquí va ' + low(l[0].c) + '.'); }
      if (l.slice(i, f).some(function (x) { return x.c !== x.c2; })) h.push('Este aumento lleva los dos colores: primero ' + low(l[i].c) + ' y después ' + low(l[f - 1].c2) + '.');
      if (prox && prox.c && c && prox.c !== c) h.push('Haz el último lazo de este punto con ' + low(prox.c) + ': ahí cambia el color.');
      if (f === l.length && v.resto) h.push('Al final deja ' + v.resto + ' sin tejer.');
      return h.filter(Boolean).join(' ');
    }
    function low(c) { return String(c || '').toLowerCase(); }
    function bandeja() {
      var p = pz(), b = jg.querySelector('.jg-guia .jg-bandeja'); if (!b || !p) return; var foco = document.activeElement && document.activeElement.closest && document.activeElement.closest('.jg-guia [data-j]'), fj = foco && foco.dataset.j + '|' + (foco.dataset.k || '');
      var R = ritmo(D.E, D.items(), M), F = l.length ? falta(D.E, p.it, M, R, V - 1, i, l) : null, h, G1 = p.l === 'fila' ? 'Fila' : 'Vuelta';
      h = '<div class="gu-reloj' + (anda ? ' anda' : '') + '"><span role="timer" aria-label="Tiempo de esta pieza">' + G.i('reloj') + '<b>' + reloj(total()) + '</b></span><span>' + (!l.length ? 'de esta pieza' : F != null ? 'Faltan unos ' + dura(Math.max(60, F)) : anda ? 'Midiendo tu ritmo' : 'En pausa') + '</span></div>';
      if (duda) h += '<div class="jg-ahora gu-duda"><h2>¿Seguías tejiendo?</h2><p>Pasaron ' + dura(duda) + ' desde el último toque.</p><div class="gu-dos"><button type="button" class="jg-min" data-j="guiasi">Sí, súmalos</button><button type="button" class="jg-min" data-j="guiano">No, no los sumes</button></div></div>';
      else if (!l.length) {
        var c = cuenta(D.E, p.it, M, R), x = lee(K), s = G.sigue(), n = x ? x.n + 1 : 1, tot = p.it.cantidad;
        h += '<div class="jg-ahora"><h2>¡Pieza terminada!</h2>' + (x && total() ? '<p class="g m">' + dura(total()) + '</p>' + (R ? '<p>Tu ritmo: ' + dec(R) + ' segundos por punto.</p>' : '') + (c.completas ? '' : '<p>Hay vueltas que no se midieron.</p>') : '<p>No se midió el tiempo de esta pieza.</p>') + (tot > 1 ? '<p>' + (n < tot ? 'Llevas ' + n + ' de ' + tot + ' iguales.' : 'Ya tejiste las ' + tot + ' iguales.') + '</p>' : '') + '</div>';
        h += '<div class="jg-pie"><button type="button" class="jg-gran jg-cuad" data-j="guiamenos" aria-label="Volver un paso" title="Volver un paso">' + G.i('undo') + '</button>' + (tot > 1 && n < tot ? '<button type="button" class="jg-gran si" data-j="guiaotra">Tejer la ' + (n + 1) + ' de ' + tot + '</button>' : s ? '<button type="button" class="jg-gran si" data-j="guiapieza" data-n="' + s.n + '">Sigue: ' + esc(G.nom(s).toLowerCase()) + '</button>' : '<button type="button" class="jg-gran si" data-j="minutos">Ver los minutos</button>') + '</div>';
      } else {
        var v = p.it.res.vueltas[V - 1], f = hasta(l, i, modo), a = l[i], z = l[f - 1], que = modo === 'vuelta' && f - i > 1 || a.entera ? '' : nombre(a.op, f - i, a.heb), av = avisos(p, v, f), de1 = Math.max(1, a.de), cual = a.op === 'salta' ? '' : (de1 === z.a ? 'Punto ' + de1 : 'Puntos ' + de1 + ' a ' + z.a) + ' de ' + v.n;
        h += '<div class="jg-cuenta"><span>' + G1 + ' ' + V + ' de ' + p.tot + '</span><span>' + cual + '</span></div><div class="jg-barra"><i style="width:' + 100 * i / l.length + '%"></i></div>' + bolitas(p);
        h += '<div class="jg-ahora" aria-live="polite">' + (que ? '<p class="g' + (que.length > 34 ? ' p' : que.length > 15 ? ' m' : '') + '">' + que.charAt(0).toUpperCase() + que.slice(1) + '</p>' : '<p class="g p">' + D.renglon(v, p.l === 'fila', function (q) { return D.hexId(p.it.mapa[q]); }) + '</p>') + (que && a.c ? '<p class="c"><i style="background:' + D.hexId(p.it.mapa[a.c]) + '"></i>' + esc(a.c.charAt(0) + low(a.c).slice(1)) + '</p>' : '') + (av ? '<p class="jg-aviso">' + esc(av) + '</p>' : '') + '</div><p class="jg-luego">' + esc(dicho) + '</p>';
        h += '<div class="jg-seg gu-modo" role="group" aria-label="Cuánto avanza cada toque">' + [['uno', 'Un punto'], ['grupo', 'Los iguales'], ['vuelta', 'La ' + p.l]].map(function (q) { return '<button type="button" data-j="guiamodo" data-k="' + q[0] + '" aria-pressed="' + (modo === q[0]) + '">' + q[1] + '</button>'; }).join('') + '</div>';
        h += '<div class="jg-pie"><button type="button" class="jg-gran jg-cuad" data-j="guiamenos" aria-label="Volver un paso" title="Volver un paso"' + (i || V > 1 ? '' : ' disabled') + '>' + G.i('undo') + '</button>' + (anda ? '<button type="button" class="jg-gran jg-cuad" data-j="guiapausa" aria-label="Pausar el tiempo" title="Pausar el tiempo">' + G.i('para') + '</button><button type="button" class="jg-gran si" data-j="guiahecho">¡Hecho!</button>' : '<button type="button" class="jg-gran si" data-j="guiapausa">' + G.i('play') + (seg || i || V > 1 ? 'Seguir tejiendo' : 'Empezar a tejer') + '</button>') + '</div>';
      }
      b.innerHTML = h; if (fj) { var q = [...b.querySelectorAll('[data-j]')].find(function (e) { return e.dataset.j + '|' + (e.dataset.k || '') === fj; }) || b.querySelector('.jg-gran.si'); if (q) q.focus({ preventScroll: true }); }
    }
    function hecho() {
      if (!anda || !l.length) return; if (!junta()) { vivo(); bandeja(); return; }
      var p = pz(), f = hasta(l, i, modo); dicho = '';
      if (f < l.length) { i = f; vivo(); G.suena('pone'); bandeja(); dibuja(); return; }
      var x = T(K), v = p.it.res.vueltas[V - 1], E = D.E, s = seg; x.s[x.n][V] = [Math.round(seg * 10) / 10, v.n]; E.progreso = E.progreso || {}; E.historial = E.historial || []; E.historial.push([K, E.progreso[K] || 0]); E.progreso[K] = V;
      if (V >= p.tot) { x.p = [V, 0]; l = []; i = 0; seg = 0; anda = false; apaga(); K = p.it.key; vivo(); try { localStorage.removeItem(LIVE); } catch (e) {} D.guardar(); G.gana(); bandeja(); dibuja(); return; }
      V++; i = 0; seg = 0; x.p = [V, 0]; l = pasos(p.it.res.vueltas[V - 1], M); dicho = (p.l === 'fila' ? 'Fila ' : 'Vuelta ') + (V - 1) + ' lista en ' + reloj(s) + '.'; var g = x.s[x.n][V]; if (g) seg = g[0]; vivo(); D.guardar(); G.suena('pone'); bandeja(); dibuja(true);
    }
    function menos() {
      if (duda) return; if (!junta()) { vivo(); bandeja(); return; } dicho = ''; G.suena('atras');
      if (l.length && i) { if (modo === 'vuelta') i = 0; else { i--; if (modo === 'grupo') while (i && igual(l[i - 1], l[i])) i--; } vivo(); bandeja(); dibuja(); return; }
      var p = pz(), E = D.E, w = l.length ? V - 1 : V; if (w < 1) return; var x = lee(K); if (l.length && x && seg) x.s[x.n][V] = [Math.round(seg * 10) / 10, 0]; // la vuelta de atrás se abre otra vez y sigue sumando
      E.historial = E.historial || []; E.historial.push([K, E.progreso[K] || 0]); E.progreso[K] = w - 1; V = w; l = pasos(p.it.res.vueltas[V - 1], M); i = modo === 'vuelta' ? 0 : l.length - 1; if (modo === 'grupo') while (i && igual(l[i - 1], l[i])) i--; seg = x && x.s[x.n][V] ? x.s[x.n][V][0] : 0; if (x) { x.p = [V, i]; if (x.s[x.n][V]) x.s[x.n][V][1] = 0; } vivo(); D.guardar(); bandeja(); dibuja(true);
    }
    function pausa() { if (anda) { if (!junta()) { vivo(); bandeja(); return; } anda = false; apaga(); vivo(); guarda(); } else { anda = true; t0 = Date.now(); prende(); vivo(); } bandeja(); }
    function responde(si) { if (si) seg += duda; duda = 0; anda = true; t0 = Date.now(); prende(); vivo(); guarda(); bandeja(); }
    function sale() { if (K != null && de === D.E.disenoId && l.length) { if (duda) duda = 0; para(); guarda(); } anda = false; apaga(); K = null; l = []; vivo(); } // lo dudoso no se suma si se sale sin contestar
    function otra(p) { var x = lee(p.it.key); if (!x) return; if (Object.keys(x.s[x.n] || {}).length) { x.n++; x.s[x.n] = {}; } delete x.p; } // empieza otra igual: su tiempo va aparte
    function tejeOtra() { var p = pz(), E = D.E; T(K); otra(p); E.progreso[K] = 0; K = null; D.guardar(); pinta(); pausa(); }
    function cambiaModo(k) { modo = k; try { localStorage.setItem(MODO, k); } catch (e) {} if (k === 'vuelta') i = 0; bandeja(); dibuja(); }

    // ---------- minutos de cada pieza ----------
    function lista() {
      var E = D.E, its = D.items().filter(function (x) { return x.res; }), R = ritmo(E, its, M), tot = 0, med = 0, todoReal = true, hay = false, h = '';
      var filas = its.map(function (it) { var c = cuenta(E, it, M, R), n = it.cantidad; med += c.medido; if (c.medido) hay = true; if (c.todas == null) todoReal = false; else tot += c.todas; if (!c.real) todoReal = false;
        var d = c.real ? 'Medida completa' + (n > 1 ? ' (las ' + n + ')' : '') : c.completas ? 'Medida ' + c.completas + ' de ' + n + '; las otras, calculadas' : c.vueltas ? c.vueltas + ' de ' + c.total + ' vueltas medidas; el resto, calculado' : R ? 'Sin medir; calculado con tu ritmo' : 'Sin medir';
        return '<li><span><b>' + esc(it.nombre) + (n > 1 ? ' (' + n + ')' : '') + '</b><small>' + d + (n > 1 && c.pieza != null ? ' · ' + dura(c.pieza) + ' cada una' : '') + '</small></span><b class="' + (c.real ? 'real' : '') + '">' + (c.todas == null ? '—' : (c.real ? '' : '≈ ') + dura(c.todas)) + '</b>' + (c.medido || lee(it.key) ? '<button type="button" class="sec min" data-j="borratiempo" data-k="' + esc(it.key) + '">' + (seguro === it.key ? '¿Borrar?' : 'Borrar') + '</button>' : '<span></span>') + '</li>'; });
      h = '<div class="datos">' + (R ? '<div class="dato"><b>' + (todoReal ? '' : '≈ ') + dura(tot) + '</b><span>' + (todoReal ? 'todo el tejido, medido' : 'todo el tejido, en parte calculado') + '</span></div><div class="dato"><b>' + dura(med) + '</b><span>medidos hasta ahora</span></div><div class="dato"><b>' + dec(R) + ' s</b><span>por punto, tu ritmo</span></div>' : '') + '</div>';
      if (!R) h += '<p class="nota">Aún no hay tiempos. Abre una pieza, toca «Punto por punto» y termina una vuelta: ahí se conoce tu ritmo.</p>';
      h += '<ul class="gu-lista">' + filas.join('') + '</ul><p class="nota">Es solo el tejido: no incluye rellenar, coser ni bordar.</p>' + (hay ? '<button type="button" class="sec" data-j="copiaminutos">Copiar los minutos</button>' : '');
      document.getElementById('mi-todo').innerHTML = h;
    }
    function abreLista() { if (activa() && l.length) { if (anda) junta(); vivo(); guarda(false); } seguro = null; lista(); document.getElementById('dlg-minutos').showModal(); }
    function borra(k) {
      if (seguro !== k) { seguro = k; lista(); return; } seguro = null; delete D.E.tejido[k]; if (!Object.keys(D.E.tejido).length) delete D.E.tejido;
      if (activa() && K === k) { anda = false; apaga(); seg = 0; duda = 0; i = 0; vivo(); } D.guardar(); lista(); if (activa()) bandeja();
    }
    function texto() {
      var E = D.E, its = D.items().filter(function (x) { return x.res; }), R = ritmo(E, its, M), t = 0, ok = true, f = its.map(function (it) { var c = cuenta(E, it, M, R); if (c.todas != null) t += c.todas; if (!c.real) ok = false; return it.nombre + (it.cantidad > 1 ? ' (' + it.cantidad + ')' : '') + ': ' + (c.todas == null ? 'sin medir' : dura(c.todas) + (c.real ? ' (medido)' : ' (calculado en parte)')); });
      return (E.titulo || 'Muñeco') + ': minutos de tejido\n' + f.join('\n') + (R ? '\nTotal: ' + dura(t) + (ok ? ' (medido)' : ' (calculado en parte)') + '\nRitmo: ' + dec(R) + ' segundos por punto' : '') + '\nNo incluye rellenar, coser ni bordar.';
    }
    function copia(b) { var t = texto(), ok = function () { b.textContent = 'Copiado'; }, mal = function () { var a = document.createElement('textarea'); a.value = t; b.after(a); a.rows = 6; a.select(); try { if (document.execCommand('copy')) { a.remove(); ok(); return; } } catch (e) {} b.textContent = 'Cópialos de aquí'; }; try { navigator.clipboard.writeText(t).then(ok, mal); } catch (e) { mal(); } }

    document.addEventListener('visibilitychange', function () {
      if (!activa() || K == null) return; if (document.hidden) { if (l.length) { junta(); vivo(); guarda(); } } else { if (anda) { if (junta()) prende(); vivo(); } bandeja(); }
    });
    addEventListener('pagehide', function () { if (activa() && l.length) { junta(); vivo(); guarda(); } });
    document.addEventListener('keydown', function (e) { // teclado o pedal: espacio, Enter o → avanza; ← vuelve; P pausa
      if (!activa() || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey || duda) return; var b = e.target.closest && e.target.closest('button,input,select,textarea'), k = e.key;
      if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' || k === 'Enter') && !b) { e.preventDefault(); if (e.repeat) return; if (anda) hecho(); else if (l.length) pausa(); } else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); menos(); } else if (/^p$/i.test(k) && l.length) { e.preventDefault(); pausa(); }
    });
    return { pinta: pinta, sale: sale, otra: otra, activa: activa, lista: lista,
      hace: { guiahecho: hecho, guiamenos: menos, guiapausa: pausa, guiasi: function () { responde(true); }, guiano: function () { responde(false); }, guiaotra: tejeOtra, guiamodo: function (t) { cambiaModo(t.dataset.k); }, minutos: abreLista, borratiempo: function (t) { borra(t.dataset.k); }, copiaminutos: copia } };
  }
  raiz.LRGuia = { pasos: pasos, hasta: hasta, nombre: nombre, corto: corto, peso: peso, ritmo: ritmo, cuenta: cuenta, falta: falta, reloj: reloj, dura: dura, crear: crear };
})(typeof window === 'undefined' ? globalThis : window);
if (typeof module !== 'undefined') module.exports = globalThis.LRGuia;
