/* Productos, carrito, pedido por WhatsApp y pago en línea.
   En el aparato solo se guarda qué producto y cuántos; el nombre y el precio se leen siempre de la base de datos. */
(function () {
  'use strict';
  var T = window.TIENDA, CLAVE = 'carrito', $ = function (id) { return document.getElementById(id); };

  // Con ?probar-pago en la dirección, la dueña prueba el pago aunque la tienda siga cerrada (solo con las llaves de prueba de Wompi)
  var PROBAR = false;
  try { if (T.pago && /[?&]probar-pago/.test(location.search)) sessionStorage.setItem('probarPago', '1'); PROBAR = !!T.pago && sessionStorage.getItem('probarPago') === '1'; } catch (e) { /* sin almacenamiento */ }
  var ABIERTA = T.abierta || PROBAR;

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
  function noSePuede(p) { return !ABIERTA ? 'Pronto' : !p.maximo ? 'Agotado' : ''; }
  // Suma al carrito sin pasar de lo disponible. Devuelve false si ya no caben más.
  function sumar(p, n) {
    var i = leer().find(function (x) { return x.slug === p.slug; }), hay = i ? i.cantidad : 0;
    if (hay >= p.maximo) return false;
    poner(p.slug, Math.min(hay + n, p.maximo)); return true;
  }
  function botonAgregar(p, cuantos) {
    var no = noSePuede(p), b = el('button', { className: 'boton', type: 'button', disabled: !!no, textContent: no || 'Agregar' }), reloj;
    b.addEventListener('click', function () {
      var si = sumar(p, cuantos ? cuantos() : 1); b.textContent = si ? 'Agregado ✓' : 'No hay más';
      if (si) avisarAgregado(p);
      clearTimeout(reloj); reloj = setTimeout(function () { b.textContent = 'Agregar'; }, 1800);
    });
    return b;
  }

  /* ---- Aviso «Agregado»: no tapa la página y se va solo ---- */
  var relojAviso;
  function avisarAgregado(p) {
    var c = $('agregado'), linea = leer().find(function (x) { return x.slug === p.slug; });
    var cerrar = el('button', { type: 'button', className: 'redondo', textContent: '✕', 'aria-label': 'Cerrar aviso' });
    var ver = el('button', { type: 'button', className: 'boton', textContent: 'Ver carrito' });
    var quitar = function () { c.hidden = true; };
    cerrar.addEventListener('click', quitar);
    ver.addEventListener('click', function () { quitar(); if ($('carrito')) location.reload(); else abrirPanel(); });
    c.replaceChildren(cuadroFoto(p, p.foto), el('div', {}, [el('strong', { textContent: 'Agregado a tu carrito' }), el('p', { textContent: p.nombre + ' · llevas ' + (linea ? linea.cantidad : 0) })]), cerrar, ver);
    c.hidden = false; clearTimeout(relojAviso); relojAviso = setTimeout(quitar, 6000);
  }

  /* ---- Favoritos: se guardan solo en el aparato ---- */
  function favoritos() {
    try { var f = JSON.parse(localStorage.getItem('favoritos')); return Array.isArray(f) ? f.filter(function (x) { return typeof x === 'string'; }) : []; } catch (e) { return []; }
  }
  var CORAZON = '<svg aria-hidden="true"><use href="#i-corazon"/></svg>';
  function botonFavorito(p) {
    var b = el('button', { type: 'button', className: 'redondo favorito' }); b.innerHTML = CORAZON;
    function pintar() { var si = favoritos().indexOf(p.slug) >= 0; b.setAttribute('aria-pressed', String(si)); b.setAttribute('aria-label', (si ? 'Quitar de favoritos: ' : 'Guardar en favoritos: ') + p.nombre); }
    b.addEventListener('click', function () {
      var f = favoritos(), i = f.indexOf(p.slug); if (i < 0) f.push(p.slug); else f.splice(i, 1);
      try { localStorage.setItem('favoritos', JSON.stringify(f)); } catch (e) {}
      pintar(); document.dispatchEvent(new Event('favoritos'));
    });
    pintar(); return b;
  }

  /* ---- Opiniones de clientes (se escriben en Supabase, con permiso) ---- */
  function promedio(p) { var o = p.opiniones || []; return o.length ? o.reduce(function (s, x) { return s + x.estrellas; }, 0) / o.length : 0; }
  function estrellas(n) { return el('span', { className: 'estrellas', role: 'img', 'aria-label': n.toLocaleString('es-CO', { maximumFractionDigits: 1 }) + ' de 5 estrellas', textContent: '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n)) }); }
  function calificacion(p) {
    var n = (p.opiniones || []).length;
    return n ? el('p', { className: 'calificacion' }, [estrellas(promedio(p)), ' ' + promedio(p).toLocaleString('es-CO', { maximumFractionDigits: 1 }) + ' · ' + n + (n === 1 ? ' opinión' : ' opiniones')]) : null;
  }

  /* ---- Tarjetas y categorías ---- */
  function estado(p) { return el('p', { className: 'estado' + (p.maximo ? ' si' : ''), textContent: p.maximo ? 'Disponible' : 'Agotado' }); }
  function tarjeta(p) {
    return el('article', { className: 'tarjeta' }, [
      el('a', { href: enlace(p) }, [cuadroFoto(p, p.foto), el('h3', { textContent: p.nombre })]),
      botonFavorito(p), calificacion(p), el('p', { className: 'precio', textContent: pesos(p.precio) }), estado(p), botonAgregar(p)]);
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
    var filtros = $('filtros'), cats = categorias(lista), q0 = new URLSearchParams(location.search), cat = q0.get('c') || '';
    if (cats.indexOf(cat) < 0) cat = '';
    $('buscar').value = q0.get('buscar') || ''; $('ordenar').value = q0.get('orden') || ''; if ($('ordenar').selectedIndex < 0) $('ordenar').value = '';
    $('desde').value = q0.get('desde') || ''; $('hasta').value = q0.get('hasta') || '';
    $('disponibles').checked = q0.has('disponibles'); $('favoritos').checked = q0.has('favoritos');
    $('mas-filtros').open = ['desde', 'hasta', 'disponibles', 'favoritos'].some(function (k) { return q0.has(k); });
    function pintar() {
      var texto = $('buscar').value.trim(), q = sinTildes(texto), orden = $('ordenar').value, desde = +$('desde').value || 0, hasta = +$('hasta').value || 0;
      var hay = $('disponibles').checked, fav = $('favoritos').checked, mios = favoritos();
      var ver = lista.filter(function (p) {
        return (!cat || p.categoria === cat) && p.precio >= desde && (!hasta || p.precio <= hasta) && (!hay || p.maximo) && (!fav || mios.indexOf(p.slug) >= 0) &&
          (!q || sinTildes([p.nombre, p.categoria, p.descripcion, p.ingredientes].join(' ')).indexOf(q) >= 0);
      });
      if (orden) ver.sort(function (a, b) { return orden === 'menor' ? a.precio - b.precio : b.precio - a.precio; });
      pintarLista($('productos'), ver, !lista.length ? '' : fav && !mios.length ? 'Todavía no tienes favoritos. Toca el corazón de un producto para guardarlo.' : 'No encontramos nada con esos filtros.');
      $('cuantos').textContent = lista.length ? ver.length + (ver.length === 1 ? ' producto' : ' productos') : '';
      filtros.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.cat === cat)); });
      // La dirección recuerda los filtros: al volver de un producto, todo sigue igual
      var u = new URLSearchParams();
      [['c', cat], ['buscar', texto], ['orden', orden], ['desde', desde], ['hasta', hasta], ['disponibles', hay && 1], ['favoritos', fav && 1]].forEach(function (x) { if (x[1]) u.set(x[0], x[1]); });
      $('quitar-filtros').hidden = !String(u);
      history.replaceState(null, '', location.pathname + (String(u) ? '?' + u : '') + location.hash);
    }
    if (cats.length > 1) [''].concat(cats).forEach(function (c) {
      var b = el('button', { type: 'button', className: 'categoria' }, [fotoDe(lista, c), c || 'Todos']);
      b.dataset.cat = c; b.addEventListener('click', function () { cat = c; pintar(); }); filtros.append(b);
    });
    ['buscar', 'ordenar', 'desde', 'hasta', 'disponibles', 'favoritos'].forEach(function (id) { $(id).addEventListener('input', pintar); });
    document.addEventListener('favoritos', function () { if ($('favoritos').checked) pintar(); });
    $('quitar-filtros').addEventListener('click', function () {
      cat = ''; ['buscar', 'ordenar', 'desde', 'hasta'].forEach(function (id) { $(id).value = ''; }); $('disponibles').checked = $('favoritos').checked = false; pintar();
    });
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
    var idea = new URLSearchParams(location.search).get('producto'); if (idea) f.elements.Idea.value = ('Como ' + idea).slice(0, 200);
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
  function ampliar(p, f) {
    var d = $('foto-grande'); d.querySelector('div').replaceChildren(el('img', { src: rutaFoto(f), alt: p.nombre })); d.showModal();
  }
  function galeria(p, fotos) {
    function conZoom(f) {
      if (!f) return cuadroFoto(p, f);
      var b = el('button', { type: 'button', className: 'zoom', 'aria-label': 'Ampliar foto' }, [cuadroFoto(p, f)]);
      b.addEventListener('click', function () { if (b.querySelector('img')) ampliar(p, f); }); return b;
    }
    var grande = el('div', {}, [conZoom(fotos[0])]);
    if (fotos.length < 2) return grande;
    var botones = fotos.map(function (f, n) {
      var b = el('button', { type: 'button', 'aria-label': 'Ver foto ' + (n + 1), 'aria-pressed': String(!n) }, [cuadroFoto(p, f)]);
      b.addEventListener('click', function () {
        grande.replaceChildren(conZoom(f));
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
    var extra = $('ficha-extra').content.cloneNode(true), pers = extra.querySelector('[data-personaliza]');
    if (pers) pers.href += '?producto=' + encodeURIComponent(p.nombre);
    var ya = el('button', { type: 'button', className: 'boton claro', textContent: 'Comprar ahora' });
    ya.addEventListener('click', function () { if (!leer().some(function (x) { return x.slug === p.slug; })) sumar(p, n); abrirPanel(); });
    caja.replaceChildren(
      el('p', { className: 'ruta' }, [el('a', { href: '/', textContent: 'Inicio' }), ' › ', el('a', { href: '/tienda/', textContent: 'Tienda' }), ' › ', el('a', { href: '/tienda/?c=' + encodeURIComponent(p.categoria), textContent: p.categoria })]),
      galeria(p, fotos),
      el('div', {}, [el('div', { className: 'nombre' }, [el('h1', { textContent: p.nombre }), botonFavorito(p)]), calificacion(p), el('p', { className: 'precio', textContent: pesos(p.precio) + ' COP' }), estado(p),
        el('p', { textContent: p.descripcion }),
        el('div', { className: 'fila' }, no ? [botonAgregar(p)] : [el('div', { className: 'cantidad' }, [cambia(-1, '−', 'Uno menos'), numero, cambia(1, '+', 'Uno más')]), botonAgregar(p, function () { return n; }), ya]),
        el('p', {}, [el('a', { href: 'https://wa.me/' + T.whatsapp + '?text=' + encodeURIComponent('Hola, tengo una pregunta sobre ' + p.nombre + '.'), target: '_blank', rel: 'noopener', textContent: '¿Dudas? Escríbenos por WhatsApp' })]),
        extra, datos.children.length ? datos : null]));
    if ((p.opiniones || []).length) {
      $('opiniones').hidden = false;
      $('opiniones').querySelector('.frases').replaceChildren.apply($('opiniones').querySelector('.frases'), p.opiniones.map(function (o) {
        return el('figure', {}, [estrellas(o.estrellas), el('blockquote', { textContent: o.texto }), el('figcaption', { textContent: o.nombre })]);
      }));
    }
    var otros = lista.filter(function (x) { return x !== p; }).sort(function (a, b) { return (b.categoria === p.categoria) - (a.categoria === p.categoria); }).slice(0, 4);
    if (otros.length) { $('parecidos').hidden = false; pintarLista($('parecidos').querySelector('.rejilla'), otros); }
    document.title = p.nombre + ' | ' + T.nombre;
    var d = document.querySelector('meta[name=description]'); if (d && p.descripcion) d.content = p.descripcion.slice(0, 160);
    if (!ABIERTA) return;
    document.head.append(el('link', { rel: 'canonical', href: url }));
    var nota = promedio(p);
    document.head.append(el('script', { type: 'application/ld+json', textContent: JSON.stringify({
      '@context': 'https://schema.org', '@type': 'Product', name: p.nombre, description: p.descripcion, sku: p.slug,
      image: fotos.map(rutaFoto), brand: { '@type': 'Brand', name: T.nombre },
      aggregateRating: nota ? { '@type': 'AggregateRating', ratingValue: Math.round(nota * 10) / 10, reviewCount: p.opiniones.length } : undefined,
      offers: { '@type': 'Offer', url: url, price: p.precio, priceCurrency: 'COP', availability: 'https://schema.org/' + (p.maximo ? 'InStock' : 'OutOfStock') }
    }) }));
  }

  /* ---- Carrito: en el panel de lado y en la página, donde además se llenan los datos de entrega ---- */
  function pintarCarrito(lista, caja) {
    var lineas = [], cambio = false, pagina = caja.id === 'carrito', f = $('entrega');
    leer().forEach(function (i) {
      var p = lista.find(function (x) { return x.slug === i.slug; }), n = p ? Math.min(i.cantidad, p.maximo) : 0;
      if (n !== i.cantidad) { cambio = true; poner(i.slug, n); }
      if (n) lineas.push({ p: p, n: n });
    });
    contar();
    var aviso = cambio ? el('p', { className: 'borrador', role: 'status', textContent: 'Ajustamos tu carrito a lo que hay disponible hoy.' }) : null;
    if (pagina && f) f.hidden = !lineas.length || !ABIERTA;
    if (!lineas.length) {
      caja.replaceChildren(el('div', {}, [aviso, el('p', { textContent: 'Tu carrito está vacío.' }), el('a', { className: 'boton', href: '/tienda/', textContent: 'Ver la tienda' })]));
      return;
    }
    var total = lineas.reduce(function (s, l) { return s + l.p.precio * l.n; }, 0);
    var cambiar = function (l, n, foco) {
      poner(l.p.slug, n); pintarCarrito(lista, caja);
      var b = foco && caja.querySelector('[data-foco="' + l.p.slug + foco + '"]'); (b && !b.disabled ? b : caja.querySelector('button,a')).focus();
    };
    var mas = function (l, d, texto) {
      var b = el('button', { type: 'button', textContent: d > 0 ? '+' : '−', 'aria-label': texto + ' ' + l.p.nombre, disabled: d > 0 && l.n >= l.p.maximo });
      b.dataset.foco = l.p.slug + d; b.addEventListener('click', function () { cambiar(l, l.n + d, d); });
      return b;
    };
    var sigue = el(pagina ? 'a' : 'button', pagina ? { className: 'flecha', href: '/tienda/', textContent: 'Seguir comprando' } : { type: 'button', className: 'boton claro ancho', textContent: 'Seguir comprando' });
    if (!pagina) sigue.addEventListener('click', function () { $('panel').close(); });
    caja.replaceChildren(el('div', {}, [aviso].concat(lineas.map(function (l) {
      var quita = el('button', { type: 'button', className: 'como-enlace quitar', textContent: 'Quitar', 'aria-label': 'Quitar del carrito ' + l.p.nombre });
      quita.addEventListener('click', function () { cambiar(l, 0); });
      return el('div', { className: 'linea' }, [cuadroFoto(l.p, l.p.foto),
        el('div', {}, [el('a', { href: enlace(l.p), textContent: l.p.nombre }), el('p', { className: 'cada', textContent: pesos(l.p.precio) + ' cada uno' }), el('p', { className: 'precio', textContent: pesos(l.p.precio * l.n) })]),
        el('div', { className: 'cantidad' }, [mas(l, -1, 'Quitar uno de'), el('span', { textContent: l.n }), mas(l, 1, 'Agregar uno de'), quita])]);
    }), [el('p', { className: 'total' }, [el('span', { textContent: 'Subtotal' }), el('span', { textContent: pesos(total) })]),
      !ABIERTA ? el('p', { textContent: 'Abrimos pronto. Todavía no recibimos pedidos.' }) : pagina ? null : el('p', { textContent: 'El envío se ve en el siguiente paso.' }),
      ABIERTA && !pagina ? el('a', { className: 'boton ancho', href: '/carrito/', textContent: 'Continuar con el pedido' }) : null, sigue])));
    if (pagina && f) prepararEntrega(f, lineas, total);
  }

  // Los datos de entrega solo van en el mensaje de WhatsApp: ni se envían a la base ni quedan en el aparato
  function prepararEntrega(f, lineas, subtotal) {
    var como = f.elements.Entrega, opciones = T.envios.map(function (e) { return { texto: 'Envío a ' + e.zona, corto: e.zona, precio: e.precio }; });
    if (T.recoger) opciones.push({ texto: 'Recoger: ' + T.recoger, precio: 0, recoger: true });
    // Si solo se configuró recoger, el envío sigue siendo posible y se cotiza por WhatsApp
    if (!T.envios.length) opciones.unshift({ texto: 'Envío a domicilio', precio: null });
    if (como && !como.options.length) {
      como.append(el('option', { value: '', textContent: 'Elige una opción' }));
      opciones.forEach(function (o, i) { como.append(el('option', { value: i, textContent: (o.corto || o.texto) + (o.precio ? ' · ' + pesos(o.precio) : o.precio === 0 ? ' · gratis' : '') })); });
    }
    function elegida() { return como ? opciones[como.value] : opciones[0]; }
    function pintar() {
      var o = elegida(), sabe = o && o.precio !== null, d = $('direccion'), fila = function (a, b, c) { return el('p', { className: c || '' }, [el('span', { textContent: a }), el('span', { textContent: b })]); };
      d.hidden = !!(o && o.recoger); d.querySelectorAll('input').forEach(function (i) { i.disabled = d.hidden; });
      $('tarjeta-regalo').hidden = !$('es-regalo').checked; f.elements.Regalo.disabled = !$('es-regalo').checked;
      $('resumen').replaceChildren(fila('Subtotal', pesos(subtotal)),
        fila('Envío', !o ? 'Elige cómo recibirlo' : !sabe ? 'Por confirmar' : o.precio ? pesos(o.precio) : 'Gratis'),
        fila(sabe ? 'Total' : 'Total sin envío', pesos(subtotal + (sabe ? o.precio : 0)), 'total'));
      if ($('pagar') && !$('pagar').dataset.abriendo) {
        $('pagar').disabled = !!o && !sabe; $('pagar').textContent = o && !sabe ? 'El envío se confirma por WhatsApp' : 'Pagar ' + (sabe ? pesos(subtotal + o.precio) : 'en línea');
      }
    }
    f.oninput = pintar;
    if (T.pago) prepararPago(f, lineas, subtotal, elegida);
    f.onsubmit = function (e) {
      e.preventDefault();
      if (e.submitter && e.submitter.id === 'pagar') return pagar(f, lineas, subtotal, elegida());
      var o = elegida(), sabe = o.precio !== null, dato = function (n) { var c = f.elements[n]; return c && !c.disabled && c.value.trim() ? n + ': ' + c.value.trim() : ''; };
      var mensaje = ['Hola, quiero hacer este pedido en ' + T.nombre + ':'].concat(
        lineas.map(function (l) { return '• ' + l.n + ' × ' + l.p.nombre + ' (' + pesos(l.p.precio * l.n) + ')'; }),
        ['Subtotal: ' + pesos(subtotal), 'Envío: ' + (!sabe ? 'por confirmar' : o.precio ? pesos(o.precio) : 'gratis'), (sabe ? 'Total: ' : 'Total sin envío: ') + pesos(subtotal + (sabe ? o.precio : 0)), '',
          dato('Nombre'), 'Entrega: ' + o.texto, dato('Ciudad'), dato('Dirección'), dato('Indicaciones'),
          $('es-regalo').checked ? 'Es para regalo' + (f.elements.Regalo.value.trim() ? '. Tarjeta: ' + f.elements.Regalo.value.trim() : '') : '', '', '¿Me confirmas el pedido y cómo pago?'])
        .filter(function (x, i, a) { return x || (i && a[i - 1]); }).join('\n');
      var url = 'https://wa.me/' + T.whatsapp + '?text=' + encodeURIComponent(mensaje);
      window.open(url, '_blank', 'noopener');
      $('otra-vez').href = url; $('enviado').hidden = false; $('enviado').scrollIntoView({ block: 'nearest' });
    };
    $('ya-envie').onclick = function () { guardar([]); location.href = '/gracias/'; };
    $('enviado').hidden = true; // si el carrito cambia, el mensaje anterior ya no sirve
    pintar();
  }

  /* ---- Pago en línea (Wompi) ---- El total que vale lo calcula la función «pagos» en Supabase; aquí solo se muestra. */
  function pagos(datos) {
    return fetch(T.supabaseUrl + '/functions/v1/pagos', { method: 'POST', headers: { apikey: T.supabaseClave, 'Content-Type': 'application/json' }, body: JSON.stringify(datos) })
      .then(function (r) { return r.json(); });
  }
  var modoPago;
  function prepararPago(f) {
    modoPago = modoPago || pagos({ accion: 'estado' }).then(function (r) { return r.modo; }).catch(function () { return 'apagado'; });
    var c = [f.elements.Celular, f.elements.Correo], exige = function (si) { c.forEach(function (x) { x.required = si; }); };
    $('pagar').onclick = function () { exige(true); };
    $('por-whatsapp').onclick = function () { exige(false); };
    $('pagar').type = 'button';
    modoPago.then(function (m) {
      var si = (m === 'produccion' && T.abierta) || (m === 'pruebas' && PROBAR);
      $('en-linea').hidden = !si; $('pagar').type = si ? 'submit' : 'button'; $('por-whatsapp').classList.toggle('claro', si);
      if (si && m === 'pruebas') { $('en-linea').querySelector('h2').textContent = 'Pagar en línea (prueba, sin plata de verdad)'; }
    });
  }
  function pagar(f, lineas, subtotal, o) {
    var b = $('pagar'), aviso = $('aviso-pago'), v = function (n) { var c = f.elements[n]; return c.disabled ? '' : c.value.trim(); };
    if (b.dataset.abriendo) return;
    var listo = function (error) { delete b.dataset.abriendo; b.disabled = false; f.oninput(); aviso.textContent = error || ''; aviso.hidden = !error; };
    aviso.hidden = true; b.dataset.abriendo = '1'; b.disabled = true; b.textContent = 'Abriendo el pago…';
    pagos({ accion: 'crear', productos: lineas.map(function (l) { return { slug: l.p.slug, cantidad: l.n }; }), total: subtotal + o.precio, recoge: !!o.recoger, zona: o.corto || '',
      nombre: v('Nombre'), celular: v('Celular'), correo: v('Correo'), ciudad: v('Ciudad'), direccion: v('Dirección'), indicaciones: v('Indicaciones'),
      es_regalo: $('es-regalo').checked, mensaje_regalo: v('Regalo'), acepta: $('acepto').checked
    }).then(function (r) {
      if (!r.url || r.url.indexOf('https://checkout.wompi.co/') !== 0) return listo(r.error || 'No pudimos abrir el pago. Intenta otra vez o envía tu pedido por WhatsApp.');
      try { localStorage.setItem('porPagar', r.referencia); } catch (e) { /* sin almacenamiento */ }
      window.addEventListener('pageshow', function (e) { if (e.persisted) listo(); }, { once: true }); // si vuelve con «atrás»
      location.href = r.url;
    }).catch(function () { listo('No pudimos abrir el pago. Revisa tu conexión e intenta otra vez, o envía tu pedido por WhatsApp.'); });
  }
  // Página de gracias: el estado lo confirma Wompi a la base; la dirección de la página no prueba que se pagó
  function mostrarPago(caja, ref) {
    var vez = 0, chat = function (t) { return 'https://wa.me/' + T.whatsapp + '?text=' + encodeURIComponent(t); };
    var pintar = function (titulo, texto, botones, r) {
      caja.querySelector('h1').textContent = titulo; caja.querySelector('.entrada').textContent = texto;
      $('pago-detalle').replaceChildren.apply($('pago-detalle'), r && r.numero ? [el('p', {}, [el('strong', { textContent: 'Pedido n.º ' + r.numero }), ' · ' + pesos(r.total) + (r.prueba ? ' · Es una prueba: no se cobró nada' : '')])] : []);
      $('pago-sigue').hidden = !(r && r.pago === 'pagado'); if (r && r.recoge) $('paso-entrega').textContent = 'Te escribimos por WhatsApp cuando puedas recogerlo.';
      $('pago-botones').replaceChildren.apply($('pago-botones'), botones.map(function (b, i) { return el('a', { className: i ? 'flecha' : 'boton', href: b[1], textContent: b[0] }); }));
    };
    caja.hidden = false; $('por-mensaje').hidden = true;
    pintar('Revisando tu pago', 'Un momento, estamos preguntando si ya quedó.', []);
    (function mirar() {
      pagos({ accion: 'consultar', referencia: ref }).catch(function () { return { pago: 'pendiente' }; }).then(function (r) {
        var ayuda = ['Preguntar por WhatsApp', chat('Hola, tengo una pregunta sobre mi pago' + (r.numero ? ' del pedido n.º ' + r.numero : '') + '.')];
        if (r.pago === 'pagado') {
          try { if (localStorage.getItem('porPagar') === ref) { localStorage.removeItem('porPagar'); guardar([]); } } catch (e) { /* sin almacenamiento */ }
          pintar('¡Gracias! Recibimos tu pago', 'Ya recibimos tu pedido. Guarda el número por si necesitas preguntarnos algo.', [['Avisar por WhatsApp', chat('Hola, ya pagué el pedido n.º ' + r.numero + ' en ' + T.nombre + '.')], ['Volver a la tienda', '/tienda/']], r);
        } else if (r.pago === 'rechazado') {
          pintar('El pago no pasó', 'No quedó ningún pedido. Tu carrito sigue igual: puedes intentar otra vez o con otro medio de pago.', [['Volver al carrito', '/carrito/'], ayuda], r);
          if (++vez < 20) setTimeout(mirar, 5000); // pudo intentar otra vez en Wompi
        } else if (r.pago === 'anulado') pintar('Este pago fue anulado', 'Si no lo esperabas, escríbenos.', [ayuda], r);
        else if (r.error) pintar('No encontramos ese pedido', 'Si pagaste, escríbenos y lo revisamos.', [ayuda]);
        else {
          pintar('Tu pago está en revisión', 'Todavía no llega la confirmación. Con algunos bancos tarda unos minutos. Si ya pagaste, no pagues otra vez: esta página se actualiza sola.', [ayuda, ['Volver al carrito', '/carrito/']], r);
          if (++vez < 40) setTimeout(mirar, vez < 10 ? 3000 : 10000);
        }
      });
    })();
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
  $('abrir-busca').addEventListener('click', function (e) {
    e.preventDefault();
    if ($('buscar')) return $('buscar').focus();
    $('busca').hidden = !$('busca').hidden; if (!$('busca').hidden) $('busca').querySelector('input').focus();
  });
  $('arriba').addEventListener('click', function () { window.scrollTo({ top: 0 }); });
  window.addEventListener('scroll', function () { $('arriba').hidden = window.scrollY < 900; }, { passive: true });
  if ($('foto-grande')) $('foto-grande').addEventListener('click', function () { this.close(); });
  if ($('encargo')) prepararEncargo($('encargo'));
  var ref = new URLSearchParams(location.search).get('pedido');
  if ($('pago') && ref) mostrarPago($('pago'), ref);
  contar();
  window.addEventListener('storage', contar);
  [['categorias', function (l, c) { pintarCategorias(c, l); }], ['destacados', function (l, c) { pintarLista(c, l.slice(0, 4)); }],
    ['productos', pintarTienda], ['ficha', pintarFicha], ['precios', pintarPrecios], ['carrito', pintarCarrito]].forEach(function (x) {
    var caja = $(x[0]); if (caja) productos().then(function (l) { x[1](l, caja); }).catch(sinConexion(caja));
  });
})();
