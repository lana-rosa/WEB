/* Agenda para tejedoras: Ficha de proyecto más corta (29-dic-2026, pedido de Jennifer). Primero tus fichas y «Agregar ficha»; al abrir una, lo básico
   (qué, patrón, lana, aguja, notas y fotos) y lo demás en «Más datos». Solo muestra y oculta: las casillas, sus nombres (`ag-…`) y las fichas (`_ver`) son las de siempre
   y las maneja formas.js. Al imprimir sale todo. Prueba: herramientas/pruebas/probar_agenda_ficha_sencilla.py */
(function () {
  'use strict';
  var hoja = document.getElementById('ficha-proyecto'), V = window.lrVersiones, N = window.lrAgendaNucleo, ID = 'ficha-proyecto';
  var bMas = document.getElementById('fs-mas'), resto = document.getElementById('fs-resto'), que = document.getElementById('fs-que');
  if (!hoja || !V || !N || !bMas || !resto) return;
  var cuerpo = hoja.querySelector('.vers-cuerpo'), lista = hoja.querySelector('.vers-lista'), barra = hoja.querySelector('.vers-barra'), QUE = que.textContent;
  hoja.classList.add('hoja-sencilla', 'ficha-corta');

  /* arriba, «Agregar ficha»; al final de la ficha, «Listo» y «Borrar este proyecto» (los botones de siempre, cambiados de sitio) */
  var arriba = document.createElement('div'); arriba.className = 'pd-arriba no-imprimir';
  var nueva = barra.querySelector('.vers-nueva'), borrar = barra.querySelector('.vers-borrar');
  nueva.className = 'vers-nueva boton-primario pd-agregar'; arriba.appendChild(nueva); lista.parentNode.insertBefore(arriba, lista);
  var fin = document.createElement('div'); fin.className = 'pd-fin no-imprimir';
  var listo = document.createElement('button'); listo.type = 'button'; listo.className = 'boton-primario pd-listo'; listo.textContent = 'Listo';
  fin.appendChild(listo); fin.appendChild(borrar); cuerpo.appendChild(fin); barra.hidden = true;

  function abierta() { return lista.querySelector('.vers-item.abierta'); }
  function plegar(si) { var it = abierta(); if (!it) return; it.classList.toggle('plegada', si); it.querySelector('.vers-cab').setAttribute('aria-expanded', si ? 'false' : 'true'); }
  function hayDibujo() { var d = N.datos()._dib || {}, k = ID + ':' + V.actual(ID), r = d[k]; return !!(r && ((r.s && r.s.length) || r.img)); }
  function hayFotos() { var F = window.lrDibStore && window.lrDibStore.fotos; return !!(F && F.lista(ID, V.actual(ID)).length); }
  function vacia() { return !Object.keys(V.valores(ID, V.actual(ID))).length && !hayDibujo() && !hayFotos(); }
  /* debajo de «Más datos»: qué hay ahí o cuántos datos ya están escritos, para que nadie crea que se perdieron */
  function contar() {
    var n = hayDibujo() ? 1 : 0; resto.querySelectorAll('[data-guardar]').forEach(function (e) { if (String(e.value || '').trim()) n++; });
    var t = !n ? QUE : n === 1 ? 'Ya tienes 1 dato escrito aquí' : 'Ya tienes ' + n + ' datos escritos aquí'; if (que.dataset.t !== t) { que.dataset.t = t; que.textContent = t; }
  }
  function mas(ver) { cuerpo.classList.toggle('con-mas', ver); bMas.setAttribute('aria-expanded', ver ? 'true' : 'false'); if (!ver) contar(); }

  bMas.addEventListener('click', function () { mas(!cuerpo.classList.contains('con-mas')); });
  listo.addEventListener('click', function () { if (vacia()) { document.getElementById('ag-nombre').focus(); return; } mas(false); plegar(true); var c = abierta().querySelector('.vers-cab'); c.focus({ preventScroll: true }); c.scrollIntoView({ block: 'center' }); });
  hoja.addEventListener('click', function (e) {
    var cab = e.target.closest('.vers-cab');
    if (cab && cab.closest('.vers-item') === abierta()) { e.stopPropagation(); plegar(!abierta().classList.contains('plegada')); return; }   // la misma ficha: se abre o se cierra; otra ficha: la cambia formas.js
    if (e.target.closest('.vers-nueva') && vacia()) { e.stopPropagation(); plegar(false); document.getElementById('ag-nombre').focus(); }   // si ya hay una en blanco, se usa esa
  }, true);
  document.addEventListener('version-cambiada', function (e) { if (e.detail && e.detail.hoja === ID) { mas(false); plegar(false); } });
  hoja.addEventListener('mostrar-casilla', function (e) { plegar(false); if (resto.contains(e.target)) mas(true); });
  document.addEventListener('agenda-guardada', function () { if (!cuerpo.classList.contains('con-mas')) contar(); });
  var abrir = V.abrir; V.abrir = function (id, k) { abrir(id, k); if (id === ID) plegar(false); };

  mas(false);
  if (window.lrDibStore && window.lrDibStore.listo && window.lrDibStore.listo.then) window.lrDibStore.listo.then(contar, function () {});
  if (V.lista(ID).some(function (x) { return !!String(V.valores(ID, x.k)['ag-nombre'] || '').trim(); }) && !vacia()) plegar(true);   // si ya hay fichas, primero se ve la lista
})();
