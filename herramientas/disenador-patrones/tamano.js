/* Tamaño según el material: las MISMAS vueltas del diseño, medidas con la muestra de otro hilo.
   Solo usa muestras que Jennifer tejió o anotó, o un dato suyo (marcado «calculada»); un material sin muestra queda pendiente, no se estima.
   window.LRTamano: conMuestra(res, m), medir(caras, sin), muestras de fábrica y su guardado. m = {pb4, v4}: puntos y vueltas en 4 cm. */
(function (raiz) {
  'use strict';
  var DE_FABRICA = {
    'Miratex|Hilo Macramé': { pb4: 10, v4: 10, aguja: '2,5' },                                          // Jennifer, 19-dic-2026
    'Miratex|Hilo Crochet': { pb4: 20, v4: 20, aguja: '', calculada: 'Calculado con tu dato: este hilo es la mitad de grueso que el macramé. Falta confirmarlo con una muestra tejida.' }, // Jennifer, 26-dic-2026: «la mitad del tamaño del hilo macramé»
    'chenille': { nombre: 'Chenille (muestra del dinosaurio)', pb4: 6, v4: 4.5, aguja: '' }              // aguja sin registrar
  };
  var motor = function () { return raiz.LRMotor || require('./motor.js'); };

  // Largo del contorno de una forma, del anillo al final (la oreja es plana: solo su largo)
  function contorno(p) {
    if (p.forma === 'oreja' || (p.forma === 'dibujo' && p.plana)) return p.alto;
    var f = motor().perfil(p), N = 400, s = 0, a = f(0);
    for (var i = 1; i <= N; i++) { var b = f(p.alto * i / N); s += Math.hypot(p.alto / N, b - a); a = b; }
    return s;
  }
  // La misma pieza, con las mismas cuentas, tejida con otra muestra
  function conMuestra(res, m) {
    var w = 4 / m.pb4, h = 4 / m.v4, kw = w / res.anchoPunto, kh = h / res.altoVuelta, s = res.resumen, p = res.pieza;
    if (Math.abs(kw - 1) < 1e-9 && Math.abs(kh - 1) < 1e-9) return res;
    if (p && p.forma) { // el alto sale de lo que recorren las vueltas sobre la forma con su ancho nuevo
      var meta = contorno(p) * kh, q = Object.assign({}, p, { ancho: p.ancho * kw }); if (p.ancho2) q.ancho2 = p.ancho2 * kw;
      var lo = p.alto * Math.min(kw, kh) * 0.4, hi = p.alto * Math.max(kw, kh) * 1.6;
      for (var i = 0; i < 40; i++) { q.alto = (lo + hi) / 2; if (contorno(q) < meta) lo = q.alto; else hi = q.alto; }
      p = q;
    }
    return Object.assign({}, res, { pieza: p, anchoPunto: w, altoVuelta: h, resumen: Object.assign({}, s, { anchoReal: s.anchoReal * kw, altoReal: s.altoReal * kh, ovalo: (s.ovalo || 0) * kw }) });
  }
  // Caja del muñeco armado, sin contar las piezas sueltas que el 3D pone a un lado. sin = {clave: true}
  function medir(caras, sin) {
    var a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9], hay = false;
    caras.forEach(function (c) { if (c.tipo || !c.p || (sin && sin[c.key])) return; hay = true; c.p.forEach(function (q) { for (var i = 0; i < 3; i++) { if (q[i] < a[i]) a[i] = q[i]; if (q[i] > b[i]) b[i] = q[i]; } }); });
    return hay ? { ancho: b[0] - a[0], alto: b[1] - a[1], fondo: b[2] - a[2] } : null;
  }
  var vale = function (x) { return x && x.pb4 >= 1 && x.pb4 <= 40 && x.v4 >= 1 && x.v4 <= 40; };
  // Une lo guardado en el aparato y en la cuenta: de cada material gana lo último que se anotó
  function unir(a, b) {
    var r = Object.assign({}, a || {}); Object.keys(b || {}).forEach(function (k) { if (b[k] && (!r[k] || (b[k].t || 0) > (r[k].t || 0))) r[k] = b[k]; }); return r;
  }
  // Muestra de un material: la que anotó Jennifer o, si no, la de fábrica. null = falta
  function de(id, mias) { var x = (mias || {})[id]; return vale(x) && !x.fuera ? x : DE_FABRICA[id] || null; }
  var exp = { DE_FABRICA: DE_FABRICA, conMuestra: conMuestra, medir: medir, unir: unir, de: de, vale: vale };
  if (typeof module !== 'undefined' && module.exports) module.exports = exp; else raiz.LRTamano = exp;
})(typeof window !== 'undefined' ? window : globalThis);
