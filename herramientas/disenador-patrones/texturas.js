/* Texturas por zona (30-dic-2026, pedido de Jennifer): se escoge una parte del muñeco y se le cambia el tipo de punto.
   Se guarda aparte, en E.texturas = { pieza: { zona: punto } }; las vueltas guardadas no se tocan y con «Liso» vuelve todo.
   Regla de fondo: NINGUNA textura cambia cuántos puntos tiene la vuelta ni cuántas vueltas hay. Solo se cambian pb por otro punto que ocupa lo mismo,
   así el patrón escrito, el 3D, los hilos y el PDF salen de las mismas vueltas y siguen cuadrando.
   Zonas: toda · frente · atras · ini · fin (mitades) · c:<hilo> (solo lo tejido con ese hilo). Si dos se cruzan gana la más pequeña (orden de PESO).
   La cara se deja lisa. window.LRTexturas; node: module.exports. */
(function (raiz) {
  'use strict';
  var M = raiz.LRMotor || (typeof require === 'function' ? require('./motor.js') : null);
  // op: punto que reemplaza al pb; cada: cuántas vueltas entre una y otra con bolitas; sep: puntos entre bolitas, en orden de gusto
  var PUNTOS = {
    liso: { t: 'Liso' },
    rayas: { t: 'Rayitas', heb: 'T', como: 'Rayitas: teje esas vueltas solo en la hebra de atrás (HT). La hebra de adelante queda libre y se ve la rayita.' },
    pinas: { t: 'Piñas', op: 'pina5', cada: 2, sep: [4, 5, 3, 6], como: 'Piña: 5 pa sin terminar en el mismo punto y se cierran todos juntos. Si se va para adentro, empújala con el dedo hacia afuera antes de rellenar.' },
    popcorn: { t: 'Popcorn', op: 'popcorn5', cada: 2, sep: [4, 5, 3, 6], como: 'Popcorn: 5 pa completos en el mismo punto; saca la aguja, pásala por el primero y trae el lazo del último.' },
    puff: { t: 'Puff', op: 'puff3', cada: 2, sep: [3, 4, 2, 5], como: 'Puff: lazada y saca una hebra larga, tres veces en el mismo punto; cierra todo junto.' },
    oveja: { t: 'Borreguito', op: 'pina3', cada: 2, sep: [2, 3], como: 'Borreguito: piñas de 3 pa bien juntas, una vuelta sí y una no. Empújalas hacia afuera antes de rellenar.' },
    canale: { t: 'Canalé', rel: 1, como: 'Canalé: pb en relieve. RD abraza por delante el palito del punto de abajo y RT, por detrás. Aprieta un poco el tejido: mide y, si te queda pequeño, teje más flojo.' },
    canasta: { t: 'Canasta', rel: 3, como: 'Canasta: cuadros de 3 pb en relieve por delante (RD) y 3 por detrás (RT) que se cambian cada 3 vueltas. Aprieta un poco el tejido: mide y, si te queda pequeño, teje más flojo.' }
  };
  var PESO = function (z) { return z === 'toda' ? 0 : z[0] === 'c' ? 1 : z === 'ini' || z === 'fin' ? 2 : 3; };
  var RARO = /^(cad|salta|deja|hueco|cruz|dism-|aum\d?-)/, forma = function (o) { return /^(aum|dism)/.test(o); };

  function sirve(it) { return !!(it && it.res && it.res.vueltas.length > 3 && !it.res.resumen.esquinas); }
  // Colores en el orden en que aparecen: [id del hilo]
  function colores(it) { var l = []; it.res.vueltas.forEach(function (v) { v.col.forEach(function (c) { var id = it.mapa[c]; if (id && l.indexOf(id) < 0) l.push(id); }); }); return l; }
  function zonas(it, nombre) { // [{k, t}]; nombre(id) = cómo se llama ese hilo
    if (!sirve(it)) return []; var N = it.res.vueltas.length, L = it.res.resumen.filas ? 'F' : 'V', m = Math.floor(N / 2), l = [{ k: 'toda', t: 'Toda la pieza' }], c = colores(it), tr = /^cuerpo$/.test(it.papel) && !it.res.resumen.filas;
    if (tr) l.push({ k: 'frente', t: 'Barriga' }, { k: 'atras', t: 'Espalda' }); else if (it.papel === 'cabeza' && !it.res.resumen.filas) l.push({ k: 'atras', t: 'Atrás' });
    if (c.length > 1 && c.length < 6) c.forEach(function (id) { l.push({ k: 'c:' + id, t: 'Solo lo ' + nombre(id), id: id }); });
    if (N > 7) l.push({ k: 'ini', t: L + '1 a ' + L + m }, { k: 'fin', t: L + (m + 1) + ' a ' + L + N }); return l;
  }
  function dentro(z, v, N, t, id) {
    if (z === 'toda') return true; if (z === 'ini') return v <= Math.floor(N / 2); if (z === 'fin') return v > Math.floor(N / 2);
    if (z === 'frente') return Math.abs(t - 0.5) < 0.19 && v > N * 0.25 && v <= N * 0.8; if (z === 'atras') return Math.abs(t - 0.5) > 0.28;
    return z === 'c:' + id;
  }
  // Recuadro de la cara: de los ojos, nariz, boca y bigotes; ahí no van bolitas ni rayas
  function cara(it) {
    var d = [], n = function (v) { var x = it.res.vueltas[Math.max(0, Math.min(it.res.vueltas.length, Math.round(v)) - 1)]; return x ? x.n : 6; };
    (it.detalles || []).forEach(function (x) { if (x.puntos) { if (/^cabeza/.test(it.papel)) x.puntos.forEach(function (p) { d.push(p); }); } else if (/^(ojo|nariz|rubor)$/.test(x.tipo)) d.push([x.v, x.t]); });
    if (!d.length) return function () { return false; };
    var hocico = /^cabeza-(hocico|entera)/.test(it.papel), vs = d.map(function (p) { return p[0]; }), a = Math.min.apply(null, vs), b = Math.max.apply(null, vs), ts = d.filter(function (p) { return Math.abs(p[1] - 0.5) < 0.35; }).map(function (p) { return Math.abs(p[1] - 0.5) + 2.5 / n(p[0]); }), ancho = ts.length ? Math.max.apply(null, ts) : 0.2;
    if (hocico) return function (v) { return v <= b + 2; }; // la cara está en la punta: las primeras vueltas van lisas
    return function (v, t) { return v >= a - 2 && v <= b + 2 && Math.abs(t - 0.5) <= ancho; };
  }
  function aplica(it, tx) { // -> {it, n: {zona: puntos cambiados}}
    var ks = tx && sirve(it) ? Object.keys(tx).filter(function (z) { return PUNTOS[tx[z]]; }).sort(function (a, b) { return PESO(b) - PESO(a); }) : []; if (!ks.length) return { it: it, n: {} };
    var res = it.res, N = res.vueltas.length, fil = res.resumen.filas, tapa = cara(it), cuenta = {};
    var vs = res.vueltas.map(function (v) { return Object.assign({}, v, { ops: (v.ops || []).slice(), col: v.col.slice(), cierre: v.col.slice(), heb: v.heb && v.heb.slice() }); });
    // de quién es cada punto tejido: la zona más pequeña que lo toca, o null si queda como está
    var de = vs.map(function (v) {
      if (v.v < 2 || v.tira || !v.ops.length || v.ops.some(function (o) { return RARO.test(o); })) return v.ops.map(function () { return null; });
      var j = 0; return v.ops.map(function (o, i) { var s = M.sale(o), t = (j + s / 2) / v.n, id = it.mapa[v.col[j]]; j += s; if (v.heb && v.heb[i] || tapa(v.v, t)) return null; return ks.find(function (z) { return dentro(z, v.v, N, t, id); }) || null; });
    });
    function suma(z) { cuenta[z] = (cuenta[z] || 0) + 1; }
    ks.forEach(function (z) {
      var P = PUNTOS[tx[z]], hay = vs.map(function (v, k) { return de[k].indexOf(z) >= 0; });
      if (P.heb) vs.forEach(function (v, k) { if (!hay[k]) return; v.heb = v.heb || v.ops.map(function () { return ''; }); v.ops.forEach(function (o, i) { if (de[k][i] === z && (o === 'pb' || forma(o))) { v.heb[i] = P.heb; v.tex = true; suma(z); } }); });
      else if (P.op) {
        var tope = N - 1, turno = 0, k = fil ? 1 : 2; // ni el anillo, ni la V2, ni la última: por ahí se cierra o se cose
        for (; k < tope; k += P.cada) {
          if (!hay[k]) { k -= P.cada - 1; continue; } if (fil && k % 2 === 0) k++; // en filas van por el revés: así salen al derecho
          if (!fil && vs[k].ops.some(forma) && hay[k + 1] && k + 1 < tope && !vs[k + 1].ops.some(forma)) k++; // mejor en una vuelta sin aumentos ni disminuciones
          if (k >= tope || !hay[k]) continue; if (bolitas(vs[k], de[k], z, P, turno)) turno++;
        }
      } else if (P.rel) { // relieve: solo donde hay varias vueltas seguidas con los mismos puntos, para que las columnas suban derechas
        for (var a = 1; a < N; a++) { var b = a; while (b < N && vs[b].n === vs[a - 1].n && !vs[b].ops.some(function (o) { return o !== 'pb'; })) b++; if (b - a >= Math.max(3, P.rel)) for (var q = a; q < b; q++) relieve(vs[q], de[q], z, P.rel, q - a); if (b > a) a = b - 1; }
      }
    });
    function bolitas(v, d, z, P, turno) {
      var libres = [], hubo = false, op = v.ops, puede = function (i) { return op[i] === 'pb' && d[i] === z; };
      if (op.some(forma)) { // antes de cada aumento o disminución, y hacia atrás cada tantos puntos
        var fin = []; op.forEach(function (o, i) { if (forma(o)) fin.push(i); }); var s0 = Math.max(2, P.sep[0]), ini = 0;
        fin.forEach(function (f) { if (f - ini >= 2) for (var i = f - 1; i >= ini + (i === f - 1 ? 0 : 1); i -= s0) if (puede(i)) libres.push(i); ini = f + 1; });
      } else {
        var g = null, tr = []; op.forEach(function (o, i) { if (puede(i)) { if (g && g[1] === i - 1) g[1] = i; else tr.push(g = [i, i]); } });
        tr.forEach(function (x) {
          var L = x[1] - x[0] + 1, todo = L === op.length, s = todo ? P.sep.find(function (y) { return L % y === 0; }) || P.sep[0] : P.sep[0], c = turno % 2 ? Math.max(0, Math.ceil(s / 2) - 1) : s - 1;
          if (todo) { for (var i = c; i < Math.floor(L / s) * s; i += s) libres.push(x[0] + i); } else { var r = L - 1, m = Math.floor(r / s), e = Math.floor((r - m * s) / 2) + (turno % 2 && m ? Math.floor(s / 2) : 0); for (i = e; i < L; i += s) libres.push(x[0] + i); } // en un pedazo de vuelta quedan centradas y salteadas
        });
      }
      libres.forEach(function (i) { op[i] = P.op; v.tex = true; suma(z); hubo = true; }); return hubo;
    }
    function relieve(v, d, z, w, alto) {
      v.heb = v.heb || v.ops.map(function () { return ''; }); var n = v.ops.length, dv = fil && v.v % 2 === 0;
      v.ops.forEach(function (o, i) { if (d[i] !== z) return; var c = dv ? n - 1 - i : i, s = (Math.floor(c / w) + (w > 1 ? Math.floor(alto / w) : 0)) % 2 === 0; v.heb[i] = s !== dv ? 'A' : 'P'; v.tex = true; suma(z); }); // en filas, por el revés se cambian
    }
    vs.forEach(function (v) { if (v.heb && !v.heb.some(Boolean)) delete v.heb; });
    var r = Object.assign({}, res, { vueltas: vs }); M.retexto(r); return { it: Object.assign({}, it, { res: r }), n: cuenta };
  }
  // Renglones para «Cómo se arma»: qué textura va en cada parte y cómo se hace ese punto
  function dice(items, T, nombre) {
    var como = [], l = [];
    items.forEach(function (it) { var tx = T && T[it.key]; if (!tx) return; var n = aplica(it, tx).n, zs = zonas(it, nombre), d = []; Object.keys(n).forEach(function (z) { var p = PUNTOS[tx[z]], x = zs.find(function (y) { return y.k === z; }); if (!p.como) return; d.push(p.t.toLowerCase() + (z === 'toda' ? '' : ' (' + (x ? x.t.charAt(0).toLowerCase() + x.t.slice(1) : z) + ')')); if (como.indexOf(p.como) < 0) como.push(p.como); }); if (d.length) l.push(it.nombre + ': ' + d.join(' y ')); });
    return l.length ? ['Texturas. ' + l.join('. ') + '. Van escritas en cada vuelta; las cuentas son las mismas que con el tejido liso.'].concat(como) : [];
  }
  var api = { PUNTOS: PUNTOS, zonas: zonas, aplica: aplica, sirve: sirve, colores: colores, dice: dice };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.LRTexturas = api;
})(typeof window !== 'undefined' ? window : this);
