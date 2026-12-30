/* Panel de la dueña. Aquí no hay nada secreto: quién puede ver o cambiar algo lo decide la base de datos (05-panel.sql).
   La sesión vive solo en esta pestaña y se cierra sola después de una hora sin uso. Los datos no se guardan en el aparato. */
(function () {
  'use strict';
  var T = window.TIENDA || {}, $ = function (id) { return document.getElementById(id); }, pantalla = $('pantalla');
  var POCAS = 3, INACTIVA = 60 * 60 * 1000;

  // Crea elementos sin interpretar texto como código
  function el(tag, props, hijos) {
    var n = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      var v = props[k];
      if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v); else if (k in n && k !== 'list') n[k] = v; else n.setAttribute(k, v);
    });
    (hijos || []).forEach(function (h) { if (h) n.append(h); });
    return n;
  }
  function pesos(v) { return '$' + Math.round(v).toLocaleString('es-CO'); }
  function mostrar(hijos) { pantalla.replaceChildren.apply(pantalla, hijos); scrollTo(0, 0); var h = pantalla.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  var relojAviso;
  function avisar(t) { $('aviso').textContent = t; $('aviso').hidden = false; clearTimeout(relojAviso); relojAviso = setTimeout(function () { $('aviso').hidden = true; }, 4000); }
  function preguntar(texto, si, no) {
    var d = $('pregunta'); $('pregunta-t').textContent = texto; $('pregunta-si').textContent = si; $('pregunta-no').textContent = no;
    return new Promise(function (listo) {
      function fin(v) { d.close(); listo(v); }
      $('pregunta-si').onclick = function () { fin(true); }; $('pregunta-no').onclick = function () { fin(false); }; d.oncancel = function () { listo(false); };
      d.showModal();
    });
  }
  // Un formulario que no se envía dos veces y dice qué salió mal
  function formulario(hijos, enviar, props) {
    var error = el('p', { className: 'error', role: 'alert' }), ocupado = false;
    var f = el('form', Object.assign({ noValidate: true, onsubmit: function (e) {
      e.preventDefault(); if (ocupado) return;
      var b = f.querySelector('[type=submit]'), antes = b.textContent; ocupado = true; b.disabled = true; b.textContent = 'Un momento…'; error.textContent = '';
      enviar(f).catch(function (x) { error.textContent = x.message; error.scrollIntoView({ block: 'center' }); }).then(function () { ocupado = false; b.disabled = false; b.textContent = antes; });
    } }, props), hijos.map(function (h) { return h === 'error' ? error : h; }));
    return f;
  }
  function campo(titulo, id, props, ayuda) {
    var tipo = props.filas ? 'textarea' : 'input'; delete props.filas;
    return el('div', { className: 'campo' }, [el('label', { htmlFor: id, textContent: titulo }), el(tipo, Object.assign({ id: id, name: id }, props)), ayuda && el('p', { className: 'chico', textContent: ayuda })]);
  }

  /* ---- Sesión ---- */
  var sesion = null, renovando = null;
  try { sesion = JSON.parse(sessionStorage.getItem('panel')); } catch (e) { /* sin sesión */ }
  function guardarSesion(r) {
    sesion = r && { acceso: r.access_token, renovar: r.refresh_token, vence: Date.now() + r.expires_in * 1000, uso: Date.now() };
    try { if (sesion) sessionStorage.setItem('panel', JSON.stringify(sesion)); else sessionStorage.removeItem('panel'); } catch (e) { /* queda solo en memoria */ }
  }
  function cerrar(mensaje) {
    var s = sesion; guardarSesion(null); $('cabeza').hidden = true; sinGuardar = false; productos = [];
    if (s) fetch(T.supabaseUrl + '/auth/v1/logout?scope=local', { method: 'POST', headers: { apikey: T.supabaseClave, Authorization: 'Bearer ' + s.acceso } }).catch(function () {});
    pantallaIngreso(mensaje);
  }
  function Fallo(mensaje, datos) { var e = new Error(mensaje); Object.assign(e, datos); return e; }

  function pedir(ruta, op) {
    op = op || {};
    var cabeza = Object.assign({ apikey: T.supabaseClave }, op.cabeza), cuerpo = op.cuerpo;
    if (op.token !== null && (op.token || sesion)) cabeza.Authorization = 'Bearer ' + (op.token || sesion.acceso);
    if (cuerpo && !(cuerpo instanceof Blob)) { cabeza['Content-Type'] = 'application/json'; cuerpo = JSON.stringify(cuerpo); }
    return fetch(T.supabaseUrl + ruta, { method: op.metodo || 'POST', headers: cabeza, body: cuerpo, cache: 'no-store' })
      .catch(function () { throw Fallo('No hay conexión. Revisa tu internet e intenta otra vez.'); })
      .then(function (r) {
        return r.text().then(function (t) {
          var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) { /* no era JSON */ }
          if (!r.ok) throw Fallo('Algo no funcionó. Intenta otra vez en un momento.', { estado: r.status, datos: d || {} });
          return d;
        });
      });
  }
  // Renueva la sesión antes de que venza. Si hay varios pedidos a la vez, se renueva una sola vez.
  function conSesion() {
    if (!sesion || Date.now() - sesion.uso > INACTIVA) { cerrar(sesion ? 'Cerramos la sesión porque pasó una hora sin uso.' : ''); return Promise.reject(Fallo('')); }
    sesion.uso = Date.now(); try { sessionStorage.setItem('panel', JSON.stringify(sesion)); } catch (e) { /* queda en memoria */ }
    if (sesion.vence - Date.now() > 60000) return Promise.resolve();
    renovando = renovando || pedir('/auth/v1/token?grant_type=refresh_token', { token: null, cuerpo: { refresh_token: sesion.renovar } })
      .then(guardarSesion, function (e) { if (e.estado) { cerrar('Entra otra vez para seguir.'); throw Fallo(''); } throw e; })
      .finally(function () { renovando = null; });
    return renovando;
  }
  function traducir(e) {
    if (e.estado === 401 || (e.datos && e.datos.code === '42501')) { cerrar('Entra otra vez para seguir.'); throw Fallo(''); }
    if (e.datos && e.datos.code === 'P0001') throw Fallo(e.datos.message, { detalle: e.datos.details });
    throw e;
  }
  function base(funcion, datos) { return conSesion().then(function () { return pedir('/rest/v1/rpc/' + funcion, { cuerpo: datos || {} }); }).catch(traducir); }

  /* ---- Ingreso: contraseña y código del celular ---- */
  function pantallaIngreso(mensaje) {
    var f = formulario([
      campo('Correo', 'correo', { type: 'email', autocomplete: 'username', autocapitalize: 'none', required: true }),
      campo('Contraseña', 'clave', { type: 'password', autocomplete: 'current-password', required: true }), 'error',
      el('button', { type: 'submit', className: 'boton ancho', textContent: 'Entrar' })
    ], function (f) {
      return pedir('/auth/v1/token?grant_type=password', { token: null, cuerpo: { email: f.correo.value.trim(), password: f.clave.value } }).catch(function (e) {
        if (e.estado === 429) throw Fallo('Fueron muchos intentos. Espera unos minutos.');
        throw e.estado === 400 ? Fallo('El correo o la contraseña no coinciden.') : e;
      }).then(function (r) {
        return pedir('/rest/v1/rpc/panel_quien', { token: r.access_token, cuerpo: {} }).catch(function (e) {
          throw e.estado === 404 ? Fallo('Falta correr 05-panel.sql en Supabase.') : e;
        }).then(function (q) {
          if (!q.administradora) throw Fallo('Esta cuenta no tiene permiso para usar el panel.');
          var pasos = r.user.factors || [], listo = pasos.find(function (x) { return x.factor_type === 'totp' && x.status === 'verified'; });
          if (listo) return pantallaCodigo(r.access_token, listo.id);
          // Quita intentos que quedaron a medias y empieza uno nuevo
          return Promise.all(pasos.map(function (x) { return pedir('/auth/v1/factors/' + x.id, { metodo: 'DELETE', token: r.access_token }); })).then(function () {
            return pedir('/auth/v1/factors', { token: r.access_token, cuerpo: { factor_type: 'totp', friendly_name: 'Panel ' + Date.now(), issuer: T.nombre || 'Mi tienda' } });
          }).then(function (n) { pantallaCodigo(r.access_token, n.id, n.totp); });
        }).catch(function (e) { fetch(T.supabaseUrl + '/auth/v1/logout?scope=local', { method: 'POST', headers: { apikey: T.supabaseClave, Authorization: 'Bearer ' + r.access_token } }).catch(function () {}); throw e; });
      });
    });
    mostrar([el('div', { className: 'ingreso' }, [el('h1', { textContent: T.nombre || 'Mi panel' }), mensaje && el('p', { textContent: mensaje, role: 'status' }), el('div', { className: 'caja' }, [f])])]);
  }

  function pantallaCodigo(token, factor, nuevo) {
    var codigo = campo(nuevo ? 'Escribe el código de 6 números que te da la app' : 'Código de 6 números de tu app', 'codigo', { className: 'codigo', inputMode: 'numeric', autocomplete: 'one-time-code', maxLength: 7, required: true });
    var f = formulario([codigo, 'error', el('button', { type: 'submit', className: 'boton ancho', textContent: nuevo ? 'Activar y entrar' : 'Entrar' })], function (f) {
      var c = f.codigo.value.replace(/\D/g, ''); if (c.length !== 6) return Promise.reject(Fallo('El código tiene 6 números.'));
      return pedir('/auth/v1/factors/' + factor + '/challenge', { token: token, cuerpo: {} }).then(function (r) {
        return pedir('/auth/v1/factors/' + factor + '/verify', { token: token, cuerpo: { challenge_id: r.id, code: c } });
      }).catch(function (e) {
        if (e.estado === 401) { pantallaIngreso('Pasó mucho tiempo. Entra otra vez.'); return Promise.reject(Fallo('')); }
        throw e.estado === 429 ? Fallo('Fueron muchos intentos. Espera unos minutos.') : e.estado ? Fallo('Ese código no sirve. Espera a que cambie y escribe el nuevo.') : e;
      }).then(function (r) { guardarSesion(r); return entrar(); });
    });
    var pasos = nuevo && el('ol', {}, [
      el('li', { textContent: 'Instala en tu celular una app de códigos, como Google Authenticator. Si ya tienes una, úsala.' }),
      el('li', {}, ['Agrega esta tienda a la app:', el('p', {}, [el('a', { className: 'boton claro ancho', href: nuevo.uri, textContent: 'Abrir mi app de códigos' })]),
        'Si no abre, copia esta clave y pégala en la app:', el('p', { className: 'clave', textContent: nuevo.secret }),
        el('button', { type: 'button', className: 'enlace', textContent: 'Copiar clave', onclick: function () { navigator.clipboard.writeText(nuevo.secret).then(function () { avisar('Clave copiada'); }, function () { avisar('Cópiala a mano'); }); } }),
        el('details', {}, [el('summary', { textContent: 'Estoy en el computador' }), el('p', { textContent: 'Escanea este cuadro con la app del celular:' }), el('img', { className: 'qr', alt: 'Código QR para la app', src: 'data:image/svg+xml;utf-8,' + encodeURIComponent(nuevo.qr_code.replace(/^data:image\/svg\+xml;utf-8,/, '')) })])])
    ]);
    mostrar([el('div', { className: 'ingreso' }, [el('h1', { textContent: nuevo ? 'Protege tu panel' : 'Un paso más' }), nuevo && el('p', { textContent: 'Aquí hay datos de tus clientes. Por eso, además de la contraseña, pide un código que solo sale en tu celular.' }),
      el('div', { className: 'caja' }, [pasos, f]), el('button', { type: 'button', className: 'enlace', textContent: 'Volver', onclick: function () { pantallaIngreso(); } })])]);
    if (!nuevo) $('codigo').focus();
  }

  function entrar() { editando = false; $('tienda').textContent = T.nombre || 'Mi tienda'; $('cabeza').hidden = false; return verProductos(); }

  /* ---- Productos ---- */
  var productos = [], filtro = 'todos', busca = '', altura = 0, sinGuardar = false, editando = false;
  var FILTROS = [['todos', 'Todos', function () { return true; }], ['pocos', 'Por acabarse', function (p) { return p.existencias > 0 && p.existencias <= POCAS; }],
    ['agotados', 'Agotados', function (p) { return !p.existencias; }], ['ocultos', 'Ocultos', function (p) { return !p.publicado; }]];
  function rutaFoto(f) { return T.supabaseUrl + '/storage/v1/object/public/fotos-productos/' + encodeURIComponent(f); }
  function sinTildes(t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function miniatura(p) {
    var nada = function () { return el('span', { className: 'miniatura sin-foto', textContent: 'Sin foto' }); };
    if (!p.foto) return nada();
    var i = el('img', { className: 'miniatura', alt: '', loading: 'lazy' }); i.onerror = function () { i.replaceWith(nada()); }; i.src = rutaFoto(p.foto); return i;
  }
  function verProductos() {
    if (!productos.length) mostrar([el('p', { className: 'centro', textContent: 'Cargando productos…' })]);
    return base('panel_productos').then(function (l) { productos = l; pintarProductos(); }).catch(function (e) {
      if (e.message) mostrar([el('div', { className: 'centro' }, [el('p', { textContent: e.message }), el('button', { type: 'button', className: 'boton', textContent: 'Intentar otra vez', onclick: verProductos })])]);
    });
  }
  function pintarProductos() {
    var lista = el('ul', { className: 'lista' }), vacio = el('p', { className: 'centro', role: 'status' }), botones = el('div', { className: 'filtros', role: 'group', 'aria-label': 'Mostrar' });
    function pintar() {
      var q = sinTildes(busca), cual = FILTROS.find(function (f) { return f[0] === filtro; })[2];
      var ver = productos.filter(function (p) { return cual(p) && sinTildes(p.nombre + ' ' + p.categoria).indexOf(q) >= 0; });
      botones.replaceChildren.apply(botones, FILTROS.map(function (f) {
        return el('button', { type: 'button', 'aria-pressed': String(f[0] === filtro), textContent: f[1] + ' ' + productos.filter(f[2]).length, onclick: function () { filtro = f[0]; pintar(); } });
      }));
      lista.replaceChildren.apply(lista, ver.map(function (p) {
        var n = p.existencias, clase = !n ? 'nada' : n <= POCAS ? 'poco' : '';
        return el('li', {}, [el('button', { type: 'button', className: 'fila', onclick: function () { editar(p); } }, [miniatura(p),
          el('div', {}, [el('strong', { textContent: p.nombre }), el('span', { className: 'estado' }, [el('span', { className: clase, textContent: !n ? 'Agotado' : (n === 1 ? 'Queda 1' : 'Quedan ' + n) }), !p.publicado && el('span', { className: 'oculto', textContent: 'Oculto' })])]),
          el('span', { className: 'precio', textContent: pesos(p.precio) })])]);
      }));
      lista.hidden = !ver.length; vacio.hidden = !!ver.length;
      vacio.textContent = productos.length ? 'No hay productos aquí.' : 'Todavía no tienes productos. Toca «Nuevo» para crear el primero.';
    }
    pintar();
    mostrar([el('div', { className: 'titular' }, [el('h1', { textContent: 'Productos' }), el('button', { type: 'button', className: 'boton', textContent: '+ Nuevo', onclick: function () { editar(null); } })]),
      el('input', { type: 'search', placeholder: 'Buscar un producto', 'aria-label': 'Buscar un producto', value: busca, oninput: function () { busca = this.value; pintar(); } }), botones, lista, vacio]);
    scrollTo(0, altura);
  }

  // Achica la foto antes de subirla. También le quita los datos ocultos, como el lugar donde se tomó.
  function prepararFoto(archivo) {
    return createImageBitmap(archivo, { imageOrientation: 'from-image' }).then(function (b) {
      var x = Math.min(1, 1200 / Math.max(b.width, b.height)), c = el('canvas', { width: Math.round(b.width * x), height: Math.round(b.height * x) }), d = c.getContext('2d');
      d.fillStyle = '#fff'; d.fillRect(0, 0, c.width, c.height); d.drawImage(b, 0, 0, c.width, c.height);
      var sacar = function (tipo) { return new Promise(function (r) { c.toBlob(r, tipo, .85); }); };
      return sacar('image/webp').then(function (w) { return w && w.type === 'image/webp' ? w : sacar('image/jpeg'); }); // algunos iPhone no hacen WebP
    }).catch(function () { throw Fallo('No se pudo abrir esa foto. Prueba con otra, en JPG o PNG.'); });
  }
  function subirFoto(blob, nombre) {
    var archivo = (sinTildes(nombre).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'foto') + '-' + crypto.randomUUID().slice(0, 8) + (blob.type === 'image/webp' ? '.webp' : '.jpg');
    return conSesion().then(function () { return pedir('/storage/v1/object/fotos-productos/' + archivo, { cuerpo: blob, cabeza: { 'Content-Type': blob.type, 'Cache-Control': 'max-age=31536000' } }); })
      .catch(function (e) { throw e.estado ? Fallo('No se pudo subir la foto. Intenta otra vez.') : e; }).then(function () { return archivo; });
  }
  function borrarFotos(lista) { if (lista.length) conSesion().then(function () { return pedir('/storage/v1/object/fotos-productos', { metodo: 'DELETE', cuerpo: { prefixes: lista } }); }).catch(function () { /* sobra un archivo: no daña nada */ }); }

  function editar(p) {
    altura = scrollY; editando = true; sinGuardar = false; history.pushState({ editor: 1 }, '');
    var nuevo = p ? null : crypto.randomUUID(), fotos = ['foto', 'foto_2', 'foto_3'].map(function (k) { return { clave: k, archivo: p && p[k], blob: null }; });
    p = p || { nombre: '', categoria: productos.length ? productos[0].categoria : 'Jabones', descripcion: '', precio: '', existencias: 0, publicado: false, orden: 100 };
    var vistas = p.existencias, cambio = function () { sinGuardar = true; };

    var cuadros = el('div', { className: 'fotos' });
    function pintarFotos() {
      cuadros.replaceChildren.apply(cuadros, fotos.map(function (f, i) {
        var hay = f.blob || f.archivo, img = hay && el('img', { alt: 'Foto ' + (i + 1), src: f.blob ? f.vista : rutaFoto(f.archivo) });
        var entrada = el('input', { type: 'file', accept: 'image/*', 'aria-label': (hay ? 'Cambiar' : 'Agregar') + ' foto ' + (i + 1), onchange: function () {
          if (!this.files[0]) return;
          prepararFoto(this.files[0]).then(function (b) { if (f.vista) URL.revokeObjectURL(f.vista); f.blob = b; f.subida = null; f.vista = URL.createObjectURL(b); cambio(); pintarFotos(); }, function (e) { avisar(e.message); });
        } });
        return el('div', {}, [el('label', { className: hay ? 'llena' : '' }, [img || el('span', { textContent: i ? '+ Foto ' + (i + 1) : '+ Foto principal' }), entrada]),
          hay && el('button', { type: 'button', className: 'enlace', textContent: 'Quitar', 'aria-label': 'Quitar foto ' + (i + 1), onclick: function () { f.blob = f.archivo = f.subida = null; cambio(); pintarFotos(); } })]);
      }));
    }
    pintarFotos();

    var cuantas = el('input', { id: 'existencias', name: 'existencias', inputMode: 'numeric', autocomplete: 'off', value: String(p.existencias) });
    function sumar(d) { return function () { cuantas.value = Math.max(0, (numero(cuantas.value) || 0) + d); cambio(); }; }
    var categorias = productos.map(function (x) { return x.categoria; }).filter(function (c, i, a) { return a.indexOf(c) === i; }).sort();
    var texto = function (titulo, k, props, ayuda) { return campo(titulo, k, Object.assign({ value: p[k] == null ? '' : String(p[k]), autocomplete: 'off' }, props), ayuda); };
    var f = formulario([
      el('div', { className: 'caja' }, [el('p', { className: 'rotulo', textContent: 'Fotos' }), cuadros]),
      el('div', { className: 'caja' }, [
        texto('Nombre', 'nombre', { maxLength: 120 }),
        texto('Precio', 'precio', { inputMode: 'numeric', value: p.precio ? Number(p.precio).toLocaleString('es-CO') : '', placeholder: '18.000', onchange: function () { var n = numero(this.value); if (n) this.value = n.toLocaleString('es-CO'); } }),
        el('div', { className: 'campo' }, [el('label', { htmlFor: 'existencias', textContent: '¿Cuántos tienes?' }), el('div', { className: 'cantidad' }, [
          el('button', { type: 'button', textContent: '−', 'aria-label': 'Uno menos', onclick: sumar(-1) }), cuantas, el('button', { type: 'button', textContent: '+', 'aria-label': 'Uno más', onclick: sumar(1) })]),
          el('button', { type: 'button', className: 'enlace', textContent: 'Marcar agotado', onclick: function () { cuantas.value = 0; cambio(); avisar('Quedó en 0. Toca Guardar.'); } })]),
        el('label', { className: 'interruptor' }, [el('span', {}, ['Mostrar en la tienda', el('small', { textContent: 'Apagado: solo lo ves tú.' })]), el('input', { type: 'checkbox', name: 'publicado', role: 'switch', checked: p.publicado })])]),
      el('div', { className: 'caja' }, [texto('Categoría', 'categoria', { list: 'categorias', maxLength: 60 }), el('datalist', { id: 'categorias' }, categorias.map(function (c) { return el('option', { value: c }); })),
        texto('Descripción', 'descripcion', { filas: 1, maxLength: 3000 }),
        el('details', {}, [el('summary', { textContent: 'Más datos' }), texto('Ingredientes', 'ingredientes', { filas: 1, maxLength: 3000 }), texto('Peso en gramos', 'peso_g', { inputMode: 'numeric' }), texto('Modo de uso', 'modo_uso', { filas: 1, maxLength: 3000 }),
          texto('Precauciones', 'precauciones', { filas: 1, maxLength: 3000 }), texto('Notificación sanitaria (INVIMA)', 'notificacion_sanitaria', { maxLength: 60 }), texto('Orden en la tienda', 'orden', { inputMode: 'numeric' }, 'El número más bajo sale primero.')])]),
      'error', el('div', { className: 'guardar' }, [el('button', { type: 'submit', className: 'boton ancho', textContent: 'Guardar' })])
    ], function (f) {
      var d = { existencias_vistas: vistas, publicado: f.publicado.checked };
      if (nuevo) d.nuevo = nuevo; else d.id = p.id;
      ['nombre', 'categoria', 'descripcion', 'ingredientes', 'modo_uso', 'precauciones', 'notificacion_sanitaria'].forEach(function (k) { d[k] = f.elements[k].value; });
      if (!d.nombre.trim()) return Promise.reject(Fallo('Escribe el nombre del producto.'));
      d.precio = numero(f.precio.value); if (!d.precio) return Promise.reject(Fallo('Escribe el precio, solo con números.'));
      d.existencias = numero(cuantas.value); if (d.existencias === null) return Promise.reject(Fallo('Escribe cuántos tienes, solo con números.'));
      d.peso_g = f.peso_g.value.trim() ? numero(f.peso_g.value) : ''; if (d.peso_g === null) return Promise.reject(Fallo('El peso va solo con números.'));
      d.orden = numero(f.orden.value); if (d.orden === null) d.orden = 100;
      // Solo se mandan las existencias si las cambió: si no, una venta de ese momento quedaría borrada
      if (!nuevo && d.existencias === vistas) delete d.existencias;
      return fotos.reduce(function (antes, x) {
        return antes.then(function () { return x.blob && !x.subida ? subirFoto(x.blob, d.nombre).then(function (a) { x.subida = a; }) : null; });
      }, Promise.resolve()).then(function () {
        // Sin huecos: si quitó la principal, la segunda pasa a ser la principal
        var quedan = fotos.map(function (x) { return x.subida || x.archivo; }).filter(Boolean);
        ['foto', 'foto_2', 'foto_3'].forEach(function (k, i) { d[k] = quedan[i] || ''; });
        return base('panel_guardar_producto', { p: d });
      }).then(function (r) {
        borrarFotos(r.fotos_sobrantes); sinGuardar = false; avisar(d.publicado ? 'Guardado. Ya se ve en la tienda.' : 'Guardado. Está oculto en la tienda.'); history.back();
      }, function (e) { if (e.detalle) { vistas = Number(e.detalle); } throw e; });
    }, { oninput: cambio });
    mostrar([el('button', { type: 'button', className: 'enlace', textContent: '← Productos', onclick: function () { history.back(); } }), el('h1', { textContent: nuevo ? 'Nuevo producto' : p.nombre }), f]);
  }
  // «18.000», «$ 18000» → 18000. Lo que no sea un número entero devuelve null.
  function numero(t) { t = String(t).replace(/[\s$.]/g, ''); return /^\d{1,9}$/.test(t) ? Number(t) : null; }

  /* ---- Arranque ---- */
  addEventListener('popstate', function () {
    if (!editando || !sesion) return;
    if (!sinGuardar) { editando = false; verProductos(); return; }
    history.pushState({ editor: 1 }, '');
    if (!$('pregunta').open) preguntar('Hay cambios sin guardar. ¿Quieres salir y perderlos?', 'Salir', 'Seguir editando').then(function (si) { if (si) { sinGuardar = false; history.back(); } });
  });
  addEventListener('beforeunload', function (e) { if (sinGuardar) e.preventDefault(); });
  // Al volver con «atrás» desde otra página, el navegador podría mostrar la pantalla vieja
  addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && sesion && Date.now() - sesion.uso > INACTIVA) cerrar('Cerramos la sesión porque pasó una hora sin uso.'); });
  ['input', 'pointerdown'].forEach(function (t) { document.addEventListener(t, function () { if (sesion && Date.now() - sesion.uso < INACTIVA) sesion.uso = Date.now(); }, true); });
  $('salir').onclick = function () {
    (sinGuardar ? preguntar('Hay cambios sin guardar. ¿Salir de todos modos?', 'Salir', 'Seguir aquí') : Promise.resolve(true)).then(function (si) { if (si) cerrar('Saliste del panel.'); });
  };
  // El color de los botones es el mismo de la tienda
  fetch('/css/tienda.css').then(function (r) { return r.text(); }).then(function (t) { var m = /--principal:\s*(#[0-9a-f]{6})\b/i.exec(t); if (m) document.documentElement.style.setProperty('--principal', m[1]); }).catch(function () {});

  if (!T.supabaseUrl) mostrar([el('p', { className: 'centro', textContent: 'Falta la configuración de Supabase.' })]);
  else if (sesion) conSesion().then(entrar).catch(function () { if (sesion) cerrar(); }); else pantallaIngreso();
})();
