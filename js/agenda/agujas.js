/* Agenda para tejedoras: Mis agujas más sencilla (27-dic-2026, pedido de Jennifer).
   Primero las medidas que se tocan (con la cuenta). Anotar material y fecha de compra queda tras un botón, y sale sola si ya hay algo anotado.
   Al escoger la medida de una aguja anotada también se marca arriba; nunca se desmarca sola. No cambia ningún nombre de dato. */
(function () {
  'use strict';
  var N = window.lrAgendaNucleo, grid = document.getElementById('agujas-grid'), caja = document.getElementById('ag-fechas'), ver = document.getElementById('ag-fechas-ver'), cuenta = document.getElementById('ag-cuenta');
  if (!N || !N.tablas['tabla-agujas'] || !grid || !caja || !ver || !cuenta) return;
  var P = N.tablas['tabla-agujas'], pedida = false;
  function hayAlgo() {
    for (var r = 1; r <= P.n; r++) if (['medida', 'material', 'compra', 'notas'].some(function (c) { var e = document.getElementById(P.prefijo + r + '-' + c); return e && String(e.value || '').trim(); })) return true;
    return false;
  }
  function pintar() {
    var total = grid.querySelectorAll('input').length, n = grid.querySelectorAll('input:checked').length, t = n ? 'Tienes ' + n + ' de ' + total + ' medidas.' : '';
    if (cuenta.getAttribute('data-t') !== t) { cuenta.setAttribute('data-t', t); cuenta.textContent = t; }
    var algo = hayAlgo(); ver.hidden = algo; ver.setAttribute('aria-expanded', String(algo || pedida)); caja.classList.toggle('plegada', !algo && !pedida);
  }
  ver.addEventListener('click', function () { pedida = !pedida; pintar(); if (pedida) { var c = caja.querySelector('tr.ficha:not([hidden]) select'); if (c) c.focus({ preventScroll: true }); } });
  P.cuerpo.addEventListener('change', function (e) {
    if (!/-medida$/.test(e.target.id || '') || !e.target.value) return;
    var ck = document.getElementById('ag-a' + e.target.value.replace(',', '-')); if (ck && !ck.checked) { ck.checked = true; ck.dispatchEvent(new Event('change', { bubbles: true })); }
  });
  grid.addEventListener('change', pintar);
  document.addEventListener('agenda-guardada', pintar);
  pintar();
})();
