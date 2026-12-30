/* Agenda para tejedoras: color de la letra y resaltar junto a la casilla (1-nov-2026, pedido de Jennifer).
   Antes era una barra desplegable arriba de las hojas; como en un editor, ahora aparece «🎨 Color» pegado a la casilla donde se escribe y abre
   una ventanita con los colores. Los botones de color y lo que se guarda (`datos._estilos`) son los de siempre; esta pieza solo los acerca a la casilla.
   Dónde sale (27-dic-2026, pedido de Jennifer): encima de la casilla si no tapa la pregunta ni otra casilla; si la tapa, dentro de la casilla, a la derecha (que le
   guarda el espacio mientras se escribe); si la casilla es angosta, solo el dibujo. «Dictar» (voz.js) usa el mismo cálculo: window.lrColorCasilla.lugar(campo). */
(function () {
  'use strict';
  var zona = document.getElementById('agenda'), barra = document.getElementById('barra-agenda');
  if (!zona || !barra) return;
  var chip = document.createElement('button'); chip.type = 'button'; chip.className = 'color-chip no-imprimir'; chip.textContent = '🎨 Color';
  chip.setAttribute('aria-label', 'Color de la letra y resaltar'); chip.setAttribute('aria-expanded', 'false'); chip.hidden = true;
  document.body.appendChild(chip); document.body.appendChild(barra); barra.classList.add('flotante');
  var campo = null, sitio = null, lapiz = document.createElement('canvas').getContext('2d');
  function chips() { return [].slice.call(document.querySelectorAll('.color-chip, .voz-chip')); }
  /* La pregunta de una ficha es un «::before» de la celda: se mide su texto para saber hasta dónde llega */
  function finPregunta(e) {
    var c = getComputedStyle(e, '::before'), t = c.content; if (!t || t === 'none' || t === 'normal') return 0;
    t = /^attr\(/.test(t) ? e.getAttribute(t.slice(5, -1)) || '' : t.replace(/^["']|["']$/g, ''); if (!t.trim()) return 0;
    if (c.textTransform === 'uppercase') t = t.toUpperCase();
    lapiz.font = c.fontWeight + ' ' + c.fontSize + ' ' + c.fontFamily;
    return e.getBoundingClientRect().left + (parseFloat(getComputedStyle(e).paddingLeft) || 0) + lapiz.measureText(t).width + (parseFloat(c.letterSpacing) || 0) * t.length;
  }
  function libre(el, x1, y1, x2, y2) {
    if (y1 < 70 || x1 < 4) return false;
    var vistos = [], celda = el.closest('td'), rc = celda && celda.getBoundingClientRect();
    if (rc && y2 > rc.top && finPregunta(celda) > x1 - 4) return false;
    for (var i = 0; i <= 4; i++) for (var j = 0; j <= 2; j++) document.elementsFromPoint(x1 + (x2 - x1) * i / 4, y1 + (y2 - y1) * j / 2).forEach(function (e) { if (vistos.indexOf(e) < 0) vistos.push(e); });
    return !vistos.some(function (e) {
      if (e === el || /\b(color|voz)-chip\b/.test(e.className)) return false;
      if (/^(INPUT|TEXTAREA|SELECT|BUTTON|A|IMG|CANVAS)$/.test(e.tagName)) return true;
      return [].some.call(e.childNodes, function (n) {
        if (n.nodeType !== 3 || !n.nodeValue.trim()) return false;
        var g = document.createRange(); g.selectNodeContents(n);
        return [].some.call(g.getClientRects(), function (r) { return r.left < x2 + 4 && r.right > x1 - 4 && r.top < y2 - 2 && r.bottom > y1 + 2; });
      });
    });
  }
  function soltar() { if (sitio) { sitio.el.style.paddingRight = sitio.antes; } sitio = null; chips().forEach(function (c) { c.classList.remove('compacto'); }); }
  /* «Dictar» no sale en las listas desplegables; se pregunta por la casilla y no por si ya está a la vista, porque voz.js lo acomoda un instante después */
  function dictarDe(el) { return el.tagName === 'SELECT' ? null : document.querySelector('.voz-chip'); }
  function ancho(el) { return chips().filter(function (c) { return c === chip || c === dictarDe(el); }).reduce(function (s, c) { var o = c.hidden; c.hidden = false; var w = c.offsetWidth; c.hidden = o; return s + w + (s ? 8 : 0); }, 0); }
  /* Devuelve dónde termina (a la derecha) y a qué altura van los botones de esa casilla. Se decide una vez por casilla para que no salten al bajar la página */
  function lugar(el) {
    var n = chips().map(function (c) { return c.textContent; }).join('|') + innerWidth;
    if (!sitio || sitio.el !== el || sitio.n !== n) {
      soltar(); var r = el.getBoundingClientRect(), flecha = el.tagName === 'SELECT' || /^(date|time|month|number)$/.test(el.type) ? 28 : el.classList.contains('fc-campo') ? 48 : 0, w = ancho(el), dentro = false, compacto = false;
      function encima(a) { return libre(el, r.right - a, r.top - 34, r.right, r.top - 4); }
      if (!encima(w)) {
        if (r.width >= w + flecha + 120) dentro = true;
        else { compacto = true; chips().forEach(function (c) { c.classList.add('compacto'); }); w = ancho(el); if (!encima(w)) { if (r.width >= w + flecha + 60) dentro = true; else { compacto = false; chips().forEach(function (c) { c.classList.remove('compacto'); }); } } }
      }
      sitio = { el: el, n: n, dentro: dentro, flecha: flecha, antes: el.style.paddingRight };
      if (dentro) el.style.paddingRight = (w + flecha + 14) + 'px';
    }
    var q = el.getBoundingClientRect();
    if (sitio.dentro) return { right: q.right - 7 - sitio.flecha, top: q.top + Math.max(2, (Math.min(q.height, 52) - 30) / 2) };
    return { right: q.right, top: q.top - 34 > 70 ? q.top - 34 : q.bottom + 4 };
  }
  function abierta() { return barra.classList.contains('abierta'); }
  function cerrar() { barra.classList.remove('abierta'); chip.setAttribute('aria-expanded', 'false'); }
  function ubicar() {
    if (!campo || !document.body.contains(campo) || campo.offsetParent === null || (campo !== document.activeElement && !abierta())) { if (!abierta()) { chip.hidden = true; if (sitio && sitio.el !== document.activeElement) soltar(); } if (!campo || campo.offsetParent === null) cerrar(); return; }
    var r = campo.getBoundingClientRect(); if (r.bottom < 60 || r.top > innerHeight - 40) { chip.hidden = true; cerrar(); return; }
    chip.hidden = false; var L = lugar(campo), w = chip.offsetWidth || 84, top = L.top, left = L.right - w;
    var dictar = dictarDe(campo); if (dictar) { var o = dictar.hidden; dictar.hidden = false; left -= dictar.offsetWidth + 8; dictar.hidden = o; }
    left = Math.max(8, Math.min(innerWidth - w - 8, left)); chip.style.top = Math.round(top) + 'px'; chip.style.left = Math.round(left) + 'px';
    if (abierta()) {
      var bw = barra.offsetWidth || 300, bh = barra.offsetHeight || 120, bt = top + 36, bl = Math.max(8, Math.min(innerWidth - bw - 8, left + w - bw));
      if (bt + bh > innerHeight - 8) bt = Math.max(8, top - bh - 6);
      barra.style.top = Math.round(bt) + 'px'; barra.style.left = Math.round(bl) + 'px';
    }
  }
  zona.addEventListener('focusin', function (e) {
    var el = e.target;
    if (el.matches && el.matches('[data-guardar]') && el.type !== 'checkbox' && !el.readOnly && !el.disabled) { campo = el; setTimeout(ubicar, 0); }
  });
  zona.addEventListener('focusout', function () { setTimeout(ubicar, 250); });
  chip.addEventListener('mousedown', function (e) { e.preventDefault(); });
  chip.addEventListener('click', function () { var ab = barra.classList.toggle('abierta'); chip.setAttribute('aria-expanded', String(ab)); ubicar(); });
  document.addEventListener('mousedown', function (e) { if (abierta() && !barra.contains(e.target) && e.target !== chip) cerrar(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && abierta()) { cerrar(); if (campo) campo.focus({ preventScroll: true }); } });
  window.addEventListener('scroll', function () { requestAnimationFrame(ubicar); }, true); window.addEventListener('resize', ubicar);
  window.lrColorCasilla = { lugar: lugar, ubicar: ubicar, cerrar: cerrar };
})();
