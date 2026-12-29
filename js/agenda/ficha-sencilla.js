/* Agenda para tejedoras: hojas de una sola ficha, más cortas (29-dic-2026, pedido de Jennifer): Ficha de proyecto, Ferias y mercados, Prendas a medida, Mi semana tejiendo, Prioridades del mes, Mi visión del año y Diseña tu patrón. Primero la lista y «Agregar…»;
   al abrir una ficha, lo básico, y lo demás plegado en bloques (`.fs-bloque`: botón, renglón que dice qué hay y `.fs-resto`). Solo muestra y oculta: las casillas, sus nombres
   (`ag-…`) y las fichas (`_ver`) son las de siempre y las maneja formas.js. Al imprimir sale todo.
   Pruebas: herramientas/pruebas/probar_agenda_ficha_sencilla.py, probar_agenda_ferias_sencilla.py, probar_agenda_prendas_sencilla.py, probar_agenda_semana_sencilla.py, probar_agenda_prioridades_sencilla.py probar_agenda_vision_sencilla.py y probar_agenda_disena_sencilla.py */
(function () {
  'use strict';
  var V = window.lrVersiones, N = window.lrAgendaNucleo; if (!V || !N) return;
  var PRIMERA = { 'ficha-proyecto': 'ag-nombre', 'ferias-mercados': 'ag-fr-nombre', 'prendas-medida': 'ag-pr-cliente', 'semana-tejiendo': 'ag-meta', 'prioridades-mes': 'ag-pm-p1', 'vision-anio': 'ag-vi-sueno', 'disena-patron': 'ag-dp-nombre' };   // la casilla del nombre de cada hoja
  var TAMBIEN = { 'prendas-medida': 'ag-pr-prenda' };   // otra casilla que también le da nombre a la ficha
  var SOLA = { 'semana-tejiendo': 'ag-semana', 'prioridades-mes': 'ag-pm-mes', 'vision-anio': 'ag-vi-anio' };   // casilla que se llena sola: no cuenta como algo escrito
  var alAbrir = {}, abrirV = V.abrir; V.abrir = function (id, k) { abrirV(id, k); if (alAbrir[id]) alAbrir[id](); };

  function montar(ID) {
    var hoja = document.getElementById(ID), primera = document.getElementById(PRIMERA[ID]); if (!hoja || !primera) return;
    var cuerpo = hoja.querySelector('.vers-cuerpo'), lista = hoja.querySelector('.vers-lista'), barra = hoja.querySelector('.vers-barra'), bloques = Array.prototype.slice.call(hoja.querySelectorAll('.fs-bloque'));
    if (!cuerpo || !lista || !barra) return;
    hoja.classList.add('hoja-sencilla', 'ficha-corta');

    /* arriba, «Agregar…»; al final de la ficha, «Listo» y «Borrar…» (los botones de siempre, cambiados de sitio) */
    var arriba = document.createElement('div'); arriba.className = 'pd-arriba no-imprimir';
    var nueva = barra.querySelector('.vers-nueva'), borrar = barra.querySelector('.vers-borrar');
    nueva.className = 'vers-nueva boton-primario pd-agregar'; arriba.appendChild(nueva); lista.parentNode.insertBefore(arriba, lista);
    var fin = document.createElement('div'); fin.className = 'pd-fin no-imprimir';
    var listo = document.createElement('button'); listo.type = 'button'; listo.className = 'boton-primario pd-listo'; listo.textContent = 'Listo';
    fin.appendChild(listo); fin.appendChild(borrar); cuerpo.appendChild(fin); barra.hidden = true;

    function abierta() { return lista.querySelector('.vers-item.abierta'); }
    function plegar(si) { var it = abierta(); if (!it) return; it.classList.toggle('plegada', si); it.querySelector('.vers-cab').setAttribute('aria-expanded', si ? 'false' : 'true'); }
    function hayDibujo() { var r = (N.datos()._dib || {})[ID + ':' + V.actual(ID)]; return !!(r && ((r.s && r.s.length) || r.img)); }
    function hayFotos() { var F = window.lrDibStore && window.lrDibStore.fotos; return !!(F && F.lista(ID, V.actual(ID)).length); }
    function vacia() { return !Object.keys(V.valores(ID, V.actual(ID))).filter(function (c) { var e = document.getElementById(c); return c !== SOLA[ID] && !(e && e.type === 'color'); }).length && !hayDibujo() && !hayFotos(); }
    function futura() {
      var t = document.getElementById(SOLA[ID]).value, h = new Date();
      if (ID === 'prioridades-mes') { var m = V.leerMes(t); return !!m && m.y * 12 + m.m > h.getFullYear() * 12 + h.getMonth(); }
      if (ID === 'vision-anio') return +(t.match(/20\d\d/) || [0])[0] > h.getFullYear();
      var f = N.leerFecha && N.leerFecha(t); return !!f && new Date(f.a, f.m - 1, f.d) > h;
    }   // una semana (un mes, un año) en blanco que aún no llega se usa; si la de hoy está en blanco, sí deja planear la siguiente
    /* debajo de cada botón: qué hay ahí o cuántos datos ya están escritos, para que nadie crea que se perdieron */
    function contar(B) {
      var que = B.querySelector('.pd-mas-que'), cs = B.querySelectorAll('.fs-resto [data-guardar]'), n = B.querySelector('.dib-wrap') && hayDibujo() ? 1 : 0; if (B.querySelector('#dp-fotos')) n += B.querySelectorAll('.dp-foto').length;
      if (!que.dataset.que) que.dataset.que = que.textContent;
      cs.forEach(function (e) { if (e.type === 'color' || e.closest('.linea[hidden]')) return; if (e.type === 'checkbox' ? e.checked : String(e.value || '').trim()) n++; });
      if (B.dataset.cuenta === 'renglones') n = cs[0].value.split(/\n|,|;/).filter(function (x) { return x.trim(); }).length;   // cada material cuenta (igual que compras-semana.js)
      var t = !n || B.dataset.cuenta === 'no' ? que.dataset.que : B.dataset.cuenta === 'lista' ? 'Marcaste ' + n + ' de ' + cs.length : B.dataset.cuenta === 'medidas' && n > 1 ? n + ' medidas escritas. Revisa que sean las de tu clienta' : n === 1 ? 'Ya tienes 1 dato escrito aquí' : 'Ya tienes ' + n + ' datos escritos aquí';
      if (que.dataset.t !== t) { que.dataset.t = t; que.textContent = t; }
    }
    function mas(B, ver) { B.classList.toggle('con-mas', ver); B.querySelector('.vs-mas').setAttribute('aria-expanded', ver ? 'true' : 'false'); if (!ver) contar(B); }
    function cerrarTodo() { bloques.forEach(function (B) { mas(B, false); }); }

    bloques.forEach(function (B) { B.querySelector('.vs-mas').addEventListener('click', function () { mas(B, !B.classList.contains('con-mas')); }); });
    listo.addEventListener('click', function () { if (vacia()) { primera.focus(); return; } cerrarTodo(); plegar(true); var c = abierta().querySelector('.vers-cab'); c.focus({ preventScroll: true }); c.scrollIntoView({ block: 'center' }); });
    hoja.addEventListener('click', function (e) {
      var cab = e.target.closest('.vers-cab');
      if (cab && cab.closest('.vers-item') === abierta()) { e.stopPropagation(); plegar(!abierta().classList.contains('plegada')); return; }   // la misma ficha: se abre o se cierra; otra ficha: la cambia formas.js
      if (e.target.closest('.vers-nueva') && vacia() && (!SOLA[ID] || futura())) { e.stopPropagation(); plegar(false); primera.focus(); }   // si ya hay una en blanco, se usa esa
    }, true);
    document.addEventListener('version-cambiada', function (e) { if (e.detail && e.detail.hoja === ID) { cerrarTodo(); plegar(false); } });
    hoja.addEventListener('mostrar-casilla', function (e) { plegar(false); var B = e.target.closest('.fs-resto') && e.target.closest('.fs-bloque'); if (B) mas(B, true); });
    ['agenda-guardada', 'casillas-a-la-vista'].forEach(function (ev) { document.addEventListener(ev, function () { bloques.forEach(function (B) { if (!B.classList.contains('con-mas')) contar(B); }); }); });
    alAbrir[ID] = function () { plegar(false); };

    cerrarTodo();
    if (window.lrDibStore && window.lrDibStore.listo && window.lrDibStore.listo.then) window.lrDibStore.listo.then(function () { bloques.forEach(contar); }, function () {});
    if (!vacia() && V.lista(ID).some(function (x) { var c = V.valores(ID, x.k); if (SOLA[ID]) return Object.keys(c).some(function (q) { return q !== SOLA[ID]; }); return !!String(c[PRIMERA[ID]] || c[TAMBIEN[ID]] || '').trim(); })) plegar(true);   // si ya hay fichas, primero se ve la lista
  }
  Object.keys(PRIMERA).forEach(montar);
})();
