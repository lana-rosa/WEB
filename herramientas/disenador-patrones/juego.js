/* Diseñador en formato de juego. Es una capa encima del diseñador: usa sus mismas funciones y guarda el diseño igual que antes
   (no agrega campos). Pantallas: taller · bases · disenos (en casa) y vestir · camino · vuelta (en un diseño); «todo» son las herramientas completas.
   window.LRJuego.iniciar(D) -> lo llama index.html al final; D trae las funciones y D.E el diseño abierto. */
(function (raiz) {
  'use strict';
  function iniciar(D) {
    var $ = D.$, esc = D.esc, P = 'taller', antes = 'camino', parte = null, alSalir = 'camino', ver = 'modelo', pag = 0, minis = {}, visorM = null, tMini = null, abierto = null, conSonido = false, SON = null;
    var T = { atras: 'M15 5l-7 7 7 7', sig: 'M9 5l7 7-7 7', bebe: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM9 11v.5M15 11v.5M9 15c2 1.7 4 1.7 6 0M12 4c-1.5 1-1 3 .5 3', mano: 'M12 3v18M3 12h18M12 3L9 6M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3', undo: 'M9 5L4 10l5 5M4 10h10a5.5 5.5 0 0 1 0 11h-3', menu: 'M4 7h16M4 12h16M4 17h16', lista: 'M4 6h.01M4 12h.01M4 18h.01M9 6h11M9 12h11M9 18h11', play: 'M8 5l11 7-11 7z', para: 'M8 5v14M16 5v14', ok: 'M5 13l5 5L20 7', reloj: 'M12 6a7.5 7.5 0 1 0 0 15 7.5 7.500 0 0 0 0-15zM12 9.500v4l2.500 1.500M9.500 3h5' };
    function i(n) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="' + T[n] + '"/></svg>'; }
    function red(a, n, t, x) { return '<button type="button" class="jg-red" data-j="' + a + '" aria-label="' + t + '" title="' + t + '"' + (x || '') + '>' + i(n) + '</button>'; }
    function cab(izq, t, der) { return '<header class="jg-top">' + izq + '<h1' + (t.length > 26 ? ' class="largo"' : '') + '>' + esc(t) + '</h1>' + der + '</header>'; }
    var jg = document.createElement('div'); jg.id = 'jg'; document.querySelector('.barra-top').before(jg);
    var cero = document.createElement('div'); cero.className = 'jg-cero'; cero.innerHTML = '<button type="button" class="sec" id="jg-cero">Empezar de cero, con mis propias piezas</button>'; $('casa').querySelector('.bases').append(cero);
    var papel = document.createElement('div'); papel.id = 'jg-papel'; papel.setAttribute('aria-hidden', 'true'); document.body.append(papel);
    var marco = $('lienzo').parentNode, lugarMarco = marco.parentNode, sigueMarco = marco.nextSibling;
    var gr = document.createElement('div'); gr.className = 'grupo g-juego';
    gr.innerHTML = '<button type="button" class="op en-diseno" data-j="casa">Mi taller</button><button type="button" class="op en-diseno" data-j="camino">Las piezas, paso a paso</button><button type="button" class="op en-diseno" data-j="patron">El patrón completo</button><button type="button" class="op en-diseno" data-j="forma">Forma y color</button><button type="button" class="op en-diseno" data-j="texturas">Texturas por zona</button><button type="button" class="op en-diseno" data-j="relleno">Relleno de cada pieza</button><button type="button" class="op en-diseno" data-j="costuras">Dónde se cose cada pieza</button><button type="button" class="op en-diseno" data-j="simbolos">Símbolos sobre el 3D</button><button type="button" class="op en-diseno" data-j="minutos">Minutos de cada pieza</button><button type="button" class="op en-diseno" data-j="hilos">Hilos</button><button type="button" class="op en-diseno" data-j="ficha">Ficha y PDF</button>' +
      '<button type="button" class="op en-taller" data-j="cero">Empezar de cero</button><button type="button" class="op en-taller" data-j="pedido">Abrir un pedido de «Tu amigurumi en 3D»</button><button type="button" class="op" data-j="sonido" aria-pressed="false">Prender los sonidos</button>';
    $('menu').querySelector('.menu-tit').after(gr);
    $('ir-casa').querySelector('span').textContent = 'Volver'; $('ir-casa').setAttribute('aria-label', 'Volver a las piezas');

    function suena(q) {
      if (!conSonido) return; try { SON = SON || new (raiz.AudioContext || raiz.webkitAudioContext)(); if (SON.state === 'suspended') SON.resume(); var t = SON.currentTime;
        ({ toca: [[620, 0]], pone: [[520, 0], [780, 0.06]], atras: [[600, 0], [430, 0.07]], gana: [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.32]] }[q] || []).forEach(function (n) { var o = SON.createOscillator(), g = SON.createGain(); o.type = 'triangle'; o.frequency.value = n[0]; g.gain.setValueAtTime(0.0001, t + n[1]); g.gain.exponentialRampToValueAtTime(0.14, t + n[1] + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + n[1] + 0.2); o.connect(g).connect(SON.destination); o.start(t + n[1]); o.stop(t + n[1] + 0.22); });
      } catch (e) {}
    }
    function papelitos() { var h = '', c = ['#E74E96', '#F5D130', '#9EA2F9', '#93C7F9', '#F28FC0']; for (var n = 0; n < 36; n++) h += '<i style="left:' + (n * 37 % 100) + '%;background:' + c[n % 5] + ';--d:' + (1.8 + n * 7 % 13 / 8) + 's;--r:' + (n * 5 % 9 / 14) + 's;--x:' + (n * 29 % 90 - 45) + 'px;--g:' + (n * 97 % 720 - 360) + 'deg"></i>'; papel.innerHTML = h; setTimeout(function () { papel.innerHTML = ''; }, 5000); }

    // ---------- piezas y avance ----------
    function piezas() { return D.items().map(function (it, n) { var tot = it.res ? it.res.vueltas.length : 0; return { it: it, n: n, tot: tot, van: Math.min((D.E.progreso || {})[it.key] || 0, tot), l: it.res && it.res.resumen.filas ? 'fila' : 'vuelta' }; }); }
    function actual() { return D.enPlantilla() ? D.E.activaP || 0 : Math.min(D.E.activa || 0, D.E.piezas.length - 1); }
    function escoge(n) { if (D.enPlantilla()) D.E.activaP = n; else D.E.activa = n; }
    function sigue(l) { var a = l[actual()]; if (a && a.van && a.van < a.tot) return a; return l.find(function (p) { return p.van && p.van < p.tot; }) || l.find(function (p) { return p.tot && p.van < p.tot; }) || null; }
    function cuantas(p) { return p.tot ? p.van + ' de ' + p.tot + ' ' + p.l + 's' : 'Sin vueltas todavía'; }
    function nom(p) { var c = p.it.nombre.replace(/\s*\([^)]*\)/g, '').trim(), l = D.items(); if (!c || l.some(function (x) { return x.key !== p.it.key && x.nombre.replace(/\s*\([^)]*\)/g, '').trim() === c; })) c = p.it.nombre; return c + (p.it.cantidad > 1 ? ' (' + p.it.cantidad + ')' : ''); }
    function ancha() { return innerWidth >= 1000; }

    // ---------- una foto pequeña de cada pieza, una por una para no frenar el aparato ----------
    function huella(it, sinRelleno) { var h = 5381, t = it.key + JSON.stringify(it.mapa) + it.res.vueltas.map(function (v) { return v.texto; }).join('|') + (it.detalles ? it.detalles.length : '') + (sinRelleno ? '' : '|' + D.RL.de(D.E.relleno, it.key)); for (var n = 0; n < t.length; n++) h = (h * 33 ^ t.charCodeAt(n)) >>> 0; return h + ':' + t.length; }
    function visorChico() { if (!visorM) { var c = document.createElement('div'); c.style.cssText = 'position:fixed;left:-999px;top:0;width:150px;height:150px'; c.innerHTML = '<canvas style="width:150px;height:150px"></canvas>'; document.body.append(c); visorM = { c: c.firstChild, v: raiz.LRHilo3D && D.hayHilo ? raiz.LRHilo3D.crear(c.firstChild, { aspecto: 'mate' }) : raiz.LRVisor3D.crear(c.firstChild) }; } return visorM; }
    function fotos() {
      clearTimeout(tMini); var falta = [...jg.querySelectorAll('[data-mini]')].find(function (e) { return !e.dataset.ya; }); if (!falta) return;
      tMini = setTimeout(function () {
        falta.dataset.ya = 1; var it = D.items()[+falta.dataset.mini];
        if (it && it.res) {
          var k = huella(it);
          if (!minis[k]) try {
            visorChico(); visorM.v.vista(-0.35, 0.12); visorM.v.mostrar(D.listaVer(it)); minis[k] = recorta(visorM.c);
          } catch (e) { minis[k] = ''; }
          if (minis[k]) falta.innerHTML = '<img alt="" src="' + minis[k] + '">';
        }
        fotos();
      }, 30);
    }
    function caja(c, L, umbral) { // dónde hay dibujo: [x0, y0, x1, y1] de 0 a 1
      var o = document.createElement('canvas'), W = L, H = Math.max(1, Math.round(L * c.height / c.width)); o.width = W; o.height = H; var x = o.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, W, H);
      var d = x.getImageData(0, 0, W, H).data, a = W, b = H, e = -1, f = -1; for (var y = 0; y < H; y++) for (var q = 0; q < W; q++) if (d[(y * W + q) * 4 + 3] > umbral) { if (q < a) a = q; if (q > e) e = q; if (y < b) b = y; if (y > f) f = y; }
      return e < 0 ? null : [a / W, b / H, (e + 1) / W, (f + 1) / H];
    }
    function recorta(c) { var b = caja(c, 100, 90); if (!b) return ''; var w = (b[2] - b[0]) * c.width, h = (b[3] - b[1]) * c.height, L = Math.max(w, h) * 1.04, o = document.createElement('canvas'); o.width = o.height = 160; o.getContext('2d').drawImage(c, (b[0] + b[2]) / 2 * c.width - L / 2, (b[1] + b[3]) / 2 * c.height - L / 2, L, L, 0, 0, 160, 160); return o.toDataURL('image/webp', 0.85); }

    // ---------- el escenario: el mismo 3D del diseñador, parado en su tapete ----------
    var TAP = (function () { var s = '', c = ['#F28FC0', '#FBE4EF', '#E74E96', '#fff', '#9EA2F9']; for (var n = 0; n < 9; n++) { var k = 1 - n / 9; s += '<ellipse cx="150" cy="45" rx="' + 148 * k + '" ry="' + 43 * k + '" fill="' + c[n % 5] + '"/>' + (k > 0.2 ? '<ellipse cx="150" cy="45" rx="' + (148 * k - 4) + '" ry="' + (43 * k - 2.4) + '" fill="none" stroke="#0002" stroke-width="2" stroke-dasharray="6 4"/>' : ''); } return '<svg class="jg-tapete" viewBox="0 0 300 90" aria-hidden="true">' + s + '</svg>'; })();
    function pisar() { requestAnimationFrame(tapiz); }
    function tapiz() {
      var t = jg.querySelector('.jg-tapete'), c = marco.querySelector('canvas:not([hidden])'); if (!t || !c || !c.width || !c.clientWidth) return; var b = null; try { b = caja(c, 120, 215); } catch (e) {} t.style.opacity = b ? 1 : 0; if (!b) return;
      var W = c.clientWidth, H = c.clientHeight, w = Math.min(W * 0.98, Math.max((b[2] - b[0]) * W * 1.25, H * 0.34)); t.style.width = w + 'px'; t.style.left = (b[0] + b[2]) / 2 * W + 'px'; t.style.top = Math.min(H - w * 0.15, b[3] * H - w * 0.045) + 'px';
    }
    function medias() { var p = P === 'vuelta' && piezas()[actual()]; return !!p && p.van > 0 && p.van < p.tot; } // con la pieza a medias el tapete se queda donde va a llegar completa
    marco.addEventListener('pointerup', function () { if (P !== 'todo' && !medias()) setTimeout(pisar, 30); }); new ResizeObserver(function () { if (P === 'todo') return; setTimeout(function () { if (medias() && !D.enPeli()) muestra(piezas()[actual()]); else pisar(); }, 60); }).observe(marco);
    function alEscenario() { var e = jg.querySelector('.jg-escena'); if (e && marco.parentNode !== e) e.append(marco); }
    function aSuLugar() { if (marco.parentNode !== lugarMarco) lugarMarco.insertBefore(marco, sigueMarco); }

    // ---------- pantallas ----------
    function pon(p) {
      if (p === 'camino' && ancha()) p = 'vuelta';
      if (P === 'mover' && p !== 'mover') D.dejarDeMover(); if (P === 'costura' && p !== 'costura') dejaCostura(); if (P === 'guia' && p !== 'guia') GU.sale(); if (P === 'simbolos' && p !== 'simbolos') SI.sale(); D.pararPeli(); P = p; var enCasa = p === 'taller' || p === 'bases' || p === 'disenos'; document.body.dataset.jp = p; document.body.classList.toggle('juego', p !== 'todo'); document.body.classList.toggle('fuera-casa', !enCasa);
      aSuLugar(); jg.className = enCasa ? '' : 'fijo'; if (p === 'todo') { jg.innerHTML = ''; return; } pinta(true); if (enCasa) scrollTo(0, 0);
    }
    function pinta(nueva) {
      if (P === 'taller') taller(); else if (P === 'bases' || P === 'disenos') { if (nueva) jg.innerHTML = cab(red('taller', 'atras', 'Volver a mi taller'), P === 'bases' ? (D.ba.que === 'cuerpos' ? 'Diseñar un muñeco' : 'Figuras y ropa') : D.estudio() ? 'Para aprender' : 'Mis diseños', '<span class="vac"></span>'); }
      else if (P === 'camino') camino(); else if (P === 'vuelta') vuelta(nueva); else if (P === 'vestir') vestir(nueva); else if (P === 'mover') moverla(nueva); else if (P === 'textura') textura(nueva); else if (P === 'relleno') relleno(nueva); else if (P === 'costura') costura(nueva); else if (P === 'guia') GU.pinta(nueva); else if (P === 'simbolos') SI.pinta(nueva);
    }
    function taller() {
      var mios = D.mios(), n = D.nEstudio(), v = mios[0], h = '';
      if (v) {
        var k = v[0], m = D.miniDe(k), l = k === D.E.disenoId ? piezas() : [], s = l.length && sigue(l), tot = l.reduce(function (a, p) { return a + p.tot; }, 0), van = l.reduce(function (a, p) { return a + p.van; }, 0);
        h = '<section class="jg-sigue" aria-label="Seguir con lo último"><div class="m">' + (m ? '<img alt="" src="' + m + '">' : 'Sin vista todavía') + '</div><div><h2>' + esc(D.nombreDe(v[1])) + '</h2><p>' + (van && s ? (s.van ? esc(nom(s)) + ': ' + cuantas(s) : 'Sigue: ' + esc(nom(s).toLowerCase()) + '. Llevas ' + van + ' de ' + tot + ' vueltas') : van && van === tot ? '¡Todas las piezas están tejidas!' : esc(v[1].dice || '') + ' · ' + D.hace(v[1].actualizado)) + '</p>' + (van ? '<div class="jg-barra"><i style="width:' + 100 * (s && s.van ? s.van / s.tot : van / tot) + '%"></i></div>' : '') + '<button type="button" class="jg-gran si" data-j="seguir">' + (van ? 'Seguir tejiendo' : 'Seguir con este') + '</button></div></section>';
      }
      function puerta(a, img, t, d) { return '<button type="button" class="jg-puerta" data-j="' + a + '"><img alt="" src="' + img + '"><b>' + t + '</b><span>' + d + '</span></button>'; }
      var ult = mios.map(function (x) { return D.miniDe(x[0]); }).filter(Boolean)[1];
      h += '<section class="jg-puertas" aria-label="Qué quieres hacer">' + puerta('cuerpos', 'mini/b-c-m.webp', 'Diseñar un muñeco', 'Cuerpos base') + puerta('figuras', 'mini/b-f-esfera.webp', 'Figuras y ropa', D.nFiguras + ' figuras, ' + D.nPrendas + ' prendas') + puerta('puntos', 'juego/r-leyendo.webp', 'Puntos', D.nPuntos + ' para aprender') + puerta('traducir', 'juego/r-computador.webp', 'Traducir un patrón', 'PDF, Word o fotos') + puerta('disenos', ult || 'mini/b-c-gato.webp', 'Mis diseños', mios.length ? mios.length + (mios.length === 1 ? ' guardado' : ' guardados') : 'Aquí irán quedando') + (n ? puerta('aprender', 'juego/r-idea.webp', 'Para aprender', n + (n === 1 ? ' patrón' : ' patrones')) : '') + '</section>';
      jg.innerHTML = cab('<img class="logo" src="juego/logo.webp" alt="Lana Rosa Crochet">', 'Mi taller', red('menu', 'menu', 'Menú')) + '<div class="jg-taller">' + h + '</div>';
    }
    function nodos(l) {
      var s = P === 'vuelta' ? l[actual()] : sigue(l);
      return '<div class="jg-nodos"><svg aria-hidden="true"><path/><path/></svg>' + l.map(function (p, n) { var f = Math.floor(n / 2), c = f % 2 ? 2 - n % 2 : 1 + n % 2; return '<button type="button" class="jg-nodo' + (s && s.n === n ? ' va' : '') + (p.tot && p.van >= p.tot ? ' lista' : '') + '" data-j="pieza" data-n="' + n + '" style="grid-row:' + (f + 1) + ';grid-column:' + c + '"' + (s && s.n === n ? ' aria-current="step"' : '') + '><span class="o"><span data-mini="' + n + '" style="display:contents"></span>' + (p.tot && p.van >= p.tot ? '<span class="ok">' + i('ok') + '</span>' : '') + '</span><b>' + esc(nom(p)) + '</b>' + cuantas(p) + '</button>'; }).join('') + '</div>' + (l.length > 1 ? '<p class="jg-dice">Todas están abiertas: teje en el orden que quieras.</p>' : '');
    }
    function trazar() { // el caminito entre los círculos
      jg.querySelectorAll('.jg-nodos').forEach(function (g) {
        var r = g.getBoundingClientRect(); if (!r.width) return; var q = [...g.querySelectorAll('.o')].map(function (o) { var b = o.getBoundingClientRect(); return [b.left - r.left + b.width / 2, b.top - r.top + b.height / 2]; }), d = '';
        q.forEach(function (p, n) { if (!n) { d = 'M' + p; return; } var a = q[n - 1]; if (Math.abs(a[1] - p[1]) < 30) d += 'L' + p; else { var s = p[0] > r.width / 2 ? 1 : -1, x = p[0] + s * Math.min(86, (s > 0 ? r.width - p[0] : p[0]) + 6); d += 'C' + x + ' ' + a[1] + ' ' + x + ' ' + p[1] + ' ' + p; } });
        g.querySelectorAll(':scope>svg path').forEach(function (p) { p.setAttribute('d', d); });
      });
    }
    function titulo() { return D.E.titulo || 'Sin nombre'; }
    function seViste() { return !!partes(); }
    function camino() {
      var l = piezas(), s = sigue(l), tot = l.reduce(function (a, p) { return a + p.tot; }, 0), van = l.reduce(function (a, p) { return a + p.van; }, 0), m = D.miniDe(D.E.disenoId), y = (jg.querySelector('.jg-camino') || {}).scrollTop || 0;
      jg.innerHTML = cab(red('casa', 'atras', 'Volver a mi taller'), titulo(), red('menu', 'menu', 'Menú')) + tira() + '<div class="jg-cuerpo"><div class="jg-camino"><section class="jg-todo"><div class="m">' + (m ? '<img alt="" src="' + m + '">' : '') + '</div><div><p>' + van + ' de ' + tot + ' vueltas en total</p><div class="jg-barra"><i style="width:' + (tot ? 100 * van / tot : 0) + '%"></i></div><div class="bs">' + (seViste() ? '<button type="button" class="jg-min" data-j="vestir">Vestirlo</button>' : '<button type="button" class="jg-min" data-j="forma">Forma y color</button>') + '<button type="button" class="jg-min" data-j="muneco">Verlo en 3D</button>' + botonMover() + '</div></div></section>' + (l.length ? nodos(l) : '<p class="jg-dice">Este diseño todavía no tiene piezas.</p>') + '</div><div class="jg-pie">' + (s ? '<button type="button" class="jg-gran si" data-j="pieza" data-n="' + s.n + '">' + (s.van ? 'Seguir con: ' : 'Empezar con: ') + esc(nom(s).toLowerCase()) + '</button>' : l.length ? '<button type="button" class="jg-gran si" data-j="ficha">Ver cómo se arma</button>' : '<button type="button" class="jg-gran si" data-j="patron">Escribir la primera pieza</button>') + '</div></div>';
      jg.querySelector('.jg-camino').scrollTop = y; trazar(); fotos();
    }

    // ---------- una vuelta a la vez ----------
    var PAL = [[/\b1 aum\b/g, '1 aumento'], [/\baum\b/g, 'aumentos'], [/\b1 dism\b/g, '1 disminución'], [/\bdism\b/g, 'disminuciones'], [/\b1 pb\b/g, '1 punto bajo'], [/\bpb\b/g, 'puntos bajos'], [/\b1 mpa\b/g, '1 medio punto alto'], [/\bmpa\b/g, 'medios puntos altos'], [/\b1 pa\b/g, '1 punto alto'], [/\bpa\b/g, 'puntos altos'], [/\b1 pd\b/g, '1 punto deslizado'], [/\bpd\b/g, 'puntos deslizados'], [/\b1 cad\b/g, '1 cadeneta'], [/\bcad\b/g, 'cadenetas']];
    function enPalabras(t, v, filas) { // solo dice lo que entiende con seguridad; si no, no agrega nada
      var m; if (v.v === 1 && !filas && !v.cad && (m = /^(\d+) pb$/.exec(t))) return m[1] + ' puntos bajos dentro del anillo mágico.';
      if (/^\d+ pb$/.test(t)) return filas && v.v === 1 ? '' : 'Un punto bajo en cada punto.'; if (/^\d+ aum$/.test(t)) return 'Un aumento en cada punto.'; if (/^\d+ dism$/.test(t)) return 'Una disminución tras otra, toda la vuelta.';
      if ((m = /^\((\d+ (?:pb|aum|dism|pa|mpa)(?:, \d+ (?:pb|aum|dism|pa|mpa))*)\) ×(\d+)$/.exec(t))) { var s = m[1]; PAL.forEach(function (p) { s = s.replace(p[0], p[1]); }); s = s.replace(/, ([^,]*)$/, ' y $1'); return s.charAt(0).toUpperCase() + s.slice(1) + ', ' + m[2] + ' veces.'; }
      return '';
    }
    function colores(v) { return [...new Set(v.tramos.map(function (b) { return b.color; }))]; }
    function minus(c) { return String(c || '').toLowerCase(); }
    function tarjeta(p) {
      var it = p.it, r = it.res, fi = r.resumen.filas, G = fi ? 'Fila' : 'Vuelta', g = p.l, hx = function (c) { return D.hexId(it.mapa[c]); };
      if (p.van >= p.tot) return '<div class="jg-ahora"><h2>¡' + (p.it.cantidad > 1 ? 'Quedó la primera!' : 'Pieza terminada!') + '</h2><p>' + (it.cantidad > 1 ? 'De esta pieza se tejen ' + it.cantidad + ' iguales. Para tejer la otra, toca «Tejerla otra vez».' : 'Tejiste las ' + p.tot + ' ' + g + 's.') + '</p><p>' + (r.resumen.cerrada ? 'Rellena, cierra y esconde la hebra.' : 'Deja una hebra larga para coser.') + '</p>' + (it.cantidad > 1 ? '<p><button type="button" class="jg-min" data-j="otra">Tejerla otra vez</button></p>' : '') + (!r.resumen.filas && D.sePuedeCostura() ? '<p><button type="button" class="jg-min" data-j="costuras">Ver dónde se cose</button></p>' : '') + '</div><p class="jg-luego"></p>';
      var v = r.vueltas[p.van], n = r.vueltas[p.van + 1], uno = v.tramos.length === 1, t = uno ? v.tramos[0].texto : '', cs = colores(v), ant = p.van ? colores(r.vueltas[p.van - 1]) : null, d = uno ? enPalabras(t, v, fi) : '', luego = '';
      if (n) { var cn = colores(n), nuevo = cn.filter(function (c) { return c && cs.indexOf(c) < 0; }); luego = 'Después: ' + g + ' ' + n.v + ', ' + (nuevo.length ? 'cambia a ' + nuevo.map(minus).join(' y ') : n.tramos.length === 1 && n.tramos[0].texto.length < 34 ? n.tramos[0].texto : n.n + ' puntos'); } else luego = 'Es la última ' + g + '.';
      var av = ''; if (r.resumen.cerrada && r.resumen.rellenar === v.v) av = 'Rellena antes de esta ' + g + '.'; else if (ant && uno && ant.length === 1 && cs[0] && cs[0] !== ant[0]) av = 'Cambio de color: haz el último lazo del punto anterior con ' + minus(cs[0]) + '.'; else if (fi && v.v === 1) av = D.GIRA;
      return '<div class="jg-ahora"><h2>Ahora: ' + g + ' ' + v.v + '</h2>' + (uno ? '<p class="g' + (t.length > 52 ? ' p' : t.length > 15 ? ' m' : '') + '">' + esc(t) + '</p>' : '<p class="g p">' + D.renglon(v, fi, hx) + '</p>') + (d ? '<p>' + d + '</p>' : '') + (uno && !/pb$/.test(t) || !uno ? '<p>Quedan ' + v.n + ' puntos.</p>' : '') + (uno && cs[0] ? '<p class="c"><i style="background:' + hx(cs[0]) + '"></i>' + esc(cs[0].charAt(0) + minus(cs[0]).slice(1)) + '</p>' : '') + (av ? '<p class="jg-aviso">' + esc(av) + '</p>' : '') + '</div><p class="jg-luego">' + esc(luego) + '</p><p class="jg-aguia"><button type="button" class="jg-min" data-j="guia">' + i('reloj') + 'Punto por punto, con tiempo</button> <button type="button" class="jg-min" data-j="simbolos">Símbolos</button></p>';
    }
    function vuelta(nueva) {
      var l = piezas(), p = l[actual()]; if (!p || !p.tot) { if (!ancha()) { P = 'camino'; document.body.dataset.jp = P; camino(); return; } p = l.find(function (x) { return x.tot; }); if (!p) { herramientas('patron'); return; } escoge(p.n); }
      if (nueva || !jg.querySelector('.jg-vuelta')) { aSuLugar(); jg.innerHTML = '<div class="jg-cab0"></div><div class="jg-dos jg-vuelta"><div class="jg-lado"></div><div class="jg-escena">' + TAP + '<p class="jg-chapa"></p></div><div class="jg-bandeja"></div></div>'; alEscenario(); }
      var an = ancha(), hecho = p.van >= p.tot, s = sigue(l.filter(function (x) { return x.n !== p.n; })) || null; jg.querySelector('.jg-cab0').innerHTML = cab(red(an ? 'casa' : 'camino', 'atras', an ? 'Volver a mi taller' : 'Volver a las piezas'), an ? titulo() : nom(p), an ? red('menu', 'menu', 'Menú') : red('patron', 'lista', 'Ver el patrón completo')) + tira();
      if (an) { var la = jg.querySelector('.jg-lado'), y = la.scrollTop; la.innerHTML = nodos(l) + '<div class="jg-extra" style="justify-content:center">' + (seViste() ? '<button type="button" class="jg-min" data-j="vestir">Vestirlo</button>' : '<button type="button" class="jg-min" data-j="forma">Forma y color</button>') + '<button type="button" class="jg-min" data-j="muneco">Verlo en 3D</button>' + botonMover() + '</div>'; la.scrollTop = y; trazar(); fotos(); }
      jg.querySelector('.jg-bandeja').innerHTML = (an ? '<div class="jg-cab"><h2>' + esc(nom(p)) + '</h2></div>' : '') + '<div class="jg-cuenta"><span>' + p.van + ' ' + p.l + (p.van === 1 ? '' : 's') + (p.van === 1 ? ' hecha' : ' hechas') + '</span><span>' + p.tot + ' en total</span></div><div class="jg-barra"><i style="width:' + 100 * p.van / p.tot + '%"></i></div>' + tarjeta(p) + '<button type="button" class="jg-gran jg-ver" data-j="patron">' + i('lista') + 'Ver el patrón completo</button><div class="jg-pie"><button type="button" class="jg-gran jg-cuad" data-j="menos" aria-label="Desmarcar la última" title="Desmarcar la última"' + (p.van ? '' : ' disabled') + '>' + i('undo') + '</button><button type="button" class="jg-gran jg-cuad" data-j="peli" aria-label="Ver cómo se teje" title="Ver cómo se teje">' + i('play') + '</button>' + (hecho ? s ? '<button type="button" class="jg-gran si" data-j="pieza" data-n="' + s.n + '">Sigue: ' + esc(nom(s).toLowerCase()) + '</button>' : '<button type="button" class="jg-gran si" data-j="ficha">Ver cómo se arma</button>' : '<button type="button" class="jg-gran si" data-j="hecha">¡' + (p.l === 'fila' ? 'Fila' : 'Vuelta') + ' hecha!</button>') + '</div>';
      if (D.modo() !== 'pieza') { D.ponerModo('pieza'); } muestra(p);
    }
    function muestra(p) { // el 3D llega hasta donde vas; al empezar se ve completa, para saber qué se va a tejer
      D.ver3d(); tapiz(); if (p.van && p.van < p.tot) D.cuadro(p.van);
      jg.querySelector('.jg-chapa').textContent = !p.van ? 'Así va a quedar' : ''; jg.querySelector('.jg-chapa').hidden = !!p.van;
    }
    function marca(d) { // el avance se guarda igual que al tocar la vuelta en el patrón
      var p = piezas()[actual()], k = p.it.key, E = D.E, v = p.van + d; if (v < 0 || v > p.tot) return; E.progreso = E.progreso || {}; E.historial = E.historial || []; E.historial.push([k, E.progreso[k] || 0]); E.progreso[k] = v; D.guardar();
      if (d > 0 && v === p.tot) { suena('gana'); papelitos(); } else suena(d > 0 ? 'pone' : 'atras'); vuelta();
    }

    // ---------- punto por punto, con medidor de tiempo (guia.js) ----------
    var GU = raiz.LRGuia.crear(D, { jg: jg, i: i, red: red, cab: cab, nom: nom, TAP: TAP, suena: suena, pon: pon, aSuLugar: aSuLugar, alEscenario: alEscenario, tapiz: tapiz, pisar: pisar, pieza: function () { return piezas()[actual()]; }, sigue: function () { var n = actual(); return sigue(piezas().filter(function (x) { return x.n !== n; })); }, gana: function () { suena('gana'); papelitos(); } });

    // ---------- símbolos de los puntos sobre el 3D (simbolos.js) ----------
    var SI = raiz.LRSimbolos.crear(D, { jg: jg, red: red, cab: cab, tira: function () { return tira(); }, TAP: TAP, suena: suena, pon: pon, aSuLugar: aSuLugar, alEscenario: alEscenario, pisar: pisar });

    // ---------- vestir: cada parte usa la casilla que ya existe en «Forma y color» ----------
    var IMG = { arriba: function (v) { return 'mini/b-r-' + v; }, abajo: function (v) { return 'mini/b-r-' + v; }, abrigo: function (v) { return 'mini/b-r-' + v; }, cuello: function (v) { return 'mini/b-r-' + v; }, gorro: function (v) { return 'mini/b-r-' + (v === 'si' ? 'gorro' : v); }, gafas: function (v) { return 'mini/b-r-' + v; }, pelo: function (v) { return 'juego/p' + D.E.base.gen + '-' + v; }, piel: function (v) { return 'mini/b-c-' + v; }, barba: function (v) { return 'juego/yh-' + v; }, zapatos: function (v) { return 'mini/b-r-' + v; } };
    function falta(k) { var h = D.E.base.gen === 'h'; return { pelo: h ? 'clasico' : 'melena', arriba: h ? 'camiseta' : 'sisa', abajo: h ? 'pantalon' : 'falda', abrigo: 'chaqueta', cuello: 'bufanda', gorro: 'si', gafas: 'redondas', barba: 'si' }[k]; } // dibujo tenue de lo que aún no lleva
    function partes() {
      var E = D.E;
      if (E.base && !D.enPlantilla()) return [{ k: 'piel', t: 'Piel', m: 'b-gen', c: 'bc-piel', x: ['b-boca'] }, { k: 'pelo', t: 'Cabello', m: 'b-pelo', c: 'bc-pelo', x: ['b-lazo'] }, { k: 'barba', t: 'Barba', m: 'b-barba', c: 'bc-barba', h: 1 }, { k: 'arriba', t: 'Arriba', m: 'b-arriba', c: 'bc-arriba', x: ['b-vestido'] }, { k: 'abajo', t: 'Abajo', m: 'b-abajo', c: $('bc-abajo') ? 'bc-abajo' : 'bc-interior' /* sin prenda abajo, el color es el de los calzones */ }, { k: 'zapatos', t: 'Zapatos', m: 'b-calzado', c: 'bc-zapatos' }, { k: 'abrigo', t: 'Abrigo', m: 'b-abrigo', c: 'bc-abrigo' }, { k: 'cuello', t: 'Cuello', m: 'b-cuello', c: 'bc-cuello' }, { k: 'gorro', t: 'Gorro', m: 'b-gorro', c: 'bc-gorro' }, { k: 'cinta', t: 'Cinta', solo: 'bc-cinta', c: 'bc-cinta' }, { k: 'gafas', t: 'Gafas', m: 'b-gafas', c: $('bc-alambre') ? 'bc-alambre' : 'bc-gafas' }, { k: 'lazo', t: 'Moño', solo: 'bc-lazo', c: 'bc-lazo' }, { k: 'tam', t: 'Tamaño', m: 'b-alto', nu: 1 }, { k: 'mat', t: 'Hilo', m: 'b-mat' }].filter(function (p) { return (!p.solo || $(p.solo)) && (!p.h || E.base.gen === 'h'); });
      if (E.modo === 'plantilla' && E.plantilla) return [{ k: 'especie', t: 'Animal', m: 't-especie' }, { k: 'base', t: 'Color', c: 't-base' }, { k: 'orejas', t: 'Orejas', m: 't-orejas' }, { k: 'hocico', t: 'Hocico', m: 't-hocico' }, { k: 'colores', t: 'Color de orejas', m: 't-orejasColor' }, { k: 'dos', t: 'Color de manchas', c: 't-dos' }, { k: 'dibujo', t: 'Manchas', x: ['t-cara', 't-lomo', 't-pintas'] }, { k: 'cola', t: 'Cola', m: 't-cola' }, { k: 'colacolor', t: 'Color de cola', m: 't-colaColor' }];
      return null;
    }
    var OVILLO = '<svg class="i ov" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM5 8c4 1 8 5 9 12M9 4c5 1 9 5 11 9M3.500 13c3 .5 5.500 3 6 7"/></svg>';
    function opciones(id) { var e = id && $(id); if (!e) return []; return [...e.options].filter(function (o) { return !o.disabled; }).map(function (o) { return [o.value, o.textContent, o.selected]; }); }
    function corto(k, t, v) { return k === 'mat' ? t.replace(/ · .*$/, '') : !v && /^Sin|^Nada/.test(t) ? t : t.replace(/^Blusa manga /, 'Manga ').replace(' con flequillo', ''); }
    function pone(id, v) { var e = $(id); if (!e) return; if (e.type === 'checkbox') e.checked = v === 'si'; else e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }
    function porPagina(sw) { return sw ? (ancha() || innerHeight > 700 ? 28 : 14) : ancha() ? 12 : innerHeight > 760 ? 8 : 4; }
    function vestir(nueva) {
      var ps = partes(); if (!ps) { pon('camino'); return; } var p = ps.find(function (x) { return x.k === parte; }) || ps.find(function (x) { return x.k === 'pelo'; }) || ps[0]; parte = p.k;
      if (nueva || !jg.querySelector('.jg-vestir')) { aSuLugar(); jg.innerHTML = '<div class="jg-cab0"></div><div class="jg-dos jg-vestir"><div class="jg-escena">' + TAP + '<div class="jg-partes iz"></div><div class="jg-partes de"></div><div class="jg-abajo">' + botonMover().replace('Mover piezas', 'Mover') + '</div></div><div class="jg-bandeja"></div></div>'; alEscenario(); if (D.modo() !== 'muneco') { D.ponerModo('muneco'); D.ver3d(); } }
      jg.querySelector('.jg-cab0').innerHTML = cab(red('casa', 'atras', 'Volver a mi taller'), titulo(), red('menu', 'menu', 'Menú')) + tira();
      var mitad = Math.ceil(ps.length / 2), bot = function (x) { var o = x.m && opciones(x.m).find(function (q) { return q[2]; }), im = x.k !== 'piel' && o && o[0] && IMG[x.k] && D.E.base ? '<img alt="" src="' + IMG[x.k](o[0]) + '.webp">' : x.k === 'especie' && o ? '<img alt="" src="mini/b-c-' + o[0] + '.webp">' : D.E.base && IMG[x.k] && x.k !== 'piel' ? '<img class="nada" alt="" src="' + IMG[x.k](falta(x.k)) + '.webp">' : x.k === 'mat' ? OVILLO : x.nu ? '<span class="nu">' + (o ? o[0] : '') + '</span>' : x.c && $(x.c) && (x.k === 'piel' || !x.m) ? '<span class="mu" style="background:' + D.hexId($(x.c).value) + '"></span>' : ''; return '<button type="button" class="jg-parte" data-j="parte" data-k="' + x.k + '" aria-pressed="' + (x.k === parte) + '">' + im + x.t + '</button>'; };
      jg.querySelector('.iz').innerHTML = ps.slice(0, mitad).map(bot).join(''); jg.querySelector('.de').innerHTML = ps.slice(mitad).map(bot).join('');
      var hayC = p.c && $(p.c), color = hayC && (!p.m || ver === 'color'), l = opciones(color ? p.c : p.m), N = porPagina(color), t = Math.ceil(l.length / N) || 1; if (pag == null) pag = Math.max(0, Math.floor(l.findIndex(function (o) { return o[2]; }) / N)); pag = Math.min(pag, t - 1); var va = l.slice(pag * N, pag * N + N);
      var h = '<div class="jg-cab"><h2>' + p.t + '</h2>' + (p.m && p.c ? '<div class="jg-seg" role="group" aria-label="Qué cambiar"><button type="button" data-j="ver" data-k="modelo" aria-pressed="' + !color + '">Modelo</button><button type="button" data-j="ver" data-k="color" aria-pressed="' + !!color + '"' + (hayC ? '' : ' disabled') + '>' + (p.c === 'bc-interior' ? 'Color de calzones' : 'Color') + '</button></div>' : '') + '</div><div class="jg-op">';
      h += color ? '<div class="jg-sws">' + va.map(function (o) { return '<button type="button" class="jg-sw" data-j="pone" data-id="' + p.c + '" data-v="' + esc(o[0]) + '" aria-label="' + esc(o[1]) + '" title="' + esc(o[1]) + '" aria-pressed="' + o[2] + '"><i style="background:' + D.hexId(o[0]) + '"></i></button>'; }).join('') + '</div>'
        : '<div class="jg-cartas"' + (p.k === 'mat' ? ' style="grid-template-columns:repeat(2,minmax(0,1fr));--alto:58px"' : '') + '>' + va.map(function (o) { var im = p.k === 'especie' || IMG[p.k] && D.E.base && o[0]; return '<button type="button" class="jg-carta" data-j="pone" data-id="' + p.m + '" data-v="' + esc(o[0]) + '" aria-pressed="' + o[2] + '">' + (im ? '<img alt="" src="' + (p.k === 'especie' ? 'mini/b-c-' + o[0] : IMG[p.k](o[0])) + '.webp">' : !o[0] ? '<span class="no" aria-hidden="true">–</span>' : '') + esc(corto(p.k, o[1], o[0])) + '</button>'; }).join('') + '</div>';
      h += '<div class="jg-fila">'; if (t > 1) h += '<div class="jg-pag">' + red('pag', 'atras', 'Opciones anteriores', ' data-d="-1"' + (pag ? '' : ' disabled')) + '<span>' + (pag + 1) + ' de ' + t + '</span>' + red('pag', 'sig', 'Más opciones', ' data-d="1"' + (pag < t - 1 ? '' : ' disabled')) + '</div>';
      var ex = (p.x || []).filter(function (id) { var e = $(id); return e && !e.closest('label').hidden && !(color && p.k === 'piel'); }); if (ex.length) h += '<div class="jg-extra">' + ex.map(function (id) { return '<button type="button" class="jg-min" data-j="extra" data-id="' + id + '" aria-pressed="' + $(id).checked + '">' + esc($(id).closest('label').textContent.trim()) + '</button>'; }).join('') + '</div>';
      h += '</div>'; var mano = D.E.base && !D.enPlantilla() && D.aMano(), elegido = color && l.find(function (o) { return o[2]; });
      h += mano ? '<p class="jg-aviso" style="margin:12px 0 0">' + esc($('b-nota').textContent) + '</p>' : elegido ? '<p class="jg-dice" style="margin-top:8px">' + esc(elegido[1]) + '</p>' : t > 1 || va.length > 4 || ex.length > 1 && p.m ? '' : '<div class="jg-rosina"><img alt="Rosina" src="juego/r-idea.webp"><p>Al vestirlo, las vueltas del patrón se calculan solas.</p></div>';
      jg.querySelector('.jg-bandeja').innerHTML = h + '</div><div class="jg-pie"><button type="button" class="jg-gran jg-cuad" data-j="deshacer" aria-label="Deshacer el último cambio" title="Deshacer"' + ($('paso-atras').disabled ? ' disabled' : '') + '>' + i('undo') + '</button><button type="button" class="jg-gran si" data-j="tejer">Tejerlo ' + i('sig') + '</button></div>'; pisar();
    }

    // ---------- resumen a la vista y «es para un bebé» (resumen.js) ----------
    function miles(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, '.'); }
    function tira() {
      var r = D.resumen(); if (!r.puntos) return '<div class="jg-tira" hidden></div>';
      return '<div class="jg-tira"><button type="button" class="jg-datos" data-j="resumen" title="Ver el resumen completo"><span><b>' + (r.alto ? r.alto + ' cm' : '…') + '</b>' + (r.que || 'de alto') + '</span><span><b>' + miles(r.puntos) + '</b>puntos</span><span><b>' + miles(r.m) + ' m</b>de hilo</span></button>' + '<button type="button" class="jg-bebe" data-j="bebe" aria-pressed="' + r.bebe + '">' + i('bebe') + '<span>Es para un bebé</span></button></div>';
    }
    function alDia() { var t = jg.querySelector('.jg-tira'); if (t) t.outerHTML = tira(); if ($('dlg-resumen').open) detalle(); }
    function detalle() {
      var r = D.resumen(), d = function (a, b) { return '<div class="dato"><b>' + a + '</b><span>' + b + '</span></div>'; };
      $('rs-todo').innerHTML = '<div class="datos">' + d(r.alto ? 'Unos ' + r.alto + ' cm' : '…', r.que || 'de alto') + d(miles(r.puntos), 'puntos') + d('Unos ' + miles(r.m) + ' m', 'de hilo') + d(r.piezas, r.piezas === 1 ? 'pieza' : 'piezas') + '</div>' + (D.puedeEscala() ? '<button type="button" class="sec" data-j="escala">Hacerlo más grande o más pequeño</button>' : '')
        + '<button type="button" class="' + (r.bebe ? '' : 'sec') + '" data-j="bebe" aria-pressed="' + r.bebe + '">' + (r.bebe ? '✓ Es para un bebé' : 'Es para un bebé') + '</button><p class="nota">' + (r.bebe ? (r.dino ? 'La pupila va bordada sobre el círculo blanco,' : 'Los ojos y la nariz van bordados,') + ' en el 3D y en las instrucciones. Cose cada pieza por todo el borde y hálala con fuerza antes de entregarlo.' : r.dino ? 'Cambia los ojos de seguridad por bordados y quita el cartón y el alambre de las instrucciones.' : 'Cambia los ojos y la nariz de seguridad por bordados.') + '</p>' + (r.avisos.length ? '<p class="nota"><b>Mira también:</b></p><ul class="nota">' + r.avisos.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>' : '')
        + '<h3>Hilo de cada color</h3><div class="hilos">' + r.hilos.map(function (x) { var h = x.h, n = h.nombre || ''; return '<div class="hilo"><span class="sw" style="background:' + h.hex + '"></span><span><b>' + esc(n.charAt(0).toUpperCase() + n.slice(1)) + ' · ' + esc(h.codigo) + '</b><small>' + esc(h.linea) + '</small></span><b class="cant">' + miles(Math.max(1, Math.ceil(x.m))) + ' m</b></div>'; }).join('') + '</div>'
        + '<p class="nota">' + (r.medido ? 'Calculado con lo que mediste: ' + String(r.cm).replace('.', ',') + ' cm por punto, con 15 % de más.' : 'Es un cálculo sin medir: puede cambiar bastante según qué tan flojo tejes. Lleva 15 % de más.') + ' No cuenta los mechones de cabello ni lo que se borda.</p>'
        + '<label for="rs-diez" class="rs-mide"><span>Para que sea más exacto: teje 10 puntos bajos, destéjelos y mide la hebra (cm)</span><span><input id="rs-diez" type="number" inputmode="decimal" min="5" max="100" step="0.5" value="' + (r.medido ? Math.round(r.cm * 100) / 10 : '') + '"><button type="button" class="sec" data-j="mide">Guardar</button></span></label>';
    }
    $('rs-cerrar').onclick = function () { $('dlg-resumen').close(); };
    $('mi-cerrar').onclick = function () { $('dlg-minutos').close(); };

    // ---------- mover piezas con el dedo (mover.js) ----------
    function botonMover() { return (D.sePuedeMover() ? '<button type="button" class="jg-min" data-j="mover">Mover piezas</button>' : '') + (D.sePuedeTextura() ? '<button type="button" class="jg-min" data-j="texturas">Texturas</button>' : '') + (D.sePuedeRelleno() ? '<button type="button" class="jg-min" data-j="relleno">Relleno</button>' : '') + (D.sePuedeCostura() ? '<button type="button" class="jg-min" data-j="costuras">Costuras</button>' : '') + (D.sePuedeSimbolos() ? '<button type="button" class="jg-min" data-j="simbolos">Símbolos</button>' : '') + (D.puedeEscala() ? '<button type="button" class="jg-min" data-j="escala">Tamaño</button>' : ''); }
    function moverla(nueva) {
      if (nueva || !jg.querySelector('.jg-mover')) {
        aSuLugar(); jg.innerHTML = cab(red('listo', 'atras', 'Volver'), 'Mover piezas', '<span class="vac"></span>') + tira() + '<div class="jg-dos jg-mover"><div class="jg-escena">' + TAP + '</div><div class="jg-bandeja"></div></div>'; alEscenario();
        D.ponerModo('muneco'); D.mover.prender(true); D.mover.libre(true); D.ver3d(); D.mover.libre(false); // la cámara se acomoda una vez y luego se queda quieta
      }
      var k = D.mover.elegida(), it = k && D.items().find(function (x) { return x.key === k; }), no = it ? '' : ' disabled';
      function b(q, d, t) { return '<button type="button" class="jg-min" data-j="mueve" data-q="' + q + '" data-d="' + d + '"' + no + '>' + t + '</button>'; }
      jg.querySelector('.jg-bandeja').innerHTML = '<div class="jg-cab"><h2>' + (it ? esc(it.nombre) : 'Toca una pieza') + '</h2><button type="button" class="jg-min" data-j="original"' + (it && D.mover.movida(k) ? '' : ' disabled') + '>Como estaba</button></div><p class="jg-dice">' + (it ? it.cantidad === 2 ? 'Arrástrala con el dedo. La otra se mueve igual.' : 'Arrástrala con el dedo. Lo que lleva cosido va con ella.' : 'Arrástrala con el dedo sobre el muñeco. Para girarlo, arrastra por fuera o desde el cuerpo.') + '</p><div class="jg-seis">' + b('girar', -15, 'Girar a un lado') + b('girar', 15, 'Girar al otro') + b('inclinar', 10, 'Inclinar a un lado') + b('inclinar', -10, 'Inclinar al otro') + b('sacar', -0.2, 'Hundir') + b('sacar', 0.2, 'Sacar') + '</div><p class="jg-dice nota">Las vueltas del patrón no cambian; al coser, guíate por el 3D.</p><div class="jg-pie"><button type="button" class="jg-gran jg-cuad" data-j="deshacer" aria-label="Deshacer el último cambio" title="Deshacer"' + ($('paso-atras').disabled ? ' disabled' : '') + '>' + i('undo') + '</button><button type="button" class="jg-gran si" data-j="listo">Listo</button></div>'; pisar();
    }

    // ---------- texturas por zona (texturas.js): qué parte y qué punto ----------
    var txK = null, txZ = 'toda', muestras = {}, tSel = null, tMu = null;
    function pedacito(k, hex) { // un pedacito plano tejido con ese punto, en el mismo 3D: lo que se ve es lo que va a quedar
      var M = raiz.LRMotor, f = []; for (var y = 0; y < 13; y++) f.push({ ops: Array(13).fill('pb'), col: Array(13).fill('A') });
      var it = { key: 'mu', nombre: 'Muestra', papel: 'otra', mapa: { A: 'A' }, res: M.desdeVueltas({ nombre: 'Muestra', filas: true, vueltas: f }, { pb4: 10, v4: 10 }) }, r = D.TX.aplica(it, { toda: k }).it.res;
      return { key: 'mu', nombre: 'Muestra', letra: 'F', vueltas: 13, cantidad: 1, papel: 'cuerpo', w: r.anchoPunto, h: r.altoVuelta, altos: r.vueltas.map(function () { return 1; }), marcas: r.vueltas.map(M.marcas), filasPlanas: true, ajuste: null, mechones: '', bordado: '', geo: raiz.LREscrito.geoFilas(r, function () { return hex; }) };
    }
    function muestras3d() { // una por una, para no frenar el aparato
      var b = jg.querySelector('[data-mu]:not([data-ya])'); if (!b) return; clearTimeout(tMu);
      tMu = setTimeout(function () {
        if (P !== 'textura') return; b.dataset.ya = 1; var k = b.dataset.mu + b.dataset.hex;
        if (muestras[k] == null) try { var v = visorChico(); v.v.vista(0, 0.02); v.v.mostrar([pedacito(b.dataset.mu, b.dataset.hex)]); var c = v.c, z = caja(c, 100, 90), w = (z[2] - z[0]) * c.width * 0.72, o = document.createElement('canvas'), x = o.getContext('2d'); o.width = 160; o.height = 96; x.imageSmoothingQuality = 'high'; x.drawImage(c, (z[0] + z[2]) / 2 * c.width - w / 2, (z[1] + z[3]) / 2 * c.height - w * 0.3, w, w * 0.6, 0, 0, 160, 96); muestras[k] = o.toDataURL('image/webp', 0.9); } catch (e) { muestras[k] = ''; }
        if (muestras[k]) b.innerHTML = '<img alt="" src="' + muestras[k] + '">'; muestras3d();
      }, 20);
    }
    function senala(k) { clearTimeout(tSel); D.visor.previa({}, k); tSel = setTimeout(function () { if (P === 'textura' || P === 'relleno') D.visor.previa({}, null); }, 900); } // se pinta un momento, para saber cuál es
    function textura(nueva) {
      var l = D.sinTextura().filter(D.TX.sirve); if (!l.length) { pon('camino'); return; }
      if (nueva || !jg.querySelector('.jg-textura')) { aSuLugar(); jg.innerHTML = cab(red('sale', 'atras', 'Volver'), 'Texturas', '<span class="vac"></span>') + tira() + '<div class="jg-dos jg-textura"><div class="jg-escena">' + TAP + '</div><div class="jg-bandeja"></div></div>'; alEscenario(); D.ponerModo('muneco'); D.ver3d(); }
      var it = l.find(function (x) { return x.key === txK; }) || l.find(function (x) { return x.papel === 'cuerpo'; }) || l[0]; txK = it.key;
      var zs = D.TX.zonas(it, D.nomHilo), z = zs.find(function (x) { return x.k === txZ; }) || zs[0]; txZ = z.k; var T = (D.E.texturas || {})[txK] || {}, va = T[txZ] || T.toda || 'liso', y = [...jg.querySelectorAll('.jg-rueda')].map(function (e) { return e.scrollLeft; });
      var col = z.id || (it.res.vueltas.map(function (v) { return it.mapa[v.col[Math.floor(v.n / 2)]]; }).filter(Boolean)[Math.floor(it.res.vueltas.length / 2)]), hex = D.hexId(col), n = 0, h;
      h = '<div class="jg-rueda" role="group" aria-label="Qué pieza">' + l.map(function (x) { return '<button type="button" class="jg-min" data-j="txpieza" data-k="' + esc(x.key) + '" aria-pressed="' + (x.key === txK) + '">' + esc(x.nombre.replace(/\s*\([^)]*\)/g, '')) + ((D.E.texturas || {})[x.key] ? ' •' : '') + '</button>'; }).join('') + '</div>';
      h += '<div class="jg-rueda" role="group" aria-label="En qué parte">' + zs.map(function (x) { return '<button type="button" class="jg-min" data-j="txzona" data-k="' + esc(x.k) + '" aria-pressed="' + (x.k === txZ) + '">' + (x.id ? '<i style="background:' + D.hexId(x.id) + '"></i>' : '') + esc(x.t) + (T[x.k] && T[x.k] !== 'liso' ? ' •' : '') + '</button>'; }).join('') + '</div>';
      h += '<div class="jg-cartas">' + Object.keys(D.TX.PUNTOS).map(function (k) { var q = D.TX.PUNTOS[k], u = {}; u[txZ] = k; var hay = k === 'liso' || !!D.TX.aplica(it, u).n[txZ]; if (!hay) n++; var im = muestras[k + hex]; return '<button type="button" class="jg-carta" data-j="txpunto" data-k="' + k + '" aria-pressed="' + (k === va) + '"' + (hay ? '' : ' disabled') + '>' + '<span class="mt" data-mu="' + k + '" data-hex="' + hex + '"' + (im ? ' data-ya="1"><img alt="" src="' + im + '">' : '>') + '</span>' + q.t + '</button>'; }).join('') + '</div>';
      h += '<p class="jg-dice nota">' + (n > 5 ? 'Esta parte es muy pequeña para casi todas las texturas.' : n ? 'Las apagadas no se pueden aquí: son pocos puntos o cambian en cada vuelta.' : 'La cuenta de cada vuelta no cambia; el patrón ya sale escrito con este punto.') + '</p>';
      jg.querySelector('.jg-bandeja').innerHTML = h + '<div class="jg-pie"><button type="button" class="jg-gran jg-cuad" data-j="deshacer" aria-label="Deshacer el último cambio" title="Deshacer"' + ($('paso-atras').disabled ? ' disabled' : '') + '>' + i('undo') + '</button><button type="button" class="jg-gran si" data-j="sale">Listo</button></div>';
      jg.querySelectorAll('.jg-rueda').forEach(function (e, q) { e.scrollLeft = y[q] || 0; var b = e.querySelector('[aria-pressed=true]'); if (b && (b.offsetLeft < e.scrollLeft || b.offsetLeft + b.offsetWidth > e.scrollLeft + e.clientWidth)) e.scrollLeft = b.offsetLeft - 14; }); muestras3d(); pisar();
    }

    // ---------- relleno de cada pieza (relleno.js): qué pieza y cuánto ----------
    var rlK = null, deLado = false, tRl = null, fotosRl = {};
    function rellenables() { return D.sinTextura().filter(D.RL.sirve); }
    function fotosRelleno() { // la misma pieza con cada relleno, una por una para no frenar el aparato
      var b = jg.querySelector('[data-rl]:not([data-ya])'); if (!b) return; clearTimeout(tRl);
      tRl = setTimeout(function () {
        if (P !== 'relleno') return; b.dataset.ya = 1; var it = D.items().find(function (x) { return x.key === b.dataset.rl; }), k = b.dataset.h; if (!it) return;
        if (fotosRl[k] == null) try { var l = D.listaVer(it); if (+b.dataset.nv === 100) delete l[0].relleno; else l[0].relleno = +b.dataset.nv; visorChico(); visorM.v.vista(-0.95, 0.16); visorM.v.mostrar(l); fotosRl[k] = recorta(visorM.c); } catch (e) { fotosRl[k] = ''; }
        if (fotosRl[k]) b.innerHTML = '<img alt="" src="' + fotosRl[k] + '">'; fotosRelleno();
      }, 20);
    }
    function gira() { D.visor.vista(deLado ? -1.35 : -0.45, 0.12); var b = jg.querySelector('[data-j=delado]'); if (b) b.textContent = deLado ? 'Verlo de frente' : 'Verlo de lado'; setTimeout(pisar, 60); }
    function relleno(nueva) {
      var l = rellenables(), RL = D.RL; if (!l.length) { pon('camino'); return; }
      if (nueva || !jg.querySelector('.jg-relleno')) { aSuLugar(); jg.innerHTML = cab(red('sale', 'atras', 'Volver'), 'Relleno', '<span class="vac"></span>') + tira() + '<div class="jg-dos jg-relleno"><div class="jg-escena">' + TAP + '<div class="jg-abajo"><button type="button" class="jg-min" data-j="delado"></button></div></div><div class="jg-bandeja"></div></div>'; alEscenario(); D.ponerModo('muneco'); D.ver3d(); deLado = false; gira(); }
      var it = rlK === '*' ? null : l.find(function (x) { return x.key === rlK; }) || l.find(function (x) { return x.papel === 'cuerpo'; }) || l[0]; if (it) rlK = it.key; var R = D.E.relleno, m = it || l.find(function (x) { return x.papel === 'cuerpo'; }) || l[0], ns = it ? [RL.de(R, rlK)] : [...new Set(l.map(function (x) { return RL.de(R, x.key); }))], va = ns.length === 1 ? RL.nivel(ns[0]) : null, y = (jg.querySelector('.jg-rueda') || {}).scrollLeft || 0;
      var av = va && [...new Set((it ? [it] : l).map(function (x) { return RL.aviso(x, va.n); }).filter(Boolean))][0], hm = m.key + ':' + huella(D.items().find(function (x) { return x.key === m.key; }), true);
      var h = '<div class="jg-rueda" role="group" aria-label="Qué pieza">' + (l.length > 1 ? '<button type="button" class="jg-min" data-j="rlpieza" data-k="*" aria-pressed="' + !it + '">Todas</button>' : '') + l.map(function (x) { return '<button type="button" class="jg-min" data-j="rlpieza" data-k="' + esc(x.key) + '" aria-pressed="' + (x.key === rlK) + '">' + esc(x.nombre.replace(/\s*\([^)]*\)/g, '')) + (RL.de(R, x.key) !== 100 ? ' •' : '') + '</button>'; }).join('') + '</div>';
      h += '<div class="jg-cartas" role="group" aria-label="Cuánto relleno">' + RL.NIVELES.map(function (q) { var k = hm + ':' + q.n, im = fotosRl[k]; return '<button type="button" class="jg-carta" data-j="rlnivel" data-n="' + q.n + '" aria-pressed="' + (va === q) + '"><span class="mt" data-rl="' + esc(m.key) + '" data-nv="' + q.n + '" data-h="' + esc(k) + '"' + (im ? ' data-ya="1"><img alt="" src="' + im + '">' : '>') + '</span>' + q.t + '</button>'; }).join('') + '</div>';
      h += '<p class="jg-dice">' + (va ? va.d : 'Cada pieza lleva un relleno distinto.') + '</p>' + (av ? '<p class="jg-aviso">' + av + '</p>' : '') + '<p class="jg-dice nota">Las vueltas no cambian. La forma es aproximada.</p>';
      jg.querySelector('.jg-bandeja').innerHTML = h + '<div class="jg-pie"><button type="button" class="jg-gran jg-cuad" data-j="deshacer" aria-label="Deshacer el último cambio" title="Deshacer"' + ($('paso-atras').disabled ? ' disabled' : '') + '>' + i('undo') + '</button><button type="button" class="jg-gran si" data-j="sale">Listo</button></div>';
      var e = jg.querySelector('.jg-rueda'), b = e.querySelector('[aria-pressed=true]'); e.scrollLeft = y; if (b && (b.offsetLeft < y || b.offsetLeft + b.offsetWidth > y + e.clientWidth)) e.scrollLeft = b.offsetLeft - 14; fotosRelleno(); pisar();
    }

    // ---------- dónde se cose cada pieza (costura.js): la pieza se separa y quedan las puntadas y los números en las dos ----------
    var coK = null, coL = 1, coJunta = false, coR = null, coCaras = null, coP = null;
    function dejaCostura() { D.visor.deUna(function () { D.visor.hilvan(null); D.visor.previa({}, null); D.visor.enfocar(null); D.visor.vista(-0.45, 0.12); }); coR = coCaras = coP = null; }
    function costura(nueva) {
      if (!D.sePuedeCostura()) { pon('camino'); return; }
      if (nueva || !jg.querySelector('.jg-costura')) { aSuLugar(); jg.innerHTML = cab(red('sale', 'atras', 'Volver'), 'Dónde se cose', '<span class="vac"></span>') + tira() + '<div class="jg-dos jg-costura"><div class="jg-escena">' + TAP + '<div class="jg-abajo"><button type="button" class="jg-min" data-j="cojunta"></button><button type="button" class="jg-min" data-j="cootra">Ver la otra</button></div></div><div class="jg-bandeja"></div></div>'; alEscenario(); D.ponerModo('muneco'); D.ver3d(); }
      if (coCaras !== D.visor.caras()) { coCaras = D.visor.caras(); coP = {}; var its = D.items(); its.forEach(function (x) { coP[x.key] = { nombre: x.nombre, papel: x.papel || '', cantidad: x.cantidad, ns: x.res ? x.res.vueltas.map(function (v) { return v.n; }) : null }; }); coR = D.costuras(); }
      var CO = D.CO, o = coR.find(function (x) { return x.k === coK; }) || coR[0], b = jg.querySelector('.jg-bandeja'), y = (jg.querySelector('.jg-rueda') || {}).scrollLeft || 0;
      if (!o) { b.innerHTML = '<p class="jg-dice">En este diseño ninguna pieza va cosida a otra en el 3D.</p><div class="jg-pie"><button type="button" class="jg-gran si" data-j="sale">Listo</button></div>'; jg.querySelector('.jg-costura .jg-abajo').hidden = true; return; }
      coK = o.k; var ix = Math.max(0, o.copias.findIndex(function (c) { return c.l === coL; })), c = o.copias[ix], filas = CO.filas(o, c, coP), A = coP[c.a], n = coR.indexOf(o), sig = coR[n + 1];
      var h = '<div class="jg-rueda" role="group" aria-label="Qué pieza">' + coR.map(function (x) { return '<button type="button" class="jg-min" data-j="copieza" data-k="' + esc(x.k) + '" aria-pressed="' + (x === o) + '">' + esc(CO.limpio(coP[x.k].nombre)) + '</button>'; }).join('') + '</div>';
      h += '<div class="co-que"><p class="co-frase">' + esc(CO.frase(o, c, coP)) + '</p>';
      if (o.contra) h += '<p class="jg-aviso">La moviste: aquí va donde la pusiste. El armado escrito dice otras vueltas.</p>';
      else if (o.lejos) h += '<p class="jg-aviso">Los números siguen al patrón. En el dibujo se ve ' + (o.dibujo[1] > o.dibujo[0] ? 'entre la V' + o.dibujo[0] + ' y la V' + o.dibujo[1] : 'en la V' + o.dibujo[0]) + ': préndela con alfileres y prueba.</p>';
      if (!o.unida) h += '<ol class="co-pines">' + filas.map(function (f) { return '<li><b class="co-n">' + f.t + '</b><span>' + (f.donde ? '<small>' + f.donde.charAt(0).toUpperCase() + f.donde.slice(1) + '</small>' : '') + '<strong>' + f.a + '</strong>' + (f.b ? '<small>borde: ' + f.b + '</small>' : '') + '</span></li>'; }).join('') + '</ol><p class="jg-dice nota">Las vueltas y los puntos de los números son ' + esc(CO.del(A)) + '. Cuenta desde el marcador. Es aproximado.</p>';
      b.innerHTML = h + '</div><div class="jg-pie">' + (sig ? '<button type="button" class="jg-gran" data-j="sale">Listo</button><button type="button" class="jg-gran si" data-j="copieza" data-k="' + esc(sig.k) + '">Sigue: ' + esc(CO.limpio(coP[sig.k].nombre).toLowerCase()) + '</button>' : '<button type="button" class="jg-gran si" data-j="sale">Listo</button>') + '</div>';
      var e = b.querySelector('.jg-rueda'), q = e.querySelector('[aria-pressed=true]'); e.scrollLeft = y; if (q && (q.offsetLeft < y || q.offsetLeft + q.offsetWidth > y + e.clientWidth)) e.scrollLeft = q.offsetLeft - 14;
      D.visor.deUna(function () { dibujaCostura(o, ix); }); var bj = jg.querySelector('[data-j=cojunta]'), bo = jg.querySelector('[data-j=cootra]'); bj.textContent = coJunta ? 'Separarla' : 'Juntarla'; bj.hidden = cintura(o); bo.hidden = o.copias.length < 2; pisar();
    }
    function cintura(o) { return o.copias[0].toda && !o.copias[0].junto; } // la falda rodea el cuerpo: no se separa
    function dibujaCostura(o, ix) {
      var CO = D.CO, v = D.visor, c = o.copias[ix], a = null, m = {}, mn = 1e9, mx = -1e9, G = raiz.LRVisor3D.rigido.nada.R; coCaras.forEach(function (x) { if (!x.tipo) x.p.forEach(function (p) { mn = Math.min(mn, p[1]); mx = Math.max(mx, p[1]); }); });
      if (!coJunta && !cintura(o)) { a = [null, null]; o.copias.forEach(function (x) { a[x.l] = CO.sale(o, x, CO.separa(o, x, coCaras, mx - mn)); }); var T = [0, 1].map(function (l) { return { R: G, t: a[l] || a[1 - l] }; }); [o.k].concat(CO.hijas(coCaras, D.listaVer(), coR, o.k)).forEach(function (k) { m[k] = T; }); }
      v.previa(m, null); v.enfocar(CO.foco(o, c, a, mx - mn)); var f = coCaras.find(function (x) { return !x.tipo && x.de === c.a; }); v.hilvan(CO.dibujo(o, a, raiz.LRVisor3D.colorMarca(f ? f.c : '#ffffff'), ix));
      var N = c.N, H = Math.hypot(N[0], N[2]), d = c.toda || H < 0.25 ? 0.45 : Math.atan2(N[0], N[2]), g = d, w = c.toda || H < 0.25 ? 0 : 0.95; if (w) g = Math.abs(d - w) < Math.abs(d + w) || Math.abs(d) > 2.4 && d > 0 ? d - w : d + w; // un poco de lado, para que la pieza no tape su sitio
      v.vista(-g, c.junto && !o.unida ? -0.08 : c.a === o.en ? (N[1] > 0.6 ? 0.5 : N[1] < -0.5 ? -0.1 : 0.2) : 0.02);
    }

    // ---------- herramientas completas ----------
    function herramientas(v) { if (P !== 'todo') antes = P === 'vestir' ? 'vestir' : P === 'vuelta' ? 'vuelta' : 'camino'; document.body.classList.remove('casa'); pon('todo'); $('titulo').value = D.E.titulo || ''; if (v) D.verVista(v); D.pintar(); }
    function abrir(k) { antes = 'camino'; D.abrirDiseno(k); }
    function seguir() { var v = D.mios()[0]; if (!v) return; abrir(v[0]); if (P === 'todo') return; var s = sigue(piezas()); if (s && s.van) { escoge(s.n); D.pintar(); pon('vuelta'); } }
    var HACE = {
      taller: function () { D.irCasa(); }, casa: function () { D.irCasa(); }, menu: function () { D.abrirMenu(P === 'taller' ? 'taller' : ''); },
      seguir: seguir, cuerpos: function () { D.ba.que = 'cuerpos'; D.verBases(); pon('bases'); }, figuras: function () { D.ba.que = 'figuras'; D.verBases(); pon('bases'); },
      puntos: function () { $('h-puntos').click(); }, traducir: function () { $('h-traducir').click(); }, cero: function () { $('h-nuevo').click(); },
      disenos: function () { D.estudio(false); pon('disenos'); }, aprender: function () { D.estudio(true); pon('disenos'); },
      pedido: function () { document.body.classList.remove('casa'); D.pintar(); herramientas('pedido'); },
      camino: function () { pon('camino'); }, vestir: function () { pag = null; pon('vestir'); }, tejer: function () { var s = sigue(piezas()); if (s && ancha()) { escoge(s.n); D.pintar(); } pon('camino'); },
      patron: function () { herramientas('patron'); }, forma: function () { herramientas('forma'); }, hilos: function () { herramientas('hilos'); }, ficha: function () { herramientas(sigue(piezas()) || !D.E.base ? 'ficha' : 'forma'); if (!$('det-armado').hidden) $('det-armado').open = true; },
      mover: function () { alSalir = P === 'mover' ? alSalir : P; pon('mover'); }, listo: function () { if (alSalir === 'todo') { D.ponerModo('muneco'); herramientas('patron'); } else pon(alSalir); },
      texturas: function () { if (P !== 'textura') alSalir = P; if (D.escribiendo()) { D.cerrarEscribir(); D.pintar(); } if (P === 'vuelta' || P === 'todo') { var a = D.items()[actual()]; if (a) txK = a.key; } pon('textura'); }, sale: function () { if (alSalir === 'todo') { D.ponerModo('muneco'); herramientas('patron'); } else pon(alSalir); },
      txpieza: function (t) { txK = t.dataset.k; txZ = 'toda'; textura(); senala(txK); }, txzona: function (t) { txZ = t.dataset.k; textura(); }, txpunto: function (t) { clearTimeout(tSel); suena('pone'); D.ponTextura(txK, txZ, t.dataset.k); },
      relleno: function () { if (P !== 'relleno') alSalir = P; if (D.escribiendo()) { D.cerrarEscribir(); D.pintar(); } if (P === 'vuelta' || P === 'todo') { var a = D.items()[actual()]; if (a) rlK = a.key; } pon('relleno'); }, delado: function () { deLado = !deLado; gira(); },
      rlpieza: function (t) { rlK = t.dataset.k; relleno(); if (rlK !== '*') senala(rlK); }, rlnivel: function (t) { clearTimeout(tSel); suena('pone'); D.ponRelleno(rlK, +t.dataset.n); },
      costuras: function () { if (P !== 'costura') alSalir = P; if (D.escribiendo()) { D.cerrarEscribir(); D.pintar(); } if (P === 'vuelta' || P === 'todo') { var a = D.items()[actual()]; if (a) coK = a.key; } coJunta = false; pon('costura'); },
      copieza: function (t) { coK = t.dataset.k; coJunta = false; costura(); }, cojunta: function () { coJunta = !coJunta; costura(); }, cootra: function () { coL = 1 - coL; costura(); },
      mueve: function (t) { suena('pone'); D.mover.paso(t.dataset.q, +t.dataset.d); }, original: function () { suena('atras'); D.mover.original(); },
      resumen: function () { detalle(); $('dlg-resumen').showModal(); }, bebe: function () { suena('pone'); D.ponerBebe(!D.resumen().bebe); alDia(); }, mide: function () { D.mideHilo(parseFloat(String($('rs-diez').value).replace(',', '.'))); suena('pone'); detalle(); },
      muneco: function () { D.ponerModo('muneco'); herramientas('patron'); },
      pieza: function (t) { escoge(+t.dataset.n); D.pintar(); pon('vuelta'); }, hecha: function () { marca(1); }, menos: function () { marca(-1); },
      otra: function () { var p = piezas()[actual()]; GU.otra(p); marca(-p.tot); },
      guia: function () { pon('guia'); }, guiasale: function () { pon('vuelta'); }, guiapieza: function (t) { GU.sale(); escoge(+t.dataset.n); D.pintar(); pinta(true); },
      peli: function () { D.verPeli(); $id('peli'); },
      parte: function (t) { parte = t.dataset.k; pag = null; if (!$((partes().find(function (x) { return x.k === parte; }) || {}).c)) ver = 'modelo'; vestir(); }, ver: function (t) { ver = t.dataset.k; pag = null; vestir(); }, pag: function (t) { pag += +t.dataset.d; vestir(); },
      pone: function (t) { suena('pone'); pone(t.dataset.id, t.dataset.v); }, extra: function (t) { var e = $(t.dataset.id); e.checked = !e.checked; e.dispatchEvent(new Event('change', { bubbles: true })); }, deshacer: function () { suena('atras'); $('paso-atras').click(); },
      sonido: function () { conSonido = !conSonido; var b = gr.querySelector('[data-j=sonido]'); b.textContent = conSonido ? 'Apagar los sonidos' : 'Prender los sonidos'; b.setAttribute('aria-pressed', conSonido); suena('pone'); }
    };
    HACE.simbolos = function () { if (P !== 'simbolos') alSalir = P; if (D.escribiendo()) { D.cerrarEscribir(); D.pintar(); } var a = (P === 'vuelta' || P === 'todo') && piezas()[actual()]; SI.abre(a && a.tot ? a.it.key : '*', a ? Math.min(a.van + 1, a.tot) : 1); pon('simbolos'); };
    HACE.escala = function () { suena('toca'); D.abrirEscala(); };
    Object.assign(HACE, GU.hace, SI.hace);
    function $id() { var b = jg.querySelector('[data-j=peli]'); if (!b) return; var va = D.enPeli(); b.innerHTML = i(va ? 'para' : 'play'); b.setAttribute('aria-label', va ? 'Parar' : 'Ver cómo se teje'); if (va) { jg.querySelector('.jg-chapa').hidden = true; setTimeout(function mira() { if (P !== 'vuelta') return; if (D.enPeli()) { setTimeout(mira, 300); } else { $id(); setTimeout(function () { if (P === 'vuelta' && !D.enPeli()) muestra(piezas()[actual()]); }, 900); } }, 300); } else muestra(piezas()[actual()]); }
    // los botones del juego no llegan al diseñador de abajo (algunos usan los mismos datos)
    document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-j]'); if (!t || t.disabled || !t.closest('#jg,#menu,#dlg-resumen,#dlg-minutos')) return; e.stopPropagation(); if ($('menu').open && t.dataset.j !== 'sonido') $('menu').close(); if (!/^(pone|hecha|menos|otra|deshacer|sonido|mueve|original|bebe|mide|txpunto|rlnivel|guia\w+)$/.test(t.dataset.j)) suena('toca'); HACE[t.dataset.j](t); }, true);
    $('jg-cero').onclick = function () { $('h-nuevo').click(); };
    $('ir-casa').addEventListener('click', function (e) { e.stopPropagation(); if (D.escribiendo()) { D.cerrarEscribir(); D.pintar(); } pon(D.E.piezas.length || D.enPlantilla() ? antes : 'camino'); });
    $('casa').addEventListener('click', function (e) { if (P === 'bases' && e.target.closest('[data-ba]')) pinta(true); });
    var tR = null, eraAncha = ancha(); addEventListener('resize', function () { clearTimeout(tR); tR = setTimeout(function () { if (P === 'todo') return; if (eraAncha !== ancha() && (P === 'camino' || P === 'vuelta')) pon(P); else if (P === 'camino' || P === 'vuelta') trazar(); else if (P === 'vestir') vestir(); eraAncha = ancha(); }, 150); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(trazar);
    return { // avisos del diseñador
      casa: function () { pon('taller'); }, herramientas: herramientas,
      lista: function () { if (P === 'taller') taller(); else if (P === 'disenos') pinta(true); }, // llegaron diseños o cambió la lista
      taller3d: function () { if (P !== 'todo') { antes = 'camino'; pon('todo'); } },
      abierto: function (k, ficha) { var mismo = k === abierto && !/^(taller|bases|disenos)$/.test(antesDe); abierto = k; if (ficha) return; pon(mismo ? antesDe : 'camino'); },
      antesDeAbrir: function () { antesDe = P; },
      nuevo: function () { abierto = D.E.disenoId; parte = null; txK = null; rlK = null; coK = null; txZ = 'toda'; ver = 'modelo'; pag = null; pon(seViste() ? 'vestir' : 'camino'); if (P === 'vestir') D.miniPronto(); },
      cambio: function () { if (P === 'camino' || P === 'vuelta' || P === 'vestir' || P === 'mover' || P === 'textura' || P === 'relleno' || P === 'costura' || P === 'guia' || P === 'simbolos') pinta(false); }, toco: function (h) { if (P === 'simbolos') { SI.toco(h); return true; } if (P === 'costura') { var z = h && coR && coR.find(function (y) { return y.k === h.key; }); if (z && z.k !== coK) { coK = z.k; coJunta = false; suena('toca'); costura(); } return true; } if (P === 'relleno') { var x = h && rellenables().find(function (y) { return y.key === h.key; }); if (x) { rlK = x.key; suena('toca'); relleno(); senala(rlK); } return true; } if (P !== 'textura') return false; var it = h && D.sinTextura().find(function (x) { return x.key === h.key; }); if (it && D.TX.sirve(it)) { txK = it.key; txZ = 'toda'; suena('toca'); textura(); senala(txK); } return true; }, mover: function () { HACE.mover(); }, resumen: alDia
    };
  }
  var antesDe = 'taller';
  raiz.LRJuego = { iniciar: iniciar };
})(this);
