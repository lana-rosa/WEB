/* Aviso de entrega de enero de 2027 (Jennifer, 31-dic-2026). Muestra lo que lleve [data-aviso-entrega] y se apaga solo el 13-ene-2027 (hora de Colombia).
   El texto está aquí, una sola vez, para Personaliza, «Tu amigurumi en 3D», la Tienda, las preguntas frecuentes y las fichas de productos bajo pedido (js/pagina-producto.js).
   data-antes="…" pone unas palabras antes del texto. Para otra fecha: cambiar TEXTO y HASTA. */
(function () {
  var TEXTO = 'Los pedidos hechos hasta el 12 de enero se entregan desde el 22 de enero.', HASTA = Date.parse('2027-01-13T00:00:00-05:00');
  if (Date.now() >= HASTA) return;
  window.LRAvisoEntrega = TEXTO;
  document.querySelectorAll('[data-aviso-entrega]').forEach(function (e) { e.textContent = (e.dataset.antes || '') + TEXTO; e.hidden = false; });
})();
