// Texturas por zona (texturas.js) sin pantalla: en cuerpos base, animales, figuras y piezas en filas, cada textura en cada zona.
// Revisa que no cambien ni los puntos de cada vuelta ni los colores, y que lo escrito se vuelva a leer igual. Uso: node probar_texturas.js [DICE=1 muestra ejemplos]
const M = require('./motor.js'), X = require('./escrito.js'), B = require('./bases.js'), PL = require('./plantilla.js').perritoSentado ? require('./plantilla.js') : (require('./plantilla.js'), global.LRPlantillas || {}), TX = require('./texturas.js');
let mal = 0, van = 0, con = 0; const falla = (...a) => { mal++; if (mal < 15) console.log('FALLA', ...a); };
const abre = f => { const ops = [], col = []; f.o.split(',').forEach(x => { const [n, o] = x.split(' '); for (let i = 0; i < +n; i++) ops.push(o); }); JSON.parse(f.c).forEach(([n, id]) => { for (let i = 0; i < n; i++) col.push(id); }); return { ops, col, cad: f.k, resto: f.r }; };
const m = { pb4: 10, v4: 10 }, L = [], mapa = r => Object.fromEntries([...new Set(r.vueltas.flatMap(v => v.col))].map(c => [c, c]));
const mete = (de, nombre, papel, res, detalles) => L.push({ de, key: nombre, nombre, papel, res, mapa: mapa(res), detalles });
for (const gen of ['m', 'h']) for (const alto of [10, 13, 15, 20]) {
  const r = B.persona({ gen, pelo: gen === 'h' ? 'clasico' : 'monitos', arriba: gen === 'h' ? 'camiseta' : 'larga', abajo: gen === 'h' ? 'pantalon' : 'falda', abrigo: 'chaqueta', cuello: 'bufanda', alto, hilos: { piel: 'BEIGE', pelo: 'CAFE', arriba: 'ROSA', abajo: 'AZUL', zapatos: 'NEGRO', abrigo: 'LILA', cuello: 'ROJO', gorro: 'ROJO', lazo: 'ROJO' } }, m, X);
  r.piezas.forEach(p => { const e = r.escritas[p.id]; if (!e || !e.filas.length) return; const res = M.desdeVueltas({ nombre: p.nombre, vueltas: e.filas.map(abre), filas: e.ida, plana: e.plana }, m), c = p.cara; mete(gen + alto, p.nombre, p.papel, res, c && [{ tipo: 'ojo', v: c.v, t: 0.42, mm: 9 }, { tipo: 'ojo', v: c.v, t: 0.58, mm: 9 }]); });
}
for (const especie of ['perro', 'gato', 'conejo', 'oso']) PL.perritoSentado(Object.assign({ alto: 15, base: 'ROSA', dos: 'NEGRO', lomo: true, orejasColor: 'dos' }, PL.ESPECIES[especie], { especie }), m).piezas.forEach(p => mete(especie, p.nombre, p.papel, p.res, p.detalles));
Object.keys(M.FORMAS).forEach(forma => mete('figura', forma, 'otra', M.generar({ nombre: forma, forma, ancho: 6, alto: 7, ancho2: 3, color: 'ROSA' }, m)));
mete('filas', 'Tapete', 'otra', M.desdeVueltas({ nombre: 'Tapete', filas: true, vueltas: X.leerPatron('F1: 13 cad; 12 pb\nF2 a F12: 12 pb', 'ROSA', c => c, true) }, m));
for (const it of L) {
  const zs = TX.zonas(it, c => c.toLowerCase()), t0 = JSON.stringify(it.res.vueltas); if (TX.aplica(it, {}).it !== it) falla('sin textura cambia', it.nombre);
  for (const z of zs) for (const k of Object.keys(TX.PUNTOS)) {
    van++; const a = TX.aplica(it, { [z.k]: k }), r = a.it.res, q = [it.de, it.nombre, z.t, k].join(' · '); if (JSON.stringify(it.res.vueltas) !== t0) falla('tocó el original', q); if (a.n[z.k]) con++;
    r.vueltas.forEach((v, i) => { const o = it.res.vueltas[i]; if (v.n !== o.n || v.ops.length !== o.ops.length || v.col.join() !== o.col.join() || v.ops.reduce((s, x) => s + M.sale(x), 0) !== o.ops.reduce((s, x) => s + M.sale(x), 0)) falla('cuenta', q, v.texto); if (!v.tex && v.texto !== o.texto) falla('cambió un texto sin textura', q, v.texto, o.texto); });
    if (!a.n[z.k]) continue; if (!r.vueltas.some(v => M.marcas(v))) falla('no llega al 3D', q);
    let prev = null; r.vueltas.forEach((v, i) => { // se lee otra vez lo escrito
      if (v.tex && !v.cad) try { const f = X.leerVuelta(v.tramos.map(b => (b.color ? b.color + ' ' : '') + b.texto).join(' · '), prev, 'ROSA', c => c.toUpperCase(), it.res.resumen.filas), h = l => (l.heb || l.ops.map(() => '')).join(); if (f.ops.join() !== v.ops.join() || h(f) !== h(v) || f.col.join() !== v.col.join()) falla('no se lee igual', q, v.texto); } catch (e) { falla('no se pudo leer', q, v.texto, e.message); }
      prev = v.n + (v.resto || 0); });
  }
}
// dos zonas a la vez: gana la pequeña
const cu = L.find(x => x.papel === 'cuerpo' && x.de === 'gato'), dos = TX.aplica(cu, { toda: 'rayas', frente: 'pinas' }); if (!dos.n.toda || !dos.n.frente || !dos.it.res.vueltas.some(v => v.ops.some((o, i) => o === 'pina5' && !(v.heb && v.heb[i])))) falla('dos zonas');
if (process.env.DICE) { for (const [it, z] of [[cu, 'frente'], [cu, 'toda'], [L.find(x => x.nombre === 'Oreja'), 'toda'], [L.find(x => x.de === 'm15' && x.papel === 'cuerpo'), 'c:ROSA'], [L.find(x => x.de === 'filas'), 'toda']]) for (const k of ['pinas', 'oveja', 'canale', 'canasta', 'rayas']) { const a = TX.aplica(it, { [z]: k }); console.log('\n' + it.de, it.nombre, z, k, JSON.stringify(a.n)); a.it.res.vueltas.filter(v => v.tex).slice(0, 7).forEach(v => console.log('  ' + v.texto)); } console.log(TX.dice([cu], { [cu.key]: { frente: 'pinas' } }, c => c)); }
console.log(`${L.length} piezas, ${van} combinaciones, ${con} con textura.`, mal ? mal + ' fallas' : 'Todo bien'); process.exit(mal ? 1 : 0);
