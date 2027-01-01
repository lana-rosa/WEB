/* Cuerpo base de Lana Rosa para vestir como en un juego («Tu amigurumi en 3D», 28-dic-2026): mujer u hombre en 13, 15 o 20 cm, con cachetes, orejas,
   piernas que suben parejas hasta la cadera y torso que se angosta hacia el cuello. La ropa va en un solo color por prenda.
   crear({ gen: 'm'|'h', pelo, arriba, abajo, alto, barba ('' , bigote, solo: barba sin bigote, si: las dos), hilos: { piel, pelo, barba, arriba, abajo, zapatos, interior } }, LREscrito)  (interior: el hilo de los calzones; si no viene, la cadera va en piel) -> { piezas, escritas, ajustes, armado, alto, titulo }
   arriba: '' (sin ropa), sisa, larga, camisa (mujer) · camiseta, camisa (hombre).  abajo: '' , corta, falda, short, pantalon (mujer) · pantalon, pantaloneta, short (hombre).
   Las vueltas se escriben como patrón y las lee escrito.js, que comprueba las cuentas. Muestra: macramé Miratex, aguja 2,5 mm, 10 × 10 en 4 cm.
   El dibujo de este cuerpo y de sus cabellos está en cuerpo3d.js («parejo» y «estilo»). Navegador: window.LRCuerpo; node: module.exports. */
(function (raiz) {
  'use strict';
  // cab: puntos de la cabeza; ca: [puntos antes, aumentos, puntos entre los dos]; can: vueltas derechas del cachete
  // tor: vueltas del cuerpo, de la cadera al cuello; cad: cuántas son cadera; zapato/pier: zapato (sus renglones) y pierna; br: mano, antebrazo, brazo y sus vueltas; fc/fl: vueltas de la falda corta y larga
  // Proporciones medidas en las fotos de los personalizados de la web (31-dic-2026): cabeza 38 a 43 % del alto y casi igual de ancha, torso 22 a 27 %, piernas con zapato 36 a 38 %
  var T = {
    13: { cab: 42, ca: [16, 1, 8], can: 1, cue: 18, ncue: 1, tor: [26, 26, 26, 26, 26, 24, 24, 22, 18], cad: 3, ojo: [10, 7], zapato: zapato(2, 2, 2, 13, 2), pier: [13, 13, 13, 13, 13, 13, 13], br: [9, 8, 8, 3, 3], fc: 6, fl: 10, ore: 9 },
    15: { cab: 48, ca: [18, 1, 10], can: 1, cue: 18, ncue: 1, tor: [28, 28, 28, 28, 28, 28, 26, 26, 24, 22, 18], cad: 3, ojo: [12, 8], zapato: zapato(3, 2, 3, 14, 2), pier: [14, 14, 14, 14, 14, 14, 14, 14], br: [9, 8, 8, 4, 3], fc: 7, fl: 12, ore: 9 },
    20: { cab: 66, ca: [26, 1, 12], can: 2, cue: 24, ncue: 1, tor: [32, 32, 32, 32, 32, 32, 32, 30, 30, 30, 30, 28, 28, 26, 24], cad: 4, ojo: [16, 11], zapato: zapato(3, 3, 3, 16, 2), pier: [16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16], br: [12, 9, 10, 5, 6], fc: 9, fl: 16, ore: 12 }
  };
  // Cabellos: cada uno dice cómo se peina en el 3D (estilo) y cuántos mechones lleva a 15 cm: [cuántos, cadenetas]
  var PELOS = {
    m: { melena: 'A los hombros con flequillo', largo: 'Largo con raya', lado: 'Raya al lado', crespo: 'Crespo', rizado: 'Largo rizado', cola: 'Cola de caballo', coletas: 'Dos coletas', trenza: 'Una trenza', trenzas: 'Dos trenzas', mono: 'Moño recogido', monitos: 'Dos moñitos' },
    h: { clasico: 'Corto de lado', copete: 'Copete hacia atrás', flequillo: 'Corto con flequillo', rizos: 'Crespo corto', ras: 'Al ras', suelto: 'Largo a los hombros' }
  };
  var LARGO = { melena: 20, largo: 34, lado: 24, crespo: 30, rizado: 46, cola: 15, coletas: 13, trenza: 17, trenzas: 14, mono: 13, monitos: 11, clasico: 13, copete: 20, flequillo: 10, rizos: 6, suelto: 20 }, CUANTOS = { crespo: 26, rizado: 26, rizos: 90, melena: 40, flequillo: 30 };
  var COLA = { cola: [1, 22], coletas: [2, 17], trenza: [1, 24], trenzas: [2, 20] };
  var ARRIBA = { m: { sisa: 'Blusa manga sisa', mcorta: 'Blusa manga corta', mmedia: 'Blusa manga a medio brazo', larga: 'Blusa manga larga', camisa: 'Camisa' }, h: { camiseta: 'Camiseta', camisa: 'Camisa' } };
  var ABAJO = { m: { corta: 'Falda corta', falda: 'Falda larga', short: 'Short', pantalon: 'Pantalón' }, h: { pantalon: 'Pantalón', pantaloneta: 'Pantaloneta', short: 'Short' } };
  // Vestido (1-ene-2027, mujer): la blusa y la falda con el mismo hilo. o.vestido ('si'; en los de antes, 'sisa') dice que es uno solo; el largo lo da la falda y la manga, la blusa
  var MANGAS = { sisa: 'sin mangas', mcorta: 'manga corta', mmedia: 'manga a medio brazo', larga: 'manga larga' };
  function esVestido(o) { return !!o.vestido && o.gen !== 'h' && !!MANGAS[o.arriba] && /^(corta|falda)$/.test(o.abajo) && o.hilos.arriba === o.hilos.abajo; }
  function nomVestido(o) { return 'vestido ' + (o.abajo === 'corta' ? 'corto' : 'largo') + ' ' + MANGAS[o.arriba]; }
  // Gafas de alambre (1-ene-2027): solo el alambre, sin forrar en hilo. El color es del alambre, no del catálogo de hilos
  var ALAMBRE = { dorado: ['Dorado', '#B5821B'], plateado: ['Plateado', '#B4B8BE'], negro: ['Negro', '#2A292B'], cobre: ['Cobre', '#B5683C'] };
  // Referencia corta del pedido de «Tu amigurumi en 3D»: LRV1-m15-largo-sisa-corta-0-1.6.18.24.0 (o LRV1-perro15-manchitas-0.6). Los números son el puesto del hilo en esta lista: los nuevos van al final.
  // Abrigo y gorro (31-dic-2026): si los lleva, antes de los colores va «abrigo», «gorro» o «abrigogorro», y sus dos hilos se suman al final (LRV1-m15-largo-sisa-corta-sinboca-abrigo-1.6.18.24.0.10.20)
  // Sombreros y gafas (31-dic-2026): en ese mismo dato, en vez de «gorro» puede ir «gorra», «pescador» o «sombrero», y al final «redondas» o «cuadradas»; con gafas se suma un octavo hilo (LRV1-m15-largo-sisa-corta-sinboca-abrigosombreroredondas-1.6.18.24.0.10.20.8)
  // El sexto dato dice barba y boca: «0» o «barba» llevan boca (así eran todos hasta el 29-dic-2026); «sinboca» o «barbasinboca», no. Desde el 1-ene-2027 también «bigote» y «solobarba»; si la barba no es del color del cabello, lleva el puesto de su hilo: «barba8sinboca»
  var HILOS = ['blanco', 'piel claro', 'beige rosado', 'camel', 'café claro', 'café caramelo', 'café', 'gris claro', 'negro', 'amarillo', 'amarillo mostaza', 'naranja', 'naranja caramelo', 'rojo', 'rojo carmín', 'vino rojizo', 'rosa', 'rosa fuerte', 'fucsia oscuro', 'rosa antiguo', 'lila', 'celeste claro', 'azul pálido', 'turquesa azulado', 'azul índigo', 'verde lima', 'verde limón', 'verde oscuro'];
  // Calzado (1-ene-2027): en el dato de los accesorios, al final, «sandalias» o «botas»; sin eso, zapatos cerrados
  // Vestido (1-ene-2027): el dato de arriba empieza por «v»: vsisa, vmcorta, vmmedia o vlarga. Gafas de alambre: «redondasalambre» o «cuadradasalambre», y el octavo número es el puesto en ALAMBRE
  function leerReferencia(t) { // -> el mismo objeto que el código [LR3D …], o null
    var p = String(t).split('-'), m = /^(m|h|perro|gato|conejo|oso)(\d+)$/.exec(p[1] || ''); if (p[0] !== 'LRV1' || !m) return null; var h = String(p[p.length - 1]).split('.').map(function (n) { return HILOS[+n]; });
    if (m[1].length > 1) return { figura: m[1], diseno: p[2], tam: m[2], base: h[0], dos: h[1] };
    var x = p.length > 7 ? p[6] : '';
    return { figura: 'persona', vestir: 'si', gen: m[1], tam: m[2], cabello: p[2], arriba: p[3].replace(/^v(?=sisa|mcorta|mmedia|larga)/, ''), vestido: /^v(sisa|mcorta|mmedia|larga)$/.test(p[3]) ? 'si' : '', abajo: p[4], barba: { barba: 'si', bigote: 'bigote', solobarba: 'solo' }[(/^(barba|bigote|solobarba)/.exec(p[5]) || [])[0]] || '', hiloBarba: HILOS[+(/\d+/.exec(p[5].replace(/^0$/, '')) || [NaN])[0]] || h[1], boca: /sinboca$/.test(p[5]) ? '' : 'si', piel: h[0], pelo: h[1], hiloArriba: h[2], hiloAbajo: h[3], zapatos: h[4], abrigo: /^abrigo/.test(x) ? 'abrigo' : '', gorro: { gorro: 'si', gorra: 'gorra', pescador: 'pescador', sombrero: 'sombrero' }[(/gorro|gorra|pescador|sombrero/.exec(x) || [])[0]] || '', gafas: (/(redondas|cuadradas)(alambre)?/.exec(x) || [])[0] || '', calzado: (/sandalias|botas/.exec(x) || [])[0] || '', hiloAbrigo: h[5], hiloGorro: h[6], hiloGafas: /alambre/.test(x) ? undefined : h[7], alambre: /alambre/.test(x) ? Object.keys(ALAMBRE)[+String(p[p.length - 1]).split('.')[7]] || 'dorado' : '' };
  }
  var BARBAS = { '': 'Sin barba', bigote: 'Bigote', solo: 'Barba', si: 'Barba y bigote' };
  function cualBarba(b) { return b === true ? 'si' : BARBAS[b] ? b : ''; }
  function anillo(hasta) { var L = ['Mr 6sc', '6inc (12)']; for (var k = 3; k * 6 <= hasta; k++) L.push('(' + (k - 2) + 'sc,1inc)*6 (' + k * 6 + ')'); return L; }
  function reparte(a, b) { // de a puntos a b, con aumentos o disminuciones repartidos
    if (a === b) return a + 'sc';
    var d = Math.abs(b - a), gasta = b > a ? 1 : 2, x = Math.floor(a / d) - gasta, sobra = a - d * (x + gasta), op = b > a ? '1inc' : '1dec';
    return '(' + (x ? x + 'sc,' : '') + op + ')*' + d + (sobra ? ',' + sobra + 'sc' : '') + ' (' + b + ')';
  }
  // Zapato redondo: suela en óvalo sobre a + 2 cadenetas que crece e vueltas, unas vueltas derechas y, solo en la punta, disminuciones en «baja» vueltas hasta los puntos de la pierna
  function zapato(a, e, rectas, fin, baja) {
    var n = 2 * a + 4, s = function (q) { return q > 0 ? q + 'sc,' : ''; }, L = [a + 2 + 'ch, ' + s(a) + '1w,' + s(a - 1) + '1inc (' + n + ')'], i, d, g;
    for (i = 0; i < e; i++) { g = s(i) + '1inc'; n += 6; L.push(g + ',' + s(a - 1) + [g, g, g].join(',') + ',' + s(a - 1) + g + ',' + g + ' (' + n + ')'); }
    while (rectas-- > 0) L.push(n + 'sc');
    for (i = baja; n > fin; i--) { d = Math.min(Math.ceil((n - fin) * (i > 1 ? 0.62 : 1)), Math.floor((n - 4) / 2)); g = n - 2 * d; L.push(Math.ceil(g / 2) + 'sc,' + d + 'dec,' + Math.floor(g / 2) + 'sc (' + (n - d) + ')'); n -= d; }
    return L;
  }
  // Cabeza (31-dic-2026): Jennifer escogió la de la muñeca de 13 cm (42 puntos), un poco más ancha que alta y con la barbilla llenita, para todos los cuerpos. MODELO son los puntos de cada vuelta de esa cabeza;
  // las demás los llevan en la misma proporción, según sus puntos y lo alta que quede cada vuelta (rv: ancho del punto entre alto de la vuelta). Ojos en la vuelta 12 del modelo y cachetes en la siguiente.
  // -> { l: renglones, ojo, sube: puntos con cachetes }
  var MODELO = [0, 6, 12, 18, 24, 30, 36, 38, 42, 42, 42, 42, 42, 42, 42, 42, 36, 30, 24, 18, 12, 6, 0];
  function contorno(cab, rv, ajuste) {
    var f = 42 / cab / rv / (ajuste || (rv < 0.85 ? 0.91 : cab < 60 ? 1 : cab <= 100 ? 0.92 : 0.88) /* medido en el 3D: las grandes salen más altas */); // cuántas vueltas del modelo vale una de esta cabeza
    return { en: function (k) { var u = Math.min(MODELO.length - 1.001, k * f), j = Math.floor(u); return 6 * Math.round((MODELO[j] + (MODELO[j + 1] - MODELO[j]) * (u - j)) * cab / 252 + 1e-6); }, ojo: Math.round(12 / f) };
  }
  function cabeza(c) {
    var q = c.ca, rv = c.rv || 1, B = contorno(c.cab, rv, c.corto), ojo = Math.max(4, B.ojo), ini = rv < 0.85 || c.cab > 72 ? 8 : 6 /* con 6 puntos la coronilla sale en punta en hilo grueso y en cabezas grandes */, va = c.cab > 72 ? 1 : 0, L = ['Mr ' + ini + 'sc'], n = ini, k, m, sube = c.cab + 2 * q[1], mucho = rv < 0.85 || c.cab > 84;
    for (k = 2; k <= ojo; k++) { m = k > ojo - 1 ? c.cab : Math.min(c.cab, n < 16 ? 2 * n : 6 * Math.floor(n / 4), n + 12, Math.max(n, B.en(k + (k < ojo / 2 ? va : 0)))); L.push(m === 2 * n ? n + 'inc (' + m + ')' : reparte(n, m)); n = m; }
    if (n !== c.cab) throw new Error('La cabeza no alcanza a crecer'); var lado = function (op) { return q[0] + 'sc,' + q[1] + op + ',' + q[2] + 'sc,' + q[1] + op + ',' + q[0] + 'sc ('; };
    L.push(lado('inc') + sube + ')'); for (k = 0; k < c.can; k++) L.push(sube + 'sc'); L.push(lado('dec') + c.cab + ')');
    for (k = L.length + 1; n > c.cue; k++) { m = Math.max(c.cue, n - (mucho ? 12 : 6), Math.min(n, B.en(k))); L.push(reparte(n, m)); n = m; }
    return { l: L, ojo: ojo, sube: sube };
  }
  function cuentas(l, desde) { return l.map(function (n, i) { return reparte(i ? l[i - 1] : desde || n, n); }); }
  function escribe(tramos) { var v = 0, t = []; tramos.forEach(function (x) { x[1].forEach(function (l) { t.push(++v + ': ' + x[0] + ' ' + l); }); }); return t.join('\n'); }
  // Hasta qué vuelta llega el cabello en la cabeza, según el ángulo desde el centro de la cara (0 = frente, π = nuca). La usa también el dibujo del cabello.
  function borde(a, ojo, total, gen, alta) { // alta: la frente despejada de los cuerpos del 31-dic-2026, para que se vean las cejas
    a = Math.abs(a); var sua = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, f = ojo * (gen === 'h' ? 0.6 : 0.64) * (alta ? 0.86 : 1), nuca = total - (gen === 'h' ? 5 : 4) - ojo * 0.07;
    return f + ojo * 0.05 * Math.min(1.44, a * a) + (ojo * 0.86 - f) * sua((a - 0.7) / 0.62) + (nuca - ojo * 0.92) * sua((a - 1.6) / 0.35);
  }
  function crear(o, X) {
    var alto = o.cuentas ? o.alto : [13, 15, 20].sort(function (a, b) { return Math.abs(a - o.alto) - Math.abs(b - o.alto); })[0], c = o.cuentas || T[alto], grande = c.cab > 60, /* cuentas: las de otro tamaño u otro hilo (bases.js) */ g = o.gen === 'h' ? 'h' : 'm', f = c.cab / 54;
    var pelo = PELOS[g][o.pelo] ? o.pelo : o.pelo === '' ? '' : g === 'h' ? 'clasico' : 'melena', arr = ARRIBA[g][o.arriba] ? o.arriba : '', aba = ABAJO[g][o.abajo] ? o.abajo : '', H = o.hilos, bar = g === 'h' ? cualBarba(o.barba) : '';
    var Z = { piel: 'zpiel', pelo: 'zpelo', arriba: 'zarriba', abajo: 'zabajo', zapatos: 'zzapatos', interior: 'zinterior' }, conFalda = aba === 'corta' || aba === 'falda', vest = esVestido({ vestido: o.vestido, gen: g, arriba: arr, abajo: aba, hilos: H }), rep = function (n, k) { var l = []; while (k-- > 0) l.push(n + 'sc'); return l; };
    // cabeza: uno o dos aumentos a cada lado, debajo del ojo, hacen un cachete suave; después se quitan con las mismas disminuciones
    var q = c.ca, cz = cabeza(c), sube = cz.sube, cab = cz.l, ojo = cz.ojo;
    var tor = cuentas(c.tor), tronco = [[aba ? 'abajo' : H.interior ? 'interior' : 'piel', tor.slice(0, c.cad)], [arr ? 'arriba' : 'piel', tor.slice(c.cad)], ['piel', rep(c.cue, c.ncue || (grande ? 3 : 2))]];
    var b = c.br, mano = c.mano || (b[0] === 12 ? ['Mr 6sc', '6inc (12)', '12sc', '12sc', reparte(12, b[1])] : ['Mr 6sc', '(1sc,1inc)*3 (9)', '9sc', reparte(9, b[1])]), ante = rep(b[1], b[3]), hombro = [reparte(b[1], b[2])].concat(rep(b[2], b[4] - 1)), largaM = arr === 'larga' || arr === 'camisa';
    var brazo = [['piel', mano.concat(ante.slice(0, 1))], [largaM ? 'arriba' : 'piel', ante.slice(1)], [arr && arr !== 'sisa' ? 'arriba' : 'piel', hombro]], resto = ante.slice(1).concat(hombro), km = { mcorta: 0.35, mmedia: 0.67 }[arr];
    if (km) { km = Math.max(2, Math.round(resto.length * km)); brazo = [brazo[0], ['piel', resto.slice(0, -km)], ['arriba', resto.slice(-km)]]; } // manga corta o a medio brazo: las últimas vueltas del brazo
    var pier = cuentas(c.pier), corta = aba === 'pantaloneta' ? Math.ceil(pier.length / 2) : aba === 'short' ? pier.length - Math.max(2, Math.round(pier.length * 0.28)) : 0, /* corta: vueltas de la pierna que quedan en piel */ tela = aba === 'pantalon' || corta ? 'abajo' : 'piel';
    var sand = o.calzado === 'sandalias', suela = sand ? c.zapato.filter(function (l) { return /inc/.test(l); }).length + 1 : c.zapato.length; // sandalias: la suela y su borde con el hilo de los zapatos; el resto del pie, en piel
    var pie = [['zapatos', c.zapato.slice(0, suela)], ['piel', c.zapato.slice(suela).concat(pier.slice(0, corta))], [tela, pier.slice(corta)]];
    var tr = c.tor[0], nf = aba === 'falda' ? c.fl : c.fc, fin = tr * (o.abrigo === 'abrigo' ? (aba === 'falda' ? 1.5 : 1.3) /* debajo del abrigo largo, falda más recta: así el abrigo cae liso */ : aba === 'falda' ? 1.9 : 1.75), fal = []; for (var k = 0; k < nf; k++) { var u = k / (nf - 1); fal.push(k % 2 && k < nf - 1 ? fal[k - 1] : 2 * Math.round((tr + (fin - tr) * Math.pow(u, 0.85)) / 2)); }
    var cuantos = Math.round((CUANTOS[pelo] || 36) * f), cads = Math.round((LARGO[pelo] || 0) * f), cola = COLA[pelo], tren = /^trenza/.test(pelo);
    var L = [['Cabeza', 'cabeza', [['piel', cab]], { cara: { v: ojo, mm: c.ojo[0], sep: c.ojo[1], tipo: g === 'h' ? 'muneco' : 'muneca', carita: { suave: 1, quita: bar === 'si' || bar === 'solo', bigote: bar === 'si' || bar === 'bigote' ? H.barba || H.pelo : '', sinBoca: o.boca === '', alambre: /alambre$/.test(o.gafas || '') ? { cuadrada: /^cuadradas/.test(o.gafas), color: (ALAMBRE[H.alambre] || (/^#/.test(H.gafas || '') ? [0, H.gafas] : ALAMBRE.dorado))[1] } : undefined, t: (q[2] / 2 + q[1]) / sube, v: ojo + 0.6 + c.ojo[0] / 10 * (c.v4 || 10) / 8 } } }],
      ['Cuerpo (se teje sobre las dos piernas)', 'cuerpo', tronco, { aj: { parejo: 2, cad: c.cad } }], ['Brazo', 'brazos', brazo, { par: 1 }], [sand ? 'Pierna con suela de sandalia' : 'Pierna con zapato', 'piernas-largas', pie, { par: 1 }],
      ['Oreja', 'orejas-lados', [['piel', c.oreja || ['Mr 6sc', c.ore === 12 ? '6inc (12)' : '(1sc,1inc)*3 (9)']]], { par: 1 }]];
    if (pelo && pelo !== 'ras') L.push(['Cabello (coronilla y mechones)', 'peluca', [['pelo', ['Mr 6sc', '6inc (12)']]], { mechones: cuantos + ' x ' + cads + (/^(crespo|rizado|rizos)$/.test(pelo) ? ' riz' : '') + ', estilo ' + pelo }]);
    if (pelo === 'mono') { var gr = c.gr || { 13: 18, 15: 24, 20: 30 }[alto]; L.push(['Moño recogido', 'chongo', [['pelo', anillo(gr).concat(rep(gr, 2), [reparte(gr, gr - 6)])]], {}]); }
    if (pelo === 'monitos') { var ch = c.ch || (grande ? 30 : c.cab < 48 ? 21 : 24), bo = anillo(ch - 1), nb = Math.min(6 * bo.length, 6 * Math.floor((ch - 1) / 6)); L.push(['Moñito', 'chongo', [['pelo', bo.concat(nb + 'sc', reparte(nb, ch), rep(ch, Math.max(1, Math.round(ch / 12))), [reparte(ch, ch - 6)])]], { par: 1 }]); /* bolita: una vuelta derecha antes del último aumento para que no quede plana */ }
    if (conFalda) L.push([vest ? 'Falda del vestido' : ABAJO.m[aba], 'ropa-cintura', [['abajo', cuentas(fal)]], {}]);
    if (arr === 'camisa') L.push(['Cuello de la camisa', 'cuello-camisa', [['arriba', [c.cue + 'sc', reparte(c.cue, c.cue + 4)].concat(grande ? [c.cue + 4 + 'sc'] : [])]], { bordado: 'botones' }]);
    var piezas = [], escritas = {}, ajustes = {}, junta = function (l) { var s = []; l.forEach(function (x) { if (s.length && s[s.length - 1][1] === x) s[s.length - 1][0]++; else s.push([1, x]); }); return s; };
    L.forEach(function (x, i) {
      var id = 'lr' + i, ex = x[3], zona = x[2][0][0], txt = escribe(x[2].filter(function (t) { return t[1].length; }).map(function (t) { return [Z[t[0]], t[1]]; }));
      var filas = X.leerPatron(txt, H[zona], function (nom) { for (var k in Z) if (Z[k] === String(nom).toLowerCase()) return H[k] || H.piel; return null; });
      txt.split('\n').forEach(function (l, j) { var m = /\((\d+)\)$/.exec(l) || /(\d+)sc$/.exec(l), n = filas[j] && (filas[j].n || filas[j].col.length); if (m && +m[1] !== n) throw new Error(x[0] + ', V' + (j + 1) + ': debía dar ' + m[1] + ' y da ' + n); });
      if (x[1] === 'cabeza') filas.forEach(function (fi, j) { // la parte del cabello se teje de una vez con ese hilo: así nunca se ve la piel entre los mechones
        var V = j + 1, n = fi.col.length, h = c.ojo[0] / 4; for (var i = 0; i < n; i++) { var a = Math.abs((i + 0.5) / n - 0.5) * 2 * Math.PI, w = Math.min(1, a / 1.25);
          if (pelo && V <= borde(a, ojo, filas.length, g, true)) fi.col[i] = H.pelo;
          else if ((bar === 'si' || bar === 'solo') && a < 1.5 && V >= ojo + h * (1.35 - 1.1 * w * w) && V <= ojo + h * 3.4) fi.col[i] = H.barba || H.pelo; }
      });
      var pz = { id: id, nombre: x[0], forma: 'bola', ancho: 6, alto: 6, color: H[zona] || H.piel, cantidad: ex.par ? 2 : 1, papel: x[1], cerrada: false, franjas: [], manchas: [] };
      if (ex.cara) pz.cara = ex.cara; if (ex.mechones) pz.mechones = ex.mechones; if (ex.bordado) { pz.bordado = ex.bordado; pz.bordadoColor = H.arriba; } if (ex.aj) ajustes[id] = ex.aj;
      piezas.push(pz);
      escritas[id] = { filas: filas.map(function (f) { var r = { o: junta(f.ops).map(function (y) { return y.join(' '); }).join(','), c: JSON.stringify(junta(f.col)) }; if (f.cad) r.k = f.cad; if (f.resto) r.r = f.resto; return r; }), cerrada: false, plana: false, nueva: true };
    });
    var vc = c.tor.length, kh = Math.max(1, Math.round(vc * 0.13)), armado = [
      'Teje las dos piernas. ' + (sand ? 'Empiezan por la suela de la sandalia, en cadeneta, y se tejen por los dos lados; desde la V' + (suela + 1) + ' el pie va en color piel.' : 'La primera va con el zapato: empieza en cadeneta y se teje por los dos lados.') + ' Rellena firme los pies.',
      'Une las piernas: la V1 del cuerpo tiene ' + tr + ' pb, ' + tr / 2 + ' de cada pierna, sin cadenetas entre las dos. Así la cadera sale pareja. Rellena mientras subes.',
      'El cuerpo se va angostando desde la cadera hasta el cuello (' + c.cue + ' pb). Rellena firme el cuello para que la cabeza no se vaya de lado.',
      'Brazos: con poquito relleno, cosidos a los lados del cuerpo entre la V' + (vc - 2 - kh) + ' y la V' + (vc - 1 - kh) + '.',
      'Ojos de ' + c.ojo[0] + ' mm entre la V' + ojo + ' y la V' + (ojo + 1) + ' de la cabeza, con ' + c.ojo[1] + ' puntos entre los dos. Ponlos antes de cerrar el relleno. Si es para un niño menor de 3 años, bórdalos.',
      'Cachetes suaves: ' + (q[1] > 1 ? 'son los ' + q[1] + ' aumentos juntos' : 'es el aumento') + ' de cada lado en la V' + (ojo + 1) + '. Ponles poquito rubor.',
      'Nariz: de 2 puntos de ancho y una sola vuelta de alto. Con el mismo hilo de la piel, borda 6 puntadas acostadas sobre los 2 puntos del centro de la cara, en la V' + (ojo + Math.max(1, Math.round(c.ojo[0] / 10 * (c.v4 || 10) / 4 * 0.3 + 0.5))) + ' de la cabeza. Pon las últimas encima de las primeras para que quede abultada y dale un toque suave de rubor.',
      'Orejas: una a cada lado, a la altura de los ojos.'
    ];
    if (pelo) armado.push('Cabeza: la parte del cabello se teje de una vez con el hilo del cabello; los puntos de cada color están en cada vuelta. El centro de la cara queda en la mitad de la vuelta.');
    if (pelo && pelo !== 'ras') armado.push('Cabello: teje unos ' + cuantos + ' mechones de ' + (cads + 1) + ' cadenetas con regreso de 1 pb' + (/^(crespo|rizado|rizos)$/.test(pelo) ? ' alternando 1 pb y 1 aumento, para que se enrosquen' : ' desde la segunda') + '. ' + ({ clasico: 'Abre la raya a un lado y cósela; peina los mechones hacia los dos lados y asegúralos en el borde.', copete: 'Cósele la punta en la frente, levántalos un poco y péinalos hacia atrás hasta la nuca.', flequillo: 'Sácalos de la coronilla en todas las direcciones y asegúralos en el borde; adelante hacen el flequillo.', rizos: 'Cose cada rizo enroscado, uno junto al otro, hasta cubrir la parte del cabello.', suelto: 'Cósele la raya en el centro, pásalos por detrás de las orejas y déjalos caer.' }[pelo] || (cola || /^mon/.test(pelo) ? 'Cósele la punta en el borde del cabello y llévalos todos hasta donde se amarra.' : 'Cósele la raya, pásalos por detrás de las orejas y déjalos caer.' + (pelo === 'melena' ? ' Los del flequillo son más cortos y van al frente.' : ''))).replace('Cósele', 'Cose'));
    if (cola) armado.push((tren ? 'Trenza' : 'Coleta') + (cola[0] > 1 ? 's: haz dos iguales. Para cada una teje ' : ': teje ') + (tren ? '3' : '9') + ' mechones de ' + (Math.round(cola[1] * f) + 1) + ' cadenetas con regreso' + (tren ? ', trénzalos y amarra el final' : '') + '. Cose' + (cola[0] > 1 ? ' una a cada lado, detrás de la oreja.' : (tren ? ' sobre la nuca.' : ' atrás, en la parte alta.')));
    if (pelo === 'mono') armado.push('Moño recogido: poco relleno, cosido en la coronilla, un poquito hacia atrás.');
    if (pelo === 'monitos') armado.push('Moñitos: teje dos, con poco relleno. Cose uno a cada lado de la coronilla, a la misma altura.');
    if (!aba && H.interior) armado.splice(3, 0, 'Calzones: van tejidos en el cuerpo, de la V1 a la V' + c.cad + '. Para cambiar de color, haz el último lazo del punto anterior con el hilo nuevo.');
    if (conFalda) armado.push((vest ? 'Vestido: la parte de arriba va tejida en el cuerpo' + (arr === 'sisa' ? '' : ' y las mangas, en los brazos') + '. La falda, con el mismo hilo,' : ABAJO.m[aba] + ':') + ' se teje aparte desde la cintura y se cose alrededor del cuerpo, en la V' + (c.cad + 1) + ', antes de coser los brazos.');
    if (arr === 'camisa') armado.push('Cuello de la camisa: se teje aparte, abierto adelante, y se cose alrededor del cuello. Borda los botones con el mismo hilo.');
    if (bar === 'si' || bar === 'solo') armado.push('Barba: va tejida en la cabeza con su hilo; los puntos están en cada vuelta.');
    if (bar === 'si' || bar === 'bigote') armado.push('Bigote: con el hilo de la barba borda dos puntadas gruesas, del centro hacia afuera, justo debajo de la nariz.');
    armado.push('Cejas: con hilo café oscuro, una puntada gruesa casi derecha encima de cada ojo, de unos ' + Math.max(2, Math.round(c.ojo[0] / 10 * (c.v4 || 10) / 4 * 1.05)) + ' puntos de ancho, ' + Math.max(1, Math.round(c.ojo[0] / 10 * (c.v4 || 10) / 4 * 0.6)) + ' vueltas más arriba del borde del ojo.' + (g === 'h' ? '' : ' Pestañas: dos puntadas cortas que salen de la esquina de afuera de cada ojo.'));
    armado.push((o.boca === '' ? 'Va sin boca. Borda las cejas' : 'Borda la sonrisa, las cejas') + (g === 'h' ? '' : ', las pestañas') + ' y el rubor.', 'Medidas aproximadas: cambian si se teje más apretado o más flojo. Todavía no se ha tejido: haz primero la cabeza y mide.');
    return { piezas: piezas, escritas: escritas, ajustes: ajustes, armado: armado, alto: alto, titulo: (g === 'h' ? 'Hombre' : 'Mujer') + (pelo ? ', ' + PELOS[g][pelo].toLowerCase() : '') + (bar ? ' y ' + BARBAS[bar].toLowerCase() : '') + ', ' + (vest ? nomVestido({ arriba: arr, abajo: aba }) : arr || aba ? [ARRIBA[g][arr], ABAJO[g][aba]].filter(Boolean).join(' y ').toLowerCase() : 'cuerpo base') + ', ' + alto + ' cm' };
  }
  var api = { crear: crear, MANGAS: MANGAS, ALAMBRE: ALAMBRE, esVestido: esVestido, nomVestido: nomVestido, BARBAS: BARBAS, cualBarba: cualBarba, PELOS: PELOS, ARRIBA: ARRIBA, ABAJO: ABAJO, borde: borde, HILOS: HILOS, leerReferencia: leerReferencia, TAM: [13, 15, 20], T: T, util: { cabeza: cabeza, zapato: zapato, anillo: anillo, reparte: reparte, escribe: escribe } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.LRCuerpo = api;
})(typeof window !== 'undefined' ? window : this);
