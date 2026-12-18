// Muestra un texto u otro según la fecha de apertura de la tienda física (hora de Colombia, UTC-5).
// Antes del lunes 28-dic-2026: lo que tenga data-apertura="antes". Desde esa fecha: data-apertura="despues". data-inauguracion cambia el sábado 26-dic.
// Sin JavaScript se ve la versión "antes" (la que está vigente hoy).
(function () {
  try {
    var c = new Date(Date.now() - 5 * 3600 * 1000);
    var hoy = Date.UTC(c.getUTCFullYear(), c.getUTCMonth(), c.getUTCDate());
    // Inauguración (sábado 26-dic-2026): lo que lleve data-inauguracion cambia ese día.
    if (hoy >= Date.UTC(2026, 11, 26)) {
      document.querySelectorAll('[data-inauguracion="antes"]').forEach(function (e) { e.hidden = true; });
      document.querySelectorAll('[data-inauguracion="despues"]').forEach(function (e) { e.hidden = false; });
    }
    if (hoy < Date.UTC(2026, 11, 28)) return;
    document.querySelectorAll('[data-apertura="antes"]').forEach(function (e) { e.hidden = true; });
    document.querySelectorAll('[data-apertura="despues"]').forEach(function (e) { e.hidden = false; });
  } catch (e) {}
})();
