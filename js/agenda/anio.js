/* Agenda para tejedoras: «Mi año tejiendo» (27-oct-2026).
   En la vista del año cada mes muestra lo último que se escribió; al tocar un mes se abre a página entera para escribir con comodidad.
   Más sencilla (29-dic-2026, pedido de Jennifer): arriba «Anotar un logro» (abre el mes de hoy), un mes por renglón, y los años detrás de «Ver otro año». Las casillas (`ag-mes-…`) y `_anios` no cambian.
   Prueba: herramientas/pruebas/probar_agenda_logros_sencilla.py */
(function () {
  'use strict';
  var hoja = document.getElementById('anio-tejiendo'), meses = hoja && hoja.querySelector('.meses');
  if (!meses) return;
  var tarjetas = Array.prototype.slice.call(meses.querySelectorAll('.mes'));
  var volver = document.createElement('button');
  volver.type = 'button'; volver.className = 'mes-volver boton-secundario boton-chico no-imprimir'; volver.textContent = '← Volver al año'; volver.hidden = true;
  meses.parentNode.insertBefore(volver, meses);
  function crear(tag, clase, texto) { var e = document.createElement(tag); if (clase) e.className = clase; if (texto) e.textContent = texto; if (tag === 'button') e.type = 'button'; return e; }

  /* arriba, «Anotar un logro» y el año que se está viendo; debajo de los meses, los otros años */
  hoja.classList.add('hoja-sencilla', 'anio-corto');
  var cab = hoja.querySelector('.elegir-anio'), arriba = crear('div', 'pd-arriba no-imprimir'), anotar = crear('button', 'boton-primario pd-agregar', 'Anotar un logro'), titulo = crear('h4', 'sub-hoja lo-anio');
  arriba.appendChild(anotar); meses.parentNode.insertBefore(arriba, volver); meses.parentNode.insertBefore(titulo, volver);
  var diario = document.getElementById('ag-anio-diario'); if (diario) meses.parentNode.insertBefore(diario, volver);   // solo sale si hay días del diario por traer (conexiones.js)
  var otros = crear('div', 'lo-otros no-imprimir'), linea = crear('div', 'pd-mas'), bOtros = crear('button', 'vs-mas', 'Ver otro año');
  bOtros.setAttribute('aria-expanded', 'false'); linea.appendChild(bOtros); linea.appendChild(crear('p', 'pd-mas-que', 'Los años anteriores o uno nuevo')); otros.appendChild(linea); otros.appendChild(cab); cab.hidden = true;
  meses.insertAdjacentElement('afterend', otros);
  bOtros.addEventListener('click', function () { cab.hidden = !cab.hidden; otros.classList.toggle('con-mas', !cab.hidden); bOtros.setAttribute('aria-expanded', cab.hidden ? 'false' : 'true'); });
  var preg = crear('p', 'fs-preg lo-preg no-imprimir', '¿Qué terminaste este mes?'), listo = crear('button', 'boton-primario pd-listo lo-listo no-imprimir', 'Listo');
  meses.insertAdjacentElement('beforebegin', preg); meses.insertAdjacentElement('afterend', listo);

  function vista(t) {
    var lineas = String(t || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
    return lineas.slice(-3).join('\n');
  }
  tarjetas.forEach(function (c) {
    var ta = c.querySelector('textarea'), nombre = c.querySelector('strong').textContent;
    c.setAttribute('role', 'button'); c.tabIndex = 0; c.setAttribute('aria-label', 'Abrir ' + nombre + ' a página entera');
    var v = document.createElement('div'); v.className = 'mes-vista'; v.setAttribute('aria-hidden', 'true'); c.insertBefore(v, ta);
    c._vista = v; c._ta = ta;
  });
  function pintar() {
    titulo.textContent = document.getElementById('ag-anio').value;
    tarjetas.forEach(function (c) { var t = vista(c._ta.value); c._vista.textContent = t || 'Toca para escribir…'; c._vista.classList.toggle('vacio', !t); });
  }
  function abrir(c) {
    meses.classList.add('con-abierto'); c.classList.add('abierto'); c.removeAttribute('role'); c.removeAttribute('tabindex'); volver.hidden = false; hoja.classList.add('mes-abierto');
    c._ta.focus(); c.scrollIntoView({ block: 'nearest' });
  }
  function cerrar() {
    var c = meses.querySelector('.mes.abierto'); meses.classList.remove('con-abierto'); volver.hidden = true; hoja.classList.remove('mes-abierto');
    if (c) { c.classList.remove('abierto'); c.setAttribute('role', 'button'); c.tabIndex = 0; c.focus({ preventScroll: true }); }
    pintar();
  }
  meses.addEventListener('click', function (e) { var c = e.target.closest('.mes'); if (c && !c.classList.contains('abierto')) abrir(c); });
  meses.addEventListener('keydown', function (e) { var c = e.target.closest('.mes'); if (c && !c.classList.contains('abierto') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrir(c); } });
  volver.addEventListener('click', cerrar); listo.addEventListener('click', cerrar);
  anotar.addEventListener('click', function () {
    var h = new Date(); cerrar(); if (window.lrAnioTejiendo) window.lrAnioTejiendo(h.getFullYear()); pintar();
    document.dispatchEvent(new CustomEvent('anio-cambiado')); abrir(tarjetas[h.getMonth()]);
  });
  hoja.addEventListener('mostrar-casilla', function (e) { var c = e.target.closest('.mes'); if (c && !c.classList.contains('abierto')) { cerrar(); abrir(c); } });
  hoja.addEventListener('input', function (e) { if (e.target.closest('.mes')) pintar(); });
  document.addEventListener('agenda-guardada', pintar);
  var sel = document.getElementById('ag-anio-sel'); if (sel) sel.addEventListener('change', function () { cerrar(); setTimeout(pintar, 50); });
  pintar();
})();
