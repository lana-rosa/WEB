/* Lee vueltas escritas a mano («(1 pb, 1 aum) ×6», «BLANCO 3 pb · NEGRO 2 pb») y revisa la cuenta.
   leerVuelta(texto, prev, color, buscar) -> {ops, col, n}; prev = puntos de la vuelta anterior (null en la V1).
   leerPatron(texto, color, buscar) -> [{ops, col, n}]; acepta «V5 a V7 (24): 24 pb» y tablas pegadas.
   buscar(nombre) -> identificador del color, o null. Navegador: window.LREscrito; node: module.exports. */
(function (raiz) {
  'use strict';
  var OPS = { pb: 'pb', sc: 'pb', aum: 'aum', aumento: 'aum', aumentos: 'aum', inc: 'aum', dism: 'dism', dim: 'dism', disminucion: 'dism', disminuciones: 'dism', dec: 'dism' };
  var OTROS = { mpa: 1, pa: 1, pd: 1, mp: 1, cad: 1, corr: 1, hdc: 1, dc: 1, tr: 1, ch: 1, slst: 1 };
  var sinTilde = function (s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  function limpiar(t) {
    return sinTilde(String(t).toLowerCase()).replace(/[×*]/g, ' x ').replace(/puntos? bajos?|p\.\s?b\./g, 'pb')
      .replace(/\ben (un |el )?(anillo magico|anillo|am)\b/g, ' ').replace(/\ben (cada punto|toda la vuelta|toda volta)\b/g, ' ')
      .replace(/\)\s*(\d+)\s*veces\b/g, ') x $1').replace(/\b(repetir|repite|veces)\b/g, ' ').replace(/(\d)([a-z])/g, '$1 $2').replace(/\bx(\d)/g, 'x $1').replace(/\[/g, '(').replace(/\]/g, ')');
  }
  // Quita «V5 (30):» del comienzo y el total del final; el total escrito se compara con la cuenta.
  function encabezado(t) {
    var m = /^\s*(?:v|vuelta|vta|r|carr|rnd|ronda)\.?\s*(\d+)\s*(?:(?:-|–|—|a|al|hasta)\s*(?:v|r)?\s*(\d+))?\s*(?:\((\d+)\))?\s*[:.\-–]?\s*/i.exec(t);
    var o = { desde: null, hasta: null, total: null, resto: t };
    if (m) { o.desde = +m[1]; o.hasta = m[2] ? +m[2] : o.desde; o.total = m[3] ? +m[3] : null; o.resto = t.slice(m[0].length); }
    var f = /(?:=\s*\(?(\d+)\)?\s*(?:pb|puntos|pts)?|[\s\-–]\((\d+)\))\s*\.?\s*$/i.exec(o.resto);
    if (f) { o.total = +(f[1] || f[2]); o.resto = o.resto.slice(0, f.index); }
    return o;
  }
  function leerVuelta(texto, prev, color, buscar) {
    var enc = encabezado(String(texto)), toks = limpiar(enc.resto).match(/\d+|[a-zñ][a-zñ0-9]*|[()+]/g) || [], p = 0;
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
          if (x.op === 'aum') col.push(x.dos ? x.dos[0] : act, x.dos ? x.dos[1] : act); else col.push(act);
        }
      });
    })(arbol);
    if (!ops.length) throw new Error('Falta decir los puntos, por ejemplo: 6 pb');
    if (prev == null) {
      if (ops.some(function (o) { return o !== 'pb'; })) throw new Error('La V1 es el anillo mágico: solo lleva pb, por ejemplo 6 pb.');
      if (ops.length < 3) throw new Error('El anillo mágico necesita al menos 3 pb.');
    } else if (usa < prev) throw new Error('Te ' + (prev - usa === 1 ? 'falta 1 punto' : 'faltan ' + (prev - usa) + ' puntos') + ' por tejer: la vuelta anterior tiene ' + prev + ' y aquí usas ' + usa + '.');
    else if (usa > prev) throw new Error('Te ' + (usa - prev === 1 ? 'pasaste por 1 punto' : 'pasaste por ' + (usa - prev) + ' puntos') + ': la vuelta anterior tiene ' + prev + ' y aquí usas ' + usa + '.');
    if (col.length > 400) throw new Error('Quedan más de 400 puntos en la vuelta.');
    if (enc.total != null && enc.total !== col.length) throw new Error('Está escrito que quedan ' + enc.total + ' puntos, pero la cuenta da ' + col.length + '.');
    return { ops: ops, col: col, n: col.length };
  }
  function leerPatron(texto, color, buscar) {
    var bloques = [], out = [];
    String(texto).split(/\r?\n/).forEach(function (l) {
      if (!l.trim()) return; var e = encabezado(l);
      if (e.desde != null) bloques.push({ e: e, l: [l] }); else if (bloques.length) bloques[bloques.length - 1].l.push(l);
    });
    if (!bloques.length) throw new Error('No encontré vueltas. Cada una empieza con V y su número, por ejemplo: V1 (6): 6 pb');
    bloques.forEach(function (b) {
      var nom = 'V' + b.e.desde;
      if (b.e.desde !== out.length + 1) throw new Error(b.e.desde <= out.length ? 'La ' + nom + ' está repetida. Pega una sola pieza a la vez.' : 'Después de la V' + out.length + ' sigue la V' + (out.length + 1) + ', pero encontré la ' + nom + '.');
      if (b.e.hasta < b.e.desde || b.e.hasta > 400) throw new Error('Revisa los números de vuelta de la ' + nom + '.');
      for (var v = b.e.desde; v <= b.e.hasta; v++) {
        var prev = out.length ? out[out.length - 1].n : null, r = null, err = null;
        for (var k = 1; k <= Math.min(4, b.l.length) && !r; k++) { // una vuelta larga puede venir partida en varios renglones
          try { r = leerVuelta(b.l.slice(0, k).join(' '), prev, color, buscar); } catch (e) { err = err || e; }
        }
        if (!r) throw new Error('V' + v + ': ' + err.message);
        out.push(r);
      }
    });
    return out;
  }
  var api = { leerVuelta: leerVuelta, leerPatron: leerPatron };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.LREscrito = api;
})(this);
