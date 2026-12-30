/* Pestaña «Ficha y PDF» y «Traducir un patrón». Usa traductor.js y pdf-patron.js.
   Lo largo (traducción, texto original, ficha) va aparte del diseño: en este aparato, IndexedDB «lrFichas»; en la cuenta,
   data/users/<id>/lists/fichas/<id del diseño>. Así no llena la biblioteca ni toca los diseños que ya existen.
   Las fotos quedan en este aparato y, si la página lo permite, en los archivos de la página (assets); el PDF original, solo en este aparato.
   window.LRFicha.iniciar(ctx) -> {mostrar, dibujar}. */
(function (raiz) {
  'use strict';
  var T = raiz.LRTraductor, P = raiz.LRPdf;
  var $ = function (i) { return document.getElementById(i); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  // ---------- guardar en este aparato ----------
  var base = null;
  function idb() { return base || (base = new Promise(function (si, no) { var r = indexedDB.open('lrFichas', 1); r.onupgradeneeded = function () { r.result.createObjectStore('d'); }; r.onsuccess = function () { si(r.result); }; r.onerror = function () { base = null; no(r.error); }; })); }
  function local(k, v) { // sin v lee; con v guarda
    return idb().then(function (b) { return new Promise(function (si, no) { var t = b.transaction('d', v === undefined ? 'readonly' : 'readwrite'), q = v === undefined ? t.objectStore('d').get(k) : t.objectStore('d').put(v, k); t.oncomplete = function () { si(q.result); }; t.onerror = t.onabort = function () { no(t.error); }; }); });
  }
  var copia = function (o) { return JSON.parse(JSON.stringify(o)); };

  function iniciar(ctx) {
    var F = null, Fid = null, doc = null, docId = null, tG = null, turno = 0, traduciendo = false, urls = {}, editando = null;

    async function traer(id) {
      var a = null, b = null; try { a = await local('f:' + id); } catch (e) {}
      var n = ctx.nube(); if (n) try { var s = await Promise.race([n.doc(id).get(), new Promise(function (_, no) { setTimeout(function () { no(new Error('tarda')); }, 8000); })]); if (s.exists) b = copia(s.data()); } catch (e) {}
      return a && b ? (b.actualizado || 0) > (a.actualizado || 0) ? b : a : a || b;
    }
    function dice(t, mal) { var e = $('fi-guardado'); if (e) { e.textContent = t; e.className = 'nota' + (mal ? ' mal' : ''); } }
    async function guardaYa() {
      clearTimeout(tG); tG = null; if (!F) return; var id = Fid, d = copia(F), ok = false, enCuenta = false; 
      try { await local('f:' + id, d); ok = true; } catch (e) {}
      var n = ctx.nube(); if (n) try { await n.doc(id).set(d); enCuenta = true; } catch (e) {}
      if (id === Fid) dice(enCuenta ? 'Guardado en tu cuenta.' : ok ? 'Guardado en este aparato.' : 'No se pudo guardar. Descarga el PDF antes de salir.', !ok && !enCuenta);
    }
    function guarda() { F.actualizado = Date.now(); dice('Guardando…'); clearTimeout(tG); tG = setTimeout(guardaYa, 700); }
    // Trae la ficha del diseño abierto. Una copia de un diseño empieza con la ficha del original y desde ahí va aparte.
    async function cargar() {
      var E = ctx.E(), id = E.disenoId; if (!id) return null; if (Fid === id && F) return F;
      if (tG) await guardaYa(); var mio = ++turno, f = await traer(id);
      if (!f && E.fichaDe && E.fichaDe !== id) { f = await traer(E.fichaDe); if (f) { f = copia(f); f.actualizado = Date.now(); } }
      if (mio !== turno) return null;
      F = f || { tipo: E.traduccion ? 'traduccion' : E.subida ? 'subida' : 'propia', fotos: {}, actualizado: 0 }; F.fotos = F.fotos || {}; Fid = id; editando = null; return F;
    }

    // ---------- fotos ----------
    function achicar(file) {
      return new Promise(function (si, no) { var i = new Image(), u = URL.createObjectURL(file); i.onload = function () { var k = Math.min(1, 1400 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(si, 'image/jpeg', 0.84); }; i.onerror = function () { URL.revokeObjectURL(u); no(new Error('No pude abrir esa foto. Prueba con una JPG o PNG.')); }; i.src = u; });
    }
    async function ponerFoto(clave, file) {
      var id = Fid, f = F, b = await achicar(file), n = 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), r = { l: n };
      try { await local('b:' + n, b); } catch (e) { r.l = ''; }
      if (ctx.assets()) try { r.id = (await ctx.assets().upload(b)).id; } catch (e) {}
      if (!r.l && !r.id) throw new Error('No se pudo guardar la foto en este aparato.');
      if (id !== Fid) return; urls[n] = URL.createObjectURL(b); if (clave === 'extra') (f.fotos.extra = f.fotos.extra || []).push(r); else f.fotos[clave] = r; guarda(); dibujar();
    }
    async function urlFoto(r) {
      if (!r) return null; if (r.l && urls[r.l]) return urls[r.l]; var b = null; if (r.l) try { b = await local('b:' + r.l); } catch (e) {}
      if (!b && r.id) try { var q = await fetch('/_blob/' + encodeURIComponent(r.id)); if (q.ok) { b = await q.blob(); if (r.l) local('b:' + r.l, b).catch(function () {}); } } catch (e) {}
      if (!b) return null; var u = URL.createObjectURL(b); if (r.l) urls[r.l] = u; return u;
    }
    async function paraPdf(r) {
      var u = await urlFoto(r); if (!u) return null;
      return new Promise(function (si) { var i = new Image(); i.onload = function () { var c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); si({ src: c.toDataURL('image/jpeg', 0.86), w: i.width, h: i.height }); }; i.onerror = function () { si(null); }; i.src = u; });
    }

    // ---------- pestaña ----------
    async function mostrar() {
      if (!F || Fid !== ctx.E().disenoId) { $('v-ficha').innerHTML = '<p class="vacio">Abriendo la ficha…</p>'; await cargar(); } dibujar();
    }
    function dibujar() { if (!F || Fid !== ctx.E().disenoId) return; document.body.classList.toggle('traducido', F.tipo !== 'propia'); if (F.tipo === 'traduccion') pintaTrad(); else pintaPropia(); }

    // ---------- patrón propio ----------
    // Patrón propio subido en un archivo: las piezas salen del texto. Las secciones de materiales, armado, etc. llenan la ficha.
    var FICHA = [['materiales', /^(materiales|instrumentos)/i], ['armado', /^(armado|ensamblaje|ensamble|montaje)/i], ['caracteristicas', /^caracter/i], ['observaciones', /^(observaciones|notas|consejos)/i], ['', /^abreviaturas/i]];
    function secciones() {
      var l = [], a = null, dato = {}, grupo = '', R = T.revisa(F.texto || '').filter(function (f) { return f.tipo !== 'pagina'; });
      R.forEach(function (f, i) {
        if (f.tipo === 'seccion') {
          if (!R[i + 1] || R[i + 1].tipo === 'seccion') { grupo = f.sec.nombre; return; } // título sin nada debajo («CERDO»): es el grupo de las piezas que siguen
          var n = f.sec.nombre; if (a && a.corto === n) return; // la misma pieza sigue en otra página
          var c = (grupo && !FICHA.some(function (y) { return y[1].test(n); }) ? grupo + ': ' + n : n), k = 1; while (l.some(function (x) { return x.nombre === c + (k > 1 ? ' ' + k : ''); })) k++;
          a = { nombre: c + (k > 1 ? ' ' + k : ''), corto: n, cantidad: f.sec.cantidad, f: [] }; l.push(a); return;
        }
        if (!a) { a = { nombre: ctx.E().titulo || 'Patrón', cantidad: 1, f: [] }; l.push(a); } a.f.push(f);
      });
      l = l.filter(function (x) { var c = FICHA.find(function (y) { return y[1].test(x.nombre); }); if (c && !x.f.some(function (f) { return f.tipo === 'vuelta'; })) { if (c[0]) dato[c[0]] = x.f.map(function (f) { return f.t; }).join('\n'); return false; } return x.f.length; });
      return { piezas: l, dato: dato };
    }
    function partes() { return F.tipo === 'subida' ? secciones().piezas.map(function (x) { return { key: 's:' + x.nombre, nombre: x.nombre }; }) : ctx.items().filter(function (i) { return i.res; }); }
    var FALTAN = { disenador: 'quién lo diseñó', alto: 'el alto', nivel: 'el nivel', aguja: 'la aguja', muestra: 'la muestra', tiempo: 'el tiempo real', materiales: 'ojos, relleno y otros materiales', caracteristicas: 'las características', armado: 'el armado', observaciones: 'las observaciones' };
    function valor(k) { if (F[k] != null) return F[k]; if (F.tipo === 'subida' && k !== 'disenador') return secciones().dato[k] || ''; return k === 'disenador' ? ctx.E().adaptado ? 'Otra diseñadora; tamaño cambiado para uso propio' : 'Lana Rosa Crochet' : k === 'aguja' ? ctx.aguja() : k === 'armado' ? ctx.armado().join('\n') : k === 'alto' ? ctx.alto() : ''; }
    function faltan() { var l = Object.keys(FALTAN).filter(function (k) { return (k !== 'muestra' || F.tipo === 'subida') && !String(valor(k)).trim(); }).map(function (k) { return FALTAN[k]; }); if (!F.fotos.final) l.unshift('la foto del muñeco terminado'); var s = partes().filter(function (i) { return !F.fotos['p:' + i.key]; }).length; if (s) l.push(s === 1 ? 'la foto de una pieza' : 'la foto de ' + s + ' piezas'); return l; }
    function diceFaltan() { var l = faltan(); $('fi-faltan').innerHTML = l.length ? '<b>Falta:</b> ' + esc(l.join(', ')) + '. Puedes descargarlo así: lo que falte sale como «Pendiente» y las piezas salen ' + (F.tipo === 'subida' ? 'sin foto' : 'con su dibujo 3D') + '.' : 'La ficha está completa.'; }
    function casilla(clave, nombre) { var r = clave !== 'extra' && F.fotos[clave]; return '<div class="fi-foto"><label class="fi-marco" data-marco="' + esc(clave) + '"><span>' + (r ? '' : '+ Foto') + '</span><input type="file" accept="image/*" data-sube="' + esc(clave) + '" aria-label="Foto: ' + esc(nombre) + '"></label><small>' + esc(nombre) + '</small>' + (r ? '<button type="button" class="sec min" data-quitafoto="' + esc(clave) + '">Quitar</button>' : '') + '</div>'; }
    function pintaPropia() {
      var arriba = raiz.scrollY;
      var c = function (k, t, extra) { return '<label for="fi-' + k + '"' + (extra && extra.full ? ' class="full"' : '') + '>' + t + '<input id="fi-' + k + '" data-fi="' + k + '" type="text" maxlength="80" autocomplete="off" value="' + esc(valor(k)) + '" placeholder="' + esc(extra && extra.p || '') + '"></label>'; };
      var a = function (k, t, p, f) { return '<label class="full" for="fi-' + k + '">' + t + '<textarea id="fi-' + k + '" data-fi="' + k + '" rows="' + (f || 3) + '" maxlength="6000" placeholder="' + esc(p) + '">' + esc(valor(k)) + '</textarea></label>'; };
      var its = partes(), ex = F.fotos.extra || [];
      $('v-ficha').innerHTML = '<div class="fi-cab"><h2>Ficha y PDF</h2><button type="button" id="fi-pdf"' + (its.length ? '' : ' disabled') + '>Descargar PDF</button></div><p class="nota" id="fi-dice" role="status"></p><p class="nota" id="fi-faltan"></p>'
        + '<h3>Fotos</h3><div class="fi-fotos">' + casilla('final', 'Muñeco terminado') + its.map(function (i) { return casilla('p:' + i.key, i.nombre); }).join('') + ex.map(function (r, i) { return '<div class="fi-foto"><span class="fi-marco" data-marco="extra:' + i + '"></span><small>Más fotos</small><button type="button" class="sec min" data-quitafoto="extra:' + i + '">Quitar</button></div>'; }).join('') + casilla('extra', 'Agregar otra') + '</div>'
        + '<h3>Ficha técnica</h3><div class="campos">' + c('disenador', 'Diseñado por', { full: 1, p: 'Tu nombre o el de tu marca' }) + c('alto', 'Alto (cm)', { p: 'Mídelo ya tejido' }) + c('ancho', 'Ancho (cm)')
        + '<label for="fi-nivel">Nivel<select id="fi-nivel" data-fi="nivel">' + ['', 'Principiante', 'Intermedio', 'Avanzado'].map(function (n) { return '<option value="' + n + '"' + (n === valor('nivel') ? ' selected' : '') + '>' + (n || 'Escoge') + '</option>'; }).join('') + '</select></label>' + c('aguja', 'Aguja', { p: '2,5 mm' }) + (F.tipo === 'subida' ? c('muestra', 'Muestra', { full: 1, p: '10 pb y 10 vueltas en 4 cm' }) : '') + c('tiempo', 'Tiempo real', { full: 1, p: 'Por ejemplo: 6 horas tejiendo y 2 cosiendo' })
        + (F.tipo === 'subida' ? '' : '<label class="check full"><input type="checkbox" data-fi="tejido"' + (F.tejido ? ' checked' : '') + '> Ya lo tejí y las cuentas salieron bien</label>')
        + a('materiales', 'Otros materiales (uno por renglón)', 'Ojos de seguridad de 9 mm\nRelleno\nAguja lanera') + a('caracteristicas', 'Características (una por renglón)', 'Se para solo\nCabeza y cuerpo en una sola pieza') + a('armado', 'Armado (un paso por renglón)', 'Pon los ojos entre la V15 y la V16, con 8 puntos entre los dos', 5) + a('observaciones', 'Observaciones (una por renglón)', 'Para menores de 3 años, borda los ojos') + '</div>' + (F.tipo === 'subida' ? '<h3>El patrón</h3><div class="chips"><button type="button" class="sec min" id="fi-3d">Armar en 3D otra vez</button></div>' + como3D() + revision() : '') + '<p class="nota" id="fi-guardado" role="status"></p>';
      diceFaltan(); ponerMarcos(); if (F.tipo === 'subida') trasRevision(arriba);
    }
    function ponerMarcos() { $('v-ficha').querySelectorAll('[data-marco]').forEach(async function (m) { var k = m.dataset.marco, r = /^extra:/.test(k) ? (F.fotos.extra || [])[+k.slice(6)] : k === 'extra' ? null : F.fotos[k]; if (!r) return; var u = await urlFoto(r); if (u) { m.style.backgroundImage = 'url("' + u + '")'; m.classList.add('con'); } else m.append('No está en este aparato'); }); }
    async function pdfSubido() {
      var E = ctx.E(), S = secciones(), v = valor, i, pts = 0, malas = 0, piezas = [], extras = [], x, con = function (k, u) { var y = String(v(k)).trim(); return y ? y + (u && /^[\d.,]+$/.test(y) ? ' ' + u : '') : 'Pendiente'; };
      for (i = 0; i < S.piezas.length; i++) {
        var z = S.piezas[i], color = null, bl = []; z.f.forEach(function (f) { if (f.tipo === 'color') color = f.color; else if (f.tipo === 'vuelta') { bl.push(P.fila(f, color, ctx.hexDe)); color = null; pts += (f.n || 0) * (f.a - f.de + 1) * z.cantidad; if (f.estado === 'mal') malas++; } else bl.push({ t: f.t }); });
        piezas.push({ nombre: z.nombre, cantidad: z.cantidad, foto: await paraPdf(F.fotos['p:s:' + z.nombre]), bloques: bl, vueltas: bl.filter(function (b) { return b.partes; }) });
      }
      for (i = 0; i < (F.fotos.extra || []).length; i++) { x = await paraPdf(F.fotos.extra[i]); if (x) extras.push(x); }
      var tam = String(v('alto')).trim() ? 'Unos ' + con('alto', 'cm') + ' de alto' + (String(v('ancho')).trim() ? ' y ' + con('ancho', 'cm') + ' de ancho' : '') : 'Pendiente', min = Math.round(pts / 60);
      return P.propio({ titulo: E.titulo || 'Sin nombre', disenador: con('disenador'), final: await paraPdf(F.fotos.final), tejido: true, piezas: piezas, extras: extras, hilos: [], malas: malas, mide: false,
        resumen: [tam === 'Pendiente' ? '' : tam, String(v('nivel')).trim() ? 'Nivel ' + v('nivel').toLowerCase() : '', piezas.length + ' partes'].filter(Boolean).join('   ·   '),
        ficha: [['Tamaño aproximado', tam], ['Nivel', con('nivel')], ['Aguja', con('aguja', 'mm')], ['Muestra', con('muestra')], ['Tiempo', String(v('tiempo')).trim() || 'Cerca de ' + (min < 90 ? min + ' minutos' : P.cm(min / 60) + ' horas') + ' de solo tejido (estimado, sin rellenar ni coser)']],
        materiales: ctx.materiales ? ctx.materiales(v('materiales')) : v('materiales'), caracteristicas: v('caracteristicas'), armado: v('armado'), observaciones: v('observaciones') });
    }
    async function pdfPropio() {
      var E = ctx.E(), its = ctx.items().filter(function (i) { return i.res; }), pts = 0, piezas = [], v = valor;
      for (var i = 0; i < its.length; i++) {
        var it = its[i], s = it.res.resumen, foto = await paraPdf(F.fotos['p:' + it.key]), L = s.filas ? 'F' : 'V', total = it.res.vueltas.length, filas = [];
        pts += it.res.vueltas.reduce(function (a, x) { return a + x.n; }, 0) * it.cantidad;
        it.res.vueltas.forEach(function (x) { // vueltas iguales seguidas en un solo renglón
          var partes = x.tramos.map(function (b) { return { color: b.color || '', hex: b.color ? ctx.hex(it, b.color) : '', texto: x.v === 1 && !s.filas && !x.cad ? b.texto.replace(/(\d+) pb/, '$1 pb en am') : b.texto }; }), k = JSON.stringify(partes), u = filas[filas.length - 1];
          if (u && u.k === k && u.n === x.n && !x.cad) u.a = x.v; else filas.push({ de: x.v, a: x.v, n: x.n, partes: partes, k: k });
        });
        var ulc = null; filas.forEach(function (f) { var c = f.partes[f.partes.length - 1].color; if (f.partes.length === 1 && c === ulc) f.partes = [{ color: '', texto: f.partes[0].texto }]; ulc = c; });
        piezas.push({ nombre: it.nombre, cantidad: it.cantidad, nota: it.nota || '', foto: foto || ctx.dibujo(it.key), esDibujo: !foto, vueltas: filas.map(function (f) { return { v: L + f.de + (f.a > f.de ? ' a ' + L + f.a : ''), n: f.n, partes: f.partes }; }),
          medir: 'Mide con la regla en la ' + L + s.vueltaMax + ': unos ' + P.cm(s.anchoReal) + ' cm de ancho ' + (s.filas ? '' : s.plana ? '(aplanada)' : '(rellena)') + '.' + (s.filas ? ' Al terminar cada fila haz 1 cadena y gira.' : ''),
          cierre: s.cerrada ? 'Rellena antes de la V' + s.rellenar + ' y cierra al final.' : s.filas ? '' : 'Queda abierta para coser: deja una hebra larga.' });
      }
      var fin = await paraPdf(F.fotos.final), P0 = 'Pendiente', con = function (k, u) { var x = String(v(k)).trim(); return x ? x + (u && /^[\d.,]+$/.test(x) ? ' ' + u : '') : P0; }, min = Math.round(pts / 60), est = min < 90 ? min + ' minutos' : P.cm(min / 60) + ' horas', extras = [];
      for (i = 0; i < (F.fotos.extra || []).length; i++) { var x = await paraPdf(F.fotos.extra[i]); if (x) extras.push(x); }
      var tam = String(v('alto')).trim() ? 'Unos ' + con('alto', 'cm') + ' de alto' + (String(v('ancho')).trim() ? ' y ' + con('ancho', 'cm') + ' de ancho' : '') : P0;
      return P.propio({ titulo: E.titulo || 'Sin nombre', disenador: con('disenador'), final: fin || ctx.dibujo(null), finalEsDibujo: !fin, tejido: !!F.tejido, piezas: piezas, extras: extras,
        resumen: [tam === P0 ? '' : tam, String(v('nivel')).trim() ? 'Nivel ' + v('nivel').toLowerCase() : '', its.length + (its.length === 1 ? ' pieza' : ' piezas')].filter(Boolean).join('   ·   '),
        ficha: [['Tamaño aproximado', tam], ['Nivel', con('nivel')], ['Aguja', con('aguja', 'mm')], ['Muestra', E.muestra.pb4 + ' pb y ' + E.muestra.v4 + ' vueltas en 4 cm'], ['Hilo', ctx.linea()], ['Tiempo', String(v('tiempo')).trim() || est + ' de solo tejido (estimado, sin rellenar ni coser)'], ['Piezas', String(its.reduce(function (a, z) { return a + z.cantidad; }, 0))], ['Puntos en total', pts.toLocaleString('es-CO')]],
        hilos: ctx.hilos(), materiales: ctx.materiales ? ctx.materiales(v('materiales')) : v('materiales'), caracteristicas: v('caracteristicas'), armado: v('armado'), observaciones: v('observaciones') });
    }

    // ---------- traducción ----------
    function pintaTrad() {
      var arriba = raiz.scrollY;
      $('v-ficha').innerHTML = '<div class="fi-cab"><h2>Traducción</h2><div class="chips"><button type="button" id="fi-pdf"' + (F.texto ? '' : ' disabled') + '>Descargar PDF</button>' + (F.tres && F.tres.p.length ? '<button type="button" id="fi-ver3d">Ver el muñeco en 3D</button>' : '') + '<button type="button" class="sec" id="fi-3d">Armar en 3D otra vez</button></div></div><p class="nota" id="fi-dice" role="status"></p>' + como3D()
        + '<div class="campos tr-campos"><label for="tr-autora">Autora del original<input id="tr-autora" type="text" maxlength="80" value="' + esc(F.autora || '') + '" placeholder="Pendiente"></label></div>' + revision() + '<p class="nota" id="fi-guardado" role="status"></p>';
      trasRevision(arriba);
    }
    // Página por página: el original y, al lado, cada renglón con su cuenta revisada
    function revision() {
      var R = T.revisa(F.texto || ''), orig = F.original || [], falta = T.faltantes(orig, R), mal = R.filter(function (f) { return f.estado === 'mal'; }).length, duda = R.filter(function (f) { return f.estado === 'duda'; }).length, bien = R.filter(function (f) { return f.estado === 'ok'; }).length, pend = (F.pendientes || []).length;
      var pags = orig.map(function (p) { return p.n; }); R.forEach(function (f) { if (f.pag && pags.indexOf(f.pag) < 0) pags.push(f.pag); }); pags = pags.filter(function (n) { return R.some(function (f) { return f.pag === n && f.tipo !== 'pagina'; }) || (F.pendientes || []).indexOf(n) >= 0; });
      return '<div class="tr-res"><span class="ok">' + bien + (bien === 1 ? ' renglón cuadra' : ' renglones cuadran') + '</span><span class="' + (mal ? 'mal' : 'ok') + '">' + mal + (mal === 1 ? ' no cuadra' : ' no cuadran') + '</span><span class="duda">' + duda + ' por comparar</span></div>'
        + (pend ? '<div class="tr-falta"><b>' + (pend === 1 ? 'Falta 1 página.' : 'Faltan ' + pend + ' páginas.') + '</b> <button type="button" class="min" id="tr-seguir">Seguir</button></div>' : '')
        + '<p class="nota">Toca un renglón para corregirlo. En rojo, lo que no cuadra; en amarillo, lo que debes comparar tú. Las instrucciones de coser y armar no se pueden contar: léelas antes de tejer.</p>'
        + pags.map(function (n) {
          var o = orig.find(function (p) { return p.n === n; }), l = R.filter(function (f) { return f.pag === n && f.tipo !== 'pagina'; });
          return '<section class="tr-pag" data-pag="' + n + '"><details class="tr-orig"' + (raiz.innerWidth >= 900 ? ' open' : '') + '><summary>Original, página ' + n + '</summary><div class="tr-hoja" data-hoja="' + n + '"><pre>' + esc(o ? o.texto || 'Esta página es una imagen.' : '') + '</pre></div></details><div class="tr-esp"><p class="tr-num">Página ' + n + '</p>'
            + (falta[n] ? '<p class="tr-aviso">En el original hay ' + (falta[n].length === 1 ? 'una cuenta que no aparece aquí: ' : 'cuentas que no aparecen aquí: ') + esc(falta[n].map(function (x) { return '(' + x + ')'; }).join(', ')) + '. Compara esta página.</p>' : '')
            + (l.length ? l.map(function (f) { return f.i === editando ? '<textarea class="tr-edita" data-edita="' + f.i + '" rows="' + Math.max(2, Math.ceil(f.t.length / 38)) + '" aria-label="Corregir el renglón">' + esc(f.t) + '</textarea>' : '<button type="button" class="tr-l ' + f.tipo + ' ' + f.estado + '" data-l="' + f.i + '">' + renglon(f) + (f.dice ? '<small>' + esc(f.dice) + '</small>' : '') + '</button>'; }).join('') : '<p class="nota">Todavía no está.</p>') + '</div></section>';
        }).join('');
    }
    function trasRevision(arriba) { raiz.scrollTo(0, arriba); if (editando != null) { var t = document.querySelector('.tr-edita'); if (t) { t.focus({ preventScroll: true }); t.setSelectionRange(t.value.length, t.value.length); } } verHojas(); }
    function renglon(f) { if (f.tipo === 'vuelta') return '<b>' + f.letra + f.de + (f.a > f.de ? ' a ' + f.letra + f.a : '') + '</b> <i>' + (f.n == null ? '' : '(' + f.n + ')') + '</i> <span>' + esc(f.ops) + '</span>'; if (f.tipo === 'seccion') return esc(f.sec.nombre) + (f.sec.cantidad > 1 ? ' ×' + f.sec.cantidad : ''); if (f.tipo === 'color') { var h = ctx.hexDe(f.color); return '<span class="sw" style="background:' + (/^#[0-9a-f]{6}$/i.test(h) ? h : '#cccccc') + '"></span> ' + esc(f.t); } return esc(f.t); }
    function cierraEdicion(t) { var i = +t.dataset.edita, l = (F.texto || '').split('\n'), v = t.value.trim(); editando = null; if (l[i].trim() !== v) { l.splice.apply(l, [i, 1].concat(v ? v.split('\n') : [])); F.texto = l.join('\n'); guarda(); } }
    // Las hojas del original se dibujan al acercarse, si el PDF está en este aparato
    var mira = raiz.IntersectionObserver ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { mira.unobserve(e.target); hoja(e.target); } }); }, { rootMargin: '600px' }) : null, hojas = {};
    function verHojas() { if (!mira) return; mira.disconnect(); $('v-ficha').querySelectorAll('[data-hoja]').forEach(function (x) { mira.observe(x); }); }
    async function elPdf() { if (docId === Fid && doc) return doc; var id = Fid, b = null; try { b = await local('p:' + id) || (ctx.E().fichaDe ? await local('p:' + ctx.E().fichaDe) : null); } catch (e) {} if (!b) return null; if (b.fotos) { doc = b; docId = id; return doc; } var d = await T.abrir(new Uint8Array(await b.arrayBuffer())); doc = d; docId = id; return d; }
    async function hoja(x) {
      var n = +x.dataset.hoja, id = Fid, k = id + ':' + n;
      try { if (!hojas[k]) { var d = await elPdf(); if (!d || id !== Fid) return; hojas[k] = URL.createObjectURL(d.fotos ? d.fotos[n - 1] : await T.imagen(d, n, 1000)); } } catch (e) { return; }
      var i = new Image(); i.alt = 'Página ' + n + ' del original'; i.src = hojas[k]; x.replaceChildren(i);
    }
    // Pide la traducción por partes y guarda cada parte apenas llega: si algo falla, se sigue desde ahí
    async function traducir(avisa) {
      if (traduciendo) return; var s = ctx.sample(); if (!s) throw { code: 'sin_claude' };
      traduciendo = true; var f = F, id = Fid;
      try {
        var faltan = (f.original || []).filter(function (p) { return f.pendientes.indexOf(p.n) >= 0; }), g = f.conFotos ? T.trozos(faltan.map(function (p) { return { n: p.n, texto: ' '.repeat(2400) }; })) : T.trozos(faltan), total = f.original.length;
        while (g.length) {
          var a = g.shift(); avisa((f.tipo === 'subida' ? 'Ordenando' : 'Traduciendo') + ' la página ' + (f.original.indexOf(a[0]) + 1 || a[0].n) + ' de ' + total + '…'); var op = { modelTier: 'default', cache: false };
          if (f.conFotos) { var d = await elPdf(); if (!d) throw { code: 'sin_pdf' }; op.images = []; for (var i = 0; i < a.length; i++) op.images.push(d.fotos ? d.fotos[a[i].n - 1] : await T.imagen(d, a[i].n, 1400)); }
          var previo = f.texto || '', r = await s(T.pedido(a, previo, f.conFotos, f.tipo === 'subida'), op);
          if (id !== Fid) return; // abrió otro diseño: lo que falta queda pendiente
          if (r.truncated) { if (a.length > 1) { var m = Math.ceil(a.length / 2); g.unshift(a.slice(0, m), a.slice(m)); continue; } f.cortadas = (f.cortadas || []).concat(a[0].n); }
          f.texto = (previo ? previo + '\n' : '') + T.limpia(r.text, a); f.pendientes = f.pendientes.filter(function (n) { return !a.some(function (p) { return p.n === n; }); });
          f.actualizado = Date.now(); await guardaYa();
        }
      } finally { traduciendo = false; }
    }
    var ERR = { sin_claude: 'Desde aquí la página no puede usar Claude. Ábrela en claude.ai con tu cuenta.', not_granted: 'No diste permiso para usar Claude. Sin eso no se puede traducir.', consent_denied: 'No diste permiso para usar Claude. Sin eso no se puede traducir.', rate_limited: 'Por ahora se acabó el cupo de tu cuenta de Claude. Lo traducido quedó guardado: espera un rato y toca «Seguir».', sin_pdf: 'El PDF original no está en este aparato. Ábrelo en el aparato donde lo subiste.' };
    var error = function (e) { return e && (ERR[e.code] || (!e.code && e.message)) || 'La traducción se detuvo. Lo que ya está quedó guardado: toca «Seguir».'; };
    // Al escoger el PDF se lee una sola vez y se pregunta qué páginas traducir: cada página gasta cupo
    var LEE = null, autoNombre = '';
    var esPdf = function (f) { return /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name); };
    function leePdf(f) {
      if (LEE && LEE.f === f) return LEE.va; var di = function (t) { if (LEE && LEE.f === f) $('tr-dice').textContent = t; };
      LEE = { f: f }; LEE.va = (async function () {
        di('Leyendo el PDF…'); var d; try { d = await T.abrir(new Uint8Array(await f.arrayBuffer())); } catch (e) { throw new Error(e && e.name === 'PasswordException' ? 'Ese PDF tiene clave. Quítasela y vuelve a subirlo.' : 'No pude abrir ese PDF. Prueba subiendo fotos de las hojas.'); }
        var o = await T.leer(d, function (n, t) { di('Leyendo la página ' + n + ' de ' + t + '…'); }); di(''); return { d: d, original: o };
      })(); return LEE.va;
    }
    function cajaPaginas() {
      var c = $('tr-paginas'); if (c) return c; c = document.createElement('div'); c.id = 'tr-paginas'; c.className = 'full'; c.hidden = true; $('tr-archivo').closest('label').after(c); return c;
    }
    async function escogioArchivo() {
      var c = cajaPaginas(), f = [].slice.call($('tr-archivo').files || []).find(esPdf); c.hidden = true; c.innerHTML = ''; if (!f) { LEE = null; $('tr-dice').textContent = ''; return; }
      var x; try { x = await leePdf(f); } catch (e) { if (LEE && LEE.f === f) $('tr-dice').textContent = e.message; return; }
      if (!LEE || LEE.f !== f || x.original.length < 2) return; var l = T.patrones(x.original), t = x.original.length;
      c.innerHTML = (l.length ? '<label for="tr-cual">Este PDF trae ' + l.length + ' patrones. ¿Cuál?<select id="tr-cual">' + l.map(function (q) { return '<option value="' + q.de + ' a ' + q.a + '">' + esc(q.nombre) + ' (páginas ' + q.de + ' a ' + q.a + ')</option>'; }).join('') + '<option value="">Otras páginas</option></select></label>' : '')
        + '<label for="tr-pags">Páginas (el PDF tiene ' + t + ')<input id="tr-pags" type="text" maxlength="60" autocomplete="off" placeholder="Todas. Por ejemplo: 2 a 11"></label>';
      c.hidden = false; if (l.length) escogioPatron(l[0]);
      if (l.length) $('tr-cual').addEventListener('change', function () { escogioPatron(l[this.selectedIndex]); });
    }
    function escogioPatron(q) { var n = $('tr-nombre'); $('tr-dice').textContent = ''; $('tr-pags').value = q ? q.de + ' a ' + q.a : ''; if (!q) $('tr-pags').focus(); if (!n.value.trim() || n.value === autoNombre) n.value = autoNombre = q ? q.nombre.slice(0, 60) : ''; }
    async function empezar() {
      var fs = [].slice.call($('tr-archivo').files || []), txt = $('tr-texto').value.trim(), di = function (t) { $('tr-dice').textContent = t; }, b = $('tr-ir'); if (!fs.length && !txt) { di('Escoge un PDF, unas fotos o pega el texto.'); return; }
      b.disabled = true; var original, conFotos = false, guardaPdf = null, d = null;
      try {
        if (!ctx.sample()) throw { code: 'sin_claude' };
        if (fs.length) {
          var wd = fs.find(function (f) { return /\.docx$/i.test(f.name); }), pdf = !wd && fs.find(esPdf);
          if (wd) { di('Leyendo el Word…'); var tx = await T.word(await wd.arrayBuffer()), ls = tx.split('\n'); original = []; while (ls.length) { var q = []; while (ls.length && q.join('\n').length < 2500) q.push(ls.shift()); original.push({ n: original.length + 1, texto: q.join('\n') }); } }
          else if (fs.some(function (f) { return /\.doc$/i.test(f.name); })) throw new Error('Ese Word es de los antiguos (.doc). Ábrelo y guárdalo como .docx o como PDF.');
          else if (pdf) {
            guardaPdf = pdf; var le = await leePdf(pdf); d = le.d; var pg = $('tr-pags'), cu = T.cuales(pg ? pg.value : '', le.original.length);
            if (!cu) { pg.focus(); throw new Error('Revisa las páginas: el PDF tiene ' + le.original.length + '. Escríbelas así: 2 a 11'); }
            original = le.original.filter(function (p) { return cu.indexOf(p.n) >= 0; }); conFotos = original.reduce(function (a, p) { return a + p.texto.length; }, 0) / original.length < 60;
          }
          else { conFotos = true; var ft = []; for (var i = 0; i < fs.length; i++) ft.push(await achicar(fs[i])); d = { fotos: ft }; guardaPdf = d; original = ft.map(function (_, n) { return { n: n + 1, texto: '' }; }); }
          if (conFotos && !(await ctx.conImagenes())) throw new Error('Ese patrón viene como imagen y desde aquí no se pueden leer imágenes.');
        } else original = [{ n: 1, texto: txt.slice(0, 60000) }];

        var utiles = original.filter(function (p) { return conFotos || p.texto.replace(/\s/g, '').length > 25; }); if (!utiles.length) throw new Error('No encontré texto para traducir.');
        var nombre = $('tr-nombre').value.trim() || (fs[0] ? fs[0].name.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').slice(0, 60) : 'Patrón traducido');
        if (tG) await guardaYa(); var mio = $('tr-mio').checked, id = ctx.nuevo(mio ? { titulo: nombre, subida: true } : { titulo: nombre, traduccion: true });
        turno++; F = { tipo: mio ? 'subida' : 'traduccion', texto: '', original: original, pendientes: utiles.map(function (p) { return p.n; }), conFotos: conFotos, autora: mio ? '' : $('tr-autora0').value.trim(), fotos: {}, actualizado: Date.now() }; Fid = id; doc = d; docId = id; editando = null;
        if (guardaPdf) local('p:' + id, guardaPdf).catch(function () {}); await guardaYa(); ctx.guardar();
        await traducir(di); if (Fid !== id) return; di('Armando el muñeco en 3D…'); var n = await pasar3D(true); if (Fid !== id) return; $('dlg-traducir').close(); limpiarDialogo(); dibujar(); avisa(n);
      } catch (e) { di(error(e)); if (F && F.tipo !== 'propia' && F.texto && F.pendientes && F.pendientes.length) { $('dlg-traducir').close(); limpiarDialogo(); dibujar(); $('fi-dice').textContent = error(e); } } finally { b.disabled = false; }
    }
    function limpiarDialogo() { ['tr-archivo', 'tr-texto', 'tr-nombre', 'tr-autora0'].forEach(function (i) { $(i).value = ''; }); LEE = null; autoNombre = ''; cajaPaginas().hidden = true; cajaPaginas().innerHTML = ''; $('tr-dice').textContent = ''; }
    // Arma el muñeco con el texto: qué piezas hay y dónde va cada una (armado.js). Reemplaza las piezas del 3D de este diseño.
    var AR = raiz.LRArmado;
    async function pasar3D(primera) {
      var id = Fid, txt = F.texto || '', r = AR.leer(txt, ctx.blanco(), function (c) { return ctx.buscaColor(c, txt); }), s = ctx.sample(), mu = AR.muestra(F.muestra || '') || AR.muestra(txt) || (F.tipo === 'subida' && /chel[ií]n|chenille/i.test(txt + ' ' + (F.materiales || '')) ? [6, 4.5] : null), dudas = r.piezas.some(function (x) { return x.origen !== 'patron'; });
      if (s && dudas && r.piezas.length > 1) try { // Claude relee el armado; si no se puede, queda lo que se leyó aquí
        var j = await s(AR.pedido(txt.slice(0, 30000), r), { modelTier: 'default', cache: false }); if (id !== Fid) return null; AR.mezclar(r, JSON.parse(/\{[\s\S]*\}/.exec(j.text)[0]), txt);
      } catch (e) { if (id !== Fid) return null; r.aviso = 'Claude no pudo revisar el armado: quedó con lo que se leyó del texto.'; }
      if (mu) ctx.muestra(mu[0], mu[1]);
      F.tres = { p: r.piezas.map(function (x) { return [x.nombre + (x.cantidad > 1 ? ' ×' + x.cantidad : ''), x.notas.length ? 'parte' : x.origen, AR.dice(x)]; }), no: r.no.map(function (x) { return [x.nombre, x.por]; }), aviso: [r.aviso, /^\s*Color\s*:/im.test(txt) ? 'Los colores son los hilos más parecidos de la línea escogida.' : 'El patrón no dice los colores: por eso sale blanco. Cámbialos en «Forma y color».', r.ojos && !r.ojos.mm && !r.ojos.tipo ? 'El patrón no dice el tamaño de los ojos.' : ''].filter(Boolean).join(' ') };
      if (r.piezas.length || !primera) ctx.ponerPiezas(r.piezas, r); guarda(); return r;
    }
    var MARCA = { patron: ['✓', 'como dice el patrón'], parte: ['≈', 'revísala'], calculo: ['≈', 'lugar calculado'], aparte: ['○', 'va aparte'] };
    function como3D() {
      var t = F.tres; if (!t) return ''; return '<details class="tres" id="fi-tres" open><summary>Cómo quedó en 3D</summary>' + (t.p.length ? '<ul>' + t.p.map(function (x) { var m = MARCA[x[1]] || MARCA.calculo; return '<li class="' + esc(x[1]) + '"><span aria-hidden="true">' + m[0] + '</span><div><b>' + esc(x[0]) + '</b> <small>' + m[1] + '</small><br>' + esc(x[2]) + '</div></li>'; }).join('') + t.no.map(function (x) { return '<li class="no"><span aria-hidden="true">✕</span><div><b>' + esc(x[0]) + '</b> <small>no está en el 3D</small><br>' + esc(x[1]) + '</div></li>'; }).join('') + '</ul>' : '<p class="nota">Ninguna pieza se pudo pasar al 3D.</p>')
        + '<p class="nota">' + (t.aviso ? esc(t.aviso) + ' ' : '') + 'Para mover una pieza, abre el 3D y usa «Acomodar una pieza». El 3D es una guía: el tamaño sale de la muestra de este diseño.</p></details>';
    }
    function avisa(r) { if (!r) return; $('fi-dice').textContent = r.piezas.length ? 'El muñeco quedó armado en 3D con ' + r.piezas.length + (r.piezas.length === 1 ? ' pieza.' : ' piezas.') + (r.no.length ? ' No se pudieron pasar: ' + r.no.map(function (x) { return x.nombre; }).join(', ') + '.' : '') : 'Ninguna pieza se pudo pasar al 3D.'; }

    async function descargar(b) {
      var antes = b.textContent, nombre = (ctx.E().titulo || 'Patrón').replace(/[\\/:*?"<>|]+/g, ' ').trim(); b.disabled = true; b.textContent = 'Armando el PDF…'; $('fi-dice').textContent = '';
      try {
        var blob = F.tipo === 'traduccion' ? await P.traduccion({ titulo: ctx.E().titulo || 'Patrón traducido', autora: F.autora, filas: T.revisa(F.texto || ''), hexDe: ctx.hexDe }) : F.tipo === 'subida' ? await pdfSubido() : await pdfPropio();
        raiz.LRFicha.ultimo = blob; var d = await ctx.descargas(); if (!d) { $('fi-dice').textContent = 'El PDF está listo, pero desde aquí la página no puede descargarlo. Ábrela en claude.ai.'; return; }
        await d.save({ filename: nombre + (F.tipo === 'traduccion' ? ' (traducción)' : '') + '.pdf', data: blob }); $('fi-dice').textContent = 'PDF descargado.';
      } catch (e) { $('fi-dice').textContent = e && e.code === 'declined' ? 'No se descargó.' : e && e.code === 'host_unavailable' ? 'Desde esta aplicación no se puede guardar el PDF. Abre la página en el navegador.' : 'No se pudo armar el PDF. Intenta otra vez.'; if (!(e && e.code)) console.error(e); }
      finally { b.disabled = false; b.textContent = antes; }
    }

    document.addEventListener('change', function (e) { if (e.target.id === 'tr-archivo') { escogioArchivo(); return; } if (e.target.name === 'tr-de') { $('tr-lab-autora').hidden = $('tr-mio').checked; $('tr-ir').textContent = $('tr-mio').checked ? 'Subir mi patrón' : 'Traducir'; } });
    document.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.id === 'h-traducir') { $('dlg-traducir').showModal(); return; }
      if (t.id === 'tr-cerrar') { $('dlg-traducir').close(); return; }
      if (t.id === 'tr-ir') { empezar(); return; }
      if (!t.closest('#v-ficha')) return;
      if (t.id === 'fi-pdf') descargar(t);
      else if (t.dataset.quitafoto) { var k = t.dataset.quitafoto; if (/^extra:/.test(k)) F.fotos.extra.splice(+k.slice(6), 1); else delete F.fotos[k]; guarda(); dibujar(); }
      else if (t.dataset.l) { editando = +t.dataset.l; dibujar(); }
      else if (t.id === 'fi-3d') { if (t.dataset.ok) { delete t.dataset.ok; t.disabled = true; $('fi-dice').textContent = 'Armando el muñeco en 3D…'; pasar3D().then(function (r) { if (r) { dibujar(); avisa(r); } }); } else { t.dataset.ok = 1; t.textContent = 'Sí, cambiar las piezas del 3D'; $('fi-dice').textContent = 'Las piezas del 3D se vuelven a hacer con el texto de aquí. Se pierde lo que les hayas cambiado allá.'; setTimeout(function () { delete t.dataset.ok; t.textContent = 'Armar en 3D otra vez'; }, 6000); } }
      else if (t.id === 'fi-ver3d') ctx.ver3d();
      else if (t.id === 'tr-seguir') { t.disabled = true; traducir(function (x) { $('fi-dice').textContent = x; }).then(function () { dibujar(); }, function (er) { dibujar(); $('fi-dice').textContent = error(er); }); }
    });
    $('v-ficha').addEventListener('focusout', function (e) { if (e.target.dataset.edita != null && editando != null) { cierraEdicion(e.target); setTimeout(function () { if (editando == null && !($('v-ficha').contains(document.activeElement) && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName))) dibujar(); }, 180); } });
    $('v-ficha').addEventListener('keydown', function (e) { if (e.target.dataset.edita != null && e.key === 'Escape') { editando = null; dibujar(); } });
    $('v-ficha').addEventListener('input', function (e) { var k = e.target.dataset.fi; if (e.target.id === 'tr-autora') { F.autora = e.target.value; guarda(); } else if (k) { F[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; guarda(); diceFaltan(); } });
    $('v-ficha').addEventListener('change', function (e) { var k = e.target.dataset.sube, f = k && e.target.files && e.target.files[0]; if (f) { $('fi-dice').textContent = 'Guardando la foto…'; ponerFoto(k, f).then(function () { if ($('fi-dice')) $('fi-dice').textContent = ''; }, function (er) { $('fi-dice').textContent = er.message; }); } });
    addEventListener('pagehide', function () { if (tG) guardaYa(); });
    return { mostrar: mostrar, dibujar: dibujar };
  }
  raiz.LRFicha = { iniciar: iniciar, ultimo: null };
})(window);
