/* 29-dic-2026 (Jennifer: «proyectos tiene demasiadas páginas»): Mis proyectos queda en 5 entradas Mi emprendimiento en 4 y Fechas y bienestar en 2; ninguna hoja ni dato se borró. */
/* Agenda para tejedoras: hojas que se unieron en una sola entrada del menú, con pestañas adentro (10-nov-2026, 9 preguntas de Jennifer).
   Cada hoja sigue siendo la misma (mismos campos y datos, nada se mueve): solo se quita su entrada aparte del menú y arriba de cada una
   se pone una tira de pestañas para pasar de una a otra. Mi tablero va dentro de Mi panel; Proyectos por tejer (la que abre la entrada «Proyectos», 26-dic-2026), junto a la Ficha de proyecto.
   Para unir otro par de hojas basta agregar un grupo a GRUPOS (y quitar la entrada del menú y ponerla en EN_MENU de agenda-rosina.html). */
(function () {
  'use strict';
  var GRUPOS = [
    [['panel-agenda', '🏠 Mi panel'], ['tablero-agenda', '📈 Mi tablero']],
    [['proyectos-fila', 'Por tejer'], ['ficha-proyecto', 'Ficha'], ['semana-tejiendo', 'Mi semana']],
    [['coleccion-patrones', 'Guardados'], ['disena-patron', 'Diseñar'], ['prendas-medida', 'A medida']],
    [['mis-ideas', 'Escribir'], ['hoja-puntos', 'Dibujar']],
    [['vision-anio', 'Del año'], ['prioridades-mes', 'Del mes'], ['anio-tejiendo', 'Mis logros']],
    [['recursos-rosina', 'Consultar'], ['lo-que-aprendi', 'Lo que aprendí']],
    [['mis-clientas', 'Mis clientas'], ['contactos', 'Contactos']],
    [['fin-movimientos', 'Ventas y gastos'], ['fin-resumen', 'Resumen'], ['fin-presupuesto', 'Presupuesto'], ['fin-fijos', 'Fijos y deudas']],
    [['catalogo-precios', 'Mis precios'], ['ferias-mercados', 'Ferias']],
    [['calendario-anual', 'Calendario'], ['fechas-especiales', 'Fechas especiales']],
    [['diario-tejido', 'Diario'], ['registro-pausas', 'Pausas y hábitos'], ['mi-brujula', 'Mi brújula']]
  ];
  GRUPOS.forEach(function (g) {
    g = g.filter(function (h) { var a = document.getElementById(h[0]); return a && a.classList.contains('hoja-agenda'); }); if (g.length < 2) return;   // en el modo «hojas gratis» algunas hojas no se abren
    g.forEach(function (h) {
      var art = document.getElementById(h[0]), cab = art && art.querySelector(':scope > header'); if (!art || !cab || art.querySelector(':scope > .sub-pestanas')) return;
      var nav = document.createElement('div'); nav.className = 'sub-pestanas no-imprimir' + (g.length > 3 ? ' cuatro' : g.length > 2 ? ' tres' : ''); nav.setAttribute('role', 'group'); nav.setAttribute('aria-label', 'Hojas de esta entrada');
      g.forEach(function (o) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'sub-pestana'; b.textContent = o[1]; b.dataset.hoja = o[0];
        if (o[0] === h[0]) b.setAttribute('aria-current', 'page'); else b.addEventListener('click', function () { if (window.lrIrAHoja) window.lrIrAHoja(o[0]); });
        nav.appendChild(b);
      });
      cab.parentNode.insertBefore(nav, cab.nextSibling);
    });
  });
})();
