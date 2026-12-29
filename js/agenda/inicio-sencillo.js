/* Agenda para tejedoras: las hojas de «Más en Inicio», más cortas (30-dic-2026, pedido de Jennifer).
   · Aprende y compra: cinco renglones que se abren al tocarlos, uno a la vez (mismo diseño que Mi brújula: clases `bj-…` de agenda-tarjetas.css).
   · Planeador del día: «Mi día en Google Calendar» y «Este mes en números» detrás de un botón; «Hoy» solo sale al mirar otro día, y «Lista / Por prioridad» solo si hay tareas.
   · Mi tablero: primero lo que Rosina ve; las tarjetas de números, detrás de un botón.
   No cambia ningún dato: solo mueve y oculta en pantalla. Al imprimir sale todo.
   API: window.lrInicio.abrir('clase' | 'cursos' | 'patrones' | 'youtube' | 'todo'). */
(function () {
  'use strict';
  function id(x) { return document.getElementById(x); }
  function el(tag, cls, t) { var e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; }
  function boton(cls, t) { var b = el('button', cls, t); b.type = 'button'; b.setAttribute('aria-expanded', 'false'); return b; }

  /* --- Aprende y compra --- */
  var PARTES = [['clase', '👩‍🏫', 'Pide tu clase personalizada', 'En Villamaría, a la hora que acordemos'], ['cursos', '💻', 'Cursos virtuales', 'Muy pronto'], ['patrones', '📚', 'Patrones en PDF', 'Los que compraste y los que puedes comprar'], ['youtube', '▶️', 'Aprende gratis en YouTube', 'Clases y puntos paso a paso'], ['todo', '🌸', 'Todo Lana Rosa', 'La Tienda, la Mercería, la Revista y más']];
  var ec = document.querySelector('#aprende-compra .ec-cuerpo'), abierta = '';
  function pintar() { ec.querySelectorAll('.bj-tarjeta').forEach(function (t) { var si = t.dataset.parte === abierta; t.classList.toggle('ver', si); t.querySelector('.bj-abrir').setAttribute('aria-expanded', si ? 'true' : 'false'); }); }
  function abrir(cual) { if (!ec) return; abierta = cual; pintar(); var t = ec.querySelector('[data-parte="' + cual + '"]'); if (t) t.scrollIntoView({ block: 'start' }); }
  if (ec) {
    var titulos = Array.prototype.filter.call(ec.children, function (e) { return e.matches('h4.sub-hoja'); });
    if (titulos.length === PARTES.length) titulos.forEach(function (h, i) {
      var P = PARTES[i], tarj = el('section', 'bj-tarjeta'), t = el('h4', 'bj-t'), b = boton('bj-abrir'), ic = el('span', 'bj-ic', P[1]), tx = el('span', 'bj-tx'), cu = el('div', 'bj-cuerpo'), sig = h.nextElementSibling;
      tarj.dataset.parte = P[0]; cu.id = 'ec-c-' + P[0]; b.id = 'ec-b-' + P[0]; b.setAttribute('aria-controls', cu.id); ic.setAttribute('aria-hidden', 'true');
      tx.appendChild(el('span', 'bj-nom', P[2])); tx.appendChild(el('small', 'bj-que', P[3])); b.appendChild(ic); b.appendChild(tx); t.appendChild(b); tarj.appendChild(t); tarj.appendChild(cu);
      while (sig && titulos.indexOf(sig) < 0) { var n = sig.nextElementSibling; cu.appendChild(sig); sig = n; }
      h.replaceWith(tarj);
      b.addEventListener('click', function () { abierta = abierta === P[0] ? '' : P[0]; pintar(); var y = b.getBoundingClientRect().top; if (abierta && (y < 0 || y > window.innerHeight - 120)) b.scrollIntoView({ block: 'center' }); });
    });
    ec.addEventListener('mostrar-casilla', function (e) { var t = e.target.closest('.bj-tarjeta'); if (t) { abierta = t.dataset.parte; pintar(); } });   // el buscador
  }
  window.lrInicio = { abrir: abrir };

  /* --- Planeador del día --- */
  function plegar(caja, texto) {
    if (!caja) return; var b = boton('vs-mas is-mas no-imprimir', texto); if (caja.hasAttribute('data-completa')) b.setAttribute('data-completa', '');
    caja.classList.add('is-plegado'); caja.insertAdjacentElement('beforebegin', b);
    b.addEventListener('click', function () { b.setAttribute('aria-expanded', caja.classList.toggle('ver') ? 'true' : 'false'); });
  }
  var hoja = id('planeador-dia');
  if (hoja) {
    plegar(id('pl-gcal').closest('.pl-bloque'), 'Ver en Google Calendar'); plegar(hoja.querySelector('.pl-numeros'), 'Este mes en números');
    var revisar = function () {
      var h = new Date(), f = h.getFullYear() + '-' + ('0' + (h.getMonth() + 1)).slice(-2) + '-' + ('0' + h.getDate()).slice(-2);
      id('pl-hoy').hidden = id('pl-fecha').value === f; hoja.querySelector('.pl-vistas').hidden = !hoja.querySelector('#pl-tareas li, #pl-matriz li');
    };
    ['pl-titulo', 'pl-tareas', 'pl-matriz'].forEach(function (x) { new MutationObserver(revisar).observe(id(x), { childList: true, subtree: true, characterData: true }); });
    revisar();
  }

  /* --- Mi tablero --- */
  var grupos = id('tab-grupos'), tab = id('tablero-agenda');
  if (grupos && tab) {
    var bt = boton('vs-mas is-mas no-imprimir', 'Ver todos mis números'); grupos.insertAdjacentElement('beforebegin', bt);
    var hay = function () { var si = !!grupos.querySelector('.tab-grupo'); bt.hidden = !si; tab.classList.toggle('is-corto', si && !tab.classList.contains('con-numeros')); };
    bt.addEventListener('click', function () { bt.setAttribute('aria-expanded', tab.classList.toggle('con-numeros') ? 'true' : 'false'); hay(); });
    new MutationObserver(hay).observe(grupos, { childList: true }); hay();
  }
})();
