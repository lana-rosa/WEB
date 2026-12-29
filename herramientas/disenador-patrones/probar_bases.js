// Cuentas de las bases (bases.js): todos los cuerpos, prendas y figuras en cada hilo y tamaño. Uso: node probar_bases.js
const B = require('./bases.js'), C = require('./cuerpo-lr.js'), X = require('./escrito.js'), M = require('./motor.js');
const HILOS = { macrame: { pb4: 10, v4: 10 }, crochet: { pb4: 20, v4: 20 }, chenille: { pb4: 6, v4: 4.5 }, otro: { pb4: 8, v4: 9 }, fino: { pb4: 14, v4: 16 } };
const h = n => n, sale = o => +o.split(' ')[0] * M.sale(o.split(' ')[1]); let n = 0, mal = 0;
const prueba = (t, f) => { n++; try { f(); } catch (e) { mal++; console.log('MAL', t, e.message); } };
const seguidas = r => r.piezas.forEach(p => { const w = r.escritas[p.id]; let a = null; w.filas.forEach((f, i) => { const s = f.o.split(',').reduce((x, o) => x + sale(o), 0); if (JSON.parse(f.c).reduce((x, y) => x + y[0], 0) !== s) throw Error(p.nombre + ' V' + (i + 1)); if (a && s > a * 2 || s < 1) throw Error(p.nombre + ' salta en V' + (i + 1) + ': ' + a + ' a ' + s); a = s; }); });
for (const [k, m] of Object.entries(HILOS)) for (const alto of B.tamanos(m)) {
  const c = B.cuentas(alto, m); prueba(`${k} ${alto} cuello y cadera`, () => { if (c.tor[c.tor.length - 1] !== c.cue || c.tor[0] !== 2 * c.pier[c.pier.length - 1] || c.ca[0] < 1) throw Error(JSON.stringify(c)); });
  for (const g of ['m', 'h']) { prueba(`${k} ${alto} ${g} base`, () => seguidas(B.persona(Object.assign(B.deEntrada(g, h), { alto }), m, X))); for (const p of Object.keys(C.PELOS[g])) prueba(`${k} ${alto} ${p}`, () => seguidas(B.persona(Object.assign(B.deEntrada(g, h), { alto, pelo: p, barba: g === 'h' }), m, X))); }
  for (const p of Object.keys(B.PRENDAS)) { prueba(`${k} ${alto} ${p}`, () => seguidas(B.persona(B.ponerPrenda(Object.assign(B.deEntrada('m', h), { alto }), p, h), m, X))); if (B.PRENDAS[p].suelta) prueba(`${k} ${alto} ${p} sola`, () => { const r = B.prenda(p, Object.assign(B.deEntrada('m', h), { alto }), m, X); if (!r.piezas.length) throw Error('vacía'); seguidas(r); }); }
}
for (const [k, m] of Object.entries(HILOS)) for (const f of Object.keys(B.FIGURAS)) for (const cm of B.TAM_FIG) prueba(`${k} ${f} ${cm}`, () => {
  const r = B.figura(f, cm, m, 'x', X); if (r.escrita) { r.pieza.id = 'a'; seguidas({ piezas: [r.pieza], escritas: { a: r.escrita } }); return; }
  const g = M.generar(r.pieza, m), an = g.resumen.anchoReal; if (cm >= 5 && k !== 'chenille' && Math.abs(an - r.pieza.ancho) > Math.max(1, r.pieza.ancho * 0.2)) throw Error(`ancho ${an.toFixed(1)} y debía ${r.pieza.ancho}`);
});
for (const alto of [13, 15, 20]) prueba('macramé igual a cuerpo-lr ' + alto, () => { const o = { gen: 'm', pelo: 'melena', arriba: 'sisa', abajo: 'corta', alto, hilos: B.deEntrada('m', h).hilos }; if (JSON.stringify(C.crear(o, X).escritas) !== JSON.stringify(B.persona(o, HILOS.macrame, X).escritas)) throw Error('distinto'); });
console.log(mal ? mal + ' MAL de ' + n : 'todo bien: ' + n + ' pruebas'); process.exit(mal ? 1 : 0);
