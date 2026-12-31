/* Agenda para tejedoras: hojas de una sola ficha (27-oct-2026).
   1) Cada casilla de texto es un renglón que se puede ampliar (textarea que crece).
   2) Algunas hojas (mi visión del año, prioridades del mes, ficha de proyecto, mi semana tejiendo y ferias y mercados) guardan cada mes, proyecto, semana
      o feria como una ficha con su nombre, en una lista desplegable, y permiten agregar la siguiente.
   Los datos de la ficha que se está viendo siguen en los nombres de siempre (ag-nombre, ag-pm-mes…); las demás se guardan en datos._ver. */
(function () {
  'use strict';
  var N = window.lrAgendaNucleo;
  if (!N) return;

  var MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  var CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  function dos(n) { return ('0' + n).slice(-2); }
  function fechaTxt(d) { return dos(d.getDate()) + '/' + dos(d.getMonth() + 1) + '/' + d.getFullYear(); }
  function lunes(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
  function mesAnio(a, m) { return MESES[m] + ' ' + a; }
  /* Títulos que arma la agenda sola («Diciembre 2026», «Semana del 29/12/2026», «Año sin nombre»): se marcan para que el traductor los
     cambie de idioma. Lo que escribe la persona no se marca y nunca se traduce. */
  var AUTO = new RegExp('^(?:(?:' + MESES.join('|') + ') \\d{4}|Semana del .+|(?:Año|Mes|Proyecto|Semana|Patrón|Prenda|Feria) sin (?:nombre|fecha))$');
  function ponerTitulo(t, n) { if (t.textContent !== n) t.textContent = n; if (AUTO.test(n)) t.setAttribute('data-trad', ''); else t.removeAttribute('data-trad'); }
  function leerMes(t) {
    t = String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    var m = -1, i; for (i = 0; i < 12; i++) if (t.indexOf(CORTOS[i]) !== -1) { m = i; break; }
    var y = (t.match(/(20\d\d)/) || [])[1];
    return m < 0 ? null : { m: m, y: y ? +y : new Date().getFullYear() };
  }

  /* qué hoja tiene versiones, cómo se llama cada una, qué se ve a la derecha y cómo se propone la siguiente */
  var HOJAS = {
    /* cada año aparte (29-dic-2026): antes la hoja guardaba uno solo y en enero había que borrarlo */
    'vision-anio': {
      nuevo: 'Agregar año', unidad: 'año', vacio: 'Año sin nombre', recientes: true,
      nombre: function (c) { return String(c['ag-vi-anio'] || '').trim() || 'Año sin nombre'; },
      chips: function (c) { var t = String(c['ag-vi-palabra'] || c['ag-vi-meta1'] || '').replace(/\s+/g, ' ').trim(); return t ? [[t.length > 60 ? t.slice(0, 60).replace(/\s+\S*$/, '') + '…' : t, '']] : []; },
      inicial: function () { return { 'ag-vi-anio': String(new Date().getFullYear()) }; },
      siguiente: function (c) { var h = new Date().getFullYear(), m = (String(c['ag-vi-anio'] || '').match(/20\d\d/) || [])[0]; return { 'ag-vi-anio': String(m ? Math.max(+m + 1, h) : h + 1) }; }
    },
    'prioridades-mes': {
      nuevo: 'Agregar mes', unidad: 'mes', recientes: true, vacio: 'Mes sin nombre',
      nombre: function (c) { return String(c['ag-pm-mes'] || '').trim() || 'Mes sin nombre'; },
      chips: function (c) { var t = 0, ok = 0; [1, 2, 3].forEach(function (j) { if (String(c['ag-pm-p' + j] || '').trim()) { t++; if (c['ag-pm-ok' + j]) ok++; } }); return t ? [['Lograste ' + ok + ' de ' + t, ok === t ? 'ok' : '']] : []; },
      inicial: function () { var h = new Date(); return { 'ag-pm-mes': mesAnio(h.getFullYear(), h.getMonth()) }; },
      siguiente: function (c) {
        var m = leerMes(c['ag-pm-mes']), h = new Date(), a = m ? m.y : h.getFullYear(), mm = m ? m.m + 1 : h.getMonth() + 1;
        if (mm > 11) { mm = 0; a++; }
        if (a * 12 + mm < h.getFullYear() * 12 + h.getMonth()) { a = h.getFullYear(); mm = h.getMonth(); }   // nunca propone un mes que ya pasó
        return { 'ag-pm-mes': mesAnio(a, mm) };
      }
    },
    'ficha-proyecto': {
      nuevo: 'Agregar ficha', unidad: 'proyecto', vacio: 'Proyecto sin nombre',
      nombre: function (c) { return String(c['ag-nombre'] || '').trim() || 'Proyecto sin nombre'; },
      chips: function (c) { var x = []; if (String(c['ag-para'] || '').trim()) x.push(['Para ' + String(c['ag-para']).trim().slice(0, 20), '']); if (String(c['ag-fin'] || '').trim()) x.push([String(c['ag-fin']).trim().slice(0, 14), '']); return x; },
      inicial: function () { return {}; }, siguiente: function () { return {}; }
    },
    'semana-tejiendo': {
      nuevo: 'Agregar semana', unidad: 'semana', recientes: true,   // la última agregada va de primera
      vacio: 'Semana sin fecha',
      nombre: function (c) { var t = String(c['ag-semana'] || '').trim(); return t ? 'Semana del ' + t : 'Semana sin fecha'; },
      chips: function (c) { var t = String(c['ag-meta'] || '').replace(/\s+/g, ' ').trim(); return t ? [[t.length > 60 ? t.slice(0, 60).replace(/\s+\S*$/, '') + '…' : t, '']] : []; },
      inicial: function () { return { 'ag-semana': fechaTxt(lunes(new Date())) }; },
      siguiente: function (c) {
        var f = N.leerFecha ? N.leerFecha(c['ag-semana']) : null, d = f ? new Date(f.a, f.m - 1, f.d + 7) : new Date(lunes(new Date()).getTime() + 7 * 86400000);
        var hoy = lunes(new Date()); if (d < hoy) d = hoy;   // si dejó de usarla un tiempo, propone la semana actual y no una vieja
        return { 'ag-semana': fechaTxt(d) };
      }
    },
    'disena-patron': {
      nuevo: 'Diseñar un patrón', unidad: 'patrón', vacio: 'Patrón sin nombre',
      nombre: function (c) { return String(c['ag-dp-nombre'] || '').trim() || 'Patrón sin nombre'; },
      chips: function (c) { var x = []; if (c['ag-dp-nivel']) x.push([c['ag-dp-nivel'], '']); if (c['ag-dp-probado']) x.push(['✓ Probado', 'ok']); return x; },
      inicial: function () { return {}; }, siguiente: function () { return {}; }
    },
    'prendas-medida': {
      nuevo: 'Agregar prenda', unidad: 'prenda', vacio: 'Prenda sin nombre',
      nombre: function (c) { var t = [c['ag-pr-cliente'], c['ag-pr-prenda'], c['ag-pr-talla'] && c['ag-pr-talla'] !== 'A medida' ? 'talla ' + c['ag-pr-talla'] : ''].filter(function (x) { return x && String(x).trim(); }); return t.length ? t.join(' · ') : 'Prenda sin nombre'; },
      chips: function (c) { return c['ag-pr-ajuste'] ? [[c['ag-pr-ajuste'], '']] : []; },
      inicial: function () { return {}; }, siguiente: function () { return {}; }
    },
    'ferias-mercados': {
      nuevo: 'Agregar feria', unidad: 'feria', vacio: 'Feria sin nombre',
      nombre: function (c) { return String(c['ag-fr-nombre'] || '').trim() || 'Feria sin nombre'; },
      chips: function (c) {
        var t = String(c['ag-fr-fecha'] || '').trim(), R = t && N.rangoFechas ? N.rangoFechas(t, c['ag-fr-hasta']) : null, x = function (f) { return f.d + '/' + f.m; };
        return !t ? [] : [[R && R.fin ? x(R.f) + ' – ' + x(R.fin) + '/' + R.fin.a : t.slice(0, 16), '']];
      },
      inicial: function () { return {}; }, siguiente: function () { return {}; }
    }
  };

  function hojaEl(id) { return document.getElementById(id); }
  function camposDe(id) { return Array.prototype.slice.call(hojaEl(id).querySelectorAll('[data-guardar]')).filter(function (e) { return e.type !== 'hidden'; }); }
  function leer(e) { return e.type === 'checkbox' ? e.checked : e.value; }
  function poner(e, v) { if (e.type === 'color' && !v) v = e.defaultValue;   // sin valor, el navegador lo dejaría en negro
    if (e.type === 'checkbox') e.checked = !!v; else e.value = v == null ? '' : v; }
  function captura(id) { var o = {}; camposDe(id).forEach(function (e) { var v = leer(e); if (v !== '' && v !== false) o[e.id] = v; }); return o; }
  function crece(e) { if (!(window.CSS && CSS.supports && CSS.supports('field-sizing', 'content')) && e && e.scrollHeight) { e.style.height = 'auto'; e.style.height = (e.scrollHeight + 2) + 'px'; } }

  /* 1) casillas de texto ampliables */
  function ampliables() {
    document.querySelectorAll('#agenda .linea > input[data-guardar], #agenda .prioridad > input[data-guardar]').forEach(function (inp) {
      if (inp.type === 'checkbox') return;
      if (inp.type && inp.type !== 'text') return;
      var ta = document.createElement('textarea'); ta.rows = 1; ta.className = 'una-linea';
      Array.prototype.forEach.call(inp.attributes, function (a) { if (a.name !== 'type' && a.name !== 'style') ta.setAttribute(a.name, a.value); });
      ta.value = inp.value; ta.style.cssText = inp.style.cssText;
      inp.replaceWith(ta);
    });
  }

  /* 2) versiones */
  var UI = {};   // por hoja: { lista }
  function ver(id) {
    var d = N.datos(); d._ver = d._ver || {};
    var V = d._ver[id];
    if (!V || !V.orden || !V.orden.length || !V.v) { V = d._ver[id] = { orden: ['k1'], actual: 'k1', v: { k1: captura(id) }, sig: 2 }; }
    if (!V.v[V.actual]) V.v[V.actual] = captura(id);
    return V;
  }
  function sincronizar(id) { var V = ver(id); V.v[V.actual] = captura(id); }
  function nuevaClave(V) { var k; do { k = 'k' + (V.sig++); } while (V.v[k]); return k; }

  function pintar(id) {
    var H = HOJAS[id], V = ver(id), U = UI[id], cuerpo = U.cuerpo, lista = U.lista;
    hojaEl(id).appendChild(cuerpo);   // se saca de la lista antes de vaciarla para no perder los campos
    lista.textContent = '';
    (H.recientes ? V.orden.slice().reverse() : V.orden).forEach(function (k) {
      var abierta = k === V.actual, c = abierta ? captura(id) : (V.v[k] || {});
      var it = document.createElement('section'); it.className = 'vers-item' + (abierta ? ' abierta' : ''); it.dataset.k = k;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ficha-cab vers-cab'; b.setAttribute('aria-expanded', abierta ? 'true' : 'false');
      b.innerHTML = '<span class="ficha-flecha" aria-hidden="true">▸</span><span class="ficha-titulo"></span><span class="ficha-meta"></span>';
      ponerTitulo(b.querySelector('.ficha-titulo'), H.nombre(c));
      var meta = b.querySelector('.ficha-meta'); H.chips(c).forEach(function (x) { var s = document.createElement('span'); s.className = 'ficha-chip' + (x[1] ? ' ' + x[1] : ''); s.textContent = x[0]; meta.appendChild(s); });
      it.appendChild(b);
      var cu = document.createElement('div'); cu.className = 'vers-body'; it.appendChild(cu);
      if (abierta) {
        cu.appendChild(cuerpo);
      }
      lista.appendChild(it);
    });
    cuerpo.querySelectorAll('textarea').forEach(crece);
  }
  function actualizarCabecera(id) {
    var H = HOJAS[id], V = ver(id), it = UI[id].lista.querySelector('.vers-item.abierta'); if (!it) return;
    var c = captura(id), t = it.querySelector('.ficha-titulo'), n = H.nombre(c);
    ponerTitulo(t, n);
    var meta = it.querySelector('.ficha-meta'), firma = JSON.stringify(H.chips(c));
    if (meta.dataset.firma !== firma) { meta.dataset.firma = firma; meta.textContent = ''; H.chips(c).forEach(function (x) { var s = document.createElement('span'); s.className = 'ficha-chip' + (x[1] ? ' ' + x[1] : ''); s.textContent = x[0]; meta.appendChild(s); }); }
    V.v[V.actual] = c;
  }
  function cargar(id, valores) {
    var d = N.datos();
    camposDe(id).forEach(function (e) {
      var v = valores[e.id]; if (e.type === 'color' && !v) v = e.defaultValue; poner(e, v);
      d[e.id] = e.type === 'checkbox' ? !!v : (v == null ? '' : v);
    });
    N.guardar();
    if (window.lrAgenda && window.lrAgenda.alCambiar) window.lrAgenda.alCambiar();
  }
  function cambiar(id, k) {
    var V = ver(id); if (!V.v[k] || k === V.actual) return;
    sincronizar(id); V.actual = k; cargar(id, V.v[k]); pintar(id); avisar(id);
  }
  function agregar(id) {
    var H = HOJAS[id], V = ver(id); sincronizar(id);
    var k = nuevaClave(V); V.orden.push(k); V.actual = k; V.v[k] = H.siguiente(V.v[V.orden[V.orden.length - 2]] || {});
    cargar(id, V.v[k]); pintar(id); avisar(id);
    var it = UI[id].lista.querySelector('.vers-item.abierta'); if (it) it.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function borrar(id) {
    var H = HOJAS[id], V = ver(id), i = V.orden.indexOf(V.actual);
    if (!confirm('¿Borrar «' + H.nombre(captura(id)) + '»?\n\nSe elimina de inmediato y no se puede recuperar (solo si guardaste una copia de tu agenda).')) return;
    var dib = N.datos()._dib; if (dib) { var base = id + ':' + V.actual; Object.keys(dib).forEach(function (kd) { if (kd === base || kd.indexOf(base + ':') === 0) delete dib[kd]; }); }   // el dibujo de esa ficha y sus fotos (`<hoja>:<ficha>:f<n>`) también se van
    delete V.v[V.actual]; V.orden.splice(i, 1);
    if (!V.orden.length) { var k = nuevaClave(V); V.orden = [k]; V.v[k] = H.inicial(); V.actual = k; }
    else V.actual = V.orden[Math.max(0, i - 1)];
    cargar(id, V.v[V.actual]); pintar(id); avisar(id);
  }
  function avisar(id) { document.dispatchEvent(new CustomEvent('version-cambiada', { detail: { hoja: id, k: ver(id).actual } })); }

  /* El mes o la semana se ponen solos, pero solo se ven: no se guardan hasta que la persona escribe algo */
  function prellenar(id) {
    var ini = HOJAS[id].inicial(), V = ver(id);
    camposDe(id).forEach(function (e) { if (ini[e.id] !== undefined && !e.value) e.value = ini[e.id]; });
    V.v[V.actual] = captura(id);
  }

  function montar(id) {
    var art = hojaEl(id), cuerpo = art.querySelector('.vers-cuerpo'); if (!cuerpo) return;
    var H = HOJAS[id], barra = document.createElement('div'); barra.className = 'vers-barra no-imprimir';
    barra.innerHTML = '<button type="button" class="vers-nueva boton-secundario boton-chico"></button><button type="button" class="vers-borrar boton-secundario boton-chico">🗑️ <span class="t-largo"></span><span class="t-corto">Borrar</span></button>';
    barra.firstChild.textContent = H.nuevo; barra.querySelector('.t-largo').textContent = 'Borrar ' + (/^(feria|semana|prenda)$/.test(H.unidad) ? 'esta ' : 'este ') + H.unidad;
    var lista = document.createElement('div'); lista.className = 'vers-lista';
    cuerpo.parentNode.insertBefore(lista, cuerpo); lista.insertAdjacentElement('afterend', barra);   // la barra (Agregar · Borrar) va debajo de la lista
    UI[id] = { cuerpo: cuerpo, lista: lista };
    /* la primera vez que se abre la hoja sin nada escrito, el mes o la semana se ponen solos */
    var ini = H.inicial(), V = ver(id);
    V.v[V.actual] = captura(id);   // lo que se ve en pantalla (los nombres de siempre) manda sobre la copia guardada
    if (Object.keys(V.v[V.actual]).length === 0) prellenar(id);
    pintar(id);
    art.addEventListener('click', function (e) {
      var cab = e.target.closest('.vers-cab');
      if (cab) { var k = cab.closest('.vers-item').dataset.k; if (k !== ver(id).actual) cambiar(id, k); return; }
      if (e.target.closest('.vers-nueva')) agregar(id);
      else if (e.target.closest('.vers-borrar')) borrar(id);
    });
    var cambio = function (e) { if (e.target.matches && e.target.matches('[data-guardar]')) { crece(e.target); actualizarCabecera(id); } };
    art.addEventListener('input', cambio); art.addEventListener('change', cambio);
  }

  /* Excel: una fila por mes, proyecto, semana o feria */
  function etiqueta(e) {
    var l = document.querySelector('label[for="' + e.id + '"]');
    var t = l ? l.textContent : (e.getAttribute('aria-label') || e.getAttribute('placeholder') || e.id);
    return String(t).replace(/\s+/g, ' ').trim();
  }
  function paraExcel() {
    var salida = [];
    Object.keys(HOJAS).forEach(function (id) {
      if (!UI[id]) return;
      sincronizar(id);
      var V = ver(id), cs = camposDe(id), filas = [];
      V.orden.forEach(function (k) {
        var c = V.v[k] || {}; if (!Object.keys(c).length) return;
        filas.push([HOJAS[id].nombre(c)].concat(cs.map(function (e) { var v = c[e.id]; return v === true ? 'Sí' : (v == null ? '' : v); })));
      });
      if (filas.length) salida.push({ nombre: hojaEl(id).querySelector('header h3').textContent.trim(), columnas: ['Nombre'].concat(cs.map(etiqueta)), filas: filas });
    });
    return salida;
  }
  /* Para el calendario: valor de un campo en cualquier versión de la hoja */
  function valor(id, k, campo) {
    var V = ver(id); if (!k || k === V.actual) { var e = document.getElementById(campo); return e ? String(e.value || '').trim() : ''; }
    return String((V.v[k] || {})[campo] || '').trim();
  }
  function claves(id) { return ver(id).orden.slice(); }

  ampliables();
  Object.keys(HOJAS).forEach(montar);
  window.lrVersiones = {
    leerMes: leerMes, paraExcel: paraExcel, valor: valor, claves: claves, actual: function (id) { return ver(id).actual; },
    /* lista de fichas de una hoja: [{k, nombre, chips}] (la que está abierta se lee de la pantalla); `valores` devuelve lo escrito en una ficha; `abrir` la pone a la vista (E-patrones, 6-nov-2026) */
    lista: function (id) { var H = HOJAS[id], V = ver(id); if (!H) return []; return V.orden.map(function (k) { var c = k === V.actual ? captura(id) : (V.v[k] || {}); return { k: k, nombre: H.nombre(c), chips: H.chips(c) }; }); },
    valores: function (id, k) { var V = ver(id); return k === V.actual ? captura(id) : Object.assign({}, V.v[k] || {}); },
    abrir: function (id, k) { cambiar(id, k); if (window.lrIrAHoja) window.lrIrAHoja(id); },
    agregar: function (id) { agregar(id); },
    alGuardar: function () { Object.keys(UI).forEach(function (id) { var V = ver(id); V.v[V.actual] = captura(id); }); },
    reiniciar: function () { Object.keys(UI).forEach(function (id) { camposDe(id).forEach(function (e) { poner(e, ''); }); N.datos()._ver = {}; ver(id); prellenar(id); pintar(id); }); }
  };
})();
