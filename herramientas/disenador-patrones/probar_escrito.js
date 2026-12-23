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
mal('5 pb', 6, /falta 1 punto/); mal('8 pb', 6, /pasaste por 2/); mal('6 aum', null, /anillo/); mal('(1 pb, 1 aum ×3', 6, /paréntesis/); mal('6', 6, /qué punto/); da('6 pa', 6, 6); da('2 pd, 1 aum de pad, 3 mpa', 6, 7); da('4 pb, salta 2', 6, 4); da('5 cad; 10 pb alrededor', null, 10); mal('5 cad; 6 pb', null, /por lo menos 8/); mal('6 mp', 6, /Dibujo pb/); mal('verde 6 pb', 6, /No entiendo/); mal('6 aum = 13', 6, /13 puntos/); mal('', 6, /Escribe/); mal('4 pb en el mismo punto', 6, /2 pb/);
// ida y vuelta: lo que escribe el motor se vuelve a leer igual (formas y plantillas)
const m = {pb4: 10, v4: 10}; let piezas = 0;
const vuelta = (res, nom) => { piezas++; try { const l = X.leerPatron(res.vueltas.map(v => v.texto).join('\n'), 'BLANCO', n => n.toUpperCase());
  const sin = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  res.vueltas.forEach((v, k) => ok(v.ops.join() === l[k].ops.join() && sin(v.col.join()) === l[k].col.join(), nom + ' V' + v.v + ' cambia al leerla'));
  const d = M.desdeVueltas({nombre: nom, vueltas: l, cerrada: res.resumen.cerrada, plana: res.resumen.plana}, m); ok(sin(d.vueltas.map(v => v.texto).join()) === sin(res.vueltas.map(v => v.texto).join()), nom + ': el texto cambia'); } catch (e) { ok(false, nom + ': ' + e.message); } };
Object.keys(M.FORMAS).forEach(f => vuelta(M.generar({forma: f, ancho: 6, alto: 7, ancho2: 3, color: 'BLANCO', manchas: [{color: 'NEGRO', desde: 3, hasta: 9, puntos: 7, centro: 'mitad'}]}, m), f));
['perro', 'gato', 'oso', 'conejo'].forEach(e => PL.animalSentado(Object.assign({alto: 20, base: 'BLANCO', dos: 'NEGRO', cara: true, lomo: true, pintas: true, orejasColor: 'dos', colaColor: 'dos'}, PL.ESPECIES[e], {especie: e}), m).piezas.forEach(p => vuelta(p.res, e + ' ' + p.nombre)));
// patrón en inglés, como sale al copiar un PDF (los números juntos y el texto después); vueltas inventadas para la prueba
{ const l = X.leerPatron('Leg\n1 row\n2 row\n3 — 4 rows\n5 row\nWith black yarn, 2 mm hook\n6Sc in magic circle (6)\n6INC (12)\nConnect white yarn\nSc in each Sc around (12)\n(2Sc, INVDEC) repeat 3\ntimes (9), Sl\nImage 3', 'BLANCO', n => ({black: 'NEGRO', white: 'BLANCO'})[n] || null);
  ok(l.map(v => v.n).join() === '6,12,12,12,9' && l.map(v => v.col[0][0]).join('') === 'NNBBB', 'inglés: ' + l.map(v => v.n + v.col[0][0]));
  const o = X.leerPatron('Ch5\n1 rnd: Sc in the second stitch, 2Sc, 3Sc in the next stitch, 4Sc (10)\n2 rnd: 3 sc, incdc, (inc)*2t, 1 hdc, 3 sc = 13 sc', 'BLANCO', col); ok(o[0].cad === 5 && o[1].n === 13, 'óvalo en inglés'); }
// piezas con esquinas: saltar puntos, agregar cadenas y dejar puntos sin tejer (pieza inventada para la prueba)
{ const t = 'V1: 9 cad; 16 pb alrededor\nV2 a V3: 16 pb\nV4: 3 pb, salta 10, 3 pb\nV5: 6 pb, 6 cad\nV6: 12 pb\nV7: salta 6, NEGRO 6 pb\nV8: NEGRO 3 pb, 6 cad, 3 pb\nV9: NEGRO 9 pb, deja 3 sin tejer\nV10: salta 6, NEGRO 6 pb';
  const l = X.leerPatron(t, 'BLANCO', col), d = M.desdeVueltas({nombre: 'z', vueltas: l}, m); piezas++;
  ok(l.map(v => v.n).join() === '16,16,16,6,12,12,6,12,9,6' && d.resumen.esquinas && d.resumen.plana, 'esquinas: ' + l.map(v => v.n));
  const l2 = X.leerPatron(d.vueltas.map(v => v.texto).join('\n'), 'BLANCO', col); ok(JSON.stringify(l2.map(v => [v.ops, v.col, v.resto])) === JSON.stringify(l.map(v => [v.ops, v.col, v.resto])), 'ida y vuelta con esquinas');
  const g = X.geoEsquinas(d, c => c, true), an = v => { const x = g.q.filter(q => q.v === v).flatMap(q => [q.p[2][0], q.p[3][0]]); return [Math.min(...x), Math.max(...x)].map(a => Math.round(a / d.anchoPunto * 2) / 2).join(); };
  ok(g.q.length === l.reduce((s, v) => s + v.n, 0) && g.q.every(q => q.p.flat().every(isFinite)), 'dibujo con esquinas');
  ok([3, 4, 5, 7, 8, 10].map(an).join('|') === '4.5,12.5|4.5,7.5|1.5,7.5|1.5,4.5|-1.5,4.5|-1.5,1.5', 'cada tramo en su lugar: ' + [3, 4, 5, 7, 8, 10].map(an).join('|'));
  { const o = M.desdeVueltas({nombre: 'z', vueltas: X.leerPatron('V1: 16 pb\nV2: 3 pb, salta 10, 3 pb\nV3: 6 pb, 7 cad\nV4: 13 pb\nV5: salta 7, 6 pb\nV6: 3 pb, 6 cad, 3 pb\nV7: 12 pb', 'BLANCO', col)}, m), x = X.geoEsquinas(o, c => c, true).q.filter(q => q.v > 4), anc = v => { const y = x.filter(q => q.v === v).flatMap(q => [q.p[2][0], q.p[3][0]]); return [Math.min(...y), Math.max(...y)]; };
    ok(Math.abs(anc(7)[0] - anc(5)[0] + 3 * o.anchoPunto) < 0.01 && Math.abs(anc(7)[1] - anc(5)[1]) < 0.01, 'con cuentas impares el escalón sigue para el mismo lado'); }
  const e = X.leerPatron('Ch9\n1 row\n2 row\n3 row\n4 row\n5 row\nSc in the second stitch, 15Sc (16)\n3Sc (Image 1), skip 10 stitches and\ncrochet 1Sc on the 11th stitch, 2Sc (6)\n6Sc, 6Ch (12)\n9Sc (9)\nskip 6 stitches and crochet 1Sc on the 7th stitch, 5Sc (6)', 'BLANCO', col); ok(e.map(v => v.n + (v.resto ? '+' + v.resto : '')).join() === '16,6,12,9+3,6', 'esquinas en inglés: ' + e.map(v => v.n));
  mal('6 pb, deja 2, 1 pb', 9, /al final/); mal('9 pb', 12, /faltan 3/); }
// portugués, como sale al copiar un PDF: números juntos, notas partidas, puntadas de más y comienzo corrido
{ const l = X.leerPatron('3. Cabeça\n1 carr\n2 carr\n3 carr\n4 — 5 carr\n6 carr\n7 carr\nCom fio branco, agulha de\n1,00 milímetro\n6Pb no anel mágico (6)\n6AUM (12)\n(1Pb, AUM) repetir 6 vezes (18)\nPb em cada Pb da carreira (18)\n7Pb, 2AUM (nariz), 9Pb (20)\n16Pb (4 pontos devem ser deixados sem\nfazer) (20)\nPreencher com material de enchimento.\nImagem 4\n8 carr\n9 carr\n(3Pb, DIM) repetir 4 vezes, 1Pb (Pontos\nadicionais realizadas para esconder) (16)\n8DIM (8), pbx', 'NEGRO', n => n === 'branco' ? 'BLANCO' : col(n)); piezas++;
  ok(l.map(v => v.n).join() === '6,12,18,18,18,20,20,16,8' && l[0].col[0] === 'BLANCO', 'portugués: ' + l.map(v => v.n));
  const o = X.leerPatron('1 carr\n2 carr\nCom verde\n5 correntinhas\nPb na segunda correntinha, 2Pb, 3Pb na\npróxima correntinha (croche circular), 2Pb,\n2Pb (10)\nAUM, 2Pb, 3AUM, 2Pb, 2AUM (16)', 'BLANCO', col); ok(o.map(v => v.n).join() === '10,16' && o[0].cad === 5, 'óvalo en portugués');
  const V = require('./visor3d.js').cuadritos || (global.LRVisor3D || {}).cuadritos;
  if (V) { const an = (t, r) => { const g = V(M.desdeVueltas({nombre: 'r', vueltas: X.leerPatron(t, 'BLANCO', col)}, m), c => c, null, r), z = g.q.filter(q => q.v === 5).flatMap(q => q.p.map(a => a[2])); return [Math.min(...z), Math.max(...z)]; };
    const pie = 'V1: 6 pb\nV2: 6 aum\nV3: 12 pb\nV4: 4 pb, 4 aum, 4 pb\nV5 a V7: 16 pb', par = 'V1: 6 pb\nV2: 6 aum\nV3: (1 pb, 1 aum) x6\nV4 a V7: 18 pb', a = an(pie, true), b = an(pie), c = an(par, true), d = an(par);
    ok(a[1] > b[1] + 0.05 && a[0] > b[0], 'los aumentos juntos salen al frente'); ok(Math.abs(c[1] - d[1]) < 0.03, 'los aumentos parejos no deforman'); } else ok(false, 'visor sin cuadritos'); }
// filas de ida y vuelta
const f = (t, prev, n) => { try { const r = X.leerVuelta(t, prev, 'BLANCO', col, true); ok(r.n === n, t + ' da ' + r.n); } catch (e) { ok(false, t + ': ' + e.message); } };
const fm = (t, prev, re) => { try { X.leerVuelta(t, prev, 'BLANCO', col, true); ok(false, 'debía fallar: ' + t); } catch (e) { ok(re.test(e.message), t + ' -> ' + e.message); } };
f('2 cad; 1 pb en la segunda cadena desde la aguja', null, 1); f('7 cad, 6 pb', null, 6); f('NEGRO 7 cad; desde la 2ª cadena, 6 pb, 1 cad y gira', null, 6); f('6 pb', null, 6); f('3 pb en el mismo punto', 1, 3); f('1 cad, gira, 1 aum, 1 pb, 1 aum', 3, 5); f('(1 pb, 3 pb en el mismo punto) x2', 4, 8); f('1 dism, 2 pb, 1 dism', 6, 4);
fm('8 cad, 6 pb', null, /7 puntos/); fm('5 pb', 6, /falta 1/);
{ const l = X.leerPatron('F1: 7 cad; 6 pb\nF2 a F4 (6): 6 pb\nF5: BLANCO 2 pb, NEGRO 3 pb en el mismo punto, BLANCO 3 pb\nF6: 11 cad y 10 pd; 8 pb; 11 cad y 10 pd', 'BLANCO', col, true); ok(l.length === 5 && l.tiras === 10, 'patrón en filas');
  const d = M.desdeVueltas({nombre: 'f', vueltas: l, filas: true, tiras: 10}, m), t = d.vueltas.map(v => v.texto).join('\n'), l2 = X.leerPatron(t, 'BLANCO', col, true); piezas++;
  ok(l2.tiras === 10 && l2.map(v => v.ops + '|' + v.col).join() === l.map(v => v.ops + '|' + v.col).join(), 'ida y vuelta en filas:\n' + t); ok(Math.abs(d.resumen.anchoReal - 3.2) < 1e-9, 'ancho');
  const g = X.geoFilas(d, c => c); ok(g.q.length === 2 * (6 * 4 + 8 * 2 + 20) && g.q.every(q => q.p.flat().every(isFinite)), 'dibujo en filas');
  ok(g.q.find(q => q.v === 1 && q.i === 0 && q.n[2] > 0).p.every(p => p[0] > 0) && g.q.find(q => q.v === 2 && q.i === 0 && q.n[2] > 0).p.every(p => p[0] < 0), 'sentido de las filas'); }
try { X.leerPatron('F1: 2 cad; 1 pb', 'BLANCO', col); ok(false, 'filas en redondo'); } catch (e) { ok(/en filas/.test(e.message), e.message); }
// color escrito después de los puntos, 3 puntos en 1 y renglones «carr 1.» (ejemplos propios)
{ const c2 = n => ({lightgreen: 'CLARO', green: 'VERDE'})[n] || null;
  let l = X.leerPatron('1 row 6Sc into the magic ring (6)\n2 row 2Sc (light green), 1Sc (green), 2Sc (light green), INC(1Sc (green), 1Sc (light green)) (7)', 'BLANCO', c2); piezas++;
  ok(l[1].col.join() === 'CLARO,CLARO,VERDE,CLARO,CLARO,VERDE,CLARO', 'color después: ' + l[1].col);
  l = X.leerPatron('V1: 6 pb\nV2: 6 aum\nV3: 9 pb, 1 dism de 3', 'BLANCO', col); piezas++; ok(l[2].n === 10, 'dism de 3: ' + l[2].n);
  ok(/dism de 3/.test(M.desdeVueltas({nombre: 'x', vueltas: l}, {pb4: 10, v4: 10}).vueltas[2].texto), 'texto dism de 3');
  l = X.leerPatron('carr 1. 6pb no am (6)\ncarr 2. 6aum - (12)\ncarr 3-4. pb em toda volta (2carr)\ncarr 5. (1pb, 1aum) 6x - (18)', 'BLANCO', col); piezas++; ok(l.map(v => v.n).join() === '6,12,12,12,18', 'carr 1.: ' + l.map(v => v.n)); }
// formato «1: 6sc into mr», turco, brazos tejidos con el cuerpo, ojal del ojo, cambio de color que sigue y mechones (ejemplos propios)
{ const lee = t => X.leerPatron(t, 'B', n => n), ns = l => l.map(v => v.n).join(' ');
  let l = lee('1: Into mr 6sc (6sc)\n2: 1inc in each stitch (12sc)\n3: (1sc,1inc)*6 (18sc)\n4-5: 2 rows (18sc)\n6: 5sc, 1ch-skip 1stitch, 6sc, 1ch - skip 1 stitch, 5sc (18sc)\n7: 1w,2sc,1m,12sc (18sc)'); piezas++; ok(ns(l) === '6 12 18 18 18 18 18', 'numerado ' + ns(l));
  l = lee('1: Sh içine 6x (6x)\n2: 6v (12x)\n3: (1x,1v)*6 (18x)\n4: 8x, 1zn - 1ilmek atla, 9x (18x)\n5: (1x,1e)*6 (12x)'); piezas++; ok(ns(l) === '6 12 18 18 12', 'turco ' + ns(l));
  l = lee('1: 10sc, 2sc on 2ch, 10sc, 2sc on 2ch (24sc)\n2: 24sc\n3: 5sc,3sc with arm,8sc,3sc with arm,5sc (24sc)\n4: 5sc,5sc from arm,8sc,5sc from arm,5sc (28sc)\n5: Switch to skin color 28sc\n6: (28sc)'); piezas++; ok(ns(l) === '24 24 24 28 28 28' && l[3].col[0] === 'B' && l[4].col[0] === 'skin' && l[5].col[5] === 'skin', 'brazos ' + ns(l));
  const m = X.mechones('1: Mr 6sc\n2: 6inc (12sc)\nHair strands:\n5 times: make 21ch from the 2nd 20hdc\n3 times: make 9ch from the 2nd (1sc,1inc)*4\nmake 2ch and go on\n4 kere 31 zn 2.den itibaren 30hdc'); piezas++; ok(m.mechones === '5 x 20, 3 x 8 rizado | 4 x 30' && lee(m.resto).length === 2, 'mechones ' + m.mechones);
  // muñeca armada: nada queda bajo el piso, la cabeza queda arriba y la ropa por fuera del cuerpo
  const VV = require('./visor3d.js'), pz = (key, papel, t, x) => { const r = M.desdeVueltas({nombre: key, vueltas: lee(t)}, {pb4: 10, v4: 10}); return Object.assign({key, papel, escrita: true, cantidad: 1, w: r.anchoPunto, h: r.altoVuelta, altos: r.vueltas.map(v => v.alto || 1), ovalo: r.resumen.ovalo || 0, geo: VV.cuadritos(r, c => c, null, 'relleno')}, x); };
  const bola = 'V1: 6 pb\nV2: 6 aum\nV3: (1 pb, 1 aum) x6\nV4: (2 pb, 1 aum) x6\nV5: (3 pb, 1 aum) x6\nV6: (4 pb, 1 aum) x6\nV7 a V12: 36 pb\nV13: (4 pb, 1 dism) x6\nV14: (3 pb, 1 dism) x6\nV15: (2 pb, 1 dism) x6';
  const q = VV.armar([pz('pi', 'piernas-largas', 'V1: 6 cad; 12 pb\nV2: (1 pb, 1 aum) x6\nV3 a V4: 18 pb\nV5: 6 pb, 3 dism, 6 pb\nV6: 5 pb, 3 dism, 4 pb\nV7 a V24: 12 pb'), pz('cu', 'cuerpo', 'V1: 28 pb\nV2 a V14: 28 pb\nV15: (2 pb, 1 dism) x7\nV16: (1 pb, 1 dism) x7\nV17: 7 dism\nV18: 7 pb'), pz('ca', 'cabeza', bola), pz('br', 'brazos', 'V1: 5 pb\nV2: 5 aum\nV3 a V16: 10 pb'), pz('fa', 'ropa-cintura', 'V1: 28 pb\nV2: 28 aum\nV3 a V9: 56 pb'), pz('pe', 'peluca', 'V1: 6 pb\nV2: 6 aum\nV3: (1 pb, 1 aum) x6', {mechones: '12 x 20, 4 x 8'})]);
  const lim = (k, j, f) => f(...q.filter(c => c.key === k).flatMap(c => c.p.map(p => p[j]))); piezas++;
  ok(q.every(c => c.p.every(p => p.every(Number.isFinite))), 'muñeca con números malos'); ok(lim('pi', 1, Math.min) > -0.01 && lim('ca', 1, Math.min) > lim('cu', 1, Math.max) - 1.2 && lim('fa', 0, Math.max) > lim('cu', 0, Math.max) + 1 && lim('pe', 1, Math.max) > lim('ca', 1, Math.max) && lim('br', 0, Math.max) > lim('cu', 0, Math.max), 'muñeca mal armada'); }
// mascotas: vaquita desde la barriga, erizo en dos mitades con argollitas, corbatín y orejas a los lados (ejemplos propios)
{ const VV = require('./visor3d.js'), pz = (key, papel, t, x, ida) => { const r = M.desdeVueltas({nombre: key, vueltas: X.leerPatron(t, 'B', n => n, !!ida)}, {pb4: 10, v4: 10}); return Object.assign({key, papel, escrita: true, cantidad: 1, w: r.anchoPunto, h: r.altoVuelta, altos: r.vueltas.map(v => v.alto || 1), ovalo: r.resumen.ovalo || 0, filasPlanas: !!ida, geo: ida ? X.geoFilas(r, c => c) : VV.cuadritos(r, c => c, null, 'relleno')}, x); };
  const bola = 'V1: 6 pb\nV2: 6 aum\nV3: (1 pb, 1 aum) x6\nV4: (2 pb, 1 aum) x6\nV5: (3 pb, 1 aum) x6\nV6 a V9: 30 pb\nV10: (3 pb, 1 dism) x6\nV11: (2 pb, 1 dism) x6', disco = 'V1: 8 pb\nV2: 8 aum\nV3: (1 pb, 1 aum) x8\nV4: (2 pb, 1 aum) x8\nV5: 32 pb', pata = 'V1: 6 pb\nV2: 6 aum\nV3 a V5: 12 pb';
  const lim = (q, k, j, f) => f(...q.filter(c => c.key === k).flatMap(c => c.p.map(p => p[j]))), sano = q => q.every(c => c.p.every(p => p.every(Number.isFinite)));
  let q = VV.armar([pz('ca', 'cabeza', bola), pz('cu', 'cuerpo-panza', 'V1: 9 cad; 18 pb\nV2: (2 pb, 1 aum) x6\nV3: (1 pb, 1 aum) x12\nV4 a V10: 36 pb\nV11: (4 pb, 1 dism) x6\nV12: 30 pb'), pz('pa', 'patas-4a', pata, {cantidad: 2}), pz('pt', 'patas-4t', pata, {cantidad: 2}), pz('or', 'orejas-lados', disco, {cantidad: 2}), pz('co', 'cola', 'F1: 7 cad, 6 pb', {}, true)]); piezas++;
  ok(sano(q) && lim(q, 'pa', 1, Math.min) > -0.01 && lim(q, 'cu', 1, Math.min) > 0.5 && lim(q, 'ca', 1, Math.min) > lim(q, 'cu', 1, Math.min) + 1 && lim(q, 'pt', 2, Math.max) < lim(q, 'pa', 2, Math.min) && lim(q, 'co', 2, Math.min) < lim(q, 'cu', 2, Math.min) && lim(q, 'or', 0, Math.max) > lim(q, 'ca', 0, Math.max), 'vaquita mal armada');
  const at = pz('at', 'mitad-atras', disco); q = VV.armar([pz('ca', 'cabeza', bola), pz('de', 'mitad-frente', disco), Object.assign({}, at, {puas: true}), pz('mo', 'corbatin', 'F1: 5 cad, 4 pb\nF2: 4 pb\nF3: 4 pb', {}, true)]); piezas++;
  ok(sano(q) && lim(q, 'de', 2, Math.max) > 0 && lim(q, 'at', 2, Math.min) < 0 && lim(q, 'ca', 1, Math.min) > 1 && q.filter(c => c.key === 'at').length === 2 * at.geo.q.length && q.some(c => c.key === 'mo'), 'erizo mal armado');
  ok(sano(VV.armar([pz('cu', 'cuerpo', bola), pz('pi', 'piernas', 'V1: 6 cad; 12 pb\nV2: (1 pb, 1 aum) x6\nV3 a V8: 18 pb', {cantidad: 2})])), 'pie en óvalo con números malos');
  const l = X.leerPatron('1: Sh içine 6x\n2: 6v (12x)\n3: 3x,1zn-1atla,4x,1zn,1atla,3x (12x)', 'B', n => n); piezas++; ok(l[2].n === 12, 'ojales en turco sin ilmek ' + l[2].n); }
// el relleno redondea: una bola con todos los aumentos seguidos no sale achatada y conserva su ancho; un tubo no se estira
{ const V = require('./visor3d.js').cuadritos, geo = t => { const l = X.leerPatron(t, 'BLANCO', col); return V(M.desdeVueltas({nombre: 'x', vueltas: l, cerrada: l[l.length - 1].n <= 6}, {pb4: 10, v4: 10}), c => c, null, 'relleno'); };
  const sube = 'V1: 6 pb\nV2: 6 aum\nV3: (1 pb, 1 aum) x6\nV4: (2 pb, 1 aum) x6\nV5: (3 pb, 1 aum) x6\nV6: (4 pb, 1 aum) x6\n', b = geo(sube + 'V7 a V12: 36 pb\nV13: (4 pb, 1 dism) x6\nV14: (3 pb, 1 dism) x6\nV15: (2 pb, 1 dism) x6\nV16: (1 pb, 1 dism) x6\nV17: 6 dism'); piezas++;
  ok(b.alto / b.radio / 2 > 0.85 && b.alto / b.radio / 2 < 1.25 && Math.abs(b.radio * 2 - 36 * 0.4 / Math.PI) < 0.35, 'bola ' + (b.radio * 2).toFixed(2) + ' x ' + b.alto.toFixed(2));
  const t = geo('V1: 6 pb\nV2: 6 aum\nV3 a V22: 12 pb'); piezas++; ok(Math.abs(t.alto - 22 * 0.4) < 0.6 && Math.abs(t.radio * 2 - 12 * 0.4 / Math.PI) < 0.12, 'tubo ' + (t.radio * 2).toFixed(2) + ' x ' + t.alto.toFixed(2)); }
// el patrón del perrito, pegado como sale en el documento
const dir = path.join(__dirname, 'pedidos/perrito-vaquita'), ult = fs.readdirSync(dir).filter(f => /^perrito-20cm-v3\.\d+/.test(f)).sort((a, b) => +a.match(/v3\.(\d+)/)[1] - +b.match(/v3\.(\d+)/)[1]).pop();
fs.readFileSync(path.join(dir, ult), 'utf8').split('<h2>').slice(1).filter(x => /<th>[VF]1</.test(x)).forEach(x => { piezas++; const nom = x.split('</h2>')[0];
  const t = x.slice(x.indexOf('<table>')).replace(/<\/tr>/g, '\n').replace(/<[^>]+>/g, ' '); try { const enF = /<th>F1</.test(x), l = X.leerPatron(t, 'BLANCO', col, enF); ok(l.length + (l.tiras ? 1 : 0) === (x.match(/<th>[VF]/g) || []).length && (!enF || l.tiras === 30), nom + ': faltan vueltas'); } catch (e) { ok(false, ult + ' ' + nom + ': ' + e.message); } });
console.log(fallas ? fallas + ' fallas' : 'Todo bien (' + piezas + ' piezas leídas)'); process.exit(fallas ? 1 : 0);
