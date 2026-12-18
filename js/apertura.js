// Cambio de textos según la fecha de apertura de la tienda física (hora de Colombia, UTC-5).
// DESACTIVADO (18-dic-2026): la apertura se aplazó y todavía no hay fecha; las páginas muestran siempre la versión
// «antes» («Próximamente anunciaremos la fecha de apertura»). Para reactivarlo cuando haya fecha, poner FECHA_APERTURA
// = Date.UTC(año, mes-1, día) (y FECHA_INAUGURACION si hay una inauguración aparte); lo que lleve data-apertura="antes"
// se oculta y data-apertura="despues" se muestra desde la fecha; data-inauguracion hace lo mismo con FECHA_INAUGURACION.
(function () {
  var FECHA_INAUGURACION = null, FECHA_APERTURA = null;
  try {
    if (!FECHA_APERTURA && !FECHA_INAUGURACION) return;
    var c = new Date(Date.now() - 5 * 3600 * 1000);
    var hoy = Date.UTC(c.getUTCFullYear(), c.getUTCMonth(), c.getUTCDate());
    if (FECHA_INAUGURACION && hoy >= FECHA_INAUGURACION) {
      document.querySelectorAll('[data-inauguracion="antes"]').forEach(function (e) { e.hidden = true; });
      document.querySelectorAll('[data-inauguracion="despues"]').forEach(function (e) { e.hidden = false; });
    }
    if (!FECHA_APERTURA || hoy < FECHA_APERTURA) return;
    document.querySelectorAll('[data-apertura="antes"]').forEach(function (e) { e.hidden = true; });
    document.querySelectorAll('[data-apertura="despues"]').forEach(function (e) { e.hidden = false; });
  } catch (e) {}
})();
