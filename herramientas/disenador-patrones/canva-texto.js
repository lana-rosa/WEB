/* Texto que se le manda a Canva para la «foto real» (diseñador y modo feria).
   Describe lo que de verdad sale del patrón de cada plantilla (hilo, forma, cara, colores) y pide no agregar nada.
   Si una plantilla cambia de forma o de cara, actualizar aquí. La foto sigue siendo solo una interpretación.
   window.LRCanvaTexto.crear({figuras: [{tipo: 'persona'|'animal', O, P}], nombre: id => 'rosa fuerte', hex: id => '#E8488A', linea, detalles}) */
(function (raiz) {
  'use strict';
  function hilo(linea) {
    if (/chenille/i.test(linea || '')) return 'hilo chenille grueso, suave y afelpado';
    if (/macram/i.test(linea || '')) return 'hilo macramé de algodón, grueso y mate (no lana peluda ni chenille)';
    return 'hilo de algodón mate (no lana peluda)';
  }
  function persona(P, c) {
    var largo = P.peinado === 'largo';
    var pelo = largo ? 'melena tejida color ' + c(P.pelo) + ' que cubre la coronilla y cae lisa por la espalda hasta los hombros, con la frente despejada'
      : 'pelo muy corto color ' + c(P.pelo) + ', tejido en la misma cabeza como una gorrita ajustada que solo cubre la parte de arriba, con la frente despejada; sin mechones ni hebras sueltas. Dos orejitas redondas a los lados';
    var ropa = P.ropa === 'vestido' ? 'vestido largo color ' + c(P.camisa) + ' de manga ' + P.manga
      : 'camisa de manga ' + P.manga + ' color ' + c(P.camisa) + ' y ' + (P.ropa === 'falda' ? 'falda' : 'pantalón') + ' color ' + c(P.abajo);
    return 'Muñeco de una persona, de pie y de frente, de unos ' + P.alto + ' cm. Cabeza redonda, un poco más ancha que el cuerpo y de casi la tercera parte del alto; piel color ' + c(P.piel) + '; ' + pelo + '. '
      + 'Cara: dos ojos negros redondos y brillantes, grandes y separados, cejas finas bordadas, sonrisa pequeña bordada, cachetes rosados suaves, sin nariz. '
      + 'Cuello corto, cuerpo sencillo y liso: ' + ropa + '. Brazos delgados que cuelgan pegados a los lados, manos redondas sin dedos. '
      + (P.ropa === 'pantalon' ? 'Dos piernas rectas y separadas' : 'Dos piernas rectas') + ', zapatos redondos color ' + c(P.zapatos) + '.';
  }
  function animal(O, c) {
    var esp = O.especie || 'perro';
    var an = { perro: 'perrito', gato: 'gatito', oso: 'osito', conejo: 'conejito' }[esp] || 'perrito';
    var orejas = { caidas: 'orejas largas y caídas a los lados de la cabeza', paradas: 'orejas paradas', gato: 'orejas triangulares de gato', redondas: 'orejas pequeñas y redondas', largas: 'orejas largas de conejo hacia arriba' }[O.orejas] || 'orejas caídas';
    var hocico = { plano: 'carita redonda sin hocico, con la nariz pequeña bordada en la cara', muycorto: 'hocico muy corto', corto: 'hocico corto', medio: 'hocico redondo que sobresale', largo: 'hocico largo que sobresale' }[O.hocico] || 'hocico redondo que sobresale';
    var marcas = [O.cara && 'parches color ' + c(O.dos) + ' alrededor de los ojos con una franja color ' + c(O.base) + ' en la mitad de la frente', O.lomo && 'espalda color ' + c(O.dos), O.pintas && 'pintas pequeñas color ' + c(O.dos) + ' repartidas por el cuerpo'].filter(Boolean);
    return 'Un ' + an + ' sentado y de frente, de unos ' + O.alto + ' cm, color ' + c(O.base) + (marcas.length ? ', con ' + marcas.join('; ') : ', de un solo color') + '. '
      + 'Cabeza redonda, cuello y cuerpo alargado que se ensancha abajo en forma de pera. Dos patas delanteras rectas y juntas al frente, apoyadas en el piso; dos patas traseras redondas a los lados, con las uñitas bordadas. '
      + orejas.charAt(0).toUpperCase() + orejas.slice(1) + ', color ' + c(O.orejasColor === 'base' ? O.base : O.dos) + '. '
      + hocico.charAt(0).toUpperCase() + hocico.slice(1) + (O.hocico === 'plano' ? ', nariz pequeña en triángulo rosado y boca en «w» bordadas con hilo delgado' + (esp === 'gato' ? ', dos bigotes bordados a cada lado' : '') + '. Dos ojos negros redondos y brillantes, separados, un poco más arriba de la nariz.' : ', con nariz negra grande y brillante y boca bordada con hilo delgado. Dos ojos negros redondos y brillantes, arriba y separados.');
  }
  function crear(d) {
    var c = function (id) { var h = d.hex && d.hex(id); return d.nombre(id) + (h ? ' (' + h + ')' : ''); };
    var f = d.figuras, dos = f.length > 1;
    var sujeto = f.map(function (x, i) { return (dos ? (i ? 'A la derecha: ' : 'A la izquierda: ') : '') + (x.tipo === 'persona' ? persona(x.P, c) : animal(x.O, c)); }).join(' ');
    return 'Fotografía realista de producto de ' + (dos ? 'dos amigurumis, uno al lado del otro,' : 'un amigurumi') + (dos ? ' tejidos' : ' tejido') + ' a crochet en punto bajo con ' + hilo(d.linea)
      + '. Cada vuelta se ve como una fila de puntos en forma de V, relleno firme, formas sencillas y redondas. ' + sujeto
      + (d.detalles ? ' Detalles: ' + d.detalles : ' No agregues ropa, moños, flores ni accesorios que no estén descritos.')
      + ' Sobre una mesa de madera clara, fondo rosado suave desenfocado, luz natural suave. Sin textos, letras ni logos.';
  }
  var exp = { crear: crear };
  if (typeof module !== 'undefined' && module.exports) module.exports = exp; else raiz.LRCanvaTexto = exp;
})(this);
