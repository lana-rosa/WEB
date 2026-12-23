/* Lee vueltas escritas a mano («(1 pb, 1 aum) ×6», «BLANCO 3 pb · NEGRO 2 pb») y revisa la cuenta.
   leerVuelta(texto, prev, color, buscar) -> {ops, col, n}; prev = puntos de la vuelta anterior (null en la V1).
   leerPatron(texto, color, buscar) -> [{ops, col, n}]; acepta «V5 a V7 (24): 24 pb» y tablas pegadas.
   Con filas = true lee tejido de ida y vuelta (F1 sobre cadenas) y geoFilas(res, hexDe) lo dibuja plano.
   buscar(nombre) -> identificador del color, o null. Navegador: window.LREscrito; node: module.exports. */
(function (raiz) {
  'use strict';
  var OPS = { pb: 'pb', sc: 'pb', aum: 'aum', aumento: 'aum', aumentos: 'aum', aumtres: 'aum3', inc: 'aum', dism: 'dism', dim: 'dism', disminucion: 'dism', disminuciones: 'dism', dec: 'dism' };
  var OTROS = { mpa: 1, pa: 1, pd: 1, mp: 1, cad: 1, corr: 1, hdc: 1, dc: 1, tr: 1, ch: 1, slst: 1 };
  var sinTilde = function (s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  function mismoPunto(_, n) { if (n === '2') return ' 1 aum '; if (n === '3') return ' 1 aumtres '; throw new Error('En un mismo punto puedo dibujar 2 pb (1 aum) o 3 pb.'); }
  function limpiar(t) {
    return sinTilde(String(t).toLowerCase()).replace(/puntos? bajos?/g, 'pb').replace(/(\d+)\s*pb en (?:el|un) mismo punto/g, mismoPunto).replace(/\baum(?:entos?)? de 3\b/g, ' aumtres ').replace(/[×*]/g, ' x ').replace(/puntos? bajos?|p\.\s?b\./g, 'pb')
      .replace(/\ben (un |el )?(anillo magico|anillo|am)\b/g, ' ').replace(/\ben (cada punto|toda la vuelta|toda volta)\b/g, ' ')
      .replace(/\)\s*(\d+)\s*veces\b/g, ') x $1').replace(/\b(repetir|repite|veces)\b/g, ' ').replace(/(\d)([a-z])/g, '$1 $2').replace(/\bx(\d)/g, 'x $1').replace(/\[/g, '(').replace(/\]/g, ')');
  }
  // Quita «V5 (30):» del comienzo y el total del final; el total escrito se compara con la cuenta.
  function encabezado(t) {
    var m = /^\s*(?:v|vuelta|vta|r|carr|rnd|ronda|f|fila)\.?\s*(\d+)\s*(?:(?:-|–|—|a|al|hasta)\s*(?:v|r|f)?\s*(\d+))?\s*(?:\((\d+)\))?\s*[:.\-–]?\s*/i.exec(t);
    var o = { desde: null, hasta: null, total: null, resto: t };
    if (m) { o.desde = +m[1]; o.hasta = m[2] ? +m[2] : o.desde; o.total = m[3] ? +m[3] : null; o.resto = t.slice(m[0].length); }
    var f = /(?:=\s*\(?(\d+)\)?\s*(?:pb|puntos|pts)?|[\s\-–]\((\d+)\))\s*\.?\s*$/i.exec(o.resto);
    if (f) { o.total = +(f[1] || f[2]); o.resto = o.resto.slice(0, f.index); }
    return o;
  }
  // Quita de una fila las cadenas del comienzo y «1 cad y gira»; devuelve cuántas cadenas trae la F1.
  function sinCadenas(t, primera) {
    var cad = null; t = sinTilde(t.toLowerCase());
    t = t.replace(/\b(?:en|desde) la (?:segunda|2\s*[ªa]?|2da)\s*(?:cadena|cad)\b(?: desde (?:la|el) (?:aguja|gancho|ganchillo))?/g, ' ')
      .replace(/(\d+)\s*cad(?:enas?)?\b/g, function (m, n) { if (primera && cad === null) { cad = +n; return ' '; } if (n === '1') return ' '; return m; })
      .replace(/\b(?:gira(?:r)?(?: el tejido)?|de regreso|y)\b/g, ' ');
    return { cad: cad, t: t };
  }
  function leerVuelta(texto, prev, color, buscar, filas) {
    var enc = encabezado(String(texto)), sc = filas ? sinCadenas(enc.resto, prev == null) : null; if (sc) enc.resto = sc.t;
    var toks = limpiar(enc.resto).match(/\d+|[a-zñ][a-zñ0-9]*|[()+]/g) || [], p = 0;
    if (!toks.length) throw new Error('Escribe la vuelta, por ejemplo: 6 pb');
    function numero() { return /^\d+$/.test(toks[p] || '') ? +toks[p++] : null; }
    function colorDe(ps) {
      var n = ps.join(' '), id = buscar ? buscar(n) : n;
      if (OTROS[ps[0]]) throw new Error('Por ahora solo dibujo pb, aum y dism; no «' + ps[0] + '».');
      if (!id) throw new Error('No entiendo «' + n + '». Si es un color, escríbelo como sale en la lista de hilos.');
      return id;
    }
    function palabras() { var a = []; while (p < toks.length && /^[a-zñ]/.test(toks[p]) && !OPS[toks[p]] && toks[p] !== 'x') a.push(toks[p++]); return a; }
    function veces(k) { if (toks[p] === 'x') { p++; var v = numero(); if (!v) throw new Error('Después de la × falta el número de veces.'); return k * v; } return k; }
    function lista(dentro) {
      var out = [];
      while (p < toks.length) {
        var t = toks[p];
        if (t === ')') { if (!dentro) throw new Error('Sobra un paréntesis de cierre.'); return out; }
        var k = numero(), dada = k !== null;
        if (dada && toks[p] === 'x' && toks[p + 1] === '(') p++; // «6 x (1 pb, 1 aum)»
        t = toks[p];
        if (t === '(') {
          p++; var g = lista(true); if (toks[p] !== ')') throw new Error('Falta cerrar un paréntesis.'); p++;
          var kv = veces(dada ? k : 1); if (kv > 400) throw new Error('Son demasiadas repeticiones.');
          out.push({ g: g, k: kv });
        } else if (OPS[t]) {
          p++; var op = OPS[t], dos = null;
          if (op === 'aum' && toks[p] === '(') { // aum (negro + blanco)
            var q = p; p++; var a = palabras();
            if (a.length && toks[p] === '+') { p++; var b = palabras(); if (toks[p] !== ')') throw new Error('Falta cerrar un paréntesis.'); p++; dos = [colorDe(a), colorDe(b)]; } else p = q;
          }
          var cu = veces(dada ? k : 1); if (cu > 400) throw new Error('Son demasiados puntos.');
          out.push({ op: op, k: cu, dos: dos, solo: !dada });
        } else if (dada && OTROS[t]) colorDe([t]);
        else if (dada) throw new Error('Después del ' + k + ' falta decir qué punto es (pb, aum o dism).');
        else {
          var w = palabras(); if (!w.length) throw new Error('No entiendo «' + t + '».');
          if (/^\d+$/.test(toks[p] || '') && buscar && (/^\d+$/.test(toks[p + 1] || '') || toks[p + 1] === '(') && buscar(w.join(' ') + ' ' + toks[p])) w.push(toks[p++]); // «naranja 150 6 pb»: el color lleva código
          out.push({ c: colorDe(w) });
        }
      }
      return out;
    }
    var arbol = lista(false), ops = [], col = [], act = color, usa = 0, ptos = arbol.filter(function (x) { return !x.c; });
    if (ptos.length === 1 && ptos[0].op === 'pb' && ptos[0].solo && ptos[0].k === 1 && prev) ptos[0].k = prev; // «pb» solo = toda la vuelta
    (function correr(l) {
      l.forEach(function (x) {
        var i;
        if (x.c) act = x.c;
        else if (x.g) for (i = 0; i < x.k; i++) correr(x.g);
        else for (i = 0; i < x.k; i++) {
          if (ops.length > 1000) throw new Error('Son demasiados puntos.');
          ops.push(x.op); usa += x.op === 'dism' ? 2 : 1;
          if (x.op === 'aum3') col.push(act, act, act); else if (x.op === 'aum') col.push(x.dos ? x.dos[0] : act, x.dos ? x.dos[1] : act); else col.push(act);
        }
      });
    })(arbol);
    if (!ops.length) throw new Error('Falta decir los puntos, por ejemplo: 6 pb');
    if (prev == null && filas) {
      if (sc.cad != null && sc.cad - 1 !== usa) throw new Error('Con ' + sc.cad + ' cadenas se tejen ' + (sc.cad - 1) + ' puntos (la primera cadena no se teje), y aquí usas ' + usa + '.');
    } else if (prev == null) {
      if (ops.some(function (o) { return o !== 'pb'; })) throw new Error('La V1 es el anillo mágico: solo lleva pb, por ejemplo 6 pb.');
      if (ops.length < 3) throw new Error('El anillo mágico necesita al menos 3 pb.');
    } else if (usa < prev) throw new Error('Te ' + (prev - usa === 1 ? 'falta 1 punto' : 'faltan ' + (prev - usa) + ' puntos') + ' por tejer: la vuelta anterior tiene ' + prev + ' y aquí usas ' + usa + '.');
    else if (usa > prev) throw new Error('Te ' + (usa - prev === 1 ? 'pasaste por 1 punto' : 'pasaste por ' + (usa - prev) + ' puntos') + ': la vuelta anterior tiene ' + prev + ' y aquí usas ' + usa + '.');
    if (col.length > 400) throw new Error('Quedan más de 400 puntos en la vuelta.');
    if (enc.total != null && enc.total !== col.length) throw new Error('Está escrito que quedan ' + enc.total + ' puntos, pero la cuenta da ' + col.length + '.');
    return { ops: ops, col: col, n: col.length };
  }
  function leerPatron(texto, color, buscar, filas) {
    var bloques = [], out = [];
    String(texto).split(/\r?\n/).forEach(function (l) {
      if (!l.trim()) return; var e = encabezado(l);
      if (e.desde != null) bloques.push({ e: e, l: [l] }); else if (bloques.length) bloques[bloques.length - 1].l.push(l);
    });
    if (!bloques.length) throw new Error('No encontré vueltas. Cada una empieza con V y su número, por ejemplo: V1 (6): 6 pb');
    var conF = /^\s*f/i.test(bloques[0].l[0]);
    if (conF && !filas) throw new Error('Este patrón va en filas (F1, F2…). Pégalo en una «Pieza en filas».');
    out.tiras = 0;
    bloques.forEach(function (b) {
      var nom = 'V' + b.e.desde, todo = b.l.join(' '), ti = filas && out.length && /(\d+)\s*cad/i.exec(todo);
      if (ti && +ti[1] > 1 && /\d\s*pd\b/i.test(todo)) { out.tiras = Math.min(120, +ti[1] - 1); return; } // la última fila con las tiras para amarrar
      if (out.tiras) throw new Error('Después de las tiras no puede haber más filas.');
      if (b.e.desde !== out.length + 1) throw new Error(b.e.desde <= out.length ? 'La ' + nom + ' está repetida. Pega una sola pieza a la vez.' : 'Después de la V' + out.length + ' sigue la V' + (out.length + 1) + ', pero encontré la ' + nom + '.');
      if (b.e.hasta < b.e.desde || b.e.hasta > 400) throw new Error('Revisa los números de vuelta de la ' + nom + '.');
      for (var v = b.e.desde; v <= b.e.hasta; v++) {
        var prev = out.length ? out[out.length - 1].n : null, r = null, err = null;
        for (var k = 1; k <= Math.min(4, b.l.length) && !r; k++) { // una vuelta larga puede venir partida en varios renglones
          try { r = leerVuelta(b.l.slice(0, k).join(' '), prev, color, buscar, filas); } catch (e) { err = err || e; }
        }
        if (!r) throw new Error('V' + v + ': ' + err.message);
        out.push(r);
      }
    });
    return out;
  }
  // Pieza plana en filas: la derecha mira al frente. Las filas pares se tejen por el revés: van en sentido
  // contrario y por el frente se ve la V al revés. Cada punto se dibuja por las dos caras.
  function geoFilas(res, hexDe) {
    var w = res.anchoPunto, h = res.altoVuelta, g = Math.min(w, h) * 0.17, q = [], mx = 0, an = [], y = 0, prev = res.vueltas[0].n;
    function cara(p, c, v, i, reves) {
      [1, -1].forEach(function (s) {
        var o = p.map(function (a) { return [a[0], a[1], s * g]; });
        if ((s < 0) !== reves) o = [o[3], o[2], o[1], o[0]];
        q.push({ p: o, c: c, n: [0, 0, s], v: v, i: i });
      });
    }
    res.vueltas.forEach(function (vu, k) {
      var n = vu.n, d = k % 2 ? 1 : -1, a = prev * w, b = n * w; // F1 de derecha a izquierda (tejedora diestra), F2 de regreso
      an.push({ r: a / 2, y: y });
      for (var i = 0; i < n; i++) {
        var t0 = i / n - 0.5, t1 = (i + 1) / n - 0.5; if (d < 0) { var t = -t0; t0 = -t1; t1 = t; }
        cara([[t0 * a, y], [t1 * a, y], [t1 * b, y + h], [t0 * b, y + h]], hexDe(vu.col[i]), vu.v, i, k % 2 === 1);
      }
      y += h; prev = n; mx = Math.max(mx, b / 2);
      if (vu.tira) [-1, 1].forEach(function (s) { // tiras: salen de las esquinas de arriba y caen a los lados
        var x = s * b / 2, yy = y - h / 2, al = h * 0.35, c = hexDe(vu.col[s < 0 ? n - 1 : 0]);
        var borde = function (j) { var g2 = -1.25 * Math.min(1, j / 9); return [Math.cos(g2), Math.sin(g2)]; };
        for (var j = 0; j < vu.tira; j++) {
          var u0 = borde(j), u1 = borde(j + 1), x2 = x + s * u0[0] * w, y2 = yy + u0[1] * w;
          cara([[x + s * u0[1] * al, yy - u0[0] * al], [x2 + s * u1[1] * al, y2 - u1[0] * al], [x2 - s * u1[1] * al, y2 + u1[0] * al], [x - s * u0[1] * al, yy + u0[0] * al]], c, vu.v, n + j, false);
          x = x2; yy = y2; mx = Math.max(mx, Math.abs(x));
        }
      });
    });
    an.push({ r: prev * w / 2, y: y });
    var se = Math.sin(0.7), co = Math.cos(0.7); // recostada hacia atrás: así le da la luz y se ven los colores
    q.forEach(function (c) { c.p = c.p.map(function (a) { return [a[0], a[1] * co + a[2] * se, a[2] * co - a[1] * se]; }); c.n = [0, c.n[2] * se, c.n[2] * co]; });
    return { q: q, extras: [], alto: y, radio: mx, anillos: an, zonas: null, detalles: null };
  }
  var api = { geoFilas: geoFilas, leerVuelta: leerVuelta, leerPatron: leerPatron };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.LREscrito = api;
})(this);
