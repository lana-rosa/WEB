// Prueba de «Mis diseños» con las miniaturas aparte (lists/minis). Uso: node probar_biblioteca.js [pc|cel] [biblioteca.json] [carpeta de la página]
// biblioteca.json (opcional): { id: datos del documento con su «mini» adentro }. Sin él se inventan 60 diseños.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const cel = process.argv[2] === 'cel', DIR = process.argv[4] || __dirname, U = 'data/users/u1', M = U + '/lists/minis';
const MINI = 'data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==';
const viejos = process.argv[3] && process.argv[3] !== '-' ? JSON.parse(fs.readFileSync(process.argv[3])) : Object.fromEntries(Array.from({ length: 60 }, (_, i) => ['d-p' + i, { titulo: 'Diseño ' + i, nota: '', mini: MINI, actualizado: 1700000000000 + i * 1000, dice: '1 pieza', datos: JSON.stringify({ muestra: { pb4: 10, v4: 10 }, linea: 'Miratex|Hilo Macramé', activa: 0, progreso: {}, modo: 'libre', piezas: [{ id: 'a' + i, nombre: 'Bola', forma: 'bola', ancho: 5, alto: 5, color: 'blanco', cantidad: 1, papel: 'cabeza', cerrada: true, franjas: [], manchas: [] }] }) }]));
const vivo = v => v.datos && !v.borrado, VIVOS = Object.keys(viejos).filter(k => vivo(viejos[k])), CON = VIVOS.filter(k => viejos[k].mini);
const viejaNube = () => Object.fromEntries(Object.entries(viejos).map(([k, v]) => [U + '/' + k, v]));
function nuevaNube() { const n = {}; Object.entries(viejos).forEach(([k, v]) => { const x = { ...v }, V = v.miniV || v.actualizado || 1; delete x.mini; if (v.mini) { x.miniV = V; n[M + '/' + k] = { m: v.mini, v: V }; } n[U + '/' + k] = x; }); return n; }
let mal = 0; const ver = (t, ok, x) => { if (!ok) mal++; console.log(ok ? 'bien' : 'MAL ', t, x === undefined ? '' : x); };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(DIR, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'Content-Type': { html: 'text/html; charset=utf-8', js: 'text/javascript' }[f.split('.').pop()] || 'application/octet-stream' }); r.end(e ? '' : /index\.html$/.test(f) && !/^<!doctype/i.test(b.toString().slice(0, 20)) ? '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">' + b : b); }); }).listen(0);
  const url = `http://localhost:${srv.address().port}/`, b = await chromium.launch(), D = {};
  // un aparato = un contexto; la nube vive aquí y la comparten todos
  async function aparato(nube, o = {}) {
    const c = await b.newContext({ viewport: cel ? { width: 390, height: 844 } : { width: 1280, height: 900 }, reducedMotion: 'reduce' }), L = { trae: 0, uno: 0, escribe: [] };
    await c.route(/fonts\.g/, r => r.abort());
    await c.exposeFunction('__lee', p => { L.uno++; return nube[p] || null; }); await c.exposeFunction('__todos', (p, cual) => { if (cual) L.trae++; return Object.keys(nube).filter(k => k.startsWith(p + '/') && !k.slice(p.length + 1).includes('/')).map(k => [k.slice(p.length + 1), nube[k]]); });
    await c.exposeFunction('__pon', (p, v) => { L.escribe.push(p); nube[p] = v; });
    await c.addInitScript(({ local, sinBase, sinCuenta }) => {
      if (local && !localStorage.getItem('lrBiblioteca')) localStorage.setItem('lrBiblioteca', JSON.stringify(local));
      if (sinBase) Object.defineProperty(window, 'indexedDB', { value: { open() { throw Error('no hay'); } } });
      const s = (id, v) => ({ id, exists: !!v, data: () => v }), col = p => ({ doc: id => ({ get: async () => s(id, await window.__lee(p + '/' + id)), set: v => window.__pon(p + '/' + id, JSON.parse(JSON.stringify(v))) }), get: async () => ({ docs: (await window.__todos(p, true)).map(x => s(...x)) }), onSnapshot: f => { window.__todos(p, false).then(l => f({ metadata: {}, docs: l.map(x => s(...x)) })); } });
      if (!sinCuenta) window.claude = { use: async n => n === 'db' ? { collection: col } : n === 'user' ? { id: async () => 'u1' } : null };
    }, o);
    const p = await c.newPage(); p.setDefaultTimeout(15000); p.on('pageerror', e => ver('error en la página', false, e.message)); await p.goto(url); await listo(p); return { c, p, L };
  }
  const listo = p => p.waitForFunction(() => document.querySelectorAll('#tarjetas .tarj').length && !document.querySelector('#tarjetas .tarj:not(:has(img)) .mini:empty'), null, { timeout: 15000 }).then(() => p.waitForTimeout(1500));
  const fotos = p => p.locator('#tarjetas .tarj .mini img').count(), local = p => p.evaluate(() => JSON.parse(localStorage.getItem('lrBiblioteca')));
  const iguales = (n, menos = []) => VIVOS.filter(k => !menos.includes(k)).every(k => { const { mini, miniV, ...a } = viejos[k], { mini: _, miniV: __, ...z } = n[U + '/' + k] || {}; return JSON.stringify(a) === JSON.stringify(z) || Object.keys(a).every(x => JSON.stringify(a[x]) === JSON.stringify(z[x])); });
  const casos = {
    async 'su computador, con lo guardado como antes'() {
      const n = nuevaNube(), { c, p, L } = await aparato(n, { local: viejos }), l = await local(p);
      ver('salen todos con foto', await fotos(p) === CON.length, `${await fotos(p)} de ${VIVOS.length}`); ver('no baja ni sube nada', !L.trae && !L.uno && !L.escribe.length, JSON.stringify({ ...L, escribe: L.escribe.length }));
      ver('la copia de este aparato ya no lleva fotos', !JSON.stringify(l).includes('data:image')); console.log('     peso en este aparato', JSON.stringify(viejos).length, 'pasa a', JSON.stringify(l).length);
      ver('sin desborde', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); if (process.env.FOTO) await p.screenshot({ path: `${process.env.FOTO}-${cel ? 'cel' : 'pc'}.png` });
      await p.reload(); await listo(p); ver('al volver a abrir siguen todas', await fotos(p) === CON.length && !L.trae && !L.uno); await c.close();
    },
    async 'aparato nuevo y cambios entre dos'() {
      const n = nuevaNube(), A = await aparato(n), B = await aparato(n); ver('aparato nuevo: todas las fotos en una sola consulta', await fotos(A.p) === CON.length && A.L.trae === 1 && !A.L.uno, A.L.trae);
      const k = CON[0]; await A.p.locator(`#tarjetas .tarj[data-k="${k}"] .abre`).click(); await A.p.waitForTimeout(2500); await A.p.locator('#titulo').fill('Cambiado en A'); await A.p.locator('#titulo').press('Enter'); await A.p.waitForTimeout(3500); await A.p.locator('#ir-casa').click(); await A.p.waitForTimeout(3000);
      const d = n[U + '/' + k], m = n[M + '/' + k]; ver('el cambio llegó a la cuenta, sin foto adentro', d.titulo === 'Cambiado en A' && !('mini' in d)); ver('su foto nueva va aparte', m.v === d.miniV && m.m.length > 1000 && m.v > (viejos[k].miniV || viejos[k].actualizado), m.m.length);
      ver('la foto se sube antes que su diseño', A.L.escribe.indexOf(M + '/' + k) < A.L.escribe.lastIndexOf(U + '/' + k)); ver('solo se escribió ese diseño', A.L.escribe.every(x => x.endsWith('/' + k)), A.L.escribe.length); ver('los demás, iguales', iguales(n, [k]));
      await B.p.reload(); await listo(B.p); ver('el otro aparato ve el nombre y la foto nuevos', await B.p.locator(`#tarjetas .tarj[data-k="${k}"] b`).textContent() === 'Cambiado en A' && await B.p.locator(`#tarjetas .tarj[data-k="${k}"] img`).getAttribute('src') === m.m && B.L.uno === 1, B.L.uno);
      const j = CON[1], antes = await B.p.locator('#tarjetas .tarj').count(); await B.p.locator(`[data-mas="${j}"]`).click(); await B.p.locator(`[data-copia="${j}"]`).click(); await B.p.waitForTimeout(3000);
      const nueva = Object.keys(n).find(x => x.startsWith(U + '/d-') && / \(copia\)$/.test(n[x].titulo) && !viejos[x.slice(U.length + 1)]); ver('la copia lleva su foto', !!nueva && !!n[M + nueva.slice(U.length)] && await B.p.locator('#tarjetas .tarj').count() === antes + 1 && await fotos(B.p) === CON.length + 1);
      await B.p.locator(`[data-mas="${j}"]`).click(); await B.p.locator(`[data-fuera="${j}"]`).click(); await B.p.waitForTimeout(300); const sin = await B.p.locator('#tarjetas .tarj').count(); await B.p.locator('#aviso button').click(); await B.p.waitForTimeout(3000);
      ver('borrar y arrepentirse devuelve diseño y foto', sin === antes && await B.p.locator(`#tarjetas .tarj[data-k="${j}"] img`).count() === 1 && n[U + '/' + j].datos === viejos[j].datos); await A.c.close(); await B.c.close();
    },
    async 'sin pasar todavía, sin base en el aparato y sin cuenta'() {
      const n = viejaNube(), A = await aparato(n); ver('cuenta como antes: salen igual', await fotos(A.p) === CON.length && !A.L.escribe.length && iguales(n)); await A.c.close();
      const s = nuevaNube(), B = await aparato(s, { local: viejos, sinBase: true }); ver('sin IndexedDB: salen y no se pierden', await fotos(B.p) === CON.length && JSON.stringify(await local(B.p)).includes('data:image')); await B.p.reload(); await listo(B.p); ver('  y al volver a abrir', await fotos(B.p) === CON.length && !B.L.trae); await B.c.close();
      const C = await aparato({}, { local: viejos, sinCuenta: true }); await C.p.reload(); await listo(C.p); ver('sin cuenta: siguen en el aparato', await fotos(C.p) === CON.length); await C.c.close();
    }
  };
  await Promise.all(Object.entries(casos).map(async ([t, f]) => { try { await f(); } catch (e) { ver(t, false, e.message.slice(0, 300)); } }));
  console.log(cel ? 'cel' : 'pc', mal ? mal + ' MAL' : 'todo bien'); await b.close(); srv.close(); process.exit(mal ? 1 : 0);
})();
