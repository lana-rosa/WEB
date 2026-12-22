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
  // Mientras no haya foto se ve un jabón dibujado con los colores de la tienda (texto fijo, sin datos)
  var JABON = '<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M0 0h200v200H0z" fill="var(--suave-2)"/><ellipse cx="100" cy="151" rx="66" ry="7" fill="var(--texto)" opacity=".14"/><rect x="38" y="82" width="124" height="66" rx="20" fill="var(--acento)"/><path d="M38 122h124v6a20 20 0 0 1-20 20H58a20 20 0 0 1-20-20z" fill="var(--texto)" opacity=".14"/><rect x="60" y="98" width="80" height="20" rx="10" fill="none" stroke="#fff" stroke-width="3"/><g fill="#fff" stroke="var(--principal)" stroke-width="2"><circle cx="140" cy="60" r="13"/><circle cx="116" cy="44" r="7"/><circle cx="60" cy="62" r="8"/></g></svg>';
  function cuadroFoto(p, f) {
    var c = el('div', { className: 'foto' });
    if (!f) { c.innerHTML = JABON; return c; }
    var i = el('img', { alt: p.nombre, loading: 'lazy', width: 600, height: 600 });
    i.onerror = function () { c.innerHTML = JABON; }; i.src = rutaFoto(f);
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
  function noSePuede(p) { return !T.abierta ? 'Pronto' : !p.maximo ? 'Agotado' : ''; }
  // Suma al carrito sin pasar de lo disponible. Devuelve false si ya no caben más.
  function sumar(p, n) {
    var i = leer().find(function (x) { return x.slug === p.slug; }), hay = i ? i.cantidad : 0;
    if (hay >= p.maximo) return false;
    poner(p.slug, Math.min(hay + n, p.maximo)); return true;
  }
  function botonAgregar(p, cuantos) {
    var no = noSePuede(p), b = el('button', { className: 'boton', type: 'button', disabled: !!no, textContent: no || 'Agregar' }), reloj;
    b.addEventListener('click', function () {
      b.textContent = sumar(p, cuantos ? cuantos() : 1) ? 'Agregado ✓' : 'No hay más';
      clearTimeout(reloj); reloj = setTimeout(function () { b.textContent = 'Agregar'; }, 1800);
    });
    return b;
  }

  /* ---- Tarjetas y categorías ---- */
  function estado(p) { return el('p', { className: 'estado' + (p.maximo ? ' si' : ''), textContent: p.maximo ? 'Disponible' : 'Agotado' }); }
  function tarjeta(p) {
    return el('article', { className: 'tarjeta' }, [
      el('a', { href: enlace(p) }, [cuadroFoto(p, p.foto), el('h3', { textContent: p.nombre })]),
      el('p', { className: 'precio', textContent: pesos(p.precio) }), estado(p), botonAgregar(p)]);
  }
  function pintarLista(rejilla, lista, vacio) {
    if (lista.length) rejilla.replaceChildren.apply(rejilla, lista.map(tarjeta));
    else rejilla.replaceChildren(el('p', { textContent: vacio || 'Pronto verás aquí los productos.' }));
  }
  function categorias(lista) { return Array.from(new Set(lista.map(function (p) { return p.categoria; }))); }
  function fotoDe(lista, cat) {
    var suyos = lista.filter(function (p) { return !cat || p.categoria === cat; }), p = suyos.find(function (x) { return x.foto; });
    var f = cuadroFoto({ nombre: '' }, p && p.foto); return f;
  }
  function pintarCategorias(caja, lista) {
    var cats = categorias(lista);
    if (!cats.length) return caja.replaceChildren(el('p', { textContent: 'Pronto verás aquí los productos.' }));
    caja.replaceChildren.apply(caja, cats.map(function (cat) {
      return el('a', { className: 'categoria', href: '/tienda/?c=' + encodeURIComponent(cat) }, [fotoDe(lista, cat), cat]);
    }));
  }
  function sinTildes(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function pintarTienda(lista) {
    var filtros = $('filtros'), cats = categorias(lista), cat = new URLSearchParams(location.search).get('c') || '';
    if (cats.indexOf(cat) < 0) cat = '';
    function pintar() {
      var q = sinTildes($('buscar').value.trim()), orden = $('ordenar').value;
      var ver = lista.filter(function (p) {
        return (!cat || p.categoria === cat) && (!q || sinTildes([p.nombre, p.categoria, p.descripcion, p.ingredientes].join(' ')).indexOf(q) >= 0);
      });
      if (orden) ver.sort(function (a, b) { return orden === 'menor' ? a.precio - b.precio : b.precio - a.precio; });
      pintarLista($('productos'), ver, lista.length ? 'No encontramos nada con esa búsqueda.' : '');
      $('cuantos').textContent = lista.length ? ver.length + (ver.length === 1 ? ' producto' : ' productos') : '';
      filtros.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.cat === cat)); });
    }
    if (cats.length > 1) [''].concat(cats).forEach(function (c) {
      var b = el('button', { type: 'button', className: 'categoria' }, [fotoDe(lista, c), c || 'Todos']);
      b.dataset.cat = c; b.addEventListener('click', function () { cat = c; pintar(); }); filtros.append(b);
    });
    $('buscar').addEventListener('input', pintar); $('ordenar').addEventListener('change', pintar);
    pintar();
    if (location.hash === '#buscar') $('buscar').focus();
  }

  /* ---- Lista de precios ---- */
  function pintarPrecios(lista, caja) {
    if (!lista.length) return caja.replaceChildren(el('p', { textContent: 'Pronto verás aquí los precios.' }));
    caja.replaceChildren.apply(caja, categorias(lista).map(function (cat) {
      return el('table', { className: 'lista-precios' }, [el('caption', { textContent: cat }), el('tbody', {}, lista.filter(function (p) { return p.categoria === cat; }).map(function (p) {
        return el('tr', {}, [el('td', {}, [el('a', { href: enlace(p), textContent: p.nombre }), p.peso_g ? ' · ' + p.peso_g + ' g' : '', p.maximo ? '' : ' · Agotado']), el('td', { textContent: pesos(p.precio) })]);
      }))]);
    }));
  }

  /* ---- Encargos: el formulario solo arma el mensaje de WhatsApp ---- */
  function prepararEncargo(f) {
    f.elements.Fecha.min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var lineas = Array.from(new FormData(f)).filter(function (x) { return x[1].trim(); }).map(function (x) {
        return x[0] + ': ' + (x[0] === 'Fecha' ? x[1].split('-').reverse().join('/') : x[1].trim());
      });
      window.open('https://wa.me/' + T.whatsapp + '?text=' + encodeURIComponent('Hola, quiero preguntar por un encargo.\n' + lineas.join('\n')), '_blank', 'noopener');
    });
  }

  /* ---- Ficha ---- */
  function galeria(p, fotos) {
    var grande = el('div', {}, [cuadroFoto(p, fotos[0])]);
    if (fotos.length < 2) return grande;
    var botones = fotos.map(function (f, n) {
      var b = el('button', { type: 'button', 'aria-label': 'Ver foto ' + (n + 1), 'aria-pressed': String(!n) }, [cuadroFoto(p, f)]);
      b.addEventListener('click', function () {
        grande.replaceChildren(cuadroFoto(p, f));
        botones.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      });
      return b;
    });
    return el('div', {}, [grande, el('div', { className: 'miniaturas' }, botones)]);
  }
  function pintarFicha(lista) {
    var caja = $('ficha'), slug = new URLSearchParams(location.search).get('p');
    var p = lista.find(function (x) { return x.slug === slug; });
    if (!p) {
      document.head.append(el('meta', { name: 'robots', content: 'noindex' }));
      caja.replaceChildren(el('div', {}, [el('h1', { textContent: 'No encontramos este producto' }), el('a', { className: 'boton', href: '/tienda/', textContent: 'Ver la tienda' })]));
      return;
    }
    var fotos = [p.foto, p.foto_2, p.foto_3].filter(Boolean), url = T.url + enlace(p), datos = el('dl'), n = 1, no = noSePuede(p);
    [['Peso', p.peso_g ? p.peso_g + ' g' : ''], ['Ingredientes', p.ingredientes], ['Modo de uso', p.modo_uso], ['Precauciones', p.precauciones],
      ['Notificación sanitaria', p.notificacion_sanitaria]].forEach(function (f) {
      if (f[1]) datos.append(el('dt', { textContent: f[0] }), el('dd', { textContent: f[1] }));
    });
    var numero = el('span', { textContent: '1', role: 'status' });
    var cambia = function (d, signo, texto) {
      var b = el('button', { type: 'button', textContent: signo, 'aria-label': texto });
      b.addEventListener('click', function () { n = Math.max(1, Math.min(p.maximo, n + d)); numero.textContent = n; }); return b;
    };
    var ya = el('button', { type: 'button', className: 'boton claro', textContent: 'Comprar ahora' });
    ya.addEventListener('click', function () { if (!leer().some(function (x) { return x.slug === p.slug; })) sumar(p, n); abrirPanel(); });
    caja.replaceChildren(
      el('p', { className: 'ruta' }, [el('a', { href: '/tienda/', textContent: 'Tienda' }), ' › ', el('a', { href: '/tienda/?c=' + encodeURIComponent(p.categoria), textContent: p.categoria })]),
      galeria(p, fotos),
      el('div', {}, [el('h1', { textContent: p.nombre }), el('p', { className: 'precio', textContent: pesos(p.precio) + ' COP' }), estado(p),
        el('p', { textContent: p.descripcion }),
        el('div', { className: 'fila' }, no ? [botonAgregar(p)] : [el('div', { className: 'cantidad' }, [cambia(-1, '−', 'Uno menos'), numero, cambia(1, '+', 'Uno más')]), botonAgregar(p, function () { return n; }), ya]),
        el('p', {}, [el('a', { href: 'https://wa.me/' + T.whatsapp + '?text=' + encodeURIComponent('Hola, tengo una pregunta sobre ' + p.nombre + '.'), target: '_blank', rel: 'noopener', textContent: '¿Dudas? Escríbenos por WhatsApp' })]),
        datos.children.length ? datos : null]));
    var otros = lista.filter(function (x) { return x !== p; }).sort(function (a, b) { return (b.categoria === p.categoria) - (a.categoria === p.categoria); }).slice(0, 4);
    if (otros.length) { $('parecidos').hidden = false; pintarLista($('parecidos').querySelector('.rejilla'), otros); }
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

  /* ---- Carrito: el mismo en la página y en el panel de lado ---- */
  function pintarCarrito(lista, caja) {
    var lineas = [], cambio = false;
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
      b.addEventListener('click', function () { poner(l.p.slug, l.n + d); pintarCarrito(lista, caja); });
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

  function sinConexion(caja) {
    return function (e) {
      console.error(e);
      caja.replaceChildren(el('p', {}, ['No pudimos cargar los productos. Recarga la página o ', el('a', { href: 'https://wa.me/' + T.whatsapp, textContent: 'escríbenos por WhatsApp' }), '.']));
    };
  }
  function abrirPanel() {
    var lista = $('panel-lista');
    lista.replaceChildren(el('p', { textContent: 'Cargando…' }));
    $('panel').showModal();
    productos().then(function (l) { pintarCarrito(l, lista); }).catch(sinConexion(lista));
  }

  /* ---- Arranque ---- */
  document.querySelectorAll('nav a').forEach(function (a) { var h = a.getAttribute('href'); if (h === location.pathname || (h !== '/' && location.pathname.indexOf(h) === 0)) a.setAttribute('aria-current', 'page'); });
  var menu = $('menu'), abre = document.querySelector('.abrir-menu');
  function alternarMenu(si) { menu.classList.toggle('abierto', si); abre.setAttribute('aria-expanded', String(si)); abre.textContent = si ? '✕' : '☰'; }
  abre.addEventListener('click', function () { alternarMenu(!menu.classList.contains('abierto')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) alternarMenu(false); });
  $('abrir-carrito').addEventListener('click', function (e) { if (!$('carrito')) { e.preventDefault(); abrirPanel(); } });
  $('cerrar-panel').addEventListener('click', function () { $('panel').close(); });
  $('panel').addEventListener('click', function (e) { if (e.target === this) this.close(); });
  if ($('encargo')) prepararEncargo($('encargo'));
  contar();
  window.addEventListener('storage', contar);
  [['categorias', function (l, c) { pintarCategorias(c, l); }], ['destacados', function (l, c) { pintarLista(c, l.slice(0, 4)); }],
    ['productos', pintarTienda], ['ficha', pintarFicha], ['precios', pintarPrecios], ['carrito', pintarCarrito]].forEach(function (x) {
    var caja = $(x[0]); if (caja) productos().then(function (l) { x[1](l, caja); }).catch(sinConexion(caja));
  });
})();
