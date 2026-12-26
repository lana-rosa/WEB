/* Agenda para tejedoras: Control de pedidos sencillo (26-dic-2026, pedido de Jennifer; parte 4 de «agenda más sencilla»).
   Primero la lista (por entregar, en orden de fecha; entregados y cancelados plegados) con «Agregar pedido» arriba.
   Al anotar se ven solo cinco casillas; todo lo demás (incluido lo que agregan abonos.js, presupuesto.js y pedido-proyecto.js) sale con «Más datos».
   No cambia ningún dato ni nombre de casilla: solo mueve y oculta celdas en pantalla. Al imprimir salen todas. */
(function () {
  'use strict';
  var N = window.lrAgendaNucleo, F = window.lrFichas, TABLA = 'tabla-pedidos', hoja = document.getElementById('control-pedidos');
  if (!N || !F || !hoja || !N.tablas[TABLA]) return;
  var P = N.tablas[TABLA], cuerpo = P.cuerpo, CERRADOS = F.LISTAS[TABLA].cerrados;
  var BASICOS = [['cliente', '¿Quién lo pidió?'], ['pedido', '¿Qué es?'], ['entrega', '¿Cuándo lo entregas?'], ['totalcompra', '¿Cuánto vale?'], ['estado', '¿Cómo va?']];
  function el(tag, cls, t) { var e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; }
  function boton(cls, t) { var b = el('button', cls, t); b.type = 'button'; return b; }
  function val(r, c) { var e = document.getElementById(P.prefijo + r + '-' + c); return e ? String(e.value || '').trim() : ''; }
  function filas() { return Array.prototype.slice.call(cuerpo.querySelectorAll('tr.ficha')); }
  function vacia(r) { return P.cols.every(function (c) { return !val(r, typeof c === 'string' ? c : c.id); }); }

  /* --- La ficha: cinco casillas, «Más datos» y «Listo» --- */
  function preparar(tr) {
    if (tr.querySelector('.pd-mas')) return;
    var ref = tr.querySelector('.ficha-cab-td');
    BASICOS.forEach(function (b) {
      var td = tr.querySelector('td[data-col="' + b[0] + '"]'); if (!td) return;
      td.classList.add('pd-basico'); td.setAttribute('data-label', b[1]); ref.insertAdjacentElement('afterend', td); ref = td;
    });
    var m = el('td', 'pd-mas no-imprimir'), bm = boton('vs-mas', 'Más datos'); bm.setAttribute('aria-expanded', 'false');
    m.appendChild(bm); m.appendChild(el('p', 'pd-mas-que', 'Teléfono, abonos, envío, notas y presupuesto')); ref.insertAdjacentElement('afterend', m);
    var f = el('td', 'pd-fin no-imprimir'); f.appendChild(boton('boton-primario pd-listo', 'Listo'));
    var bo = tr.querySelector('.ficha-borrar'); if (bo) f.appendChild(bo);
    tr.appendChild(f);
  }
  function mas(tr, ver) { tr.classList.toggle('con-mas', ver); var b = tr.querySelector('.pd-mas button'); if (b) b.setAttribute('aria-expanded', ver ? 'true' : 'false'); }

  /* --- La lista --- */
  var tabla = cuerpo.closest('.tabla-scroll'), arriba = el('div', 'pd-arriba no-imprimir'), agregar = boton('boton-primario pd-agregar', 'Agregar pedido'), aviso = el('p', 'pd-aviso');
  aviso.setAttribute('role', 'status'); arriba.appendChild(agregar); arriba.appendChild(aviso);
  hoja.querySelector('header').insertAdjacentElement('afterend', arriba);
  agregar.addEventListener('click', function () { aviso.textContent = ''; F.agregar(TABLA); });

  function grupo(cls) { var tr = el('tr', 'pd-grupo no-imprimir ' + cls), td = el('td'); tr.appendChild(td); cuerpo.appendChild(tr); return td; }
  var porEntregar = grupo('pd-g1'); porEntregar.appendChild(el('h4', '', 'Por entregar'));
  var cerrados = grupo('pd-g2'), bc = boton('vs-mas', ''), cuantos = el('span', 'pd-n'); cuantos.setAttribute('data-no-traducir', '');
  bc.appendChild(el('span', '', 'Entregados y cancelados')); bc.appendChild(cuantos); bc.setAttribute('aria-expanded', 'false'); cerrados.appendChild(bc);
  porEntregar.parentNode.style.order = 2; cerrados.parentNode.style.order = 5000;
  bc.addEventListener('click', function () { bc.setAttribute('aria-expanded', cuerpo.classList.toggle('ver-cerrados') ? 'true' : 'false'); });

  function dia(r) { var f = N.leerFecha(val(r, 'entrega')); return f ? f.a * 10000 + f.m * 100 + f.d : 0; }
  function ordenar() {
    var trs = filas(), abierta = false, pend = [], cerr = [], nPend = 0;
    trs.forEach(function (tr) {
      preparar(tr);
      if (tr.hidden) { tr.style.order = ''; mas(tr, false); return; }
      if (tr.classList.contains('abierta')) abierta = true; else mas(tr, false);
      var r = +tr.dataset.fila, x = { tr: tr, r: r, d: dia(r) };
      if (vacia(r)) { if (!tr.style.order) tr.style.order = 1; tr.classList.remove('pd-cerrado'); return; }
      if (CERRADOS.indexOf(val(r, 'estado')) >= 0) cerr.push(x); else { pend.push(x); nPend++; }
    });
    pend.concat(cerr).forEach(function (x) { x.tr.classList.toggle('pd-cerrado', cerr.indexOf(x) >= 0); });
    /* Con una ficha abierta nada cambia de sitio: se acomoda al cerrarla */
    if (!abierta || trs.some(function (t) { return !t.hidden && !t.style.order; })) {
      pend.sort(function (a, b) { return (a.d || 99999999) - (b.d || 99999999) || a.r - b.r; });
      cerr.sort(function (a, b) { return b.d - a.d || b.r - a.r; });
      pend.forEach(function (x, i) { x.tr.style.order = 3 + i; }); cerr.forEach(function (x, i) { x.tr.style.order = 5001 + i; });
    }
    porEntregar.parentNode.hidden = !nPend; cerrados.parentNode.hidden = !cerr.length; cuantos.textContent = cerr.length;
    /* El resumen del dinero y el aviso de «pasar a Ventas» van debajo de la lista */
    ['.conexion-ok', '.conexion-ventas', '.resumen-pedidos'].forEach(function (s) { var p = hoja.querySelector(s); if (p && (p.compareDocumentPosition(tabla) & Node.DOCUMENT_POSITION_FOLLOWING)) tabla.insertAdjacentElement('afterend', p); });
  }

  cuerpo.addEventListener('click', function (e) {
    var tr = e.target.closest('tr.ficha'); if (!tr) return;
    if (e.target.closest('.pd-mas button')) { mas(tr, !tr.classList.contains('con-mas')); return; }
    if (!e.target.closest('.pd-listo')) return;
    var r = +tr.dataset.fila, sola = filas().filter(function (t) { return !t.hidden; }).length === 1;
    if (vacia(r)) { if (sola) { aviso.textContent = 'Escribe quién lo pidió o qué es.'; tr.querySelector('textarea').focus(); } else { F.cerrar(TABLA, r); agregar.focus(); } return; }
    F.cerrar(TABLA, r); aviso.textContent = 'Pedido guardado.';
    var visible = tr.offsetParent !== null; (visible ? tr.querySelector('.ficha-cab') : agregar).focus({ preventScroll: true });
    (visible ? tr : arriba).scrollIntoView({ block: 'center' });
  });
  document.addEventListener('fichas-aplicadas', function (e) { if (e.detail === TABLA) ordenar(); });
  document.addEventListener('ficha-abierta-en', function (e) {   // el buscador lleva a una casilla que puede estar en «Más datos»
    var tr = e.target.closest && e.target.closest('#tabla-pedidos tr.ficha'); if (tr && e.target.closest('td') && !e.target.closest('.pd-basico, .ficha-cab-td')) mas(tr, true);
  });
  document.addEventListener('agenda-guardada', function () { setTimeout(ordenar, 0); });
  ordenar();
})();
