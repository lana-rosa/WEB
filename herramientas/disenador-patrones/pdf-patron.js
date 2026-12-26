/* Arma los PDF con la imagen de Lana Rosa (hoja carta). window.LRPdf:
   propio(d)     patrón propio: portada, ficha técnica, materiales, piezas con foto, armado y observaciones
   traduccion(d) traducción de un patrón comprado, para uso de quien lo compró: sin la marca como autora
   Las dos devuelven un Blob. Las librerías se cargan solo al pedir el primer PDF. */
(function (raiz) {
  'use strict';
  var AN = 215.9, AL = 279.4, MX = 18, ABAJO = AL - 20, UTIL = AN - 2 * MX;
  var ROSA = '#E74E96', FUERTE = '#C2337F', SUAVE = '#FBE4EF', CLARO = '#FEF2F7', LILA = '#ECEDFE', TINTA = '#2b2228', GRIS = '#6d5f67', LINEA = '#F1D6E3';
  var MARCA = { nombre: 'Lana Rosa Crochet', web: 'lanarosacrochet.com', correo: 'contacto@lanarosacrochet.com', ig: '@lanarosacrochet', wa: '320 507 2801' };
  var ABREV = [['am', 'anillo mágico', /\bam\b/], ['cad', 'cadena', /\bcad\b/], ['pd', 'punto deslizado', /\bpd\b/], ['pb', 'punto bajo', /\bpb\b/], ['mpa', 'medio punto alto', /\bmpa\b/], ['pa', 'punto alto', /\bpa\b/], ['pad', 'punto alto doble', /\bpad\b/], ['pat', 'punto alto triple: tres lazadas antes de picar', /\bpat\b/], ['cruzado', 'dos pa en X: salta 1, 1 pa en el siguiente y 1 pa en el que saltaste', /cruzado/], ['calado', '1 cad y salta 1 punto: queda un huequito', /calado/], ['cangrejo', 'pb tejido al revés, de izquierda a derecha', /cangrejo/], ['con picot', '1 pb, 3 cad y 1 pd en ese mismo pb', /con picot/], ['RD', 'en relieve por delante: rodea el palito del punto de abajo por el frente', /\bRD\b/], ['RT', 'en relieve por detrás: rodea el palito del punto de abajo por atrás', /\bRT\b/], ['aum', 'aumento: dos puntos en el mismo punto', /\baum\b/], ['dism', 'disminución: dos puntos cerrados juntos', /\bdism\b/], ['piña', 'varios pa cerrados juntos: un bultico', /piña/], ['popcorn', 'varios pa unidos arriba: una bolita', /popcorn/], ['puff', 'varias lazadas largas cerradas juntas', /puff/], ['HD', 'solo la hebra de adelante', /\bHD\b/], ['HT', 'solo la hebra de atrás', /\bHT\b/]];
  var listo = null;
  function preparar() {
    return listo || (listo = Promise.all([raiz.LRTraductor.cargar('vendor/jspdf.umd.min.js'), raiz.LRTraductor.cargar('vendor/pdf-base.js')]).catch(function (e) { listo = null; throw e; }));
  }
  var limpio = function (s) { return String(s == null ? '' : s).replace(/[‐‑‒]/g, '-').replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/→/g, '>').replace(/✓/g, '').normalize('NFC'); };
  var oscuro = function (h) { var n = parseInt(h.slice(1), 16); return ((n >> 16) * 299 + (n >> 8 & 255) * 587 + (n & 255) * 114) / 1000 < 140; };
  var cm = function (x) { return (Math.round(x * 10) / 10).toString().replace('.', ','); };

  function Hoja(titulo) {
    var J = raiz.jspdf.jsPDF, d = new J({ unit: 'mm', format: 'letter', compress: true }), B = raiz.LRPdfBase;
    Object.keys(B.fuentes).forEach(function (k) { var f = k.split('-'); d.addFileToVFS(k + '.ttf', B.fuentes[k]); d.addFont(k + '.ttf', f[0], f[1]); });
    d.setProperties({ title: titulo, creator: 'Diseñador de patrones de Lana Rosa Crochet' });
    this.d = d; this.y = 20; this.B = B;
  }
  Hoja.prototype = {
    letra: function (t, tam, color) { var f = { n: ['Hanken', 'normal'], b: ['Hanken', 'bold'], t: ['DynaPuff', 'normal'] }[t]; this.d.setFont(f[0], f[1]); this.d.setFontSize(tam); this.d.setTextColor(color || TINTA); return this; },
    pag: function () { this.d.addPage(); this.y = 20; },
    cabe: function (alto) { if (this.y + alto > ABAJO) { this.pag(); return false; } return true; },
    partir: function (s, w) { return this.d.splitTextToSize(limpio(s), w); },
    // párrafo que salta de página renglón por renglón
    parrafo: function (s, o) {
      o = o || {}; var tam = o.tam || 10.5, x = o.x || MX, w = o.w || UTIL, alto = tam * 0.5, h = this; h.letra(o.f || 'n', tam, o.color);
      String(s || '').split('\n').forEach(function (p) { if (!p.trim()) return; h.partir(p, w).forEach(function (l) { h.cabe(alto); h.letra(o.f || 'n', tam, o.color); h.d.text(l, x, h.y + tam * 0.27); h.y += alto; }); h.y += o.entre == null ? 1.6 : o.entre; });
    },
    titulo: function (s, junto) { this.cabe(12 + (junto || 14)); this.y += 3; this.letra('t', 16, FUERTE); this.d.text(limpio(s), MX, this.y + 5); this.y += 8; this.d.setDrawColor(LINEA); this.d.setLineWidth(0.6); this.d.line(MX, this.y, AN - MX, this.y); this.y += 4.5; },
    // caja de color con texto adentro
    caja: function (s, color) { var l = [], h = this; h.letra('n', 10); String(s).split('\n').forEach(function (p) { l = l.concat(h.partir(p, UTIL - 12)); }); var alto = l.length * 5 + 7; h.cabe(alto); h.d.setFillColor(color || CLARO); h.d.roundedRect(MX, h.y, UTIL, alto, 3, 3, 'F'); h.letra('n', 10); l.forEach(function (x, i) { h.d.text(x, MX + 6, h.y + 7 + i * 5); }); h.y += alto + 4; },
    pasos: function (l) {
      var h = this; l.forEach(function (p, i) { h.letra('n', 10.5); var r = h.partir(p, UTIL - 11), a = Math.max(8, r.length * 5.2 + 2); h.cabe(Math.min(a, 60)); h.d.setFillColor(ROSA); h.d.circle(MX + 3, h.y + 2.8, 3, 'F'); h.letra('b', 9, '#ffffff'); h.d.text(String(i + 1), MX + 3, h.y + 3.9, { align: 'center' }); h.letra('n', 10.5); r.forEach(function (x) { if (h.y + 5 > ABAJO) h.pag(); h.letra('n', 10.5); h.d.text(x, MX + 10, h.y + 4); h.y += 5.2; }); h.y += 2.4; });
    },
    // foto recortada con esquinas redondas; img = {src, w, h}. Si «entera», se ve completa.
    foto: function (img, x, y, w, alto, entera) {
      var d = this.d, k = entera ? Math.min(w / img.w, alto / img.h) : Math.max(w / img.w, alto / img.h), iw = img.w * k, ih = img.h * k;
      if (entera) { x += (w - iw) / 2; y += (alto - ih) / 2; w = iw; alto = ih; }
      d.saveGraphicsState(); d.roundedRect(x, y, w, alto, 4, 4, null); d.clip(); d.discardPath();
      d.addImage(img.src, /^data:image\/png/.test(img.src) ? 'PNG' : 'JPEG', x + (w - iw) / 2, y + (alto - ih) / 2, iw, ih, undefined, 'FAST'); d.restoreGraphicsState();
    },
    // tabla de vueltas. filas = [{v, n, partes:[{color, hex, texto}], alerta}] ; ancho limitado mientras haya foto al lado
    vueltas: function (filas, foto) {
      var h = this, d = h.d;
      filas.forEach(function (f, i) {
        var angosto = foto && foto.pag === d.getNumberOfPages() && h.y < foto.hasta, w = UTIL - (angosto ? foto.w + 6 : 0), xt = MX + 40, trozos = [], x = xt, r = 0;
        h.letra('n', 10.5);
        f.partes.forEach(function (p) {
          if (p.color) { h.letra('b', 8); var cw = d.getTextWidth(limpio(p.color)) + 4; if (x > xt && x + cw > MX + w) { x = xt; r++; } trozos.push({ x: x, r: r, chip: p.color, hex: p.hex || '#cccccc', w: cw }); x += cw + 1.5; h.letra('n', 10.5); }
          limpio(p.texto).split(/\s+/).forEach(function (q) { var a = d.getTextWidth(q); if (x > xt && x + a > MX + w) { x = xt; r++; } trozos.push({ x: x, r: r, s: q }); x += a + 1.3; });
        });
        var alto = (r + 1) * 5.4 + 2.2; if (!h.cabe(alto)) { h.y += 0; }
        if (i % 2 === 0) { d.setFillColor(CLARO); d.rect(MX, h.y, w, alto, 'F'); }
        h.letra('b', 10.5, FUERTE); d.text(limpio(f.v), MX + 2, h.y + 5); if (f.n != null) { h.letra('n', 9.5, GRIS); d.text('(' + f.n + ')', MX + 26, h.y + 5); }
        trozos.forEach(function (t) { var y = h.y + 5 + t.r * 5.4; if (t.chip) { d.setFillColor(t.hex); d.setDrawColor('#c9b8c1'); d.setLineWidth(0.2); d.roundedRect(t.x, y - 3.6, t.w, 4.7, 1.2, 1.2, 'FD'); h.letra('b', 8, oscuro(t.hex) ? '#ffffff' : TINTA); d.text(limpio(t.chip), t.x + 2, y - 0.2); } else { h.letra('n', 10.5); d.text(t.s, t.x, y); } });
        h.y += alto;
      });
      h.y += 2;
    },
    // tabla de dos columnas de datos
    datos: function (l) {
      var h = this, w = (UTIL - 6) / 2;
      for (var i = 0; i < l.length; i += 2) {
        var par = l.slice(i, i + 2).map(function (x) { h.letra('b', 11); return h.partir(x[1], w - 10); }), alto = Math.max.apply(null, par.map(function (p) { return p.length; })) * 5.2 + 10; h.cabe(alto + 3);
        par.forEach(function (p, j) { var x = MX + j * (w + 6); h.d.setFillColor(j ^ (i / 2 % 2) ? LILA : CLARO); h.d.roundedRect(x, h.y, w, alto, 3, 3, 'F'); h.letra('n', 9, GRIS); h.d.text(limpio(l[i + j][0]), x + 5, h.y + 5.5); var pend = /^Pendiente/.test(l[i + j][1]); h.letra(pend ? 'n' : 'b', 11, pend ? GRIS : TINTA); p.forEach(function (t, k) { h.d.text(t, x + 5, h.y + 11 + k * 5.2); }); });
        h.y += alto + 3;
      }
      h.y += 2;
    },
    abreviaturas: function (todo) {
      var h = this, l = ABREV.filter(function (a) { return a[2].test(todo); }); h.titulo('Abreviaturas', 12); var w = UTIL / 2;
      l.concat([['V', 'vuelta'], ['(n)', 'puntos al terminar la vuelta']]).forEach(function (a, i) { if (i % 2 === 0) h.cabe(6); var x = MX + (i % 2) * w; h.letra('b', 10.5, FUERTE); h.d.text(a[0], x, h.y + 4); h.letra('n', 10); h.d.text(a[1], x + (a[0].length > 5 ? 19 : 13), h.y + 4); if (i % 2) h.y += 6; else if (i === l.length + 1) h.y += 6; }); h.y += 2;
    },
    pie: function (izq, der) { var d = this.d, n = d.getNumberOfPages(); for (var i = 1; i <= n; i++) { d.setPage(i); this.letra('n', 8.5, GRIS); d.text(limpio(izq), MX, AL - 10); d.text((der ? limpio(der) + '   ·   ' : '') + i + ' de ' + n, AN - MX, AL - 10, { align: 'right' }); } },
    blob: function () { return this.d.output('blob'); }
  };
  var lineas = function (t) { return String(t || '').split('\n').map(function (x) { return x.replace(/^\s*(?:[-•*]|\d+[.)])\s*/, '').trim(); }).filter(Boolean); };

  // d = {titulo, disenador, final, piezas:[{nombre, cantidad, foto, esDibujo, nota, medir, vueltas, cierre}], ficha:[[nombre, valor]], materiales:[], hilos:[{hex, nombre, cuanto}], caracteristicas, observaciones, armado:[], tejido, dibujo}
  async function propio(d) {
    await preparar(); var h = new Hoja(d.titulo), p = h.d, casa = /lana\s*rosa/i.test(d.disenador), M = h.B.logoMedida, i;
    // portada
    p.setFillColor(SUAVE); p.rect(0, 0, AN, 62, 'F'); p.setFillColor('#ffffff');
    if (casa) { var lw = 62, lh = lw * M[1] / M[0]; p.addImage(h.B.logo, 'PNG', (AN - lw) / 2, 11, lw, lh, 'logo', 'FAST'); }
    else { h.letra('n', 12, GRIS); p.text('Patrón de crochet de', AN / 2, 26, { align: 'center' }); h.letra('t', 26, FUERTE); p.text(h.partir(d.disenador, UTIL)[0], AN / 2, 40, { align: 'center' }); }
    var fy = 72, fh = 128; if (d.final) { if (d.finalEsDibujo) { p.setDrawColor(LINEA); p.setLineWidth(0.6); p.roundedRect(MX + 12, fy - 3, UTIL - 24, fh + 6, 4, 4, 'S'); } else { p.setFillColor(CLARO); p.roundedRect(MX + 12, fy, UTIL - 24, fh, 4, 4, 'F'); } var rz = d.final.w / d.final.h / ((UTIL - 24) / fh); h.foto(d.final, MX + 12, fy, UTIL - 24, fh, d.finalEsDibujo || rz < 0.8 || rz > 1.25); } else { p.setFillColor(CLARO); p.roundedRect(MX + 12, fy, UTIL - 24, fh, 4, 4, 'F'); h.letra('n', 12, GRIS); p.text('Foto del muñeco terminado: pendiente', AN / 2, fy + fh / 2, { align: 'center' }); }
    h.letra('t', 30, FUERTE); var tt = h.partir(d.titulo, UTIL).slice(0, 2); tt.forEach(function (l, k) { p.text(l, AN / 2, 216 + k * 12, { align: 'center' }); });
    h.y = 216 + tt.length * 12; h.letra('n', 13); p.text(limpio('Diseñado por ' + d.disenador), AN / 2, h.y - 2, { align: 'center' });
    h.letra('n', 11, GRIS); p.text(limpio(d.resumen), AN / 2, h.y + 6, { align: 'center' });
    if (d.finalEsDibujo) p.text('La imagen es el dibujo en 3D del patrón, no una foto.', AN / 2, h.y + 13, { align: 'center' });
    // ficha
    h.pag(); h.titulo('Ficha técnica', 30); h.datos(d.ficha);
    h.caja((d.tejido ? '' : 'Este patrón todavía no se ha tejido: falta la prueba con hilo.\n') + (d.malas ? 'BORRADOR: ' + (d.malas === 1 ? 'hay una vuelta marcada' : 'hay ' + d.malas + ' vueltas marcadas') + ' con (!) porque la cuenta no cuadra.\n' : '') + 'Se teje en espiral, con un marcador al final de cada vuelta, menos en las piezas en filas. Para cambiar de color, el último lazo del punto anterior se hace con el color nuevo.\nLas medidas y la cantidad de hilo son aproximadas: cambian si tejes más apretado o más flojo. ' + (d.mide === false ? '' : 'Cada pieza dice en qué vuelta medir con la regla.'), d.tejido ? CLARO : LILA);
    if (lineas(d.caracteristicas).length) { h.titulo('Características'); lineas(d.caracteristicas).forEach(function (x) { h.parrafo('•  ' + x, { entre: 0.6 }); }); h.y += 2; }
    h.titulo('Materiales', 20);
    if (!d.hilos.length && !lineas(d.materiales).length) h.parrafo('Pendiente.', { color: GRIS });
    d.hilos.forEach(function (x) { h.cabe(7); p.setFillColor(x.hex); p.setDrawColor('#c9b8c1'); p.setLineWidth(0.2); p.circle(MX + 3, h.y + 2.6, 2.6, 'FD'); h.letra('b', 10.5); p.text(limpio(x.nombre), MX + 9, h.y + 4); h.letra('n', 10, GRIS); p.text(limpio(x.cuanto), AN - MX, h.y + 4, { align: 'right' }); h.y += 7; });
    lineas(d.materiales).forEach(function (x) { h.parrafo('•  ' + x, { entre: 0.4 }); }); h.y += 2;
    h.abreviaturas(d.piezas.map(function (z) { return z.vueltas.map(function (v) { return v.partes.map(function (q) { return q.texto; }).join(' '); }).join(' '); }).join(' '));
    // piezas
    if (h.y > AL * 0.5) h.pag();
    d.piezas.forEach(function (z, k) {
      var alto = z.foto ? 62 : 14 + 7.6 * Math.min(6, (z.bloques || z.vueltas).length); if (k && h.y + alto + 14 > ABAJO) h.pag();
      h.titulo(z.nombre + (z.cantidad > 1 ? '  ×' + z.cantidad : ''), z.foto ? 66 : 24); var F = null;
      if (z.foto) { F = { w: 58, pag: p.getNumberOfPages(), hasta: h.y + (z.esDibujo ? 63 : 60) }; h.foto(z.foto, AN - MX - 58, h.y, 58, 56, z.esDibujo); if (z.esDibujo) { h.letra('n', 8, GRIS); p.text('Dibujo 3D', AN - MX - 29, h.y + 60, { align: 'center' }); } }
      var w = UTIL - (F ? 64 : 0); if (z.nota) h.parrafo(z.nota, { w: w, tam: 10 }); if (z.medir) h.parrafo(z.medir, { w: w, tam: 9.5, color: GRIS }); h.y += 1;
      if (z.bloques) { var jj = [], sale = function () { if (jj.length) h.vueltas(jj, F); jj = []; }; z.bloques.forEach(function (b) { if (b.t) { sale(); h.parrafo(b.t, { w: UTIL - (F && p.getNumberOfPages() === F.pag && h.y < F.hasta ? 64 : 0), entre: 0.8 }); } else jj.push(b); }); sale(); } else h.vueltas(z.vueltas, F);
      if (z.cierre) h.parrafo(z.cierre); if (F && p.getNumberOfPages() === F.pag) h.y = Math.max(h.y, F.hasta); h.y += 3;
    });
    h.titulo('Armado', 20); var ar = lineas(d.armado); if (ar.length) h.pasos(ar); else h.parrafo('Pendiente.', { color: GRIS });
    if (d.extras && d.extras.length) { h.titulo('Más fotos', 66); for (i = 0; i < d.extras.length; i += 2) { h.cabe(66); d.extras.slice(i, i + 2).forEach(function (f, j) { h.foto(f, MX + j * (UTIL / 2 + 2), h.y, UTIL / 2 - 2, 62); }); h.y += 66; } }
    if (lineas(d.observaciones).length) { h.titulo('Observaciones'); lineas(d.observaciones).forEach(function (x) { h.parrafo('•  ' + x, { entre: 0.8 }); }); }
    if (casa) { h.cabe(34); h.y += 4; p.setFillColor(SUAVE); p.roundedRect(MX, h.y, UTIL, 26, 4, 4, 'F'); h.letra('t', 13, FUERTE); p.text('¡Gracias por tejer con Lana Rosa!', AN / 2, h.y + 10, { align: 'center' }); h.letra('n', 10); p.text(limpio(MARCA.web + '   ·   Instagram ' + MARCA.ig + '   ·   WhatsApp ' + MARCA.wa), AN / 2, h.y + 18, { align: 'center' }); h.y += 30; }
    h.pie(casa ? MARCA.nombre + '  ·  ' + MARCA.web : 'Diseñado por ' + d.disenador + '  ·  Elaborado en la aplicación de Lana Rosa Crochet', d.titulo.slice(0, 40)); return h.blob();
  }

  function fila(f, color, hexDe) { return { v: f.letra + f.de + (f.a > f.de ? ' a ' + f.letra + f.a : ''), n: f.n, partes: (color ? [{ color: color.toUpperCase(), hex: hexDe(color), texto: '' }] : []).concat({ texto: f.ops + (f.estado === 'mal' ? '  (!)' : '') }) }; }
  // d = {titulo, autora, filas (de LRTraductor.revisa), hexDe(nombre)}
  async function traduccion(d) {
    await preparar(); var h = new Hoja(d.titulo), p = h.d, dudas = d.filas.filter(function (f) { return f.estado === 'mal'; }).length;
    p.setFillColor(SUAVE); p.rect(0, 0, AN, 46, 'F'); h.letra('t', 24, FUERTE); h.partir(d.titulo, UTIL).slice(0, 2).forEach(function (l, i) { p.text(l, MX, 20 + i * 10); });
    h.letra('n', 11); p.text(limpio('Patrón original de ' + (d.autora || '(pendiente: nombre de la autora)')), MX, 38); h.y = 53;
    h.caja('Traducción al español para uso propio de quien compró el patrón. No se publica ni se vende.' + (dudas ? '\nHay ' + dudas + (dudas === 1 ? ' vuelta marcada con (!)' : ' vueltas marcadas con (!)') + ': la cuenta no cuadra. Compárala con el original antes de tejer.' : ''));
    var junta = [], color = null, suelta = function () { if (junta.length) h.vueltas(junta); junta = []; }, enAbrev = false;
    d.filas.forEach(function (f) {
      if (f.tipo === 'pagina') return;
      if (f.tipo === 'vuelta') { junta.push(fila(f, color, d.hexDe)); color = null; return; }
      suelta();
      if (f.tipo === 'seccion') { var n = f.sec.nombre + (f.sec.cantidad > 1 ? '  ×' + f.sec.cantidad : ''); if (n !== enAbrev) h.titulo(n); enAbrev = n; }
      else if (f.tipo === 'color') color = f.color;
      else h.parrafo(f.t.replace(/^[-•]\s*/, '•  '), { entre: 0.8 });
    });
    suelta(); h.pie('Traducción para uso propio', d.titulo.slice(0, 50)); return h.blob();
  }
  raiz.LRPdf = { propio: propio, traduccion: traduccion, fila: fila, cm: cm, lineas: lineas };
})(window);
