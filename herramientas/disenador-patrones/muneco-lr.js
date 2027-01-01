/* Muñecas de «Tu amigurumi en 3D»: escoge una plantilla (patrón propio sobre el cuerpo base) y un cabello, y arma el 3D desde esas cuentas.
   Las plantillas salen solas de plantillas-lr.js; aquí solo se suman las tres ropas del cuerpo base y la cabezona.
   MODELOS: hombres y mujeres en 10, 13, 15 y 20 cm, con la misma forma que PLANTILLAS y además gen ('h' o 'm').
   PLANTILLAS: [{ id, t, tam, pelo, colorPelo, sin, zonas: [[clave, nombre, hilo de inicio]] }]   PELOS: { clave: nombre }
   piezas({ plantilla, peinado, alto, pelo, zonas: { clave: id de hilo } }, hex) -> piezas para LRVisor3D / LRHilo3D. hex(id) da el color.
   Navegador: window.LRMuneco; node: module.exports. */
(function (raiz) {
  'use strict';
  var nodo = typeof module !== 'undefined' && module.exports;
  var X = nodo ? require('./escrito.js') : raiz.LREscrito, M = nodo ? require('./motor.js') : raiz.LRMotor, V3 = nodo ? require('./visor3d.js') : raiz.LRVisor3D;
  var PE = nodo ? require('./persona-lr.js') : raiz.LRPersona, C3 = nodo ? require('./cuerpo3d.js') : raiz.LRCuerpo3D, CU = nodo ? require('./cuerpo-lr.js') : raiz.LRCuerpo, PL = nodo ? require('./plantillas-lr.js') : raiz.LRPlantillasLR, CB = nodo ? require('./propios/base-cabezona/cabezona.js') : raiz.LRCabezona;
  var MUESTRA = { pb4: 10, v4: 10 };
  var PLANTILLAS = [
    { id: 'vestido', t: 'Vestido', pelo: 'melena', camisa: 'Vestido' }, { id: 'pantalon', t: 'Blusa y pantalón', pelo: 'corto', abajo: 'Pantalón' }, { id: 'falda', t: 'Blusa y falda', pelo: 'largo', abajo: 'Falda' }
  ].map(function (c) {
    return { id: c.id, t: c.t, ropa: c.id, tam: [13, 15, 20], pelo: c.pelo, colorPelo: 'café', sin: [], zonas: [['piel', 'Piel', 'piel claro'], ['camisa', c.camisa || 'Blusa', 'rosa']].concat(c.abajo ? [['abajo', c.abajo, 'azul índigo']] : [], [['zapatos', 'Zapatos', 'blanco']]) };
  }).concat(Object.keys(PL.LISTA).map(function (k) {
    var d = PL.LISTA[k]; return { id: k, t: d.t, tam: [15], pelo: d.arma.pelo, colorPelo: d.h[1], sin: d.arma.sin, zonas: [['piel', 'Piel', d.h[0]]].concat(Object.keys(d.arma.zonas).map(function (n) { return [n, d.arma.zonas[n], n]; })) };
  }), [{ id: 'cabezona', t: 'Cabezona', tam: [11], pelo: 'monitos', colorPelo: 'café', sin: [], zonas: [['piel', 'Piel', 'piel claro'], ['vestido', 'Vestido', 'fucsia oscuro'], ['medias', 'Medias', 'blanco'], ['zapatos', 'Zapatos', 'lila']] }]);
  // Hombres y mujeres con cuentas propias en 10, 13, 15 y 20 cm (persona-lr.js). gen: cara de hombre o de mujer; la barba es una zona más de la cabeza
  var RECOGIDOS = ['mono', 'monitos', 'coletas', 'trenza', 'trenzas'];
  var MODELOS = [
    ['m', 'vestido', 'Vestido', 'melena', 'café', { camisa: ['Vestido', 'rosa'] }, 'blanco'], ['m', 'falda', 'Blusa y falda', 'largo', 'café caramelo', { camisa: ['Blusa', 'blanco'], abajo: ['Falda', 'fucsia oscuro'] }, 'negro'],
    ['m', 'pantalon', 'Blusa y pantalón', 'cola', 'negro', { camisa: ['Blusa', 'lila'], abajo: ['Pantalón', 'azul índigo'] }, 'blanco'], ['m', 'abrigo', 'Abrigo largo', 'lado', 'café', { camisa: ['Blusa', 'blanco'], abajo: ['Pantalón', 'gris claro'], abrigo: ['Abrigo', 'rosa antiguo'] }, 'café'],
    ['m', 'largo', 'Vestido largo', 'mono', 'café', { camisa: ['Vestido', 'blanco'], lazo: ['Lazo', 'rosa'] }, 'blanco'],
    ['h', 'pantalon', 'Camiseta y pantalón', 'corto', 'negro', { camisa: ['Camiseta', 'turquesa azulado'], abajo: ['Pantalón', 'azul índigo'] }, 'blanco'], ['h', 'camisa', 'Camisa de botones', 'corto', 'café', { camisa: ['Camisa', 'celeste claro'], abajo: ['Pantalón', 'camel'] }, 'café'],
    ['h', 'bermuda', 'Camiseta y pantaloneta', 'corto', 'café caramelo', { camisa: ['Camiseta', 'amarillo'], abajo: ['Pantaloneta', 'verde oscuro'] }, 'blanco'], ['h', 'saco', 'Chaqueta', 'corto', 'negro', { camisa: ['Camiseta', 'blanco'], abajo: ['Pantalón', 'gris claro'], abrigo: ['Chaqueta', 'azul índigo'] }, 'café'],
    ['h', 'traje', 'Traje con corbatín', 'corto', 'café', { camisa: ['Camisa', 'blanco'], abajo: ['Pantalón', 'negro'], abrigo: ['Saco', 'negro'], lazo: ['Corbatín', 'vino rojizo'] }, 'negro']
  ].map(function (c) {
    return { id: c[0] + '-' + c[1], gen: c[0], t: c[2], ropa: c[1], tam: [10, 13, 15, 20], pelo: c[3], colorPelo: c[4], sin: c[0] === 'h' ? RECOGIDOS : [], zonas: [['piel', 'Piel', 'piel claro']].concat(Object.keys(c[5]).map(function (z) { return [z].concat(c[5][z]); }), [['zapatos', 'Zapatos', c[6]]], c[0] === 'h' ? [['barba', 'Barba', 'piel claro']] : []) };
  });
  function busca(id) { return PLANTILLAS.concat(MODELOS).filter(function (p) { return p.id === id; })[0]; }
  // ojos, cejas, pestañas, nariz, rubor y gafas de la muñeca (igual que caraDe del diseñador, solo los tipos que usan estas plantillas)
  var NARIZ = [[0.16, 0.2, 0.27, 0], [0.29, 0.31, 0.27, 0], [0.42, 0.33, 0.27, 0], [0.55, 0.22, 0.27, 0], [0.24, 0.13, 0.27, 0.12], [0.36, 0.21, 0.27, 0.17], [0.47, 0.14, 0.27, 0.12]]; // puntadas de la naricita: [alto, medio ancho, grueso, relleno]; igual en caraDe del diseñador
  function cara(c, res, hex) {
    var n = (res.vueltas[Math.round(c.v) - 1] || { n: 1 }).n, d = [], v = c.v, s = c.sep / 2 / n, mm = c.mm, h = mm / 10 / (4 / MUESTRA.v4), an = mm / 10 / (4 / MUESTRA.pb4) / n, el = c.tipo === 'muneco';
    var b = function (puntos, w, color, sale) { d.push(Object.assign({ tipo: 'boca', puntos: puntos, w: w, color: color }, sale ? { sale: sale } : {})); };
    [-1, 1].forEach(function (k) {
      var x = function (z) { return 0.5 + k * (s + z * an); };
      d.push({ tipo: 'ojo', v: v, t: x(0), mm: mm, hundido: true });
      if (!el && c.carita) d.push.apply(d, C3.pestanas(v, h, x)); else if (!el) b([[v - h * 0.45, x(-0.35)], [v - h * 0.62, x(0.1)], [v - h * 0.42, x(0.55)], [v - h * 0.5, x(0.95)]], 0.11, '#1d1a1c', 0.12);
      if (!c.carita) b([[v + h * 0.35, x(0.45)], [v + h * 0.1, x(0.66)], [v - h * 0.25, x(0.66)]], 0.09, '#ffffff', 0.1);
      if (c.carita) d.push(C3.ceja(v, h, x, mm)); else b([[v - h * 1.35, x(-0.3)], [v - h * 1.6, x(0.15)], [v - h * 1.4, x(0.7)]], el ? 0.15 : 0.09, el ? '#3b2618' : '#7a4a2c');
      if (c.carita) { if (!c.carita.quita) d.push({ tipo: 'rubor', v: c.carita.v, t: 0.5 + k * c.carita.t, r: mm / 20 * (c.carita.suave ? 1 : 1.35), color: c.carita.suave ? '#EE8C9B' : '#EA7488' }); }
      else d.push({ tipo: 'rubor', v: v + h * 1.25, t: x(0.75), r: mm / 20 * 1.15, color: '#F2A0A8' });
    });
    if (c.carita) NARIZ.forEach(function (q) { d.push({ tipo: 'boca', puntos: [-1, -0.5, 0, 0.5, 1].map(function (u) { return [v + h * q[0], 0.5 + u * q[1] * an]; }), w: q[2] * mm / 9, color: 'tejido', encima: q[3] * mm / 9 }); });
    if (c.carita && c.carita.bigote) d.push.apply(d, C3.bigote(v, h, an, mm, hex(c.carita.bigote)));
    if (c.carita && c.carita.sinBoca) return d;
    if (c.carita) b([[v + h * 0.78, 0.5 - 0.72 * an], [v + h * 1.06, 0.5 - 0.42 * an], [v + h * 1.16, 0.5], [v + h * 1.06, 0.5 + 0.42 * an], [v + h * 0.78, 0.5 + 0.72 * an]], 0.15, '#c8585a');
    else b([[v + h * 0.95, 0.5 - 0.45 * an], [v + h * 1.02, 0.5], [v + h * 0.95, 0.5 + 0.45 * an]], 0.16, '#f0a08c');
    if (c.gafas) {
      var R = Math.min(1.15, s / an * 0.86), g = function (p, w) { b(p, w || 0.24, c.gafas, 0.34); };
      [-1, 1].forEach(function (k) { var x = function (z) { return 0.5 + k * (s + z * an); }; for (var i = 0; i < 8; i++) g([0, 0.5, 1].map(function (u) { var a = (i + u) / 8 * 2 * Math.PI; return [v - h * 1.05 * Math.sin(a), x(R * Math.cos(a))]; })); g([[v - h * 0.35, x(R * 0.95)], [v - h * 0.4, x(R + 0.6)]], 0.2); });
      g([[v - h * 0.3, 0.5 - s + R * an * 0.95], [v - h * 0.42, 0.5], [v - h * 0.3, 0.5 + s - R * an * 0.95]], 0.2);
    }
    return d;
  }
  // piezas escritas (persona-lr.js o plantillas-lr.js) -> piezas con geometría para el visor
  function geometria(r, hex) {
    return r.piezas.map(function (p) {
      var cach = p.papel === 'cabeza' && p.cara && p.cara.carita;
      var w = r.escritas[p.id], vs = w.filas.map(function (f) {
        var ops = [], col = []; f.o.split(',').forEach(function (x) { var a = x.split(' '); for (var i = 0; i < +a[0]; i++) ops.push(a[1]); }); JSON.parse(f.c).forEach(function (a) { for (var i = 0; i < a[0]; i++) col.push(a[1]); });
        return { ops: ops, col: col, cad: f.k, resto: f.r };
      }), res = M.desdeVueltas({ nombre: p.nombre, plana: w.plana, filas: false, tiras: 0, cerrada: false, vueltas: vs }, MUESTRA);
      return { nombre: p.nombre, letra: 'V', vueltas: res.vueltas.length, key: p.id, cantidad: p.cantidad, escrita: true, w: res.anchoPunto, h: res.altoVuelta, altos: res.vueltas.map(function (v) { return v.alto || 1; }), ovalo: res.resumen.ovalo || 0, mechones: p.mechones || '', cara: p.cara, bordado: p.bordado || '', bordadoColor: p.bordadoColor, papel: p.papel, ajuste: r.ajustes[p.id],
        geo: (cach ? function (g) { return C3.abomba(g, cach, p.cara.mm); } : function (g) { return g; })(V3.cuadritos(res, hex, p.cara && p.papel === 'cabeza' ? cara(p.cara, res, hex) : undefined, /^orejas/.test(p.papel) ? 'suelta' : 'relleno')) };
    });
  }
  function piezas(o, hex) {
    var pl = busca(o.plantilla) || PLANTILLAS[0], pelo = PE.PELOS[o.peinado] && pl.sin.indexOf(o.peinado) < 0 ? o.peinado : pl.pelo, z = o.zonas;
    var persona = function (ropa, alto) { return PE.crear({ pelo: pelo, ropa: ropa, alto: alto, gen: pl.gen, barba: !!z.barba, hilos: { piel: z.piel, pelo: o.pelo, camisa: z.camisa || z.piel, abajo: z.abajo || z.piel, zapatos: z.zapatos || z.piel, abrigo: z.abrigo || z.piel, lazo: z.lazo || z.piel, barba: z.barba } }, X); };
    if (pl.ropa) return geometria(persona(pl.ropa, o.alto), hex);
    if (pl.id !== 'cabezona') { var cambios = {}; pl.zonas.forEach(function (x) { cambios[x[2]] = z[x[0]]; }); return geometria(PL.crear(pl.id, X, function (n) { return n; }, { pelo: pelo, hiloPelo: o.pelo, cambios: cambios }), hex); }
    var L = CB.armar({ PIEL: hex(z.piel), VESTIDO: hex(z.vestido), MEDIAS: hex(z.medias), ZAPATOS: hex(z.zapatos), CABELLO: hex(o.pelo) }).lista;
    if (pelo !== 'monitos') { // la peluca de 13 cm le sirve: las dos cabezas tienen 48 puntos y 8 vueltas derechas
      var g = geometria(persona('pantalon', 13), hex), cab = g[0].key, deP = {}; g.forEach(function (p) { if (/^(peluca|chongo|orejas-lados)$/.test(p.papel)) deP[p.key] = true; });
      var A = V3.armar(g), alto = function (l) { return l.reduce(function (m, f) { return f.p.reduce(function (a, q) { return Math.max(a, q[1]); }, m); }, -1e9); };
      var piel = L.filter(function (f) { return !f.pelo; }), dy = alto(piel.filter(function (f) { return !f.tipo; })) - alto(A.filter(function (f) { return f.key === cab; }));
      L = piel.concat(A.filter(function (f) { return deP[f.key]; }).map(function (f) { return Object.assign({}, f, { p: f.p.map(function (q) { return [q[0], Math.max(0.1, q[1] + dy), q[2]]; }) }); }));
    }
    return [{ key: 'cabezona', papel: 'armada', caras: L }];
  }
  // El juego de vestir: cuerpo base con piel, cabello, ropa y zapatos a gusto. o: { gen, peinado, arriba, abajo, abrigo, gorro (si, pescador o sombrero), gafas (redondas o cuadradas), alto, barba, hilos: { piel, pelo, arriba, abajo, zapatos, interior, abrigo, gorro, cinta, gafas } }
  function vestir(o, hex) {
    var b = { gen: o.gen, pelo: o.peinado, arriba: o.arriba, abajo: o.abajo, alto: o.alto, barba: o.barba, boca: o.boca, hilos: o.hilos };
    if (!o.abrigo && !o.gorro && !o.gafas) return geometria(CU.crear(b, X), hex);
    b.abrigo = o.abrigo; b.gorro = o.gorro; b.gafas = o.gafas; return geometria((nodo ? require('./bases.js') : raiz.LRBases).persona(b, MUESTRA, X), hex); // abrigo, gorro o sombrero y gafas: prendas sueltas de bases.js
  }
  var api = { CUERPO: CU, vestir: vestir, PLANTILLAS: PLANTILLAS, MODELOS: MODELOS, PELOS: PE.PELOS, busca: busca, piezas: piezas };
  if (nodo) module.exports = api; else raiz.LRMuneco = api;
})(typeof window !== 'undefined' ? window : globalThis);
