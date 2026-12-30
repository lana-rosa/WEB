/* Agenda para tejedoras: hojas de listas sencillas (26-dic-2026, pedido de Jennifer; parte 4 de «agenda más sencilla»).
   Primero la lista con «Agregar…» arriba. Al anotar se ven solo las casillas básicas; todo lo demás (incluido lo que agreguen otros módulos a la ficha) sale con «Más datos».
   Pedidos: por entregar, en orden de fecha; entregados y cancelados plegados. Clientas: en orden alfabético. Proyectos: por tejer, en orden de fecha; terminados plegados. Lanas (27-dic-2026): en orden alfabético; la tienda y «Tu inventario en números» van debajo de la lista.
   Compras (27-dic-2026): cada renglón lleva un cuadrito para marcar «Comprado» sin abrirlo; lo recién marcado se queda en su sitio, tachado, y pasa a «Ya comprado» al volver a la hoja.
   Agujas (27-dic-2026): por medida; las medidas que se tocan y el botón para anotar fechas están en agujas.js.
   Catálogo (27-dic-2026): en orden alfabético; lo que era «Más datos» se llama «¿Cuánto debo cobrar?» y trae el cálculo de costos.js; las reglas de precio van debajo de la lista, tras un botón.
   Ideas (29-dic-2026): la más nueva primero (`reciente`, la fecha se pone sola al empezar a escribir); «Hablar para escribir» queda junto a «Agregar idea» (`junto`).
   Patrones (29-dic-2026): el cuadrito marca «Ya lo tejí»; «Patrones que diseñé» va debajo de la lista y solo sale si hay alguno (patrones-propios.js).
   Lo que aprendí (29-dic-2026): el cuadrito marca «Ya lo domino»; lo más nuevo primero; los cursos de Academy van plegados debajo de la lista.
   Fechas especiales (29-dic-2026): en orden de fecha; el cuadrito es «Regalo listo»; las listas y las que ya pasaron (`pasadas`) quedan plegadas. Diario: lo más nuevo primero y la fecha se pone sola.
   Ficha nueva (30-dic-2026): mientras está abierta se esconden «Agregar» y el ejemplo de lista vacía (`con-nueva`); `inicio` es el estado con que empieza: se ve desde el principio, pero solo se guarda al escribir otra casilla.
   Contactos (30-dic-2026): en orden alfabético, igual que Mis clientas.
   Para sumar otra hoja: un renglón en HOJAS y sus textos en herramientas/agenda-idiomas. El CSS va por la clase `hoja-sencilla` (agenda-tarjetas.css).
   No cambia ningún dato ni nombre de casilla: solo mueve y oculta celdas en pantalla. Al imprimir salen todas. */
(function () {
  'use strict';
  var N = window.lrAgendaNucleo, F = window.lrFichas;
  if (!N || !F) return;
  /* basicos: [casilla, pregunta]; fecha: casilla que da el orden (si no hay, orden alfabético por la primera básica); solos: casillas que se llenan solas y no cuentan como «escrito» */
  var HOJAS = [
    { hoja: 'control-pedidos', tabla: 'tabla-pedidos', basicos: [['cliente', '¿Quién lo pidió?'], ['pedido', '¿Qué es?'], ['entrega', '¿Cuándo lo entregas?'], ['totalcompra', '¿Cuánto vale?'], ['estado', '¿Cómo va?']],
      fecha: 'entrega', inicio: 'Cotizado', titulo: 'Por entregar', cerrados: 'Entregados y cancelados', agregar: 'Agregar pedido', mas: 'Teléfono, abonos, envío, notas, presupuesto y proyecto', listo: 'Pedido guardado.', falta: 'Escribe quién lo pidió o qué es.' },
    { hoja: 'mis-clientas', tabla: 'tabla-clientas', basicos: [['nombre', '¿Cómo se llama?'], ['whatsapp', '¿Cuál es su WhatsApp?']], solos: ['desde'],
      agregar: 'Agregar clienta', mas: 'Cumpleaños, notas, historial de compras, medidas y gustos', listo: 'Clienta guardada.', falta: 'Escribe cómo se llama.' },
    { hoja: 'contactos', tabla: 'tabla-contactos', basicos: [['nombre', '¿Cómo se llama?'], ['tipo', '¿Quién es?'], ['telefono', '¿Cuál es su teléfono?']],
      agregar: 'Agregar contacto', mas: 'Correo, redes sociales y notas', listo: 'Contacto guardado.', falta: 'Escribe cómo se llama.' },
    /* marca: «Terminado» también marca «Ya lo cumplí» (con su fecha), que es lo que cuenta el Planeador; al volver a otro estado se desmarca */
    { hoja: 'proyectos-fila', tabla: 'tabla-fila', basicos: [['proyecto', '¿Qué vas a tejer?'], ['para', '¿Para quién?'], ['fecha', '¿Para cuándo?'], ['estado', '¿Cómo va?']], marca: ['Terminado', 'cumplido'],
      fecha: 'fecha', inicio: 'Por empezar', titulo: 'Por tejer', cerrados: 'Terminados', agregar: 'Agregar proyecto', mas: 'Avances, tiempo tejido, lana y fecha en que lo terminaste', listo: 'Proyecto guardado.', falta: 'Escribe qué vas a tejer.' },
    /* num: casillas con teclado de números; abajo: lo que va debajo de la lista, en ese orden */
    { hoja: 'inventario-lanas', tabla: 'tabla-lanas', basicos: [['marca', '¿Qué lana es?'], ['color', '¿De qué color?'], ['ovillos', '¿Cuántos ovillos tienes?']], num: ['ovillos'], abajo: ['#inv-resumen', '.tienda-plegable'],
      agregar: 'Agregar lana o hilo', mas: 'Grosor, costo, aviso de pocos ovillos y lo que compraste o usaste', listo: 'Lana guardada.', falta: 'Escribe qué lana es o de qué color.' },
    /* hecho: casilla que se marca desde la lista y manda el renglón a los cerrados; sin «mas» no hay «Más datos» */
    { hoja: 'lista-compras', tabla: 'tabla-compras', basicos: [['material', '¿Qué necesitas?'], ['color', '¿De qué color?'], ['cantidad', '¿Cuánto?']], hecho: ['comprado', 'Comprado'], abajo: ['.compras-enviar', '.tienda-plegable'],
      titulo: 'Por comprar', cerrados: 'Ya comprado', agregar: 'Agregar material', listo: 'Material guardado.', falta: 'Escribe qué necesitas.' },
    /* numero: orden por el número de la primera básica */
    { hoja: 'mis-agujas', tabla: 'tabla-agujas', basicos: [['medida', '¿De qué medida? (mm)'], ['material', '¿De qué material?'], ['compra', '¿Cuándo la compraste?'], ['notas', 'Notas']], numero: true,
      agregar: 'Agregar aguja', listo: 'Aguja guardada.', falta: 'Escoge la medida o el material.' },
    /* masBoton: otro nombre para el botón «Más datos» */
    { hoja: 'catalogo-precios', tabla: 'tabla-catalogo', basicos: [['producto', '¿Qué vendes?'], ['tamano', '¿De qué tamaño?'], ['precio', '¿Cuánto cobras?']], num: ['precio'], abajo: ['.ct-caja', '.herr-plegable'],
      agregar: 'Agregar producto', masBoton: '¿Cuánto debo cobrar?', mas: 'Anota horas, materiales y empaque, y la agenda te lo calcula', listo: 'Producto guardado.', falta: 'Escribe qué vendes.' },
    /* reciente: casilla de fecha que da el orden, de la más nueva a la más vieja; junto: lo que acompaña a «Agregar» arriba */
    { hoja: 'mis-ideas', tabla: 'tabla-ideas', basicos: [['nota', '¿Qué idea tienes?'], ['tema', '¿Para qué es?']], solos: ['fecha'], reciente: 'fecha', junto: '.voz-barra', abajo: ['.tip-agenda', '.promo-eco'],
      agregar: 'Agregar idea', masBoton: 'Cambiar la fecha', mas: 'La fecha se pone sola', listo: 'Idea guardada.', falta: 'Escribe tu idea.' },
    { hoja: 'coleccion-patrones', tabla: 'tabla-patrones', basicos: [['patron', '¿Cómo se llama el patrón?'], ['fuente', '¿Dónde lo encontraste?']], hecho: ['tejido', 'Ya lo tejí'], abajo: ['#patrones-propios', '.tienda-plegable', '.herr-plegable'],
      titulo: 'Por tejer', cerrados: 'Ya tejidos', agregar: 'Agregar patrón', mas: 'Dificultad, dónde lo guardaste y si ya lo tejiste', listo: 'Patrón guardado.', falta: 'Escribe cómo se llama el patrón.' },
    { hoja: 'lo-que-aprendi', tabla: 'tabla-aprendi', basicos: [['tecnica', '¿Qué aprendiste?'], ['donde', '¿Dónde lo aprendiste?']], solos: ['fecha'], reciente: 'fecha', hecho: ['domino', 'Ya lo domino'], abajo: ['.tienda-plegable', '.herr-plegable'],
      titulo: 'Practicando', cerrados: 'Ya los domino', agregar: 'Agregar lo que aprendí', masBoton: 'Cambiar la fecha', mas: 'La fecha se pone sola', listo: 'Guardado.', falta: 'Escribe qué aprendiste.' },
    /* pasadas: una fecha que ya pasó también va a los cerrados (las que no dicen el año son siempre la próxima) */
    { hoja: 'fechas-especiales', tabla: 'tabla-fechas', basicos: [['ocasion', '¿Qué se celebra?'], ['para', '¿Para quién?'], ['fecha', '¿Cuándo es?']], fecha: 'fecha', pasadas: true, hecho: ['listo', 'Regalo listo'],
      titulo: 'Las que vienen', cerrados: 'Listas y ya pasadas', agregar: 'Agregar fecha', mas: 'Idea de regalo y Google Calendar', listo: 'Fecha guardada.', falta: 'Escoge qué se celebra o escribe para quién.' },
    { hoja: 'diario-tejido', tabla: 'tabla-diario', basicos: [['animo', '¿Cómo te sentiste?'], ['teji', '¿Qué tejiste?']], solos: ['fecha'], reciente: 'fecha',
      agregar: 'Anotar el día de hoy', mas: 'Una frase para recordar y la fecha', listo: 'Día guardado.', falta: 'Escoge cómo te sentiste o escribe qué tejiste.' }
  ];
  HOJAS.forEach(montar);

  function montar(C) {
  var TABLA = C.tabla, hoja = document.getElementById(C.hoja), BASICOS = C.basicos;
  if (!hoja || !N.tablas[TABLA]) return;
  var P = N.tablas[TABLA], cuerpo = P.cuerpo, CERRADOS = F.LISTAS[TABLA].cerrados || [];
  F.LISTAS[TABLA].sencilla = true; hoja.classList.add('hoja-sencilla'); cuerpo.classList.add('lista-sencilla');
  function el(tag, cls, t) { var e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; }
  function boton(cls, t) { var b = el('button', cls, t); b.type = 'button'; return b; }
  function val(r, c) { var e = document.getElementById(P.prefijo + r + '-' + c); return !e ? '' : e.type === 'checkbox' ? (e.checked ? '1' : '') : String(e.value || '').trim(); }
  function filas() { return Array.prototype.slice.call(cuerpo.querySelectorAll('tr.ficha')); }
  function vacia(r) { return P.cols.every(function (c) { var id = typeof c === 'string' ? c : c.id; return (C.solos || []).indexOf(id) >= 0 || (id === 'estado' && puesto[r] && val(r, id) === C.inicio) || !val(r, id); }); }
  var tocada = {};   // fichas en las que la persona entró a escribir
  cuerpo.addEventListener('focusin', function (e) { var f = e.target.closest('tr.ficha'); if (f && !e.target.closest('.ficha-cab-td')) tocada[+f.dataset.fila] = true; });
  var puesto = {}, nuevas = {};   // puesto: filas a las que la agenda les puso sola el estado inicial; nuevas: fichas que se abrieron en blanco y siguen abiertas
  /* Una ficha que solo tiene lo que se llena solo (la fecha de hoy) cuenta como vacía: se limpia para que no quede un renglón fantasma */
  function limpiarSolos(r) { var cambio = false; (puesto[r] ? ['estado'] : []).concat(C.solos || []).forEach(function (c) { var e = document.getElementById(P.prefijo + r + '-' + c); if (e && e.value) { e.value = ''; N.datos()[e.id] = ''; cambio = true; } }); delete puesto[r]; if (cambio) N.guardar(); }
  /* En una ficha en blanco la opción vacía se lee como el primer estado; el valor sigue vacío hasta que se escribe algo */
  function verInicio(r) {
    var s = C.inicio && document.getElementById(P.prefijo + r + '-estado'), o = s && s.options[0]; if (!o || o.value) return; if (!o.hasAttribute('value')) o.setAttribute('value', '');
    var real = Array.prototype.filter.call(s.options, function (x) { return x.value === C.inicio; })[0], si = !s.value && vacia(r), t = si && real ? real.textContent : '';
    if (o.textContent !== t) o.textContent = t; if (real) real.hidden = si;
  }

  /* --- La ficha: cinco casillas, «Más datos» y «Listo» --- */
  function preparar(tr) {
    if (tr.querySelector('.pd-fin')) return;
    var ref = tr.querySelector('.ficha-cab-td');
    BASICOS.forEach(function (b) {
      var td = tr.querySelector('td[data-col="' + b[0] + '"]'); if (!td) return;
      td.classList.add('pd-basico'); td.setAttribute('data-label', b[1]); if ((C.num || []).indexOf(b[0]) >= 0) td.querySelector('textarea').setAttribute('inputmode', 'decimal'); ref.insertAdjacentElement('afterend', td); ref = td;
    });
    if (C.mas) {
      var m = el('td', 'pd-mas no-imprimir'), bm = boton('vs-mas', C.masBoton || 'Más datos'); bm.setAttribute('aria-expanded', 'false');
      m.appendChild(bm); m.appendChild(el('p', 'pd-mas-que', C.mas)); ref.insertAdjacentElement('afterend', m);
    }
    if (C.hecho) { var h = boton('pd-check no-imprimir', ''), ti = tr.querySelector('.ficha-titulo'); ti.id = ti.id || TABLA + '-t' + tr.dataset.fila; h.setAttribute('role', 'checkbox'); h.setAttribute('aria-label', C.hecho[1]); h.setAttribute('aria-describedby', ti.id); tr.querySelector('.ficha-cab-td').appendChild(h); }
    var f = el('td', 'pd-fin no-imprimir'); f.appendChild(boton('boton-primario pd-listo', 'Listo'));
    var bo = tr.querySelector('.ficha-borrar'); if (bo) f.appendChild(bo);
    tr.appendChild(f);
  }
  function mas(tr, ver) { if (!C.mas) ver = true; tr.classList.toggle('con-mas', ver); var b = tr.querySelector('.pd-mas button'); if (b) b.setAttribute('aria-expanded', ver ? 'true' : 'false'); }

  /* --- El cuadrito de la lista --- */
  var recien = {};   // lo marcado en esta visita se queda en su sitio: si fue sin querer, se vuelve a tocar
  function hecho(r) { return !!(C.hecho && val(r, C.hecho[0])); }
  function marcar(tr) {
    var r = +tr.dataset.fila, ck = document.getElementById(P.prefijo + r + '-' + C.hecho[0]); if (!ck) return;
    if (TABLA === 'tabla-compras' && ck.checked && recien[r] && window.lrComprasInv) window.lrComprasInv.deshacer(r);   // la lana que se sumó sola al inventario también se devuelve
    recien[r] = !ck.checked; ck.checked = !ck.checked; ck.dispatchEvent(new Event('change', { bubbles: true })); ordenar();
  }
  if (C.hecho) new MutationObserver(function () { if (!hoja.classList.contains('abierta') && Object.keys(recien).length) { recien = {}; ordenar(); } }).observe(hoja, { attributes: true, attributeFilter: ['class'] });

  /* --- La lista --- */
  var tabla = cuerpo.closest('.tabla-scroll'), arriba = el('div', 'pd-arriba no-imprimir'), agregar = boton('boton-primario pd-agregar', C.agregar), aviso = el('p', 'pd-aviso');
  aviso.setAttribute('role', 'status'); arriba.appendChild(agregar); arriba.appendChild(aviso);
  tabla.insertAdjacentElement('beforebegin', arriba);
  if (C.junto && hoja.querySelector(C.junto)) arriba.insertBefore(hoja.querySelector(C.junto), aviso);
  agregar.addEventListener('click', function () {
    aviso.textContent = ''; filas().forEach(function (t) { var r = +t.dataset.fila; if (!t.hidden && vacia(r)) limpiarSolos(r); });
    F.agregar(TABLA);
  });

  function grupo(cls) { var tr = el('tr', 'pd-grupo no-imprimir ' + cls), td = el('td'); tr.appendChild(td); cuerpo.appendChild(tr); return td; }
  var porEntregar = grupo('pd-g1'); porEntregar.appendChild(el('h4', '', C.titulo || ''));
  var cerrados = grupo('pd-g2'), bc = boton('vs-mas', ''), cuantos = el('span', 'pd-n'); cuantos.setAttribute('data-no-traducir', '');
  bc.appendChild(el('span', '', C.cerrados || '')); bc.appendChild(cuantos); bc.setAttribute('aria-expanded', 'false'); cerrados.appendChild(bc);
  porEntregar.parentNode.style.order = 2; cerrados.parentNode.style.order = 5000;
  bc.addEventListener('click', function () { bc.setAttribute('aria-expanded', cuerpo.classList.toggle('ver-cerrados') ? 'true' : 'false'); });

  function dia(r) { var c = C.fecha || C.reciente, f = c && N.leerFecha(val(r, c)); return f ? f.a * 10000 + f.m * 100 + f.d : 0; }
  function hoyNum() { var h = new Date(); return h.getFullYear() * 10000 + (h.getMonth() + 1) * 100 + h.getDate(); }
  function num1(r) { return parseFloat(val(r, BASICOS[0][0]).replace(',', '.')) || 999; }
  function ordenar() {
    var trs = filas(), abierta = false, hayNueva = false, pend = [], cerr = [], nPend = 0;
    /* La ficha en blanco que otra hoja llenó sola (la clienta de un pedido) se cierra: así la lista se ve completa y con «Agregar» */
    var ajena = hoja.classList.contains('abierta') ? 0 : Object.keys(nuevas).filter(function (k) { return !tocada[k] && !vacia(+k); })[0];
    if (ajena) { delete nuevas[ajena]; F.cerrar(TABLA, +ajena); return; }
    trs.forEach(function (tr) {
      preparar(tr);
      var ab = !tr.hidden && tr.classList.contains('abierta'), nr = +tr.dataset.fila;
      if (!ab) { delete nuevas[nr]; delete tocada[nr]; if (puesto[nr]) { if (vacia(nr)) limpiarSolos(nr); else delete puesto[nr]; } } else if (vacia(nr)) nuevas[nr] = true;
      if (nuevas[nr]) hayNueva = true; verInicio(nr);
      if (tr.hidden) { tr.style.order = ''; mas(tr, false); return; }
      if (tr.classList.contains('abierta')) abierta = true; else mas(tr, false);
      var r = +tr.dataset.fila, x = { tr: tr, r: r, d: dia(r) };
      if (C.hecho) { var h = tr.querySelector('.pd-check'); h.hidden = vacia(r); h.setAttribute('aria-checked', String(hecho(r))); }
      if (vacia(r)) { if (!tr.style.order) tr.style.order = 1; tr.classList.remove('pd-cerrado'); return; }
      if (CERRADOS.indexOf(val(r, 'estado')) >= 0 || (C.marca && val(r, C.marca[1])) || (hecho(r) && !recien[r]) || (C.pasadas && x.d && x.d < hoyNum())) cerr.push(x); else { pend.push(x); nPend++; }
    });
    hoja.classList.toggle('con-nueva', hayNueva);
    pend.concat(cerr).forEach(function (x) { x.tr.classList.toggle('pd-cerrado', cerr.indexOf(x) >= 0); });
    /* Con una ficha abierta nada cambia de sitio: se acomoda al cerrarla */
    if (!abierta || trs.some(function (t) { return !t.hidden && !t.style.order; })) {
      pend.sort(function (a, b) { return C.reciente ? b.d - a.d || b.r - a.r : C.numero ? (num1(a.r) - num1(b.r)) || a.r - b.r : C.fecha ? (a.d || 99999999) - (b.d || 99999999) || a.r - b.r : val(a.r, BASICOS[0][0]).localeCompare(val(b.r, BASICOS[0][0]), 'es', { sensitivity: 'base' }) || val(a.r, BASICOS[1][0]).localeCompare(val(b.r, BASICOS[1][0]), 'es', { sensitivity: 'base' }) || a.r - b.r; });
      cerr.sort(function (a, b) { return b.d - a.d || b.r - a.r; });
      pend.forEach(function (x, i) { x.tr.style.order = 3 + i; }); cerr.forEach(function (x, i) { x.tr.style.order = 5001 + i; });
    }
    porEntregar.parentNode.hidden = !nPend || !C.titulo; cerrados.parentNode.hidden = !cerr.length; cuantos.textContent = cerr.length;
    /* El resumen del dinero y el aviso de «pasar a Ventas» van debajo de la lista */
    ['.conexion-ok', '.conexion-ventas', '.resumen-pedidos'].forEach(function (s) { var p = hoja.querySelector(s); if (p && (p.compareDocumentPosition(tabla) & Node.DOCUMENT_POSITION_FOLLOWING)) tabla.insertAdjacentElement('afterend', p); });
    var ref = tabla; (C.abajo || []).forEach(function (s) { var p = hoja.querySelector(s); if (!p) return; if (ref.nextElementSibling !== p) ref.insertAdjacentElement('afterend', p); ref = p; });
    /* El aviso de lanas por acabarse queda entre «Agregar» y la lista */
    var cc = hoja.querySelector('.conexion-compras, .compras-inv-ok'); if (cc && arriba.nextElementSibling !== cc) arriba.insertAdjacentElement('afterend', cc);
  }

  cuerpo.addEventListener('click', function (e) {
    var tr = e.target.closest('tr.ficha'); if (!tr) return;
    if (e.target.closest('.pd-check')) { marcar(tr); return; }
    if (e.target.closest('.pd-mas button')) { mas(tr, !tr.classList.contains('con-mas')); return; }
    if (!e.target.closest('.pd-listo')) return;
    var r = +tr.dataset.fila, sola = filas().filter(function (t) { return !t.hidden; }).length === 1;
    if (vacia(r)) { if (sola) { aviso.textContent = C.falta; tr.querySelector('.pd-basico textarea, .pd-basico select').focus(); } else { limpiarSolos(r); F.cerrar(TABLA, r); agregar.focus(); } return; }
    F.cerrar(TABLA, r); aviso.textContent = C.listo;
    var visible = tr.offsetParent !== null; (visible ? tr.querySelector('.ficha-cab') : agregar).focus({ preventScroll: true });
    (visible ? tr : arriba).scrollIntoView({ block: 'center' });
  });
  if (C.inicio) {
    var blanca = 0, filaIni = function (e) { var t = e.target.closest('tr.ficha'); return t ? +t.dataset.fila : 0; };
    cuerpo.addEventListener('focusin', function (e) { var r = filaIni(e); blanca = r && vacia(r) ? r : 0; });
    cuerpo.addEventListener('input', function (e) {
      var r = filaIni(e), s = r && document.getElementById(P.prefijo + r + '-estado'); if (!s || r !== blanca) return;
      blanca = 0; if (s === e.target || s.value) { verInicio(r); return; }
      s.value = C.inicio; puesto[r] = true; verInicio(r); ['input', 'change'].forEach(function (n) { s.dispatchEvent(new Event(n, { bubbles: true })); });
    });
  }
  if (C.reciente) {   // la ficha que ya está abierta al entrar no trae fecha: se le pone la de hoy al empezar a escribir (a una idea vieja sin fecha no se le inventa)
    var nueva = 0, filaDe = function (e) { var t = e.target.closest('tr.ficha'); return t ? +t.dataset.fila : 0; };
    cuerpo.addEventListener('focusin', function (e) { var r = filaDe(e); nueva = r && vacia(r) ? r : 0; });
    cuerpo.addEventListener('input', function (e) {
      var r = filaDe(e), f = r && document.getElementById(P.prefijo + r + '-' + C.reciente), h = new Date(); if (!f || r !== nueva || f === e.target) return;
      nueva = 0; if (!f.value) { f.value = ('0' + h.getDate()).slice(-2) + '/' + ('0' + (h.getMonth() + 1)).slice(-2) + '/' + h.getFullYear(); f.dispatchEvent(new Event('input', { bubbles: true })); }
    });
  }
  if (C.marca) cuerpo.addEventListener('change', function (e) {
    var tr = e.target.closest('tr.ficha'), r = tr && +tr.dataset.fila; if (!tr || e.target.id !== P.prefijo + r + '-estado') return;
    var ck = document.getElementById(P.prefijo + r + '-' + C.marca[1]), si = e.target.value === C.marca[0];
    if (ck && ck.checked !== si) { ck.checked = si; ck.dispatchEvent(new Event('change', { bubbles: true })); }
  });
  document.addEventListener('fichas-aplicadas', function (e) { if (e.detail === TABLA) ordenar(); });
  document.addEventListener('ficha-abierta-en', function (e) {   // el buscador lleva a una casilla que puede estar en «Más datos»
    var tr = e.target.closest && e.target.closest('#' + TABLA + ' tr.ficha'); if (tr && e.target.closest('td') && !e.target.closest('.pd-basico, .ficha-cab-td')) mas(tr, true);
  });
  document.addEventListener('agenda-guardada', function () { setTimeout(ordenar, 0); });
  if (C.abajo) window.addEventListener('load', function () { setTimeout(ordenar, 400); });   // la tienda plegable y el resumen los crean otros módulos
  ordenar();
  }
})();
