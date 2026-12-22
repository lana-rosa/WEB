/* Productos, carrito y pedido por WhatsApp.
   En el aparato solo se guarda qué producto y cuántos; el nombre y el precio se leen siempre de la base de datos. */
(function () {
  'use strict';
  var T = window.TIENDA, CLAVE = 'carrito', $ = function (id) { return document.getElementById(id); };

  // Crea elementos sin interpretar texto como código
  function el(tag, props, hijos) {
    var n = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) { if (k in n) n[k] = props[k]; else n.setAttribute(k, props[k]); });
    (hijos || []).forEach(function (h) { if (h) n.append(h); });
    return n;
  }
  function pesos(v) { return '$' + Math.round(v).toLocaleString('es-CO'); }
  function rutaFoto(f) { return T.supabaseUrl + '/storage/v1/object/public/fotos-productos/' + encodeURIComponent(f); }
  function cuadroFoto(p, f) {
    var c = el('div', { className: 'foto' });
    var falta = function () { c.replaceChildren(el('span', { textContent: 'Foto pronto' })); };
    if (!f) { falta(); return c; }
    var i = el('img', { alt: p.nombre, loading: 'lazy', width: 600, height: 600 });
    i.onerror = falta; i.src = rutaFoto(f);
    c.append(i); return c;
  }
  function enlace(p) { return '/producto/?p=' + encodeURIComponent(p.slug); }

  var pedido;
  function productos() {
    return pedido || (pedido = fetch(T.supabaseUrl + '/rest/v1/rpc/obtener_tienda', {
      method: 'POST', headers: { apikey: T.supabaseClave, 'Content-Type': 'application/json' }, body: '{}'
    }).then(function (r) { if (!r.ok) throw new Error('Respuesta ' + r.status); return r.json(); }));
  }

  /* ---- Carrito ---- */
  function leer() {
    try {
      var c = JSON.parse(localStorage.getItem(CLAVE));
      return Array.isArray(c) ? c.filter(function (i) { return i && typeof i.slug === 'string' && Number.isInteger(i.cantidad) && i.cantidad > 0; }) : [];
    } catch (e) { return []; }
  }
  function contar() { if ($('contador')) $('contador').textContent = leer().reduce(function (s, i) { return s + i.cantidad; }, 0); }
  function guardar(c) { try { localStorage.setItem(CLAVE, JSON.stringify(c)); } catch (e) {} contar(); }
  function poner(slug, cantidad) {
    var c = leer(), i = c.find(function (x) { return x.slug === slug; });
    if (cantidad < 1) c = c.filter(function (x) { return x.slug !== slug; });
    else if (i) i.cantidad = cantidad; else c.push({ slug: slug, cantidad: cantidad });
    guardar(c);
  }
  function botonAgregar(p) {
    if (!T.abierta) return el('button', { className: 'boton', type: 'button', disabled: true, textContent: 'Pronto' });
    if (!p.maximo) return el('button', { className: 'boton', type: 'button', disabled: true, textContent: 'Agotado' });
    var b = el('button', { className: 'boton', type: 'button', textContent: 'Agregar al carrito' });
    b.addEventListener('click', function () {
      var i = leer().find(function (x) { return x.slug === p.slug; }), n = i ? i.cantidad : 0;
      if (n >= p.maximo) b.textContent = 'No hay más disponibles';
      else { poner(p.slug, n + 1); b.textContent = 'Agregado ✓'; }
      setTimeout(function () { b.textContent = 'Agregar al carrito'; }, 1800);
    });
    return b;
  }

  /* ---- Tarjetas (inicio y tienda) ---- */
  function tarjeta(p) {
    return el('article', { className: 'tarjeta' }, [
      el('a', { href: enlace(p) }, [cuadroFoto(p, p.foto), el('h3', { textContent: p.nombre })]),
      el('p', { className: 'precio', textContent: pesos(p.precio) }), botonAgregar(p)]);
  }
  function pintarLista(rejilla, lista) {
    if (lista.length) rejilla.replaceChildren.apply(rejilla, lista.map(tarjeta));
    else rejilla.replaceChildren(el('p', { textContent: 'Pronto verás aquí los productos.' }));
  }
  function pintarTienda(lista) {
    var filtros = $('filtros'), cats = Array.from(new Set(lista.map(function (p) { return p.categoria; })));
    pintarLista($('productos'), lista);
    if (cats.length < 2) return;
    ['Todos'].concat(cats).forEach(function (cat, n) {
      var b = el('button', { type: 'button', textContent: cat, 'aria-pressed': String(!n) });
      b.addEventListener('click', function () {
        filtros.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        pintarLista($('productos'), n ? lista.filter(function (p) { return p.categoria === cat; }) : lista);
      });
      filtros.append(b);
    });
  }

  /* ---- Ficha ---- */
  function pintarFicha(lista) {
    var caja = $('ficha'), slug = new URLSearchParams(location.search).get('p');
    var p = lista.find(function (x) { return x.slug === slug; });
    if (!p) {
      document.head.append(el('meta', { name: 'robots', content: 'noindex' }));
      caja.replaceChildren(el('div', {}, [el('h1', { textContent: 'No encontramos este producto' }), el('a', { className: 'boton', href: '/tienda/', textContent: 'Ver la tienda' })]));
      return;
    }
    var fotos = [p.foto, p.foto_2, p.foto_3].filter(Boolean), url = T.url + enlace(p), datos = el('dl');
    [['Peso', p.peso_g ? p.peso_g + ' g' : ''], ['Ingredientes', p.ingredientes], ['Modo de uso', p.modo_uso], ['Precauciones', p.precauciones],
      ['Notificación sanitaria', p.notificacion_sanitaria]].forEach(function (f) {
      if (f[1]) datos.append(el('dt', { textContent: f[0] }), el('dd', { textContent: f[1] }));
    });
    caja.replaceChildren(
      el('div', {}, fotos.length ? fotos.map(function (f) { return cuadroFoto(p, f); }) : [cuadroFoto(p, '')]),
      el('div', {}, [el('p', { textContent: p.categoria }), el('h1', { textContent: p.nombre }), el('p', { className: 'precio', textContent: pesos(p.precio) + ' COP' }),
        el('p', { textContent: p.descripcion }), botonAgregar(p), datos.children.length ? datos : null]));
    document.title = p.nombre + ' | ' + T.nombre;
    var d = document.querySelector('meta[name=description]'); if (d && p.descripcion) d.content = p.descripcion.slice(0, 160);
    if (!T.abierta) return;
    document.head.append(el('link', { rel: 'canonical', href: url }));
    document.head.append(el('script', { type: 'application/ld+json', textContent: JSON.stringify({
      '@context': 'https://schema.org', '@type': 'Product', name: p.nombre, description: p.descripcion, sku: p.slug,
      image: fotos.map(rutaFoto), brand: { '@type': 'Brand', name: T.nombre },
      offers: { '@type': 'Offer', url: url, price: p.precio, priceCurrency: 'COP', availability: 'https://schema.org/' + (p.maximo ? 'InStock' : 'OutOfStock') }
    }) }));
  }

  /* ---- Página del carrito ---- */
  function pintarCarrito(lista) {
    var caja = $('carrito'), lineas = [], cambio = false;
    leer().forEach(function (i) {
      var p = lista.find(function (x) { return x.slug === i.slug; }), n = p ? Math.min(i.cantidad, p.maximo) : 0;
      if (n !== i.cantidad) { cambio = true; poner(i.slug, n); }
      if (n) lineas.push({ p: p, n: n });
    });
    contar();
    var aviso = cambio ? el('p', { className: 'borrador', role: 'status', textContent: 'Ajustamos tu carrito a lo que hay disponible hoy.' }) : null;
    if (!lineas.length) {
      caja.replaceChildren(el('div', {}, [aviso, el('p', { textContent: 'Tu carrito está vacío.' }), el('a', { className: 'boton', href: '/tienda/', textContent: 'Ver la tienda' })]));
      return;
    }
    var total = lineas.reduce(function (s, l) { return s + l.p.precio * l.n; }, 0);
    var mas = function (l, d, texto) {
      var b = el('button', { type: 'button', textContent: d > 0 ? '+' : '−', 'aria-label': texto + ' ' + l.p.nombre, disabled: d > 0 && l.n >= l.p.maximo });
      b.addEventListener('click', function () { poner(l.p.slug, l.n + d); pintarCarrito(lista); });
      return b;
    };
    var mensaje = 'Hola, quiero hacer este pedido en ' + T.nombre + ':\n' +
      lineas.map(function (l) { return '• ' + l.n + ' × ' + l.p.nombre + ' (' + pesos(l.p.precio * l.n) + ')'; }).join('\n') +
      '\nTotal sin envío: ' + pesos(total) + '\n¿Me confirmas el envío y cómo pago?';
    caja.replaceChildren(el('div', {}, [aviso].concat(lineas.map(function (l) {
      return el('div', { className: 'linea' }, [cuadroFoto(l.p, l.p.foto),
        el('div', {}, [el('a', { href: enlace(l.p), textContent: l.p.nombre }), el('p', { className: 'precio', textContent: pesos(l.p.precio * l.n) })]),
        el('div', { className: 'cantidad' }, [mas(l, -1, 'Quitar uno de'), el('span', { textContent: l.n }), mas(l, 1, 'Agregar uno de')])]);
    }), [el('p', { className: 'total' }, [el('span', { textContent: 'Total sin envío' }), el('span', { textContent: pesos(total) })]),
      T.abierta ? el('a', { className: 'boton', target: '_blank', rel: 'noopener', href: 'https://wa.me/' + T.whatsapp + '?text=' + encodeURIComponent(mensaje), textContent: 'Enviar pedido por WhatsApp' })
        : el('p', { textContent: 'Abrimos pronto. Todavía no recibimos pedidos.' }),
      el('p', { textContent: 'Se abre WhatsApp con tu pedido escrito. Ahí confirmamos el envío y la forma de pago. El pedido queda en firme cuando te lo confirmamos.' })])));
  }

  /* ---- Arranque ---- */
  document.querySelectorAll('nav a').forEach(function (a) { if (a.getAttribute('href') === location.pathname) a.setAttribute('aria-current', 'page'); });
  contar();
  window.addEventListener('storage', contar);
  var destino = $('destacados') || $('productos') || $('ficha') || $('carrito');
  if (destino) productos().then(function (lista) {
    if ($('destacados')) pintarLista($('destacados'), lista.slice(0, 4));
    else if ($('productos')) pintarTienda(lista);
    else if ($('ficha')) pintarFicha(lista);
    else pintarCarrito(lista);
  }).catch(function (e) {
    console.error(e);
    destino.replaceChildren(el('p', {}, ['No pudimos cargar los productos. Recarga la página o ', el('a', { href: 'https://wa.me/' + T.whatsapp, textContent: 'escríbenos por WhatsApp' }), '.']));
  });
})();
