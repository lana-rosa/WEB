/* Resumen del muñeco y versión para bebé (29-dic-2026, pedido de Jennifer). Funciones puras; la pantalla está en index.html y juego.js.
   window.LRResumen: bordar(detalles, res, muestra) cambia ojos y nariz de seguridad por bordados; texto(renglón) y armado(lista, avisos) hacen lo mismo con las palabras;
   avisos(items, armado) dice qué más hay que mirar; aprox(m) redondea los metros; CM_POR_ANCHO = hilo de un pb según el ancho del punto. */
(function (raiz) {
  'use strict';
  // Hilo de un punto bajo ≈ 7,5 anchos de punto. Dos cuadritos publicados dan 6,6 (Interweave: 400 pb, 19 g de lana de 110 m por 100 g, 6,25 pulgadas de ancho)
  // y unos 10 (Ravelry, dgou: 1.330 pb, 75 m, 70 vueltas en 15 pulgadas). Nadie lo ha medido con los hilos de Lana Rosa: por eso se puede anotar la medida propia.
  var CM_POR_ANCHO = 7.5, NEGRO = '#1d1a1c';

  function bordar(d, res, muestra) {
    var N = res.vueltas.length, sale = [], n = function (v) { return (res.vueltas[Math.max(0, Math.min(N, Math.round(v)) - 1)] || { n: 6 }).n; };
    function puntadas(x, ancho, alto, forma, w, brillo) { // puntadas acostadas, una debajo de otra
      var a = ancho / (4 / muestra.pb4) / n(x.v) / 2, h = alto / (4 / muestra.v4) / 2, m = Math.max(5, Math.round(alto / (w * 0.72)));
      for (var i = 0; i < m; i++) { var y = (i + 0.5) / m * 2 - 1, q = a * forma(y), v = Math.max(0.15, Math.min(N, x.v + y * h)); sale.push({ tipo: 'boca', puntos: [-1, -0.5, 0, 0.5, 1].map(function (u) { return [v, x.t + u * q]; }), w: w, color: NEGRO, sale: 0.11 }); }
      if (brillo) sale.push({ tipo: 'boca', puntos: [[x.v - h * 0.52, x.t + a * 0.08], [x.v - h * 0.46, x.t + a * 0.27], [x.v - h * 0.38, x.t + a * 0.45]], w: w * 0.9, color: '#ffffff', sale: 0.2 });
    }
    d.forEach(function (x) {
      if (x.tipo === 'ojo') puntadas(x, x.mm / 10, x.mm / 10, function (y) { return Math.sqrt(1 - y * y); }, Math.min(0.13, x.mm / 60), true);
      else if (x.tipo === 'nariz') puntadas(x, x.mm / 10, x.mm / 14, function (y) { return Math.sqrt(1 - y * y * 0.8); }, Math.min(0.15, x.mm / 70), false);
      else sale.push(x);
    });
    return sale;
  }

  var COMO = 'Bórdalos con hilo negro, en puntadas acostadas y bien juntas, y esconde las puntas por dentro.';
  function texto(t) {
    var o = String(t), s = o.replace(/con ojo de seguridad café(.*)$/i, 'con la pupila bordada en hilo café$1 Cose cada círculo por todo el borde.').replace(/\s*Ponlos antes de cerrar el relleno\./i, '').replace(/\s*Si es para un niño menor de 3 años, bórdalos\./i, '');
    s = s.replace(/\bNariz \(de seguridad o bordada\)/i, 'Nariz bordada').replace(/\bnariz de seguridad\b/gi, function (x) { return (x[0] === 'N' ? 'N' : 'n') + 'ariz bordada'; })
      .replace(/\b(ojos?) de seguridad\b/gi, function (_, x) { return x + (/s$/i.test(x) ? ' bordados' : ' bordado'); });
    s = s.replace(/(^|[.:;]\s*|\b(?:pon|coloca|colocar|poner) (?:los )?)(ojos)(?= (?:de \d|entre la V|en la V))/gi, '$1$2 bordados');
    if (s !== o && /ojos bordados/i.test(s)) s = s.replace(/\s*$/, '').replace(/([^.])$/, '$1.') + ' ' + COMO;
    return s;
  }
  // Notas de las piezas del dinosaurio: pupila bordada, y fieltro en vez de cartón, plástico o alambre
  function nota(t) {
    return String(t || '').replace(/Pon un ojo de seguridad café en el centro y engánchalo a la cabeza antes de rellenar\./, 'Borda la pupila en el centro con hilo café, en puntadas acostadas y bien juntas, con dos puntaditas blancas de brillo. Después cose el círculo a la cabeza por todo el borde y esconde las puntas por dentro.')
      .replace(/Pon los ojos antes de rellenar/, 'Cose los ojos, ya bordados, antes de rellenar').replace(/de cartón o plástico/g, 'de fieltro grueso').replace(/\(alambre forrado[^)]*\)/, '(sin alambre)');
  }
  // Lo que sigue siendo suelto o largo en ese diseño
  function avisos(items, lista) {
    var a = [], t = (lista || []).join(' '), hay = function (f) { return items.some(f); }, nom = function (x) { return (x.nombre + ' ' + (x.papel || '')).toLowerCase(); };
    if (hay(function (x) { return x.botones; }) || /\bbot[oó]n(es)?\b/i.test(t)) a.push('Botones: bórdalos o téjelos planos.');
    if (hay(function (x) { return x.mechones; }) || /mech[oó]n|flecos/i.test(t)) a.push('Cabello en mechones: escoge uno tejido y corto, sin hebras sueltas.');
    if (hay(function (x) { return /bufanda|lazo|corbat|collar|cinta|moñ/.test(nom(x)); })) a.push('Bufanda, lazo o corbatín: mejor sin ellos, o cosidos por todo el borde.');
    if (hay(function (x) { return /^dino-/.test(x.papel || ''); })) a.push('Cresta y hojitas: son piezas pequeñas; cóselas por todo el borde con doble hebra.', 'Va sin cartón, plástico ni alambre por dentro: prueba que se pare antes de coser las piernas.');
    if (hay(function (x) { return x.gafas; })) a.push('Gafas: bórdalas, sin alambre.');
    return a;
  }
  function armado(lista, mas) {
    return (lista || []).map(texto).concat('Para bebé: nada de piezas duras ni pequeñas que se puedan soltar. Cose cada pieza por todo el borde con doble hebra y hálala con fuerza antes de entregarlo.', mas || []);
  }
  function materiales(t, color) { color = color || 'negro'; return String(t || '').replace(/(ojos?|nariz) de seguridad(?: (?:negros?|cafés?))?(?: de \d+(?:[.,]\d+)? ?mm)?/gi, function (_, x) { return /nariz/i.test(x) ? 'Hilo ' + color + ' para bordar la nariz' : 'Hilo ' + color + ' para bordar los ojos'; }); }
  function aprox(m) { return m < 20 ? Math.max(1, Math.ceil(m)) : Math.ceil(m / 5) * 5; }
  var api = { bordar: bordar, texto: texto, nota: nota, armado: armado, avisos: avisos, materiales: materiales, aprox: aprox, CM_POR_ANCHO: CM_POR_ANCHO };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.LRResumen = api;
})(typeof window !== 'undefined' ? window : this);
