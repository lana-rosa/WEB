// Prueba del lector de vueltas escritas: node herramientas/disenador-patrones/probar_escrito.js
const fs = require('fs'), path = require('path'), X = require('./escrito.js'), M = require('./motor.js'), PL = require('./plantilla.js'); let fallas = 0;
const ok = (c, m) => { if (!c) { fallas++; console.log('FALLA:', m); } };
const col = n => ({blanco: 'BLANCO', negro: 'NEGRO', rosado: 'ROSADO', 'naranja 150': 'NARANJA 150', 'azul indigo': 'AZUL ÍNDIGO'})[n] || null;
const da = (t, prev, n) => { try { const r = X.leerVuelta(t, prev, 'BLANCO', col); ok(r.n === n, t + ' da ' + r.n + ' y no ' + n); return r; } catch (e) { ok(false, t + ': ' + e.message); } };
const mal = (t, prev, re) => { try { X.leerVuelta(t, prev, 'BLANCO', col); ok(false, 'debía fallar: ' + t); } catch (e) { ok(re.test(e.message), t + ' -> ' + e.message); } };
da('6 pb en anillo mágico', null, 6); da('6 aum', 6, 12); da('6aum', 6, 12); da('(1 pb, 1 aum) x6', 12, 18); da('(1 pb, 1 aum)*6', 12, 18); da('6x(1 pb, 1 aum)', 12, 18);
da('[1 pb, aum] ×6', 12, 18); da('pb', 18, 18); da('pb en cada punto', 18, 18); da('V4 (24): (1 aum, 2 pb) ×6', 18, 24); da('((1 pb, 1 aum) x2, 2 pb) x2', 12, 16); da('aum x6', 6, 12); da('6 puntos bajos', 6, 6); da('(1 pb, 1 aum) 6 veces', 12, 18) ;
let r = da('BLANCO 2 pb · NEGRO 1 pb · 1 aum (negro + blanco) · BLANCO 2 pb', 6, 7); ok(r && r.col.join().replace(/LANCO|EGRO/g, '') === 'B,B,N,N,B,B,B', 'colores');
r = da('azul índigo 6 pb', 6, 6); ok(r && r.col[0] === 'AZUL ÍNDIGO', 'color de dos palabras');
r = da('NARANJA 150 2 pb, blanco 4 pb', 6, 6); ok(r && r.col[0] === 'NARANJA 150', 'color con código');
mal('5 pb', 6, /falta 1 punto/); mal('8 pb', 6, /pasaste por 2/); mal('6 aum', null, /anillo/); mal('(1 pb, 1 aum ×3', 6, /paréntesis/); mal('6', 6, /qué punto/); mal('6 pa', 6, /pb, aum y dism/); mal('verde 6 pb', 6, /No entiendo/); mal('6 aum = 13', 6, /13 puntos/); mal('', 6, /Escribe/); mal('3 pb en el mismo punto', 1, /No entiendo/);
// ida y vuelta: lo que escribe el motor se vuelve a leer igual (formas y plantillas)
const m = {pb4: 10, v4: 10}; let piezas = 0;
const vuelta = (res, nom) => { piezas++; try { const l = X.leerPatron(res.vueltas.map(v => v.texto).join('\n'), 'BLANCO', n => n.toUpperCase());
  const sin = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  res.vueltas.forEach((v, k) => ok(v.ops.join() === l[k].ops.join() && sin(v.col.join()) === l[k].col.join(), nom + ' V' + v.v + ' cambia al leerla'));
  const d = M.desdeVueltas({nombre: nom, vueltas: l, cerrada: res.resumen.cerrada, plana: res.resumen.plana}, m); ok(sin(d.vueltas.map(v => v.texto).join()) === sin(res.vueltas.map(v => v.texto).join()), nom + ': el texto cambia'); } catch (e) { ok(false, nom + ': ' + e.message); } };
Object.keys(M.FORMAS).forEach(f => vuelta(M.generar({forma: f, ancho: 6, alto: 7, ancho2: 3, color: 'BLANCO', manchas: [{color: 'NEGRO', desde: 3, hasta: 9, puntos: 7, centro: 'mitad'}]}, m), f));
['perro', 'gato', 'oso', 'conejo'].forEach(e => PL.animalSentado(Object.assign({alto: 20, base: 'BLANCO', dos: 'NEGRO', cara: true, lomo: true, pintas: true, orejasColor: 'dos', colaColor: 'dos'}, PL.ESPECIES[e], {especie: e}), m).piezas.forEach(p => vuelta(p.res, e + ' ' + p.nombre)));
// el patrón del perrito, pegado como sale en el documento
const dir = path.join(__dirname, 'pedidos/perrito-vaquita'), ult = fs.readdirSync(dir).filter(f => /^perrito-20cm-v3\.\d+/.test(f)).sort((a, b) => +a.match(/v3\.(\d+)/)[1] - +b.match(/v3\.(\d+)/)[1]).pop();
fs.readFileSync(path.join(dir, ult), 'utf8').split('<h2>').slice(1).filter(x => /<th>V1</.test(x)).forEach(x => { piezas++; const nom = x.split('</h2>')[0];
  const t = x.slice(x.indexOf('<table>')).replace(/<\/tr>/g, '\n').replace(/<[^>]+>/g, ' '); try { const l = X.leerPatron(t, 'BLANCO', col); ok(l.length === (x.match(/<th>V/g) || []).length, nom + ': faltan vueltas'); } catch (e) { ok(false, ult + ' ' + nom + ': ' + e.message); } });
console.log(fallas ? fallas + ' fallas' : 'Todo bien (' + piezas + ' piezas leídas)'); process.exit(fallas ? 1 : 0);
