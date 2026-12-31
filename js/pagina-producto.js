// Páginas propias de producto (/productos/<nombre>/), creadas por herramientas/generar_fichas.py.
// Datos en vivo del inventario, cantidad, carrito, «Comprar ahora», WhatsApp, favoritos y reseñas: lo mismo que la ficha de tienda.html.
// El carrito es el de siempre (localStorage.carritoLanaRosa) y el pago lo maneja js/pago.js; aquí no se calcula ningún cobro.
(function () {
  var raiz = document.getElementById('ficha-producto');
  if (!raiz) return;
  var URL_SB = 'https://ngjoognzvehwjtpqwrqe.supabase.co', K = 'sb_publishable_2TQ_piaHlSMHa79zjmOOXg_6bEwgkKD';
  var CLAVE = 'carritoLanaRosa';
  var P = { id: raiz.dataset.id, nombre: raiz.dataset.nombre, precio: Number(raiz.dataset.precio) };
  function $(id) { return document.getElementById(id); }
  function pesos(v) { return '$' + Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function pedir(ruta, opciones) {
    opciones = opciones || {};
    opciones.headers = { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' };
    return fetch(URL_SB + '/rest/v1/' + ruta, opciones).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }

  /* ---------- WhatsApp ---------- */
  function whatsapp() {
    $('ficha-whatsapp').href = 'https://wa.me/573205072801?text=' + encodeURIComponent('Hola! Me interesa: ' + P.nombre + ' (' + pesos(P.precio) + ')');
  }
  whatsapp();

  /* ---------- Datos en vivo ---------- */
  var enVivo = pedir('rpc/obtener_tienda_web', { method: 'POST', body: '{}' }).then(function (lista) {
    if (!lista || !lista.length) return;
    var p = lista.filter(function (x) { return x.id === P.id; })[0];
    if (!p) { $('ficha-retirado').hidden = false; $('ficha-compra').hidden = true; return; }
    var v = Math.round(Number(p.precio));
    if (v > 0) { P.precio = v; $('ficha-precio').textContent = pesos(v); whatsapp(); }
    if (p.descripcion_web) $('ficha-descripcion').textContent = String(p.descripcion_web).replace(/\s+/g, ' ').trim();
    $('ficha-entrega').textContent = p.disponible_web ? raiz.dataset.entregaDisponible : raiz.dataset.entregaPedido;
    $('ficha-disponibilidad').textContent = p.disponible_web ? 'Disponible' : 'Bajo pedido';
    var img = $('modal-foto-principal');
    if (p.foto_url && img.getAttribute('src') !== '/img/productos/' + p.foto_url) img.src = '/img/productos/' + encodeURIComponent(p.foto_url);
  });

  /* ---------- Aviso de entrega temporal: solo en productos bajo pedido (texto y fecha en js/aviso-entrega.js) ---------- */
  enVivo.then(function () {
    if ($('ficha-disponibilidad').textContent !== 'Bajo pedido' || !$('ficha-retirado').hidden) return;
    var a = document.createElement('p'); a.className = 'aviso-entrega'; a.setAttribute('data-aviso-entrega', ''); a.dataset.antes = '🕒 '; a.hidden = true;
    $('ficha-compra').before(a);
    var s = document.createElement('script'); s.src = '/js/aviso-entrega.js?v=2'; document.body.append(s);
  });

  /* ---------- Cantidad y carrito ---------- */
  var cant = $('ficha-cantidad');
  function cantidad() { return Math.max(1, Math.min(99, parseInt(cant.value, 10) || 1)); }
  $('ficha-menos').addEventListener('click', function () { cant.value = Math.max(1, cantidad() - 1); });
  $('ficha-mas').addEventListener('click', function () { cant.value = Math.min(99, cantidad() + 1); });
  function agregar() {
    var carrito = [];
    try { carrito = JSON.parse(localStorage.getItem(CLAVE)) || []; } catch (e) {}
    var ya = carrito.filter(function (i) { return i.id === P.id; })[0];
    if (ya) ya.cantidad += cantidad(); else carrito.push({ id: P.id, nombre: P.nombre, precio: P.precio, cantidad: cantidad() });
    try { localStorage.setItem(CLAVE, JSON.stringify(carrito)); } catch (e) { return false; }
    var c = $('contador-carrito'); if (c) c.textContent = carrito.reduce(function (s, i) { return s + i.cantidad; }, 0);
    return true;
  }
  // El id «modal-boton-carrito» es el que escucha js/carrito-agregado.js para mostrar «Producto agregado a tu carrito».
  var anadir = $('modal-boton-carrito');
  anadir.addEventListener('click', function () {
    if (!agregar()) return;
    anadir.textContent = '✓ Agregado';
    setTimeout(function () { anadir.textContent = 'Añadir al carrito'; }, 1200);
  });
  // «Comprar ahora» es un enlace a la ficha de la tienda (sirve sin JavaScript); aquí agrega y sigue derecho a pagar.
  $('ficha-comprar').addEventListener('click', function (e) {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (!agregar()) return;
    e.preventDefault();
    var pagar = $('boton-pagar-wompi') || $('boton-carrito');
    if (pagar) pagar.click();
  });

  /* ---------- Favoritos (solo con sesión iniciada) ---------- */
  var fav = $('ficha-favorito'), usuario = null, esFav = false, _sb = null;
  var CORAZON = '<svg viewBox="0 0 30 28" width="22" height="22" aria-hidden="true" focusable="false"><path class="mas" d="M5 1.8v6.4M1.8 5h6.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><g transform="translate(6 3.6)"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="%REL%" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></g></svg>';
  function sb() { return _sb || (_sb = import('/js/vendor/supabase.js?v=1').then(function (m) { return m.createClient(URL_SB, K); })); }
  function pintarFav() {
    fav.innerHTML = CORAZON.replace('%REL%', esFav ? 'currentColor' : 'none') + (esFav ? ' En tus favoritos' : ' Guardar en favoritos');
    fav.setAttribute('aria-pressed', String(esFav));
  }
  function avisoSesion() {
    var previo = document.querySelector('.aviso-favorito'); if (previo) previo.remove();
    var a = document.createElement('div'); a.className = 'aviso-favorito'; a.setAttribute('role', 'status');
    a.append('Inicia sesión para guardar tus favoritos.');
    var l = document.createElement('a'); l.href = '/cuenta.html?entrar'; l.textContent = 'Iniciar sesión'; a.append(l);
    document.body.append(a); setTimeout(function () { a.remove(); }, 6000);
  }
  pintarFav(); fav.hidden = false;
  var sesion = (async function () {
    try {
      if (!localStorage.getItem('sb-ngjoognzvehwjtpqwrqe-auth-token')) return;
      var c = await sb(), s = await c.auth.getSession();
      if (!s.data.session) return;
      usuario = s.data.session.user.id;
      var r = await c.from('favoritos_web').select('producto_id').eq('producto_id', P.id);
      esFav = !!(r.data && r.data.length); pintarFav();
    } catch (e) {}
  })();
  fav.addEventListener('click', async function () {
    await sesion;
    if (!usuario) return avisoSesion();
    var estaba = esFav; esFav = !estaba; pintarFav();
    var t = (await sb()).from('favoritos_web');
    var r = estaba ? await t.delete().eq('producto_id', P.id) : await t.insert({ user_id: usuario, producto_id: P.id });
    if (r.error) { esFav = estaba; pintarFav(); }
  });

  /* ---------- Reseñas aprobadas de este producto ---------- */
  pedir('resenas_web?select=cliente_nombre,calificacion,comentario&estado=eq.aprobada&producto_id=eq.' + encodeURIComponent(P.id) + '&order=created_at.desc&limit=100').then(function (l) {
    if (!l || !l.length) return;
    function estrellas(n) { n = Math.max(0, Math.min(5, Math.round(n))); return '★'.repeat(n) + '☆'.repeat(5 - n); }
    function el(tag, clase, texto) { var e = document.createElement(tag); if (clase) e.className = clase; e.textContent = texto; return e; }
    var prom = l.reduce(function (s, r) { return s + r.calificacion; }, 0) / l.length;
    var cal = $('ficha-calificacion');
    cal.textContent = estrellas(prom) + ' ' + prom.toFixed(1).replace('.', ',') + ' ';
    cal.append(el('span', '', '(' + l.length + (l.length === 1 ? ' reseña)' : ' reseñas)'))); cal.hidden = false;
    var caja = $('ficha-resenas');
    caja.append(el('h2', '', 'Lo que dicen nuestros clientes'));
    l.slice(0, 3).forEach(function (r) {
      var d = el('div', 'resena-ficha', '');
      var n = el('p', '', '— ' + r.cliente_nombre); n.style.fontWeight = '600';
      d.append(el('div', 'estrellas', estrellas(r.calificacion)), el('p', '', '"' + r.comentario + '"'), n);
      caja.append(d);
    });
    caja.hidden = false;
  });

  // Medición: la misma señal que da la ficha de la tienda al abrir un producto.
  enVivo.then(function () { window.dataLayer = window.dataLayer || []; window.dataLayer.push({ event: 'view_item', pagina: location.pathname, producto: P.nombre, valor: P.precio }); });
})();
