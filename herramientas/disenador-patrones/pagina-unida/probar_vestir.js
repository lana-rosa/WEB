/* Prueba del cuerpo base para vestir (cuerpo-lr.js) y de lo que la página promete. Uso: node probar_vestir.js
   1) cada vuelta de cada combinación cuadra con la anterior; 2) la página y el patrón usan la misma lista de hilos; 3) la referencia LRV1 se lee. */
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '..'), CU = require(path.join(D, 'cuerpo-lr.js')), MU = require(path.join(D, 'muneco-lr.js')), H = { piel: 'a', pelo: 'b', arriba: 'c', abajo: 'd', zapatos: 'e' };
let n = 0, mal = 0; const falla = t => { mal++; console.log('MAL', t); };
for (const alto of CU.TAM) for (const gen of ['m', 'h']) for (const pelo of ['', ...Object.keys(CU.PELOS[gen])]) for (const arriba of ['', ...Object.keys(CU.ARRIBA[gen])]) for (const abajo of ['', ...Object.keys(CU.ABAJO[gen])]) for (const barba of gen === 'h' ? [false, true] : [false]) {
  const k = [alto, gen, pelo, arriba, abajo, barba].join(' '); n++;
  try { MU.vestir({ gen, peinado: pelo, arriba, abajo, alto, barba, hilos: H }, x => x).forEach(p => { if (!p.geo || !p.geo.q.length || p.geo.q.some(q => q.p.some(v => v.some(z => !isFinite(z))))) falla(k + ' ' + p.papel); }); } catch (e) { falla(k + ': ' + e.message); }
}
const pag = [...fs.readFileSync(path.join(__dirname, 'amigurumi.js'), 'utf8').split('var HILOS = [')[1].split('\n  ];')[0].matchAll(/\['([^']+)', '#/g)].map(m => m[1]);
if (pag.join() !== CU.HILOS.join()) falla('la lista de hilos de la página no es la de cuerpo-lr.js');
const r = CU.leerReferencia('LRV1-h20-copete-camisa-pantalon-barba-1.6.23.24.0'); if (!r || r.gen !== 'h' || r.tam !== '20' || r.barba !== 'si' || r.boca !== 'si' || r.zapatos !== 'blanco') falla('referencia');
for (const [t, barba, boca] of [['0', '', 'si'], ['barba', 'si', 'si'], ['sinboca', '', ''], ['barbasinboca', 'si', '']]) { const q = CU.leerReferencia(`LRV1-h15-ras-0-0-${t}-1.6.23.24.0`), o = { gen: 'h', pelo: q.cabello, alto: 15, barba: q.barba === 'si', boca: q.boca, hilos: H }, a = CU.crear(o, require(path.join(D, 'escrito.js'))); // las de antes llevan boca; las nuevas dicen si no
  if (q.barba !== barba || q.boca !== boca || /Va sin boca/.test(a.armado.join()) !== (boca === '') || /sonrisa/.test(a.armado.join()) !== (boca === 'si')) falla('boca ' + t); }
{ const caras = b => MU.vestir({ gen: 'm', peinado: '', arriba: '', abajo: '', alto: 15, boca: b, hilos: H }, x => x).find(p => p.papel === 'cabeza'), n = x => JSON.stringify(x).split('#c8585a').length - 1; if (!n(caras(undefined)) || n(caras('si')) !== n(caras(undefined)) || n(caras(''))) falla('dibujo de la boca'); }
console.log(n + ' combinaciones' + (mal ? ', ' + mal + ' fallas' : ': todo bien')); process.exitCode = mal ? 1 : 0;
