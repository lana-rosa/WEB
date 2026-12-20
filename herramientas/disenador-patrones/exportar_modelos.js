// Genera /js/arma-muneco/modelos.js para el bloque «Arma tu muñeco» de Personaliza (página pública).
// Lleva SOLO la forma (puntos por vuelta y zona de color de cada punto), sin el texto del patrón,
// para que la página muestre el muñeco en 3D sin regalar las instrucciones de tejido.
// Uso: node herramientas/disenador-patrones/exportar_modelos.js   (copia también visor3d.js, hilo3d.js y vista3d.js)
global.window = global;
require('./motor.js');
const P = require('./plantilla.js'), fs = require('fs'), path = require('path');
const DEST = path.join(__dirname, '..', '..', 'js', 'arma-muneco');
const mac = { pb4: 10, v4: 10 };                                  // muestra de Jennifer en macramé Miratex (10 × 10 en 4 cm)
const rle = col => { const o = []; col.forEach(c => { const u = o[o.length - 1]; if (u && u[0] === c) u[1]++; else o.push([c, 1]); }); return o; };
const pieza = p => ({ parte: p.parte, papel: p.papel, cantidad: p.cantidad, detalles: p.detalles || null,
  r: { aP: +p.res.anchoPunto.toFixed(4), aV: +p.res.altoVuelta.toFixed(4), plana: !!p.res.resumen.plana, cerrada: !!p.res.resumen.cerrada,
    v: p.res.vueltas.map(v => [v.n, rle(v.col)]) } });
const M = {};
const animal = (esp, tipo) => P.perritoSentado(Object.assign({ alto: 20, especie: esp, base: 'base', dos: 'dos' }, P.ESPECIES[esp],
  tipo === 'manchas' ? { cara: true, lomo: true, pintas: true, orejasColor: 'dos', colaColor: 'dos' }
  : tipo === 'dos' ? { cara: false, lomo: false, pintas: false, orejasColor: 'dos', colaColor: 'dos' }
  : { cara: false, lomo: false, pintas: false, orejasColor: 'base', colaColor: 'base' }), mac);
['perro', 'gato', 'oso', 'conejo'].forEach(e => ['uno', 'dos', 'manchas'].forEach(t => { M[e + '-' + t] = animal(e, t).piezas.map(pieza); }));
['corto', 'largo'].forEach(pe => ['pantalon', 'falda', 'vestido'].forEach(ro => {
  M['persona-' + pe + '-' + ro] = P.personaDePie({ alto: 20, piel: 'piel', pelo: 'pelo', camisa: 'camisa', abajo: 'abajo', zapatos: 'zapatos', peinado: pe, manga: 'corta', ropa: ro }, mac).piezas.map(pieza);
}));
M['dino'] = P.dinosaurioDePie({ alto: 30, principal: 'principal', panza: 'panza', borde: 'borde', cresta: 'cresta', blanco: 'blanco' }, { pb4: 6, v4: 4.5 }).piezas.map(pieza);
fs.mkdirSync(DEST, { recursive: true });
fs.writeFileSync(path.join(DEST, 'modelos.js'), '/* Generado por herramientas/disenador-patrones/exportar_modelos.js: no editar a mano. Solo formas, sin patrón. */\nwindow.LRModelos=' + JSON.stringify(M) + ';\n');
['visor3d.js', 'hilo3d.js', 'vista3d.js'].forEach(f => fs.copyFileSync(path.join(__dirname, f), path.join(DEST, f)));
console.log('modelos:', Object.keys(M).length, 'tamaño:', fs.statSync(path.join(DEST, 'modelos.js')).size, 'bytes');
