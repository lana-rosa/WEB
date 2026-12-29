/* Agenda para tejedoras: buscador (v3, 26-dic-2026, pedido de Jennifer: «la lupa es difícil de identificar» y «es difícil encontrar las cosas»).
   Arriba, junto a la foto, un botón con una lupa sencilla y la palabra «Buscar». Al tocarlo se abre un recuadro: mientras se escribe sale una LISTA para escoger
   (primero las hojas por su nombre, por lo que hacen o por otras palabras comunes; luego lo que la persona escribió). Antes saltaba solo al primer resultado.
   De una hoja con candado (.sin-membresia) solo se dice que está ahí, sin mostrar lo escrito. No guarda nada. Prueba: herramientas/pruebas/probar_agenda_buscar.py. */
(function () {
  'use strict';
  var cont = document.querySelector('.hojas-contenido'), sel = document.getElementById('selector-hoja'), buscar = document.querySelector('.buscar-agenda');
  if (!cont || !sel || !buscar) return;
  var campo = document.getElementById('buscar-agenda'), estado = document.getElementById('resultado-busqueda');
  var MAX = 12;
  /* otras palabras con las que una tejedora buscaría cada hoja */
  var OTRAS = {
    'mis-agujas': 'ganchos crochet dos agujas herramientas', 'inventario-lanas': 'hilos ovillos madejas materiales estambre', 'lista-compras': 'comprar mercado',
    'control-pedidos': 'encargos entregas abonos envios', 'mis-clientas': 'clientes telefono whatsapp cumpleaños medidas', 'fin-movimientos': 'dinero plata ingresos egresos ganancias',
    'fin-resumen': 'dinero plata ganancias graficas informe', 'fin-presupuesto': 'ahorro dinero plata', 'fin-fijos': 'dinero plata prestamos creditos', 'catalogo-precios': 'costos cobrar productos',
    'calendario-anual': 'fechas mes', 'fechas-especiales': 'cumpleaños regalos', 'mis-ideas': 'notas apuntes', 'coleccion-patrones': 'esquemas instrucciones', 'proyectos-fila': 'tejiendo cronometro tiempo avance lana terminados', 'ficha-proyecto': 'fotos muestra detalles',
    'planeador-dia': 'tareas pendientes hoy', 'hoja-puntos': 'dibujar lapiz', 'registro-pausas': 'bienestar habitos agua descanso estirar', 'diario-tejido': 'bienestar animo sentimientos', 'mi-brujula': 'bienestar metas ikigai rueda carta', 'recursos-rosina': 'glosario abreviaturas calculadoras paletas'
  };
  function T(t) { return window.lrI18n && window.lrI18n.t ? window.lrI18n.t(t) : t; }
  function plano(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim(); }
  function limpio(t) { return String(t || '').replace(/^[^\p{L}\p{N}]+/u, '').replace(/\s+/g, ' ').trim(); }
  function empieza(texto, q) { return (' ' + plano(texto).replace(/[^\p{L}\p{N}]+/gu, ' ')).indexOf(' ' + q) !== -1; }   // al comienzo de una palabra: «ana» no encuentra «semana»
  function el(tag, cls, t) { var e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; }

  var fila = el('div', 'fila-hojas no-imprimir'); cont.insertBefore(fila, sel); fila.appendChild(sel);
  var lupa = el('button', 'boton-lupa no-imprimir'); lupa.type = 'button'; lupa.id = 'buscar-lupa';
  lupa.setAttribute('aria-expanded', 'false'); lupa.setAttribute('aria-controls', 'caja-buscar');
  lupa.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.4 15.4L21 21"/></svg>';
  lupa.appendChild(el('span', '', 'Buscar'));
  var caja = el('div', 'caja-buscar no-imprimir'); caja.id = 'caja-buscar'; caja.hidden = true; caja.appendChild(buscar);
  var lista = el('div', 'bus-lista'); caja.appendChild(lista);
  var enc = document.querySelector('.encabezado[data-casa="agenda"]'), barra = enc && enc.querySelector('.contenedor'), cta = barra && (document.getElementById('mc-boton') || barra.querySelector('.boton-cuenta-header'));
  if (cta) { barra.insertBefore(lupa, cta); enc.appendChild(caja); } else { cont.insertBefore(lupa, fila); cont.insertBefore(caja, fila); }

  function hojasInfo() {
    var enlace = {}, grupo = {}, g = '';
    document.querySelectorAll('#menu-hojas-lista > *').forEach(function (n) { if (n.classList.contains('menu-grupo')) g = n.textContent.trim(); else if (n.dataset.hoja) { enlace[n.dataset.hoja] = limpio(n.textContent); grupo[n.dataset.hoja] = g; } });
    return Array.prototype.map.call(document.querySelectorAll('#agenda .hoja-agenda'), function (h) {
      var h3 = h.querySelector('header h3'), sub = h.querySelector('header p');
      return { h: h, id: h.id, nombre: (['vision-anio', 'fin-movimientos', 'catalogo-precios', 'calendario-anual', 'diario-tejido'].indexOf(h.id) >= 0 ? '' : enlace[h.id]) || limpio(h3 && h3.textContent), titulo: h3 ? h3.textContent : '', sub: sub && !sub.querySelector('input') ? sub.textContent.replace(/\s+/g, ' ').trim() : '', grupo: grupo[h.id] || grupo[(window.lrEnMenu || {})[h.id]] || '', cerrada: h.classList.contains('sin-membresia') };
    }).filter(function (x) { return x.nombre; });
  }
  function recorte(v, q) {
    v = String(v).replace(/\s+/g, ' ').trim(); if (v.length <= 70) return v;
    var i = Math.max(0, v.toLowerCase().indexOf(q) - 20); return (i ? '…' : '') + v.slice(i, i + 68) + '…';
  }
  function encontrar(q) {
    var porNombre = [], porTema = [], escrito = [], medio = [];
    hojasInfo().forEach(function (x) {
      if (empieza(x.nombre + ' ' + x.titulo + ' ' + T(x.nombre), q)) porNombre.push(x);
      else if (empieza(x.sub + ' ' + (OTRAS[x.id] || ''), q)) porTema.push(x);
      var vistas = [];
      x.h.querySelectorAll('[data-guardar]').forEach(function (c) {
        if (c.type === 'checkbox' || c.type === 'hidden' || !c.value || plano(c.value).indexOf(q) === -1) return;
        var tr = c.closest('tr.ficha'), clave = x.cerrada ? x.h : (tr || c); if (vistas.indexOf(clave) !== -1) return; vistas.push(clave);
        var tit = tr && tr.querySelector('.ficha-titulo:not(.vacia)'), v = recorte(c.value, q), nom = tit ? tit.textContent.trim() : '';
        (empieza(c.value, q) ? escrito : medio).push({ x: x, c: c, texto: nom && plano(nom).indexOf(q) !== -1 ? nom : v, de: nom && plano(nom).indexOf(q) === -1 ? nom : '' });
      });
    });
    return { hojas: porNombre.concat(porTema), escrito: escrito.concat(medio) };
  }
  function limpiarMarcas() { document.querySelectorAll('.coincide-actual').forEach(function (e) { e.classList.remove('coincide-actual'); }); }
  function ir(x, c) {
    abrir(false); limpiarMarcas();
    window.lrIrAHoja(x.id);
    if (!c || x.cerrada) { var h3 = x.h.querySelector('header h3'); if (h3) { h3.tabIndex = -1; h3.focus({ preventScroll: true }); } return; }
    if (window.lrFichas) window.lrFichas.abrirDe(c);
    c.dispatchEvent(new CustomEvent('mostrar-casilla', { bubbles: true }));   // si la casilla está en «Más datos» o en una ficha cerrada, su hoja la abre
    c.classList.add('coincide-actual'); setTimeout(function () { c.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 60); setTimeout(limpiarMarcas, 6000);
  }
  function grupo(titulo, items) {
    if (!items.length) return; lista.appendChild(el('h3', '', titulo)); var ul = el('ul');
    items.forEach(function (i) { var li = el('li'), b = el('button', 'bus-res'); b.type = 'button'; var s = el('strong', '', i.t); if (i.propio) s.setAttribute('data-no-traducir', ''); b.appendChild(s); if (i.s) { var m = el('small', '', i.s); m.setAttribute('data-no-traducir', ''); b.appendChild(m); } b.addEventListener('click', i.fn); li.appendChild(b); ul.appendChild(li); });
    lista.appendChild(ul);
  }
  function pintar() {
    var q = plano(campo.value); lista.textContent = ''; estado.textContent = ''; if (q.length < 2) return;
    var r = encontrar(q), n = r.hojas.length + r.escrito.length;
    if (!n) { estado.textContent = T('Sin resultados'); lista.appendChild(el('p', 'bus-nada', 'No encontré eso. Prueba con otra palabra.')); return; }
    estado.textContent = n + ' ' + T('resultados');
    grupo('Hojas', r.hojas.slice(0, MAX).map(function (x) { return { t: x.nombre, s: x.cerrada ? T('Con membresía') : T(x.grupo), fn: function () { ir(x); } }; }));
    grupo('Lo que has escrito', r.escrito.slice(0, MAX).map(function (e) {
      return e.x.cerrada ? { t: e.x.nombre, s: T('Con membresía'), fn: function () { ir(e.x); } } : { t: e.texto, propio: true, s: (e.de ? e.de + ' · ' : '') + T(e.x.nombre), fn: function () { ir(e.x, e.c); } };
    }));
    if (r.hojas.length > MAX || r.escrito.length > MAX) lista.appendChild(el('p', 'bus-nada', 'Hay más resultados: escribe otra letra para acercarte.'));
  }
  function abrir(on) {
    caja.hidden = !on; lupa.setAttribute('aria-expanded', String(on));
    if (on) { window.scrollTo({ top: 0 }); campo.focus(); campo.select(); } else { clearTimeout(espera); campo.value = ''; pintar(); }
  }
  var espera = 0;
  campo.addEventListener('input', function () { clearTimeout(espera); espera = setTimeout(pintar, 200); });
  caja.addEventListener('keydown', function (e) {
    var bs = Array.prototype.slice.call(lista.querySelectorAll('.bus-res')), i = bs.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' && bs[i + 1]) { e.preventDefault(); bs[i + 1].focus(); }
    else if (e.key === 'ArrowUp' && i >= 0) { e.preventDefault(); (bs[i - 1] || campo).focus(); }
    else if (e.key === 'Enter' && document.activeElement === campo) { e.preventDefault(); clearTimeout(espera); pintar(); var p = lista.querySelector('.bus-res'); if (p) p.focus(); }
  });
  lupa.addEventListener('click', function () { abrir(caja.hidden); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !caja.hidden) { abrir(false); lupa.focus(); } });
  document.addEventListener('click', function (e) { if (!caja.hidden && !caja.contains(e.target) && !lupa.contains(e.target)) abrir(false); });
  window.lrLupa = { abrir: function () { abrir(true); }, cerrar: function () { abrir(false); } };
})();
