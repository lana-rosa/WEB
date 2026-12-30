/* Agenda para tejedoras: calendario en las fechas de pedidos, proyectos, fechas especiales, ferias y cumpleaños de clientas (30-dic-2026, pedido de Jennifer, punto 2 del recorrido de persona nueva).
   La casilla sigue siendo de texto y guarda lo mismo de siempre («15/01/2027», «15 enero»…): no cambia ningún dato ni nombre. Se le suma un botón de calendario (el del propio
   celular o computador: un <input type="date"> transparente encima del dibujo), que escribe día/mes/año, y debajo una línea que dice qué fecha entendió la agenda, o que no la entendió.
   Para sumar otra fecha: su tabla y columna en TABLAS, o su id en CAMPOS. Estilos: `.fc-…` en css/agenda-tarjetas.css. Prueba: herramientas/pruebas/probar_agenda_fecha_calendario.py. */
(function () {
  'use strict';
  var N = window.lrAgendaNucleo; if (!N || !N.leerFecha) return;
  var TABLAS = { 'tabla-pedidos': ['reserva', 'entrega', 'envio'], 'tabla-fila': ['fecha', 'cumplidoen'], 'tabla-fechas': ['fecha'], 'tabla-clientas': ['cumpleanos'] }, CAMPOS = ['ag-inicio', 'ag-fin', 'ag-fr-fecha'], lista = [];
  var CADA_ANIO = ['Cumpleaños', 'Aniversario'];   // en Fechas especiales estas se escriben sin año (15/01): así la agenda las repite cada año; con año quedarían como ya pasadas
  function dos(n) { return ('0' + n).slice(-2); }
  function iso(t) { var f = N.leerFecha(t); return f ? f.a + '-' + dos(f.m) + '-' + dos(f.d) : ''; }
  function largo(f) { var l = window.lrI18n && window.lrI18n.lang; return new Date(f.a, f.m - 1, f.d).toLocaleDateString(l === 'en' ? 'en-US' : l === 'pt' ? 'pt-BR' : 'es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
  function ocasionDe(campo) { return /^ag-fe\d+-fecha$/.test(campo.id) ? document.getElementById(campo.id.replace(/fecha$/, 'ocasion')) : null; }
  function esCumple(campo) { return /^ag-cl\d+-cumpleanos$/.test(campo.id); }   // cumpleaños de una clienta: siempre se repite y se guarda sin año
  function escrita(campo, v) { var p = v.split('-'), o = ocasionDe(campo); return !v ? '' : p[2] + '/' + p[1] + (esCumple(campo) || (o && CADA_ANIO.indexOf(o.value) >= 0) ? '' : '/' + p[0]); }
  function nota(c) {
    var t = c.campo.value.trim(), f = t && N.leerFecha(t), si = !!f, x = !t ? '' : si ? largo(f) + (esCumple(c.campo) || (f.sinAnio && ocasionDe(c.campo)) ? '. ' + dice('Se repite cada año.') : '') : esCumple(c.campo) ? 'No entiendo esta fecha. Toca el calendario o escríbela así: 15/1.' : 'No entiendo esta fecha. Toca el calendario o escríbela así: 15/1/2027.';
    if (c.visto === x) return; c.visto = x;
    c.nota.className = 'fc-nota no-imprimir' + (t && !si ? ' fc-mal' : ''); if (si) c.nota.setAttribute('data-no-traducir', ''); else c.nota.removeAttribute('data-no-traducir');
    c.nota.textContent = x; c.nota.hidden = !x;
  }
  function dice(x) { var I = window.lrI18n; return I && I.t ? I.t(x) : x; }
  function ejemplo(campo) { var x = dice(esCumple(campo) ? 'Día/mes' : 'Día/mes/año'); if (campo.placeholder !== x) campo.placeholder = x; }   // el traductor no entra en las casillas donde se escribe
  function montar(campo) {
    if (!campo || campo.dataset.fc) return; campo.dataset.fc = '1'; campo.classList.add('fc-campo'); ejemplo(campo);
    var a = document.createElement('span'), im = document.createElement('img'), d = document.createElement('input'), n = document.createElement('small'), c = { campo: campo, nota: n };
    a.className = 'fc-ancla no-imprimir'; im.src = '/img/agenda/menu/btn-calendario.webp?v=9'; im.alt = ''; im.width = 28; im.height = 28; im.className = 'fc-ic';
    d.type = 'date'; d.className = 'fc-dia'; d.min = '2000-01-01'; d.max = '2099-12-31'; d.setAttribute('aria-label', 'Elegir la fecha en el calendario');
    a.appendChild(im); a.appendChild(d); campo.insertAdjacentElement('afterend', a); n.hidden = true; n.setAttribute('role', 'status'); a.insertAdjacentElement('afterend', n);
    function traer() { var f = esCumple(campo) && N.leerFecha(campo.value), v = iso(f ? f.d + '/' + f.m : campo.value); if (d.value !== v) d.value = v; }   // el calendario abre en la fecha que ya está escrita
    d.addEventListener('pointerdown', traer); d.addEventListener('focus', traer);
    /* abrirlo lo hace el propio navegador al tocarlo: con showPicker() además se abría y se cerraba */
    d.addEventListener('change', function () {
      var p = d.value.split('-'); if (d.value ? +p[0] < 2000 : d.validity.badInput) return;   // a medio escribir con el teclado
      escribir();
    });
    function escribir() {
      campo.value = c.elegida = escrita(campo, d.value);
      campo.dispatchEvent(new Event('input', { bubbles: true })); campo.dispatchEvent(new Event('change', { bubbles: true })); nota(c);
    }
    var oc = ocasionDe(campo); if (oc) oc.addEventListener('change', function () { if (c.elegida && campo.value === c.elegida && escrita(campo, d.value) !== c.elegida) escribir(); });   // si se escoge la ocasión después; lo escrito a mano no se toca
    campo.addEventListener('input', function () { if (!campo.value.trim() || N.leerFecha(campo.value)) nota(c); else if (c.visto) { c.visto = ''; n.hidden = true; } });   // mientras escribe no se regaña
    campo.addEventListener('blur', function () { nota(c); });
    lista.push(c); nota(c);
  }
  function poner() { Object.keys(TABLAS).forEach(function (t) { var P = N.tablas[t]; if (P) TABLAS[t].forEach(function (col) { for (var r = 1; r <= P.n; r++) montar(document.getElementById(P.prefijo + r + '-' + col)); }); }); CAMPOS.forEach(function (id) { montar(document.getElementById(id)); }); }
  function revisar() { poner(); lista = lista.filter(function (c) { return c.campo.isConnected; }); lista.forEach(function (c) { ejemplo(c.campo); if (document.activeElement !== c.campo) nota(c); }); }
  var espera = 0; function pronto() { clearTimeout(espera); espera = setTimeout(revisar, 80); }
  Object.keys(TABLAS).forEach(function (t) { if (N.tablas[t]) new MutationObserver(pronto).observe(N.tablas[t].cuerpo, { childList: true }); });
  ['agenda-guardada', 'fichas-aplicadas'].forEach(function (e) { document.addEventListener(e, pronto); });
  window.addEventListener('hashchange', pronto); revisar(); [900, 2500].forEach(function (ms) { setTimeout(revisar, ms); });   // el diccionario llega un poco después
})();
