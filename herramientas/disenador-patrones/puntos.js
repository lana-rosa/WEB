/* Muestrario de puntos (26-dic-2026). Cada punto está escrito como datos (qué se teje, en qué columna nace y en cuál termina)
   y de ahí salen los tres: el dibujo con aspecto de tejido, el diagrama de símbolos y el texto de cómo se teje.
   Así el dibujo y las instrucciones no se pueden contradecir. Dibujos, nombres y textos propios.
   window.LRPuntos = { lista, grupos, texto(p), dibujar(canvas, p, { color, color2, diagrama }), revisar() }; node: module.exports.

   Una fila es una repetición de «m» columnas, de izquierda a derecha:
     pa0          un pa en la columna 0           pa3>1,2,3,4,5   5 pa que nacen en la 3 y se abren (abanico)
     pa0,1>0.5    2 pa cerrados juntos            c3              3 cadenas entre el punto de antes y el que sigue
     sal          lazada larga (nudo Salomón)     pb0:b           con el segundo color
   Tipos: pb mpa pa pad pat pd pbt (hebra trasera) rd rt (pa en relieve por delante o por detrás) pina popcorn puff picot cang.
   En una pieza redonda («red») la columna es el ángulo y la altura, el radio; ahí y en los cordones el texto va escrito a mano. */
(function (raiz) {
  'use strict';
  var ALTO = { pd: 0.4, pb: 0.92, pbt: 0.92, cang: 0.8, picot: 0.92, mpa: 1.35, pa: 1.95, rd: 1.95, rt: 1.95, pad: 2.65, pat: 3.35, pina: 1.95, popcorn: 1.95, puff: 1.8 };
  var DICE = { pd: 'pd', pb: 'pb', pbt: 'pb en HT', cang: 'pb cangrejo', picot: 'pb con picot', mpa: 'mpa', pa: 'pa', rd: 'pa en RD', rt: 'pa en RT', pad: 'pad', pat: 'pat', pina: 'piña de 5 pa', popcorn: 'popcorn de 5 pa', puff: 'puff de 3' };
  function malla(g) { return g.map(function (f) { return f.split('').map(function (x, i) { return 'pb' + i + (x === '#' ? ':b' : ''); }).join(' '); }); }
  function rep(t, n) { var a = []; for (var i = 0; i < n; i++) a.push(t + i); return a.join(' '); }

  var L = [
    // ---- básicos
    { id: 'pb', g: 'Básicos', n: 'Punto bajo', m: 1, f: ['pb0'], como: 'Pica, saca lazada y cierra las dos hebras. Es el punto de los amigurumis: apretado y sin huecos.', v: '12 pb' },
    { id: 'mpa', g: 'Básicos', n: 'Medio punto alto', m: 1, f: ['mpa0'], como: 'Lazada antes de picar y cierra las tres hebras de una vez. Más alto y blando que el pb.', v: '12 mpa' },
    { id: 'pa', g: 'Básicos', n: 'Punto alto', m: 1, f: ['pa0'], como: 'Lazada, pica, saca hebra y cierra de a dos, dos veces.', v: '12 pa' },
    { id: 'pad', g: 'Básicos', n: 'Punto alto doble', m: 1, f: ['pad0'], como: 'Dos lazadas antes de picar; cierra de a dos, tres veces.', v: '12 pad' },
    { id: 'pat', g: 'Básicos', n: 'Punto alto triple', m: 1, f: ['pat0'], como: 'Tres lazadas antes de picar; cierra de a dos, cuatro veces. Queda muy suelto: bueno para flecos y chales.', v: '12 pat' },
    { id: 'franjas', g: 'Básicos', n: 'Franjas de pa y pb', m: 1, f: ['pa0', 'pb0'], como: 'Una vuelta alta y una baja. Las bajas sostienen el tejido para que no se estire.', mu: ['12 pa', '12 pb', '12 pa', '12 pb', '12 pa', '12 pb'] },
    { id: 'arena', g: 'Básicos', n: 'Punto arena', m: 2, f: ['pb0 pa1', 'pa0 pb1'], como: 'Sobre cada pb va un pa, y sobre cada pa va un pb. Salen granitos parejos.', v: '(1 pb, 1 pa) ×6', mu: ['(1 pb, 1 pa) ×6', '(1 pb, 1 pa) ×6', '(1 pb, 1 pa) ×6', '(1 pb, 1 pa) ×6', '(1 pb, 1 pa) ×6'] },
    { id: 'hebra', g: 'Básicos', n: 'Pb en hebra trasera', m: 1, f: ['pbt0'], como: 'Toma solo la hebra de atrás. La de adelante queda libre y se ve una rayita. Sirve para marcar bordes y para tejer después sobre esas hebras.', v: 'en HT: 12 pb' },
    // ---- relieve
    { id: 'elastico', g: 'Relieve', n: 'Elástico', m: 2, ini: ['pa0 pa1'], f: ['rd0 rt1'], como: 'RD: la aguja rodea por delante el palito del punto de abajo. RT: lo rodea por detrás. Sirve para puños, cuellos y gorros. En filas de ida y vuelta, por el revés se cambian: RT donde quieres que se vea salido.', v: '(1 pa en RD, 1 pa en RT) ×6' },
    { id: 'canasta', g: 'Relieve', n: 'Canasta', m: 6, ini: [rep('pa', 6)], f: ['rd0 rd1 rd2 rt3 rt4 rt5', 'rd0 rd1 rd2 rt3 rt4 rt5', 'rt0 rt1 rt2 rd3 rd4 rd5', 'rt0 rt1 rt2 rd3 rd4 rd5'], como: 'Cuadros de relieve que cambian de lado cada dos vueltas. Queda grueso: bueno para canastas y tapetes.', v: '(3 pa en RD, 3 pa en RT) ×2' },
    { id: 'trenza', g: 'Relieve', n: 'Trenza', m: 6, ini: [rep('pa', 6)], f: ['rd2>0 rd3>1 rd0>2 rd1>3 rt4 rt5', 'rd0 rd1 rd2 rd3 rt4 rt5'], t: ['Salta 2; 2 pa en RD en los 2 que siguen; 2 pa en RD en los 2 que saltaste; 2 pa en RT.', '4 pa en RD, 2 pa en RT.'], como: 'La primera vuelta va en pa. Los cruces se hacen vuelta de por medio.' },
    { id: 'pinas', g: 'Relieve', n: 'Piñas salteadas', m: 4, f: ['pb0 pb1 pb2 pb3', 'pb0 pina1 pb2 pb3', 'pb0 pb1 pb2 pb3', 'pb0 pb1 pb2 pina3'], como: 'Piña: 5 pa sin terminar en el mismo punto y se cierran todos juntos. Teje pb a los lados para que salte.', v: '(3 pb, 1 piña de 5 pa) ×3', mu: ['12 pb', '12 pb', '(1 pb, 1 piña de 5 pa, 2 pb) ×3', '12 pb', '(3 pb, 1 piña de 5 pa) ×3', '12 pb', '(1 pb, 1 piña de 5 pa, 2 pb) ×3', '12 pb'] },
    { id: 'popcorn', g: 'Relieve', n: 'Popcorn', m: 4, f: ['pa0 pa1 pa2 pa3', 'pa0 popcorn1 pa2 pa3', 'pa0 pa1 pa2 pa3', 'pa0 pa1 pa2 popcorn3'], como: '5 pa completos en el mismo punto; saca la aguja, pásala por el primero y trae el lazo del último. Es el más salido de todos.', v: '(3 pb, 1 popcorn de 5 pa) ×3' },
    { id: 'puff', g: 'Relieve', n: 'Puff', m: 2, f: ['puff0 c1', 'pb0 pb1'], como: 'Lazada y saca una hebra larga, tres veces en el mismo punto; cierra todo junto. Suave y esponjoso.', v: '(1 puff de 3, 1 pb) ×6' },
    // ---- cruzados, uves y abanicos
    { id: 'cruzado', g: 'Cruzados y abanicos', n: 'Pa cruzados', m: 2, f: ['pa1>0 pa0>1'], t: ['Salta 1; 1 pa en el que sigue; 1 pa en el que saltaste, por delante.'], como: 'Cada pareja hace una X y cuenta como 2 puntos.', v: '6 cruzados' },
    { id: 'cruzfranja', g: 'Cruzados y abanicos', n: 'Cruzados con franja', m: 4, f: ['pb0 pb1 pb2 pb3', 'pa1>0 pa0>1 pa2 pa3'], t: ['1 pb en cada punto.', '1 cruzado (salta 1, 1 pa en el que sigue, 1 pa en el que saltaste); 2 pa.'], como: 'La vuelta de pb separa las cruces y le da cuerpo.', v: '(1 cruzado, 2 pa) ×3', mu: ['12 pb', '(1 cruzado, 2 pa) ×3', '12 pb', '(1 cruzado, 2 pa) ×3', '12 pb'] },
    { id: 'uves', g: 'Cruzados y abanicos', n: 'Uves', m: 2, f: ['pa1>0.5,1.5'], t: ['Primera vuelta: salta 1, 2 pa en el mismo punto. En las demás: 2 pa en el espacio entre los dos pa de cada uve.'], como: 'Las uves quedan una encima de otra.' },
    { id: 'uvecad', g: 'Cruzados y abanicos', n: 'Uves con cadena', m: 3, f: ['pa1>0 c1 pa1>2'], como: 'En las vueltas que siguen, la uve va en el huequito de la cadena de abajo.' },
    { id: 'grupitos', g: 'Cruzados y abanicos', n: 'Grupitos de 3', m: 3, f: ['pa1>0,1,2', 'pa2.5>1.5,2.5,3.5'], t: ['Primera vuelta: salta 2, 3 pa en el mismo punto. En las demás: 3 pa en el espacio entre un grupo y otro.', 'Igual, corrido: siempre en el espacio entre dos grupos.'], como: 'Es el punto de las cobijas de cuadros. Con un color por vuelta se ve muy lindo.' },
    { id: 'abanicos', g: 'Cruzados y abanicos', n: 'Abanicos', m: 6, f: ['pb0 pa3>1,2,3,4,5', 'pb3 pa6>4,5,6,7,8'], sin3d: 1, como: 'El abanico va sobre el pb de abajo y el pb va en el pa del centro del abanico.', v: '(1 pb, salta 2, 5 pa en el mismo punto, salta 2) ×2' },
    { id: 'abacol', g: 'Cruzados y abanicos', n: 'Abanicos en columna', m: 6, f: ['pa0 pa3>1,2,3,4,5'], como: 'Los abanicos van uno encima de otro, con un pa que los separa.' },
    { id: 'juntos', g: 'Cruzados y abanicos', n: 'Pa cerrados juntos', m: 2, f: ['pa0,1>0.5 c1', 'pb0.5 pb1.5'], t: ['2 pa cerrados juntos, 1 cad.', '1 pb en cada punto y en cada cad.'], como: 'Dos pa sin terminar y se cierran al tiempo. Sin la cadena, es una disminución.', v: '(2 pa, 2 pa juntos) ×3', sin3d: 1 },
    // ---- calados y redes
    { id: 'cuadritos', g: 'Calados y redes', n: 'Cuadritos calados', m: 2, f: ['pa0 c1'], t: ['1 pa sobre el pa de abajo, 1 cad, salta 1.'], como: 'La base del tejido de filete. Rellenando algunos cuadros con pa salen dibujos.', v: '(1 pa, 1 calado) ×6' },
    { id: 'filete', g: 'Calados y redes', n: 'Filete ajedrez', m: 4, f: ['pa0 pa1 pa2 c1', 'pa0 c1 pa2 pa3'], como: 'Un cuadro lleno y uno vacío, y en la vuelta que sigue se cambian.', v: '(3 pa, 1 calado) ×3', mu: ['12 pa', '4 pa, (1 calado, 3 pa) ×2', '(1 pa, 1 calado, 2 pa) ×3', '4 pa, (1 calado, 3 pa) ×2', '(1 pa, 1 calado, 2 pa) ×3'] },
    { id: 'red', g: 'Calados y redes', n: 'Red de arcos', m: 4, f: ['pb0 c5', 'pb2 c5'], como: 'Muy liviana: bolsas de mercado, mallas y chales.' },
    { id: 'redpicot', g: 'Calados y redes', n: 'Red con picot', m: 4, f: ['picot0 c5', 'picot2 c5'], como: 'Picot: 3 cad y 1 pd en el mismo pb. Adorna cada cruce de la red.' },
    { id: 'redaba', g: 'Calados y redes', n: 'Red con abanicos', m: 8, f: ['pb0 pa2>0.9,1.5,2,2.5,3.1 pb4 c5', 'pb2 c5 pb6 c5', 'pb0 c5 pb4 pa6>4.9,5.5,6,6.5,7.1', 'pb2 c5 pb6 c5'], como: 'Los abanicos se van turnando de lado, siempre sobre un pb.' },
    { id: 'ondauve', g: 'Calados y redes', n: 'Uves con ondas', m: 6, f: ['pa0 c3 pb3 c3', 'pb0 c2 pa3>2.4 c1 pa3>3.6 c2'], como: 'Una vuelta de ondas y una de uves.' },
    { id: 'salomon', g: 'Calados y redes', n: 'Nudo Salomón', m: 3, f: ['pb0 sal', 'pb1.5 sal'], t: ['Estira el lazo unos 2 cm, sácale una lazada y asegúralo con 1 pb en la hebra de atrás del lazo largo; repite otra vez y haz 1 pb en el nudo de abajo.', 'Igual, corrido: el pb va en el nudo que queda libre.'], como: 'Lazos largos y nudos. El tamaño depende de cuánto estires: mídelo siempre igual.' },
    { id: 'cinta', g: 'Calados y redes', n: 'Pasacintas', m: 4, f: ['pb0 pb1 pb2 pb3', 'pa0 pa1 pa2 pa3', 'pb0 pb1 pb2 pb3'], sobre: [['cinta', 1]], t: ['1 pb en cada punto.', '1 pa en cada punto. Por esta vuelta pasa la cinta: dos pa por encima y dos por debajo.', '1 pb en cada punto.'], como: 'Para vestidos y gorritos: la cinta también ajusta.' },
    // ---- ondas
    { id: 'zigzag', g: 'Zigzag y ondas', n: 'Zigzag', m: 12, ola: 1.3, f: ['pa0>-1,0,1 pa1>2 pa2>3 pa3>4 pa4>5 pa5,6,7>6 pa8>7 pa9>8 pa10>9 pa11>10'], como: 'Donde aumentas sube y donde cierras juntos baja. Los picos van siempre uno encima de otro.' },
    { id: 'olas', g: 'Zigzag y ondas', n: 'Olas de alturas', m: 8, f: ['pb0 pb1 mpa2 pa3 pa4 pa5 mpa6 pb7', 'pa0:b pa1:b mpa2:b pb3:b pb4:b pb5:b mpa6:b pa7:b'], como: 'No hay aumentos: la onda sale de mezclar puntos altos y bajos. En la segunda vuelta, los altos van sobre los bajos.', v: '(2 pb, 1 mpa, 3 pa, 1 mpa, 1 pb) ×2', mu: ['16 pb', '(1 pb, 1 mpa, 3 pa, 1 mpa, 2 pb) ×2', '(2 pa, 1 mpa, 3 pb, 1 mpa, 1 pa) ×2', '(1 pb, 1 mpa, 3 pa, 1 mpa, 2 pb) ×2', '(2 pa, 1 mpa, 3 pb, 1 mpa, 1 pa) ×2'] },
    // ---- dos colores
    { id: 'cuadros', g: 'Dos colores', n: 'Cuadros', m: 6, f: malla(['###...', '###...', '###...', '...###', '...###', '...###']), como: 'El último lazo del punto anterior se hace con el color nuevo. La hebra que no usas va por dentro.', color: 1 },
    { id: 'verticales', g: 'Dos colores', n: 'Rayas de pie', m: 4, f: malla(['##..']), como: 'Los colores van siempre en las mismas columnas. En redondo se corren un poquito: es normal.', color: 1 },
    { id: 'rombos', g: 'Dos colores', n: 'Rombos', m: 8, f: malla(['...#....', '..###...', '.#####..', '#######.', '.#####..', '..###...']), como: 'Cada vuelta suma o quita un punto de color por lado.', color: 1 },
    { id: 'corazones', g: 'Dos colores', n: 'Corazones', m: 9, f: malla(['.........', '....#....', '...###...', '..#####..', '.#######.', '.#######.', '..##.##..', '.........']), como: 'Se teje de la punta hacia arriba.', color: 1 },
    // ---- bordados
    { id: 'pcruz', g: 'Bordados sobre pb', n: 'Punto de cruz', m: 6, f: malla(['......']), sobre: [['x', [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]], 6]], t: ['Fondo en pb. Cada cruz ocupa un punto: aguja de lana, de una esquina a la otra, y luego la otra diagonal.'], como: 'Haz todas las cruces en el mismo orden para que queden parejas.', color: 1 },
    { id: 'pcadeneta', g: 'Bordados sobre pb', n: 'Cadeneta bordada', m: 6, f: malla(['......']), sobre: [['cad', 2], ['cad', 6]], t: ['Fondo en pb. Con el hilo por detrás, saca un lazo por cada punto y pásalo por el lazo anterior.'], como: 'Sirve para rayas, letras, bocas y costuras de adorno.', color: 1 },
    { id: 'hilvan', g: 'Bordados sobre pb', n: 'Puntada corrida', m: 4, f: malla(['....']), sobre: [['hil', 1], ['hil', 4], ['hil', 7]], t: ['Fondo en pb. La aguja pasa dos puntos por encima y dos por debajo.'], como: 'Imita una costura: bolsillos, parches y overoles.', color: 1 },
    // ---- orillas
    { id: 'ocangrejo', g: 'Orillas', n: 'Orilla cangrejo', m: 1, orilla: 1, f: ['pb0', 'pb0', 'pb0', 'pb0', 'cang0'], t: ['Cuerpo en pb.', '', '', '', 'Última vuelta: 1 pb en cada punto, pero hacia atrás, de izquierda a derecha.'], como: 'Queda un cordoncito firme. Bueno para capas, cobijas y bolsos.', v: '12 pb cangrejo' },
    { id: 'opicot', g: 'Orillas', n: 'Orilla de picot', m: 3, orilla: 1, f: ['pb0 pb1 pb2', 'pb0 pb1 pb2', 'pb0 pb1 pb2', 'pb0 pb1 pb2', 'pb0 picot1 pb2'], como: 'Picot: 3 cad y 1 pd en el mismo pb. Para cuellos y vestidos.', v: '(1 pb, 1 pb con picot, 1 pb) ×4' },
    { id: 'oabanico', g: 'Orillas', n: 'Orilla de abanicos', m: 6, orilla: 1, f: [rep('pb', 6), rep('pb', 6), rep('pb', 6), 'pb0 pa3>1,2,3,4,5'], como: 'Una sola vuelta de abanicos al final. Para faldas, cobijas y orejas de flor.', v: '(1 pb, salta 2, 5 pa en el mismo punto, salta 2) ×2' },
    { id: 'oargollas', g: 'Orillas', n: 'Orilla de argollitas', m: 2, orilla: 1, f: ['pb0 pb1', 'pb0 pb1', 'pb0 pb1', 'pb0 c6'], como: 'Con más cadenas parecen flecos. Para melenas, faldas y chales.' },
    // ---- cordones
    { id: 'cordon', g: 'Cordones', n: 'Cordón de cadena y pd', m: 1, cinta: [1.1, -0.35], f: ['pd0'], t: ['Haz las cadenas del largo que necesites. Desde la segunda cadena, 1 pd en cada una.'], como: 'Delgado y firme: tiras, colas y manijas pequeñas.' },
    { id: 'cordaba', g: 'Cordones', n: 'Cordón de abanicos', m: 5, cinta: [2.5, -2.5], f: ['pb0 pa2.5>1,1.75,2.5,3.25,4'], abajo: ['pb0 pa2.5>1,1.75,2.5,3.25,4'], t: ['Cadenas: múltiplo de 5 más 2. De ida: 1 pb, salta 1 o 2, 5 pa en la misma cadena, salta 1 o 2. Al llegar al final gira y repite por el otro lado, picando en las mismas cadenas.'], como: 'Diadema, correa o marcapáginas.' },
    { id: 'cordpuff', g: 'Cordones', n: 'Cordón de puff', m: 2, cinta: [2.2, -2.2], f: ['puff0 c1'], abajo: ['puff0 c1'], t: ['Cadenas pares. De ida: 1 puff, 1 cad, salta 1. Gira y repite por el otro lado en las mismas cadenas.'], como: 'Gordito y suave: diademas y collares.' },
    // ---- botones y flores
    { id: 'boton', g: 'Botones y flores', n: 'Botón plano', m: 1, red: 12, r0: 0.5, f: ['pa0', 'pb0'], t: ['Anillo mágico: 12 pa y 1 pd para cerrar.', '1 pb en cada punto. Deja una hebra larga para coser.'], como: 'Si lo quieres con bulto, frunce la última vuelta y mete ahí mismo la hebra sobrante.' },
    { id: 'botoncang', g: 'Botones y flores', n: 'Botón con orilla cangrejo', m: 1, red: 12, r0: 0.5, f: ['mpa0', 'pb0', 'cang0'], t: ['Anillo mágico: 12 mpa y 1 pd para cerrar.', '1 pb en cada punto.', '1 pb cangrejo en cada punto.'], como: 'La orilla queda firme y no se enrolla.' },
    { id: 'botonpina', g: 'Botones y flores', n: 'Flor de piñas', m: 2, red: 6, r0: 0.6, f: ['pina0 c3', 'pb0 pb0.5 pb1 pb1.5'], t: ['Anillo mágico: 6 piñas de 5 pa, con 3 cad entre una y otra; 1 pd para cerrar.', '1 pb en cada piña y 3 pb en cada arco de cadenas.'], como: 'Flor gordita: centro de granny, prendedor o botón.' },
    { id: 'flor', g: 'Botones y flores', n: 'Flor de 5 pétalos', m: 6, red: 5, r0: 1.1, f: ['pb0 pa3>1,2,3,4,5'], centro: 1, t: ['Anillo mágico: 10 pb y 1 pd para cerrar. Con el otro color: 1 pb, 5 pa en el punto que sigue; repite 5 veces y cierra con 1 pd.'], como: 'Para cabello, bolsos y sombreros de las muñecas.', color: 1 }
  ];
  var grupos = []; L.forEach(function (p) { if (grupos.indexOf(p.g) < 0) grupos.push(p.g); });

  function leer(f) {
    return f.trim().split(/\s+/).map(function (t) {
      var m = /^c(\d+)$/.exec(t); if (m) return { c: +m[1] }; if (t === 'sal') return { c: 2, sal: 1 };
      m = /^([a-z]+)(-?[\d.,-]+)(?:>(-?[\d.,-]+))?(:b)?$/.exec(t); if (!m || !ALTO[m[1]]) throw new Error('Punto mal escrito: ' + t);
      var b = m[2].split(',').map(Number), a = m[3] ? m[3].split(',').map(Number) : b.slice(); return { k: m[1], b: b, a: a, dos: !!m[4] };
    });
  }
  // ---- texto de cómo se teje, sacado de los mismos datos
  function textoFila(filas, r, p, primera) {
    var f = filas[r], ant = primera ? null : filas[(r + filas.length - 1) % filas.length], m = p.m, out = [], entero = f.every(function (x) { return x.k; }), k0 = f[0].k;
    if (entero && f.length === m && f.every(function (x) { return x.k === k0 && !x.dos && x.b.length === 1 && x.a.length === 1 && x.a[0] === x.b[0]; })) return '1 ' + DICE[k0] + ' en cada punto' + (ant && ant.some(function (x) { return x.c; }) ? ' y en cada cadena' : '') + '.';
    var cols = {}, libre = false; // columnas de la vuelta de abajo: punto (nombre) o cadena
    if (ant) { var van = 0; ant.forEach(function (x) { if (x.k) { x.a.forEach(function (a) { cols[mod(a, m)] = x.k; }); van += x.a.length; } else { van += x.c; } }); libre = van !== m; }
    function mod(a, n) { return ((a % n) + n) % n; }
    function donde(b) { var k = cols[mod(b, m)]; if (k && ant.some(function (x) { return x.k && x.a.length > 2 && x.a.some(function (a) { return mod(a, m) === mod(b, m); }); })) return 'en el ' + DICE[k] + ' del centro del abanico'; return k ? 'en el ' + DICE[k] + ' de abajo' : ant && ant.some(function (x) { return x.c > 2; }) ? 'en el arco' : 'en el huequito de la cadena'; }
    var salta = !ant || !libre, ult = null, gr = [], i;
    for (i = 0; i < f.length; i++) { // junta los que nacen en el mismo punto, con sus cadenas
      var x = f[i]; if (x.c) { gr.push({ c: x.c }); continue; }
      var g = gr[gr.length - 2]; if (g && g.k && gr[gr.length - 1].c && g.b.length === 1 && x.b.length === 1 && g.b[0] === x.b[0]) { g.con = (g.con || [g.a.length + ' ' + DICE[g.k]]).concat(gr.pop().c + ' cad', x.a.length + ' ' + DICE[x.k]); continue; }
      gr.push({ k: x.k, b: x.b, a: x.a.slice(), dos: x.dos });
    }
    var primero = null, col = '';
    gr.forEach(function (g) {
      if (g.c) { out.push([g.c + ' cad']); return; }
      if (primero === null) primero = g.b[0];
      if (salta && ult !== null && g.b[0] - ult > 1) out.push(['salta ' + (g.b[0] - ult - 1)]);
      ult = g.b[g.b.length - 1]; var c = p.color || f.some(function (x) { return x.dos; }) ? (g.dos ? 'B' : 'A') : '', pre = c && c !== col ? 'color ' + c + ' ' : ''; if (c) col = c;
      var varios = g.con || g.a.length > 1, t;
      if (g.con) t = '(' + g.con.join(', ') + ') '; else if (g.b.length > 1) { out.push([g.b.length + ' ' + DICE[g.k] + ' cerrados juntos']); return; } else t = g.a.length + ' ' + DICE[g.k] + ' ';
      if (varios) out.push([t + (salta ? 'en el mismo punto' : donde(g.b[0]))]);
      else { var u = out[out.length - 1]; if (salta && !pre && u && u[1] === g.k) { u[2]++; u[0] = u[3] + u[2] + ' ' + DICE[g.k]; } else out.push(salta ? [pre + '1 ' + DICE[g.k], g.k, 1, pre] : [pre + '1 ' + DICE[g.k] + ' ' + donde(g.b[0])]); }
    });
    if (salta && primero !== null && primero + m - ult > 1) out.push(['salta ' + (primero + m - ult - 1)]);
    var s = out.map(function (o) { return o[0]; }).join(', '); return s[0].toUpperCase() + s.slice(1) + '.';
  }
  function texto(p) {
    if (p.t) return p.t.filter(Boolean);
    var fs = p.f.map(leer), todo = (p.ini || []).map(leer); var ini = todo.map(function (_, i) { return textoFila(todo, i, p, true); });
    var l = fs.map(function (_, i) { return textoFila(fs, i, p, i === 0 && !p.ini && p.orilla); });
    if (p.orilla) return ['Cuerpo: ' + l[0].charAt(0).toLowerCase() + l[0].slice(1), 'Última vuelta: ' + l[l.length - 1].charAt(0).toLowerCase() + l[l.length - 1].slice(1)];
    var uno = !p.ini && textoFila(fs, 0, p, true); if (uno && uno !== l[0] && p.m > 1) { l[0] = (l.length > 1 ? 'Cuando repitas esta vuelta: ' + l[0].charAt(0).toLowerCase() + l[0].slice(1) : 'Las demás vueltas: ' + l[0].charAt(0).toLowerCase() + l[0].slice(1)); if (l.length > 1) l.push(l.shift()); return ['Primera vuelta: ' + uno.charAt(0).toLowerCase() + uno.slice(1)].concat(l); }
    return ini.concat(l);
  }
  function base(p) {
    if (p.red || p.cinta) return '';
    if (p.m === 1) return 'Sale con cualquier número de puntos.';
    return 'La repetición ocupa ' + p.m + ' puntos: en redondo, la vuelta debe ser múltiplo de ' + p.m + '. En filas, suma 1 punto y completa las orillas.';
  }
  // Cada columna de abajo existe y las filas repiten el mismo ancho. Devuelve los problemas (vacío = bien).
  function revisar() {
    var mal = [], ids = {};
    L.forEach(function (p) {
      if (ids[p.id]) mal.push(p.id + ': repetido'); ids[p.id] = 1;
      [].concat(p.ini || [], p.f, p.abajo || []).forEach(function (f) {
        var x; try { x = leer(f); } catch (e) { mal.push(p.id + ': ' + e.message); return; }
        var a = [].concat.apply([], x.filter(function (y) { return y.k; }).map(function (y) { return y.a; })); if (Math.max.apply(null, a) - Math.min.apply(null, a) >= p.m) mal.push(p.id + ': la fila «' + f + '» se monta en la repetición que sigue');
        if (p.t || p.red) return; var pts = 0; x.forEach(function (y) { pts += y.k ? y.a.length : y.c; }); if (pts < p.m && !/sal/.test(f)) mal.push(p.id + ': la fila «' + f + '» tiene ' + pts + ' de ' + p.m);
      });
      if (p.t && p.t.length !== p.f.length) mal.push(p.id + ': textos y filas no coinciden');
      try { texto(p).forEach(function (t) { if (!t || /undefined|NaN/.test(t)) mal.push(p.id + ': texto ' + t); }); } catch (e) { mal.push(p.id + ': ' + e.message); }
    });
    return mal;
  }

  // ---- de los datos a posiciones: filas repetidas con sus alturas
  function armar(p, ancho, alto) {
    var m = p.m, filas = [], y0 = 0, ini = (p.ini || []).map(leer), fs = p.f.map(leer), n0 = p.red ? 0 : -2, n1 = p.red ? p.red : Math.ceil(ancho / m) + 2, max = p.red || p.orilla || p.cinta ? fs.length + ini.length : 60;
    var ola = function (x) { return p.ola ? p.ola * Math.cos(x / m * 2 * Math.PI) / 2 : 0; }, perfil = function (x) { return { y: ola(x) }; };
    for (var r = 0; r < max; r++) {
      var f = r < ini.length ? ini[r] : fs[(r - ini.length) % fs.length], it = [];
      for (var t = n0; t < n1; t++) f.forEach(function (x) {
        if (x.c) { it.push({ c: x.c, sal: x.sal }); return; }
        var B = x.b.map(function (b) { b += t * m; return { x: b, y: perfil(b).y }; }), my = B.reduce(function (s, b) { return s + b.y; }, 0) / B.length, na = x.a.length;
        if (B.length > 1 && na === B.length && x.a[0] === x.b[0]) na = 1;
        var mid = x.a.reduce(function (s, a) { return s + a; }, 0) / x.a.length, med = (x.a[x.a.length - 1] - x.a[0]) / 2 || 1;
        it.push({ k: x.k, dos: x.dos, b: B, a: x.a.map(function (a) { var h = ALTO[x.k]; if (na > 3) h -= 0.42 * Math.pow((a - mid) / med, 2); return { x: a + t * m, y: (p.ola ? my - ola(x.b[0] + t * m) * (B.length > 1 ? 0 : 1) + ola(a + t * m) - (B.length > 1 ? ola(mid + t * m) - ola(mid + t * m) : 0) : my) + h }; }), r: r });
      });
      if (p.ola) it.forEach(function (x) { if (x.k) x.a.forEach(function (a) { a.y = (r + 1) * ALTO[x.k] + ola(a.x); }); });
      var N = it.length, arcos = [];
      it.forEach(function (x, i) {
        if (!x.c) return; var a = it[i - 1], b = it[i + 1]; if (p.red) { a = a || it[N - 1]; b = b || it[0]; } if (!a || !b || a.c || b.c) return;
        var A = a.a[a.a.length - 1], C = b.a[0]; A = { x: A.x, y: A.y }; C = { x: C.x, y: C.y }; if (p.red && C.x < A.x) C.x += p.red * m;
        var d = C.x - A.x, l = (x.c + 1) * 0.85; x.A = A; x.B = C; x.sube = x.sal ? 0.55 : Math.min(2.2, 0.5 * Math.sqrt(Math.max(0, l * l - d * d))); arcos.push(x);
      });
      filas.push(it);
      perfil = (function (it, arcos) {
        var tops = []; it.forEach(function (x) { if (x.k) x.a.forEach(function (a) { tops.push(a); }); }); tops.sort(function (a, b) { return a.x - b.x; });
        return function (x) {
          var c = null, dm = 9, i, W = p.red ? p.red * m : 0; tops.forEach(function (a) { var d = Math.abs(a.x - x); if (W) d = Math.min(d, W - d); if (d < dm) { dm = d; c = a; } }); if (dm <= 0.32) return { y: c.y };
          for (i = 0; i < arcos.length; i++) { var o = arcos[i], xx = W && x < o.A.x ? x + W : x; if (xx > o.A.x && xx < o.B.x) { var u = (xx - o.A.x) / (o.B.x - o.A.x); return { y: o.A.y + (o.B.y - o.A.y) * u + o.sube * 4 * u * (1 - u) * (o.sal ? 1 : 0.92), arco: 1 }; } }
          for (i = 1; i < tops.length; i++) if (tops[i].x >= x && tops[i - 1].x <= x) { var v = (x - tops[i - 1].x) / (tops[i].x - tops[i - 1].x || 1); return { y: tops[i - 1].y + (tops[i].y - tops[i - 1].y) * v - 0.12 }; }
          return { y: c ? c.y : 0 };
        };
      })(it, arcos);
      var ys = []; it.forEach(function (x) { if (x.k) x.a.forEach(function (a) { ys.push(a.y); }); }); y0 = Math.min.apply(null, ys); if (!p.red && !p.orilla && !p.cinta && y0 > alto + 3) break;
    }
    var tope = 0; filas.forEach(function (f) { f.forEach(function (x) { if (x.k) x.a.forEach(function (a) { tope = Math.max(tope, a.y + (x.k === 'picot' ? 0.7 : 0.2)); }); else if (x.A) tope = Math.max(tope, Math.max(x.A.y, x.B.y) + x.sube + 0.2); }); });
    return { filas: filas, tope: tope };
  }

  function rgb(h) { h = String(h || '#cccccc').replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function luz(c, k) { var l = (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255, s = k > 0.7 ? Math.pow(1 - l, 4) * 46 : 0; return 'rgb(' + c.map(function (v) { return Math.max(0, Math.min(255, Math.round(v * k + s + (k > 1 ? (k - 1) * 70 : 0)))); }).join(',') + ')'; }

  function dibujar(cv, p, o) {
    o = o || {}; var W = o.ancho || cv.clientWidth || 300, H = o.alto || cv.clientHeight || 220, dpr = o.dpr || Math.min(2, raiz.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); var x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    var dia = !!o.diagrama, C1 = rgb(o.color || '#E74E96'), C2 = rgb(o.color2 || '#FFF4E0'), fondo = dia ? '#ffffff' : p.red || p.cinta || p.orilla ? '#fffafc' : /Calados/.test(p.g) ? '#fffafc' : luz(C1, 0.45);
    x.fillStyle = fondo; x.fillRect(0, 0, W, H); x.lineCap = x.lineJoin = 'round';
    var cols = p.red ? 1 : Math.max(dia ? Math.max(8, p.m * 2 + 0.5) : 10, p.m * (dia ? 2.2 : p.m > 8 ? 2 : 1.7)) , A = armar(p, cols + 2, cols * H / W), S, M; if (o.cols) cols = o.cols;
    if (p.red) { S = Math.min(W, H) * 0.46 / (A.tope + p.r0); var TT = p.red * p.m; M = function (a, y) { var t = a / TT * 2 * Math.PI - Math.PI / 2, r = (y + p.r0) * S; return [W / 2 + r * Math.cos(t), H / 2 + r * Math.sin(t)]; }; }
    else {
      S = W / cols; var ab = p.cinta ? H / 2 + (p.cinta[0] + p.cinta[1]) / 2 * S : p.orilla ? H * 0.12 + A.tope * S : H + (dia ? -S * 0.9 : S * 0.5); if (p.orilla && ab < H) ab = Math.max(ab, H * 0.9);
      if (p.cinta) { cols = Math.max(9, p.m * 3); S = W / cols; ab = H / 2 + (p.cinta[0] + p.cinta[1]) / 2 * S; }
      if (dia && !p.cinta) { var nf = p.f.length + (p.ini || []).length, fin = 0, ver = Math.max(nf, 3); if (p.sobre && nf === 1) ver = nf = 5; if (p.orilla) ver = nf; if (nf < 3) ver = nf * Math.ceil(3 / nf); A.filas = A.filas.slice(0, ver); A.filas.forEach(function (f) { f.forEach(function (q) { if (q.k) q.a.forEach(function (a) { fin = Math.max(fin, a.y); }); else if (q.A) fin = Math.max(fin, q.A.y + q.sube); }); }); var S2 = Math.min(S, H * 0.86 / (fin + 0.8)); cols = W / S2; if (cols > (cols | 0) && S2 < S) { A = armar(p, cols + 2, fin); A.filas = A.filas.slice(0, ver); } S = S2; ab = H * 0.95 - S * 0.45; }
      var corre = p.cinta ? 0.5 : dia ? 0.8 : 0.3; M = function (a, y) { return [(a + corre) * S, ab - y * S]; };
    }
    // una hebra torcida que sigue los puntos dados (en columnas y alturas)
    function hebra(pts, g, c, k) {
      if (pts.length === 2) pts = [pts[0], [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2], pts[1]];
      var q = pts.map(function (a) { return M(a[0], a[1]); }), G = g * S; k = k || 1;
      function via(dx, dy) { x.beginPath(); x.moveTo(q[0][0] + dx, q[0][1] + dy); for (var i = 1; i < q.length - 1; i++) { var e = i === q.length - 2 ? q[i + 1] : [(q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2]; x.quadraticCurveTo(q[i][0] + dx, q[i][1] + dy, e[0] + dx, e[1] + dy); } }
      x.strokeStyle = luz(c, 0.42 * k); x.lineWidth = G * 1.28; via(0, G * 0.1); x.stroke();
      x.strokeStyle = luz(c, 0.86 * k); x.lineWidth = G; via(0, 0); x.stroke();
      x.strokeStyle = luz(c, 1.06 * k); x.lineWidth = G * 0.5; via(-G * 0.12, -G * 0.14); x.stroke();
      if (G < 3.2) return; x.strokeStyle = luz(c, 0.62 * k); x.lineWidth = Math.max(0.5, G * 0.09); x.globalAlpha = 0.6; // torsión del hilo
      for (var j = 1; j < q.length; j++) { var a = q[j - 1], b = q[j], L2 = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L2 / (G * 0.55))), ux = (b[0] - a[0]) / (L2 || 1), uy = (b[1] - a[1]) / (L2 || 1); for (var s = 0; s < n; s++) { var t = (s + 0.5) / n, cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t; x.beginPath(); x.moveTo(cx - uy * G * 0.4 - ux * G * 0.28, cy + ux * G * 0.4 - uy * G * 0.28); x.lineTo(cx + uy * G * 0.4 + ux * G * 0.28, cy - ux * G * 0.4 + uy * G * 0.28); x.stroke(); } }
      x.globalAlpha = 1;
    }
    function curva(a, b, sx, sy, n) { var l = []; n = n || 6; for (var i = 0; i <= n; i++) { var t = i / n, k = 4 * t * (1 - t); l.push([a[0] + (b[0] - a[0]) * t + sx * k, a[1] + (b[1] - a[1]) * t + sy * k]); } return l; }
    function eslabon(a, b, c, k) { var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * 0.16, ny = dx / l * 0.16; hebra([a, [(a[0] + b[0]) / 2 - nx, (a[1] + b[1]) / 2 - ny], b], 0.24, c, (k || 1) * 0.92); hebra([a, [(a[0] + b[0]) / 2 + nx, (a[1] + b[1]) / 2 + ny], b], 0.24, c, k); }
    function cadena(pts, n, c) { for (var i = 0; i < n; i++) { var a = pts(i / n), b = pts(Math.min(1, (i + 1.18) / n)); eslabon(a, b, c, 1); } }
    function remate(a, c, w) { eslabon([a.x - (w || 0.5), a.y - 0.03], [a.x + (w || 0.5), a.y + 0.03], c, 1.03); }
    function palo(b, a, c, k, vueltas, g) { // un punto alto: dos hebras y las lazadas en diagonal
      g = g || 0.4; var h = a.y - b.y, s = g / 0.4; hebra([[b.x - 0.1, b.y - 0.14], [(a.x + b.x) / 2 - 0.23 * s, b.y + h * 0.5], [a.x - 0.19 * s, a.y - 0.08]], g, c, k * 0.95); hebra([[b.x + 0.12, b.y - 0.14], [(a.x + b.x) / 2 + 0.21 * s, b.y + h * 0.5], [a.x + 0.21 * s, a.y - 0.08]], g, c, k);
      for (var i = 0; i < vueltas; i++) { var t = 0.36 + 0.4 * (vueltas === 1 ? 0.5 : i / (vueltas - 1)), cx = b.x + (a.x - b.x) * t, cy = b.y + h * t; hebra([[cx - 0.36 * s, cy - 0.15], [cx + 0.36 * s, cy + 0.17]], g * 0.66, c, k * 1.03); }
    }
    var LZ = { mpa: 1, pa: 1, rd: 1, rt: 1, pad: 2, pat: 3 };
    function punto(q, inv) {
      var c = q.dos ? C2 : C1, B = q.b, Aa = q.a, k = q.k, pr = q.r;
      if (k === 'pb' || k === 'pbt' || k === 'picot' || k === 'pd') {
        var a = Aa[0], b = B[0]; if (k === 'pbt') hebra([[b.x - 0.5, b.y + 0.02], [b.x, b.y - 0.05], [b.x + 0.5, b.y + 0.02]], 0.24, c, 1.14);
        if (k !== 'pd') { hebra([[b.x - 0.02, b.y - 0.16], [b.x - 0.2, (a.y + b.y) / 2], [a.x - 0.26, a.y - 0.08]], 0.42, c, 0.95); hebra([[b.x + 0.04, b.y - 0.16], [b.x + 0.2, (a.y + b.y) / 2], [a.x + 0.27, a.y - 0.08]], 0.42, c, 1); }
        remate(a, c);
        if (k === 'picot') cadena(function (t) { var g = -2.2 + t * 4.4; return [a.x + 0.34 * Math.sin(g), a.y + 0.34 + 0.32 * Math.cos(g)]; }, 4, c); return;
      }
      if (k === 'cang') { var e = Aa[0], d = B[0]; hebra([[d.x - 0.1, d.y - 0.1], [e.x, e.y - 0.3]], 0.3, c, 0.85); hebra([[e.x - 0.55, e.y - 0.28], [e.x, e.y - 0.02], [e.x + 0.5, e.y + 0.18]], 0.36, c, 1.05); return; }
      if (k === 'pina' || k === 'popcorn' || k === 'puff') {
        var u = Aa[0], v = B[0], n = k === 'puff' ? 4 : 5, an = k === 'puff' ? 0.62 : k === 'popcorn' ? 0.62 : 0.55, or = []; for (var i = 0; i < n; i++) or.push(i); or.sort(function (s, t) { return Math.abs(t - (n - 1) / 2) - Math.abs(s - (n - 1) / 2); });
        if (k !== 'puff') { x.fillStyle = 'rgba(0,0,0,.22)'; var mm = M(u.x, (u.y + v.y) / 2); x.beginPath(); x.ellipse(mm[0], mm[1] + S * 0.12, S * 0.86, S * 0.95, 0, 0, 7); x.fill(); }
        or.forEach(function (i) { var s = i - (n - 1) / 2; hebra(curva([v.x + s * 0.05, v.y - 0.12], [u.x + s * 0.07, u.y - 0.1], s * an * 0.55, 0), k === 'puff' ? 0.46 : 0.4, c, 1.04 - Math.abs(s) * 0.07); });
        if (k === 'popcorn') hebra([[u.x - 0.42, u.y - 0.12], [u.x, u.y - 0.02], [u.x + 0.42, u.y - 0.12]], 0.3, c, 1.08); else remate(u, c, 0.42); return;
      }
      var l = LZ[k];
      if (k === 'rd') { var b1 = B[0]; x.fillStyle = 'rgba(0,0,0,.2)'; remate(Aa[0], c); palo({ x: b1.x, y: b1.y - 1 }, { x: Aa[0].x, y: Aa[0].y - 0.12 }, c, 1.08, 1, 0.5); return; }
      if (k === 'rt') { palo(B[0], Aa[0], c, 0.74, 1, 0.36); remate(B[0], c); remate(Aa[0], c); return; }
      if (B.length > 1) { B.forEach(function (b) { palo(b, Aa[Aa.length > 1 && Aa.length === B.length ? B.indexOf(b) : 0], c, 1, l, 0.34); }); remate(Aa[0], c); return; }
      Aa.forEach(function (a) { palo(B[0], a, c, 1, l, Aa.length > 4 ? 0.32 : Aa.length > 2 ? 0.36 : 0.4); }); Aa.forEach(function (a, i) { var w = Aa.length > 1 ? Math.min(0.5, Math.abs((Aa[i + 1] || Aa[i - 1]).x - a.x) * 0.55) : 0.5; remate(a, c, w); });
    }
    // ---- símbolos del diagrama
    function trazo(l, w) { x.lineWidth = w || Math.max(1.1, S * 0.07); x.beginPath(); l.forEach(function (a, i) { var q = M(a[0], a[1]); if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); x.stroke(); }
    function ov(a, b) { var q = M(a, b); x.lineWidth = Math.max(1, S * 0.06); x.beginPath(); x.ellipse(q[0], q[1], S * 0.24, S * 0.15, 0, 0, 7); x.stroke(); }
    function simbolo(q) {
      x.strokeStyle = x.fillStyle = q.dos ? '#8450E8' : '#2b2228'; var a = q.a[0], b = q.b[0], k = q.k, my = (a.y + b.y) / 2;
      if (k === 'pd') { var z = M(a.x, my); x.beginPath(); x.arc(z[0], z[1], S * 0.12, 0, 7); x.fill(); return; }
      if (k === 'pb' || k === 'pbt' || k === 'cang' || k === 'picot') { trazo([[a.x - 0.22, my - 0.22], [a.x + 0.22, my + 0.22]]); trazo([[a.x - 0.22, my + 0.22], [a.x + 0.22, my - 0.22]]); if (k === 'pbt') trazo([[a.x - 0.3, my - 0.34], [a.x + 0.3, my - 0.34]]); if (k === 'cang') trazo([[a.x - 0.32, my + 0.36], [a.x - 0.1, my + 0.5], [a.x + 0.1, my + 0.32], [a.x + 0.32, my + 0.46]]); if (k === 'picot') [[-0.27, 0.62], [0, 0.95], [0.27, 0.62]].forEach(function (d) { ov(a.x + d[0], my + d[1]); }); return; }
      if (k === 'pina' || k === 'popcorn' || k === 'puff') { var n = k === 'puff' ? 3 : 5; for (var i = 0; i < n; i++) { var s = i - (n - 1) / 2; trazo(curva([b.x, b.y + 0.1], [a.x, a.y - 0.14], s * 0.24, 0, 10)); if (k !== 'puff') trazo([[a.x + s * 0.24 - 0.07, my - 0.06], [a.x + s * 0.24 + 0.07, my + 0.06]], 1); } if (k === 'popcorn') { var w = M(a.x, a.y - 0.02); x.lineWidth = Math.max(1, S * 0.06); x.beginPath(); x.ellipse(w[0], w[1], S * 0.26, S * 0.11, 0, 0, 7); x.stroke(); } else trazo([[a.x - 0.2, a.y - 0.14], [a.x + 0.2, a.y - 0.14]]); return; }
      q.a.forEach(function (a, i) { (q.b.length > 1 ? q.b : [b]).forEach(function (b) {
        if (q.b.length > 1 && q.a.length === q.b.length && q.b.indexOf(b) !== i) return; var dx = a.x - b.x, dy = a.y - b.y - 0.22, l = Math.hypot(dx, dy) || 1; trazo([[b.x + dx * 0.05, b.y + 0.1], [a.x, a.y - 0.12]]);
        var nl = LZ[k] - (k === 'mpa' ? 1 : 0); for (var j = 0; j < nl; j++) { var t = 0.66 - j * 0.13, cx = b.x + dx * t, cy = b.y + 0.1 + dy * t; trazo([[cx - 0.16, cy - 0.07], [cx + 0.16, cy + 0.07]]); }
        if (k === 'rd' || k === 'rt') { var g = k === 'rd' ? 1 : -1; trazo([[b.x, b.y + 0.1], [b.x + g * 0.22, b.y + 0.02], [b.x + g * 0.2, b.y - 0.2], [b.x - g * 0.06, b.y - 0.2]]); }
      }); trazo([[a.x - 0.24, a.y - 0.12], [a.x + 0.24, a.y - 0.12]]); });
    }
    function fila(f, signo) {
      var Mo = M; if (signo < 0) M = function (a, y) { return Mo(a, -y); };
      var ar = f.filter(function (q) { return q.A; });
      function arco(q) { return function (t) { return [q.A.x + (q.B.x - q.A.x) * t, q.A.y + (q.B.y - q.A.y) * t + q.sube * 4 * t * (1 - t)]; }; }
      ar.forEach(function (q) {
        var P = arco(q), i;
        if (q.sal) { if (dia) { x.strokeStyle = '#2b2228'; [-0.22, 0.22].forEach(function (s) { var l = []; for (i = 0; i <= 10; i++) { var z = P(i / 10); l.push([z[0], z[1] + s * 4 * (i / 10) * (1 - i / 10)]); } trazo(l); }); } else [-0.24, 0.02, 0.26].forEach(function (s, j) { var l = []; for (i = 0; i <= 8; i++) { var z = P(i / 8); l.push([z[0], z[1] + s * 4 * (i / 8) * (1 - i / 8)]); } hebra(l, 0.17, C1, 0.92 + j * 0.05); }); return; }
        if (dia) { x.strokeStyle = '#2b2228'; for (i = 1; i <= q.c; i++) { var z = P(i / (q.c + 1)); ov(z[0], z[1] - (q.sube ? 0 : 0.1)); } } else cadena(function (t) { return P(t); }, q.c + (q.c > 1 && q.sube > 0.3 ? 1 : 0), C1);
      });
      var pts = f.filter(function (q) { return q.k; }); if (dia) pts.forEach(simbolo); else { pts.filter(function (q) { return q.k !== 'rd' && !/pina|pop|puff/.test(q.k); }).forEach(function (q) { punto(q); }); pts.filter(function (q) { return /pina|pop|puff/.test(q.k); }).forEach(punto); pts.filter(function (q) { return q.k === 'rd' && q.a[0].x < q.b[0].x; }).forEach(punto); pts.filter(function (q) { return q.k === 'rd' && q.a[0].x >= q.b[0].x; }).forEach(punto); }
      M = Mo;
    }
    var i, xs = p.red ? [] : [-1, Math.ceil(cols) + 1];
    if (!p.red) { if (dia) { x.strokeStyle = '#2b2228'; for (i = xs[0]; i < xs[1]; i++) ov(i, -0.22); } else for (i = xs[0]; i < xs[1]; i++) eslabon([i - 0.5, -0.05], [i + 0.68, -0.05], C1); }
    else if (p.centro) { if (dia) { x.strokeStyle = '#8450E8'; x.lineWidth = Math.max(1, S * 0.06); x.beginPath(); x.arc(W / 2, H / 2, S * p.r0 * 0.75, 0, 7); x.stroke(); } }
    else if (dia) { x.strokeStyle = '#2b2228'; x.lineWidth = Math.max(1, S * 0.06); x.beginPath(); x.arc(W / 2, H / 2, S * p.r0 * 0.7, 0, 7); x.stroke(); }
    A.filas.forEach(function (f) { fila(f, 1); }); if (p.abajo) armar({ m: p.m, f: p.abajo, cinta: 1 }, cols + 2, 5).filas.forEach(function (f) { fila(f, -1); });
    if (p.centro && !dia) { var TT2 = p.red * p.m; for (i = 0; i < 10; i++) { var q0 = i * TT2 / 10; hebra([[q0, -p.r0 * 0.9], [q0 + TT2 / 40, -p.r0 * 0.35], [q0, 0.1]], 0.36, C2, 1); hebra([[q0 + TT2 / 20, -p.r0 * 0.9], [q0 + TT2 / 14, -p.r0 * 0.35], [q0 + TT2 / 20, 0.1]], 0.36, C2, 0.95); } }
    // ---- lo que va encima: cinta y bordados
    var h1 = ALTO.pb; (p.sobre || []).forEach(function (s) {
      if (dia && s[1] > 4) return; var a, n = Math.ceil(cols / p.m) + 1, C = dia ? rgb('#8450E8') : C2;
      if (s[0] === 'cinta') { var tot = 0, al = p.f.map(function (f) { return ALTO[leer(f)[0].k]; }); al.forEach(function (z) { tot += z; }); for (var y = al[0]; y < cols * H / W + 3; y += tot) for (a = -1; a <= n; a++) { var q1 = M(a * p.m + 1.45, y + 1.35), q2 = M(a * p.m + 3.55, y + 0.5); x.fillStyle = luz(C, 0.96); x.strokeStyle = luz(C, 0.6); x.lineWidth = 1; if (dia && y > al[0] + 0.1) break; x.globalAlpha = dia ? 0.35 : 1; x.beginPath(); x.rect(q1[0], q1[1], q2[0] - q1[0], q2[1] - q1[1]); x.fill(); x.globalAlpha = 1; x.stroke(); if (!dia) { x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(q1[0] + 1, q1[1] + (q2[1] - q1[1]) * 0.18, q2[0] - q1[0] - 2, (q2[1] - q1[1]) * 0.2); } } }
      if (s[0] === 'x') for (a = -1; a <= n; a++) for (var ry = 0; ry < (dia ? 5 : 14); ry += s[2]) s[1].forEach(function (z) { var cx = a * p.m + z[0], y1 = (ry + z[1]) * h1; if (dia) { x.strokeStyle = '#8450E8'; trazo([[cx - 0.4, y1 + 0.05], [cx + 0.4, y1 + 0.85]], 2.4); trazo([[cx - 0.4, y1 + 0.85], [cx + 0.4, y1 + 0.05]], 2.4); return; } hebra([[cx - 0.42, y1 + 0.02], [cx + 0.42, y1 + 0.86]], 0.26, C, 0.95); hebra([[cx + 0.42, y1 + 0.02], [cx - 0.42, y1 + 0.86]], 0.26, C, 1.02); });
      if (s[0] === 'cad') for (a = -1; a < cols + 1; a++) { if (dia) { x.strokeStyle = '#8450E8'; ov(a, (s[1] + 0.5) * h1); } else eslabon([a - 0.5, (s[1] + 0.5) * h1], [a + 0.72, (s[1] + 0.5) * h1], C, 1); }
      if (s[0] === 'hil') for (a = -1; a <= n; a++) { var l2 = [[a * p.m + 0.4, (s[1] + 0.5) * h1], [a * p.m + 2.5, (s[1] + 0.5) * h1]]; if (dia) { x.strokeStyle = '#8450E8'; trazo(l2, 2.6); } else hebra(l2, 0.28, C, 1); }
    });
  }
  // Muestra en filas para abrirla como diseño 3D: 13 cadenas y vueltas de 12
  function muestra(p) {
    if ((!p.v && !p.mu) || /^(mpa|pa|pad|pat|franjas|arena|olas)$/.test(p.id)) return ''; /* en el 3D los puntos altos se dibujan igual que el pb: la muestra no enseñaría nada */ var f = p.mu || (/^12 pb$/.test(p.v) ? ['12 pb', '12 pb', '12 pb', '12 pb', '12 pb', '12 pb'] : /^el|^canasta/.test(p.id) ? null : ['12 pb', '12 pb', p.v, '12 pb', p.v, '12 pb', p.v, '12 pb']);
    if (p.orilla) f = ['12 pb', '12 pb', '12 pb', '12 pb', p.v];
    if (p.id === 'hebra') f = ['12 pb', '12 pb', 'en HT: 12 pb', 'en HD: 12 pb', 'en HT: 12 pb', 'en HD: 12 pb']; // por el revés la hebra se cambia, para que la rayita quede siempre al frente
    if (p.id === 'elastico') f = ['12 pa', p.v, p.v, p.v, p.v];
    if (p.id === 'canasta') f = ['12 pa', '(3 pa en RD, 3 pa en RT) ×2', '(3 pa en RD, 3 pa en RT) ×2', '(3 pa en RT, 3 pa en RD) ×2', '(3 pa en RT, 3 pa en RD) ×2'];
    if (p.sin3d) return '';
    return f.map(function (x, i) { return 'F' + (i + 1) + ': ' + (i ? '' : '13 cad; ') + x; }).join('\n');
  }
  var api = { lista: L, porId: function (id) { return L.filter(function (p) { return p.id === id; })[0]; }, grupos: grupos, texto: texto, base: base, dibujar: dibujar, revisar: revisar, muestra: muestra };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.LRPuntos = api;
})(this);
