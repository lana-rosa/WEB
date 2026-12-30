/* Motor de patrones de Lana Rosa (paso 1).
   Forma + medidas + muestra -> vuelta por vuelta en punto bajo, con colores
   y el cambio de color sencillo: el último lazo del punto anterior se hace con el color nuevo.
   Funciona en el navegador (window.LRMotor) y en node (module.exports). */
(function (raiz) {
  'use strict';
  var FORMAS = {
    bola:     { nombre: 'Bola (cabeza)',         cerrada: true,  ancho2: false },
    huevo:    { nombre: 'Huevo',                 cerrada: true,  ancho2: false },
    pera:     { nombre: 'Pera (cuerpo sentado)', cerrada: false, ancho2: 'Ancho del cuello (cm)' },
    cilindro: { nombre: 'Cilindro (brazo, pata, cola)', cerrada: false, ancho2: false },
    cono:     { nombre: 'Cono (hocico, cuerno)', cerrada: false, ancho2: false },
    oreja:    { nombre: 'Oreja plana',           cerrada: false, ancho2: 'Ancho de la base (cm)' },
    circulo:  { nombre: 'Círculo plano',         cerrada: false, ancho2: false },
    media:    { nombre: 'Media esfera',          cerrada: false, ancho2: false },
    gota:     { nombre: 'Gota',                  cerrada: true,  ancho2: false },
    capsula:  { nombre: 'Salchicha (puntas redondas)', cerrada: true, ancho2: false },
    lata:     { nombre: 'Tarro (tapas planas)',  cerrada: true,  ancho2: false },
    dibujo:   { nombre: 'Dibujada con el dedo',  cerrada: true,  ancho2: false }
  };

  // Pieza plana (oreja, ala): se teje como tubo y se aplana, así que se mide a lo largo
  function esPlana(p) { return p.forma === 'oreja' || (p.forma === 'dibujo' && !!p.plana); }

  // Perfil de la forma: radio (cm) a la altura z (cm), z de 0 (anillo) a alto.
  function perfil(p) {
    var R = p.ancho / 2, H = p.alto, k = p.ancho2 ? Math.min(1, p.ancho2 / p.ancho) : 0.5;
    switch (p.forma) {
      case 'bola':
        return function (z) { var u = 2 * z / H - 1; return R * Math.sqrt(Math.max(0, 1 - u * u)); };
      case 'huevo':
        return function (z) {
          var u = 2 * z / H - 1;
          return R * Math.sqrt(Math.max(0, 1 - u * u)) * (1 - 0.16 * u) / 1.04;
        };
      case 'pera':
        // base plana y ancha, panza, y se angosta hasta el cuello
        return function (z) {
          var t = z / H, base = Math.min(1, R * 0.35 / H);
          if (t < base) { var v = t / base; return R * 0.97 * Math.sqrt(Math.max(0, 1 - (1 - v) * (1 - v))); }
          if (t < 0.32) return R * (0.97 + 0.03 * (t - base) / (0.32 - base));
          var w = (t - 0.32) / 0.68;
          return R * (k + (1 - k) * 0.5 * (1 + Math.cos(Math.PI * w)));
        };
      case 'cilindro':
        return function (z) { if (z < R) return Math.sqrt(Math.max(0, R * R - (R - z) * (R - z))); return R; };
      case 'cono':
        return function (z) { var punta = Math.min(R, H) * 0.25; if (z < punta) return Math.sqrt(Math.max(0, punta * punta - (punta - z) * (punta - z))) * 0.6 + R * 0.4 * z / H; return R * (0.15 + 0.85 * z / H); };
      case 'oreja':
        // pieza plana: el "radio" equivale a ancho/π para que 2πr = 2·ancho
        return function (z) {
          var t = z / H, W;
          if (t < 0.5) W = p.ancho * Math.sin(Math.PI * Math.min(1, t / 0.5) / 2);
          else W = p.ancho - (p.ancho - (p.ancho2 || p.ancho * 0.6)) * Math.sin(Math.PI * (t - 0.5));
          return W / Math.PI;
        };
      case 'circulo': return function (z) { return R * z / H; };
      case 'media':
        return function (z) { var u = 1 - z / H; return R * Math.sqrt(Math.max(0, 1 - u * u)); };
      case 'gota': // la punta primero y la bolita al final
        var bz = Math.min(R, H * 0.45);
        return function (z) { var t = z / (H - bz), u = (z - H + bz) / bz; return z < H - bz ? R * Math.sin(Math.PI / 2 * Math.pow(t, 1.25)) : R * Math.sqrt(Math.max(0, 1 - u * u)); };
      case 'capsula':
        var bc = Math.min(R, H / 2);
        return function (z) { var u = z < bc ? 1 - z / bc : z > H - bc ? 1 - (H - z) / bc : 0; return R * Math.sqrt(Math.max(0, 1 - u * u)); };
      case 'lata':
        var fo = H * 0.03;
        return function (z) { return R * Math.min(1, z / fo, (H - z) / fo); };
      case 'dibujo': // silueta.js: p.trazo = medio ancho de 0 a 100, de abajo hacia arriba; p.arriba = se empieza a tejer por arriba
        var tz = p.trazo && p.trazo.length > 1 ? p.trazo : [100, 100], nt = tz.length - 1, fd = H * 0.02;
        return function (z) {
          var u = Math.max(0, Math.min(1, z / H)); if (p.arriba) u = 1 - u;
          var i = Math.min(nt - 1, Math.floor(u * nt)), r = R * (tz[i] + (tz[i + 1] - tz[i]) * (u * nt - i)) / 100;
          if (p.plana) return r * 2 / Math.PI; // aplanada: 2πr = 2 anchos
          return r * Math.min(1, z / fd, p.cerrada ? (H - z) / fd : 1); // base y tapa planas si el dibujo no termina en punta
        };
    }
    throw new Error('Forma desconocida: ' + p.forma);
  }

  // Cuenta de puntos por vuelta siguiendo el perfil por longitud de arco.
  function cuentas(p, m) {
    var anchoPunto = 4 / m.pb4, altoVuelta = 4 / m.v4;
    var f = perfil(p), H = p.alto, N = 2000, arco = [0], rs = [f(0)];
    for (var i = 1; i <= N; i++) {
      var z0 = H * (i - 1) / N, z1 = H * i / N, r0 = f(z0), r1 = f(z1);
      var dr = esPlana(p) ? 0 : r1 - r0; // la oreja es plana: se mide a lo largo
      arco.push(arco[i - 1] + Math.sqrt((z1 - z0) * (z1 - z0) + dr * dr)); rs.push(r1);
    }
    var S = arco[N];
    function radioEn(s) {
      var lo = 0, hi = N; while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (arco[mid] < s) lo = mid; else hi = mid; }
      var a = arco[lo], b = arco[hi], t = b > a ? (s - a) / (b - a) : 0; return rs[lo] + (rs[hi] - rs[lo]) * t;
    }
    var cerrada = p.cerrada, total = cerrada ? Math.max(3, Math.round(S / altoVuelta)) : Math.max(2, Math.round(S / altoVuelta));
    var objetivos = [];
    for (var v = 1; v <= total; v++) {
      var s = cerrada ? (v - 0.5) * S / total : Math.min(S, (v - 0.5) * altoVuelta);
      objetivos.push(2 * Math.PI * radioEn(Math.min(S, s)) / anchoPunto);
    }
    var maxObj = Math.max.apply(null, objetivos), paso = maxObj < (p.forma === 'dibujo' ? 48 : 30) ? 3 : 6;
    var n = [6];
    for (var j = 1; j < objetivos.length; j++) {
      var prev = n[j - 1], T = objetivos[j];
      if (cerrada && j === objetivos.length - 1) T = 6;
      var d = Math.round((T - prev) / paso) * paso;
      d = Math.min(d, prev); d = Math.max(d, -Math.floor(prev / 2));
      if (p.forma === 'dibujo') d = Math.max(d, -Math.floor(prev / 2 / paso) * paso); // disminuciones siempre parejas
      if (p.forma === 'dibujo' && p.plana) d = Math.max(-6, Math.min(6, d)); // aplanada: más de 6 por vuelta la frunce
      var nuevo = Math.max(6, prev + d);
      if (Math.abs(nuevo - prev) < paso) nuevo = prev;
      n.push(nuevo);
    }
    if (p.forma === 'dibujo') for (var b = 2; b < n.length - 1; b++) if (n[b - 1] === n[b + 1]) n[b] = n[b - 1]; // sin subir y bajar por una sola vuelta
    // una pieza cerrada termina en 6: si quedó más grande, agrega vueltas de disminución
    if (cerrada) while (n[n.length - 1] > 6) n.push(Math.max(6, n[n.length - 1] - Math.min(6, Math.floor(n[n.length - 1] / 2))));
    return { n: n, anchoPunto: anchoPunto, altoVuelta: altoVuelta };
  }

  // Reparte |d| aumentos o disminuciones de forma pareja, corridos en cada vuelta.
  function operaciones(nEnt, d, desfase, correFijo) {
    if (d === 0) return rep('pb', nEnt);
    var k = Math.abs(d), op = d > 0 ? 'aum' : 'dism', usa = op === 'aum' ? 1 : 2, seg = nEnt / k;
    var marcas = {}, i;
    var corre = correFijo != null ? Math.min(correFijo, Math.floor(seg - usa)) : Math.round(desfase * (seg - usa)); // en las vueltas corridas, el primer aumento va a media distancia (redondeado hacia arriba, como la versión 3 del perrito)
    for (i = 0; i < k; i++) marcas[Math.floor(corre + i * seg)] = true;
    var res = []; i = 0;
    while (i < nEnt) {
      if (marcas[i] && (op === 'aum' || i + 1 < nEnt)) { res.push(op); i += usa; }
      else { res.push('pb'); i += 1; }
    }
    return res;
  }
  function rep(x, n) { var a = []; for (var i = 0; i < n; i++) a.push(x); return a; }
  // Puntos que salen de una operación: aum = 2, aum3 = 3, aum5-pa = 5 (cinco pa en el mismo punto: abanico)
  function sale(o) { var m = /^aum(\d?)/.exec(o); return o === 'salta' ? 0 : o === 'cruz' ? 2 : m ? +m[1] || 2 : 1; }
  function salen(ops) { return ops.reduce(function (s, o) { return s + sale(o); }, 0); }
  // Puntos con relieve: «pina5» = piña de 5 pa cerrados juntos; sin número, el patrón no dice de cuántos es.
  var RELIEVE = /^(pina|puff|popcorn)(\d?)$/;
  // alto de cada punto comparado con el pb (aproximado)
  var ALTO = { pd: 0.45, pb: 1, mpa: 1.45, pa: 2, pad: 2.7, pat: 3.4, cruz: 2 };
  function altoMedio(ops) { var s = 0, n = 0; ops.forEach(function (o) { if (o === 'salta' || o === 'cad' || o === 'hueco') return; /* el calado toma el alto de sus vecinos */ var k = sale(o); n += k; s += k * (ALTO[o.replace(/^(?:aum|dism)\d?-/, '')] || 1); }); return n ? s / n : 1; }
  function entran(ops) { var s = 0; ops.forEach(function (o) { s += o === 'dism3' ? 3 : o === 'cruz' || o.indexOf('dism') === 0 ? 2 : o === 'cad' ? 0 : 1; }); return s; }

  // Lo especial de cada punto que sale de la vuelta, para el 3D y la cuenta de hilo (null = punto corriente):
  // e = punto con dibujo propio (cruz, hueco = calado, cang, picot) y j = lugar dentro del cruzado; h también puede ser 'A' o 'P': relieve por delante o por detrás
  // r = relieve y k = de cuántos; h = 'T' o 'D', tejido solo en la hebra trasera o delantera; f = [lugar, total] dentro de un abanico.
  function marcas(vu) {
    var l = [], hay = false;
    (vu.ops || []).forEach(function (o, i) {
      var h = vu.heb && vu.heb[i] || '', r = RELIEVE.exec(o), n = sale(o), ab = n > 2 && /-(mpa|pa|pad)$/.test(o), e = { cruz: 'cruz', hueco: 'hueco', cang: 'cang', picot: 'picot' }[o];
      for (var j = 0; j < n; j++) { var x = null; if (h || r || ab || e) { x = {}; hay = true; if (e) { x.e = e; x.j = j; } if (h) x.h = h; if (r) { x.r = r[1]; x.k = +r[2] || (r[1] === 'puff' ? 3 : 5); } if (ab) x.f = [j, n]; } l.push(x); }
    });
    return hay ? l : null;
  }
  // Hilo que gasta comparado con un punto corriente (aproximado)
  function gasto(x) { return x && x.r ? x.k * (x.r === 'puff' ? 1.3 : 1.6) : 1; }

  // Color de cada punto: base, franjas (vueltas completas) y manchas (puntos seguidos centrados).
  function colorDe(p, v, n, i) {
    var c = p.color || 'BLANCO';
    (p.franjas || []).forEach(function (f) { if (v >= f.desde && v <= f.hasta) c = f.color; });
    (p.manchas || []).forEach(function (mm) {
      if (v < mm.desde || v > mm.hasta) return;
      var ancho = Math.min(n, mm.puntos), th = (i + 0.5) / n;
      var centro = mm.centro === 'inicio' ? 0 : 0.5;
      var dist = Math.abs(th - centro); dist = Math.min(dist, 1 - dist);
      if (dist * n < ancho / 2) c = mm.color;
    });
    return c;
  }

  // Aumentos o disminuciones juntos en una zona de la vuelta (frente, hocico, pie).
  function operacionesVentana(nEnt, d, centro, ancho, desfase) {
    if (d === 0) return rep('pb', nEnt);
    var k = Math.abs(d), op = d > 0 ? 'aum' : 'dism', usa = op === 'aum' ? 1 : 2;
    ancho = Math.max(ancho, k * usa); ancho = Math.min(ancho, nEnt);
    var paso = ancho / k, ini = centro - ancho / 2, marcas = {}, i;
    for (i = 0; i < k; i++) {
      var pos = Math.floor(ini + i * paso + desfase * (paso - usa));
      pos = ((pos % nEnt) + nEnt) % nEnt; if (op === 'dism' && pos === nEnt - 1) pos = nEnt - 2;
      while (marcas[pos] || (op === 'dism' && (marcas[pos - 1] || marcas[pos + 1]))) pos = (pos + usa) % (nEnt - 1);
      marcas[pos] = true;
    }
    var res = []; i = 0;
    while (i < nEnt) {
      if (marcas[i] && (op === 'aum' || i + 1 < nEnt)) { res.push(op); i += usa; } else { res.push('pb'); i++; }
    }
    return res;
  }

  // Aumentos o disminuciones en puntos exactos de la vuelta (para copiar un patrón ya escrito a mano).
  function operacionesMarcas(nEnt, d, pos) {
    var op = d > 0 ? 'aum' : 'dism', usa = op === 'aum' ? 1 : 2, marcas = {}, res = [], i = 0;
    pos.forEach(function (x) { marcas[x] = true; });
    while (i < nEnt) { if (marcas[i] && (op === 'aum' || i + 1 < nEnt)) { res.push(op); i += usa; } else { res.push('pb'); i++; } }
    return res;
  }

  // Arma una pieza desde la lista de puntos por vuelta (para plantillas).
  // def: { nombre, cuentas:[6,12,...], ventanas:{v:{centro:0..1, ancho:0..1}}, color:function(v,n,i), cerrada, plana }
  function desdeCuentas(def, m) {
    var n = def.cuentas, vueltas = [], w = 4 / m.pb4, h = 4 / m.v4;
    for (var v = 1; v <= n.length; v++) {
      var ops, d = v > 1 ? n[v - 1] - n[v - 2] : 0, vent = def.ventanas && def.ventanas[v];
      if (v === 1) ops = rep('pb', n[0]);
      else if (def.marcas && def.marcas[v] && d !== 0) ops = operacionesMarcas(n[v - 2], d, def.marcas[v]);
      else if (def.corre && def.corre[v] != null && d !== 0) ops = operaciones(n[v - 2], d, 0, def.corre[v]);
      else if (vent && d !== 0) ops = operacionesVentana(n[v - 2], d, vent.centro * n[v - 2], vent.ancho * n[v - 2], (v % 2) * 0.5);
      else ops = operaciones(n[v - 2], d, (v % 2) * 0.5);
      if (v > 1 && (entran(ops) !== n[v - 2] || salen(ops) !== n[v - 1])) throw new Error(def.nombre + ': cuenta mal en V' + v);
      var col = []; for (var i = 0; i < n[v - 1]; i++) col.push(def.color ? def.color(v, n[v - 1], i) : 'BLANCO');
      vueltas.push({ v: v, n: n[v - 1], ops: ops, col: col, cierre: col.slice() });
    }
    return terminar(vueltas, { nombre: def.nombre, cerrada: !!def.cerrada, forma: null }, w, h, !!def.plana);
  }

  // Pieza escrita a mano, vuelta por vuelta (escrito.js). def: { nombre, vueltas:[{ops, col}], cerrada, plana }
  function desdeVueltas(def, m) {
    var vs = def.vueltas.map(function (f, k) { return { v: k + 1, n: f.col.length, ops: f.ops.slice(), col: f.col.slice(), cierre: f.col.slice(), alto: altoMedio(f.ops) }; });
    def.vueltas.forEach(function (f, k) { if (f.resto) vs[k].resto = f.resto; }); // puntos sin tejer al final de la vuelta
    def.vueltas.forEach(function (f, k) { if (f.heb) vs[k].heb = f.heb.slice(); });
    if (!def.filas && def.vueltas.length && def.vueltas[0].cad) vs[0].cad = def.vueltas[0].cad; // inicio en óvalo
    if (def.filas && vs.length) { // tejido en filas de ida y vuelta: la F1 va sobre cadenas; «tiras» = pd de cada tira para amarrar
      vs[0].cad = entran(vs[0].ops) + 1;
      var u = vs[vs.length - 1], c = u.col.slice();
      if (def.tiras > 0) vs.push({ v: vs.length + 1, n: u.n, ops: rep('pb', u.n), col: c, cierre: c.slice(), tira: def.tiras });
      vs.forEach(function (x) { x.fila = true; });
    }
    return terminar(vs, { nombre: def.nombre, cerrada: !!def.cerrada && !def.filas, forma: null, filas: !!def.filas }, 4 / m.pb4, 4 / m.v4, !!def.plana || !!def.filas);
  }

  function terminar(vueltas, p, anchoPunto, altoVuelta, plana) {
    // cada punto se cierra con el color del punto que sigue (el último, con el primero de la vuelta siguiente)
    vueltas.forEach(function (vu, k) {
      for (var i = 0; i < vu.n; i++) vu.cierre[i] = i + 1 < vu.n ? vu.col[i + 1] : (vueltas[k + 1] ? vueltas[k + 1].col[0] : vu.col[i]);
    });
    vueltas.forEach(function (vu) { vu.texto = textoVuelta(vu); vu.tramos = tramos(vu); });
    // esquinas: salta puntos o agrega cadenas en la mitad (cola en zigzag); se teje como tubo aplanado
    var esq = !p.filas && vueltas.some(function (x, k) { return x.ops && (x.ops.indexOf('cad') >= 0 || (k < vueltas.length - 1 && (x.resto || x.ops.indexOf('salta') >= 0))); }); if (esq) plana = true;
    var n = vueltas.map(function (x) { return x.n; }), nmax = Math.max.apply(null, n), vmax = n.indexOf(nmax) + 1;
    return {
      pieza: p, vueltas: vueltas, anchoPunto: anchoPunto, altoVuelta: altoVuelta,
      resumen: {
        vueltas: n.length, maximo: nmax, vueltaMax: vmax,
        filas: !!p.filas, esquinas: esq, altoReal: vueltas.reduce(function (s, x) { return s + (x.alto || 1); }, 0) * altoVuelta, ovalo: vueltas[0] && !p.filas && vueltas[0].cad ? (vueltas[0].cad - 2) * anchoPunto : 0,
        anchoReal: p.filas ? nmax * anchoPunto : plana ? nmax * anchoPunto / 2 : nmax * anchoPunto / Math.PI,
        plana: plana, cerrada: p.cerrada, rellenar: p.cerrada ? Math.max(2, n.length - 3) : null
      }
    };
  }

  function generar(p, m) {
    var meta = FORMAS[p.forma]; if (!meta) throw new Error('Forma desconocida');
    p = Object.assign({}, p, { cerrada: p.cerrada != null ? p.cerrada : meta.cerrada });
    if (!(p.ancho > 0) || !(p.alto > 0)) throw new Error('Faltan medidas');
    var c = cuentas(p, m), n = c.n, vueltas = [];
    for (var v = 1; v <= n.length; v++) {
      var ops = v === 1 ? rep('pb', 6) : operaciones(n[v - 2], n[v - 1] - n[v - 2], (v % 2) * 0.5);
      if (v > 1 && (entran(ops) !== n[v - 2] || salen(ops) !== n[v - 1])) throw new Error('Cuenta mal en V' + v);
      var col = []; for (var i = 0; i < n[v - 1]; i++) col.push(colorDe(p, v, n[v - 1], i));
      vueltas.push({ v: v, n: n[v - 1], ops: ops, col: col, cierre: col.slice() });
    }
    // regla de cierre: el punto se cierra en el color del punto que va encima
    return terminar(vueltas, p, c.anchoPunto, c.altoVuelta, esPlana(p));
  }

  var INI = { BLANCO: 'B', NEGRO: 'N' };
  function corto(c) { return INI[c] || String(c).split(/\s+/).map(function (w) { return w.charAt(0); }).join(''); }
  // Cambio de color sencillo (Jennifer, 19-dic-2026): el último lazo del punto anterior se hace con el
  // color nuevo. Es la forma de siempre, así que el texto no lleva marcas; solo un aumento partido lo dice.
  var OTRO_T = { hueco: 'calado', cang: 'pb cangrejo', picot: 'pb con picot' };
  function fichas(vu) {
    var out = [], idx = 0;
    vu.ops.forEach(function (op, i) {
      var antes = out.length, r = RELIEVE.exec(op), ju = /^aum(\d)-(\w+)$/.exec(op) || /^aum([4-9])$/.exec(op);
      if (r) { out.push({ c: vu.col[idx], t: (r[1] === 'pina' ? 'piña' : r[1]) + (r[2] ? ' de ' + r[2] + (r[1] === 'puff' ? '' : ' pa') : '') }); idx++; }
      else if (ju) { out.push({ c: vu.col[idx], t: 'junto' + ju[1] + (ju[2] || 'pb') }); idx += +ju[1]; }
      else if (op === 'cruz') { out.push({ c: vu.col[idx], t: 'cruzado' }); idx += 2; }
      else if (OTRO_T[op] || op.indexOf('dism-') === 0) { out.push({ c: vu.col[idx], t: OTRO_T[op] || 'dism de ' + op.slice(5) }); idx++; }
      else if (op === 'salta') out.push({ c: vu.col[Math.max(0, idx - 1)] || '', t: 'salta' });
      else if (op.indexOf('aum-') === 0) { out.push({ c: vu.col[idx], t: 'aum de ' + op.slice(4) }); idx += 2; }
      else if (op === 'aum') {
        var a = vu.col[idx], b = vu.col[idx + 1]; idx += 2;
        if (a === b) out.push({ c: a, t: 'aum' });
        else out.push({ c: '', t: 'aum (' + a.toLowerCase() + ' + ' + b.toLowerCase() + ')' });
      } else if (op === 'aum3') { out.push({ c: vu.col[idx], t: 'aum de 3' }); idx += 3;
      } else if (op === 'dism3') { out.push({ c: vu.col[idx], t: 'dism de 3' }); idx++;
      } else { out.push({ c: vu.col[idx], t: op }); idx++; }
      if (out.length > antes) {
        var y = out[out.length - 1], hb = vu.heb && vu.heb[i] || ''; y.h = hb;
        if (hb === 'A' || hb === 'P') { y.t += hb === 'A' ? ' en RD' : ' en RT'; y.h = ''; } // relieve: se escribe punto por punto, «(1 pa en RD, 1 pa en RT) ×6»
      }
    });
    return out;
  }
  function comprimir(etq, larga) { // larga: repeticiones de más de 3 pasos (texturas.js)
    var runs = [];
    etq.forEach(function (t) { if (runs.length && runs[runs.length - 1][1] === t) runs[runs.length - 1][0]++; else runs.push([1, t]); });
    var it = runs.map(function (r) { return r[0] + ' ' + r[1]; }), res = [], i = 0;
    while (i < it.length) {
      var mejor = null;
      (larga ? [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : [2, 3]).forEach(function (per) {
        var k = 1;
        while (i + (k + 1) * per <= it.length && it.slice(i + k * per, i + (k + 1) * per).join('|') === it.slice(i, i + per).join('|')) k++;
        if (k >= 2 && (!mejor || k * per > mejor[0] * mejor[1])) mejor = [k, per];
      });
      if (mejor) {
        // «(1 aum, 1 pb) ×5, 1 aum, 10 pb» se escribe «(1 aum, 1 pb) ×6, 9 pb» (son los mismos puntos)
        var per = mejor[1], fin = i + mejor[0] * per, grupo = it.slice(i, i + per), ult = grupo[per - 1], mm = /^(\d+) pb$/.exec(it[fin + per - 1] || '');
        var q = /^(\d+) pb$/.exec(ult);
        if (q && mm && +mm[1] > +q[1] && it.slice(fin, fin + per - 1).join('|') === grupo.slice(0, per - 1).join('|')) {
          res.push('(' + grupo.join(', ') + ') ×' + (mejor[0] + 1)); it[fin + per - 1] = (+mm[1] - +q[1]) + ' pb'; i = fin + per - 1; continue;
        }
        res.push('(' + grupo.join(', ') + ') ×' + mejor[0]); i += mejor[0] * per;
      }
      else { res.push(it[i]); i++; }
    }
    return res.join(', ');
  }
  function tramos(vu) {
    var f = fichas(vu), bloques = [];
    f.forEach(function (x) { var u = bloques[bloques.length - 1]; if (u && u.c === x.c) u.t.push(x); else bloques.push({ c: x.c, t: [x] }); });
    var HEB = { T: 'en HT: ', D: 'en HD: ', '': 'en las dos hebras: ' }, visto = false;
    if (vu.tira) { // última fila con las tiras para amarrar, sin cortar el hilo
      var t = (vu.tira + 1) + ' cad y, desde la segunda cadena, ' + vu.tira + ' pd de regreso';
      return [{ color: vu.col[0], texto: 'tiras y borde, sin cortar el hilo: ' + t + '; ' + vu.n + ' pb por el borde de arriba; ' + t + '; 1 pd en el último pb. Corta y esconde la hebra' }];
    }
    return bloques.map(function (b, k) {
      var seg = []; b.t.forEach(function (q) { var u = seg[seg.length - 1]; if (u && u.h === q.h) u.t.push(q.t); else seg.push({ h: q.h, t: [q.t] }); });
      var x = seg.map(function (s) { if (s.h) visto = true; return (visto ? HEB[s.h] : '') + comprimir(s.t, vu.tex); }).join(', ')
        .replace(/(\d+) junto(\d)(\w+)/g, function (_, n, c, p) { var t = c + ' ' + p + ' en el mismo punto'; return n === '1' ? t : '(' + t + ') ×' + n; })
        .replace(/(\d+) (piña|puff|popcorn|cruzado|calado)/g, function (_, n, p) { return n + ' ' + p + (n === '1' ? '' : 's'); }).replace(/(^|[^\d])1 aum de 3/g, function (_, a) { return a + '3 pb en el mismo punto'; }).replace(/(\d+) salta/g, 'salta $1');
      return { color: b.c, texto: (k === 0 && vu.cad ? vu.cad + (vu.fila ? ' cad; desde la segunda cadena, ' : ' cad; ') : '') + x + (vu.cad && !vu.fila ? ' alrededor' : '') + (vu.resto && k === bloques.length - 1 ? ', deja ' + vu.resto + ' sin tejer' : '') };
    });
  }
  function textoVuelta(vu) {
    var t = tramos(vu).map(function (b) { return (b.color ? b.color + ' ' : '') + b.texto; }).join(' · ');
    if (vu.v === 1 && !vu.fila && !vu.cad) t = t.replace(/(\d+) pb/, '$1 pb en am');
    return (vu.fila ? 'F' : 'V') + vu.v + ' (' + vu.n + '): ' + t;
  }

  // Vuelve a escribir el texto de una pieza después de cambiar colores a mano (pintura sobre el 3D).
  function retexto(res) { return terminar(res.vueltas, res.pieza, res.anchoPunto, res.altoVuelta, res.resumen.plana); }
  var api = { marcas: marcas, gasto: gasto, sale: sale, FORMAS: FORMAS, generar: generar, desdeCuentas: desdeCuentas, desdeVueltas: desdeVueltas, retexto: retexto, perfil: perfil, operaciones: operaciones, operacionesVentana: operacionesVentana };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.LRMotor = api;
})(this);
