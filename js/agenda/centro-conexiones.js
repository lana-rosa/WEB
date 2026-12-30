/* Agenda para tejedoras: «Conexiones e integraciones», etapa 1 (3-nov-2026, aprobada por Jennifer).
   Un resumen al inicio de la tarjeta de Configuración con una fila por servicio (Google Calendar, Google Drive y la copia en la cuenta de Lana Rosa): estado, cuenta conectada,
   última sincronización, último aviso y un botón para ir a administrarla. SOLO LEE lo que ya existe (las tarjetas `#calendario-sync` y `#drive-sync`, `window.lrGcal`,
   `window.lrDrive` y `window.lrNube`); no conecta, no desconecta, no pide permisos ni toca datos. Los textos de las filas son cortos y fijos para que el diccionario ES/EN/PT los traduzca.
   Etapa 2: también dice qué tipos de fechas envía Calendar (`window.lrGcal.tiposApagados()`). Se actualiza solo cuando cambian esas tarjetas (MutationObserver). Prueba: herramientas/pruebas/probar_agenda_centro_conexiones.py. */
(function () {
  'use strict';
  var lista = document.getElementById('cx-resumen');
  if (!lista) return;
  function el(tag, cls, texto, noTraducir) { var e = document.createElement(tag); if (cls) e.className = cls; if (texto != null) e.textContent = texto; if (noTraducir) e.setAttribute('data-no-traducir', ''); return e; }
  function idioma() { var l = window.lrI18n && window.lrI18n.lang; return l === 'en' ? 'en-US' : l === 'pt' ? 'pt-BR' : 'es-CO'; }
  function fechaHora(iso) { try { return new Date(iso).toLocaleString(idioma(), { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) { return ''; } }
  function visible(id) { var c = document.getElementById(id); return !!c && !c.hidden; }
  function textoDe(id) { var c = document.getElementById(id); return c ? (c.textContent || '').trim() : ''; }

  function google(nombre, idCaja, idAviso, estado, idBoton) {
    var f = { nombre: nombre, idCaja: idCaja, boton: idBoton };
    if (!visible(idCaja)) { f.estado = 'No disponible'; f.clase = ''; f.detalle = [['Aparece cuando inicias sesión y el servicio está activo.']]; return f; }
    var e = estado && estado();
    if (e && e.conectado) {
      f.estado = 'Conectado'; f.clase = 'cx-si'; f.detalle = [];
      if (e.correo) f.detalle.push(['Cuenta:'], [e.correo, true]);
      if (idCaja === 'drive-archivos') {   // esta conexión guarda archivos cuando la persona lo pide: no sincroniza
        if (e.ultimo) { if (e.correo) f.detalle.push(['·', true]); f.detalle.push(['Último guardado:'], [fechaHora(e.ultimo), true]); }
        else f.detalle.push(['Todavía no has guardado nada.']);
      } else if (e.ultima) { if (e.correo) f.detalle.push(['·', true]); f.detalle.push(['Última sincronización:'], [fechaHora(e.ultima), true]); }
      else f.detalle.push(['Todavía no se ha sincronizado.']);
    } else { f.estado = 'No conectado'; f.clase = ''; f.detalle = [['Opcional: tú decides si lo conectas.']]; }
    f.aviso = textoDe(idAviso);
    if (e && e.conectado && idCaja === 'calendario-sync' && window.lrGcal && window.lrGcal.tiposApagados) {   // qué tipos de fechas envía (etapa 2)
      var off = window.lrGcal.tiposApagados();
      if (!off.length) f.detalle.push(['Envía todos los tipos de fechas.']);
      else {
        var ids = ['entregas', 'envios', 'proyectos', 'fechas', 'ferias', 'cumples'].filter(function (x) { return off.indexOf(x) < 0; });
        f.detalle.push(['Envía:'], [ids.length ? ids.map(window.lrGcal.etiquetaTipo).join(', ') : 'nada por ahora', !ids.length ? false : true]);
      }
    }
    return f;
  }
  function filas() {
    var out = [];
    out.push(google('Google Calendar', 'calendario-sync', 'cs-aviso', function () { return window.lrGcal && window.lrGcal.estado(); }, 'cs-conectar'));
    out.push(google('Google Drive', 'drive-sync', 'ds-aviso', function () { return window.lrDrive && window.lrDrive.estado(); }, 'ds-conectar'));
    out.push(google('Informes y copias en tu Drive', 'drive-archivos', 'da-aviso', function () { return window.lrDriveArchivos && window.lrDriveArchivos.estado(); }, 'da-conectar'));
    var n = { nombre: 'Copia en tu cuenta de Lana Rosa', idCaja: 'nube-activar' };
    if (!window.lrNube) { n.estado = 'No disponible'; n.clase = ''; n.detalle = [['Aparece cuando inicias sesión.']]; }
    else if (window.lrNube.activa) { n.estado = 'Activada'; n.clase = 'cx-si'; n.detalle = [['Tu agenda también se guarda en tu cuenta de Lana Rosa.']]; }
    else { n.estado = 'No activada'; n.clase = ''; n.detalle = [['Opcional: guarda tu agenda en tu cuenta para recuperarla.']]; }
    n.aviso = textoDe('nube-estado');
    out.push(n);
    out.push(copias());
    return out;
  }
  /* Etapa 3 (6-nov-2026): registro de copias y exportaciones de ESTE aparato. La última copia descargada ya la anota la agenda (`rosinaAgendaCopia`); la de la cuenta es `lrNubeBase`
     (la hora que devolvió el servidor al guardar); Excel y fechas al calendario se anotan aquí al oír `agenda-exportado` (`lrAgendaExport`). Las versiones de Drive se cuentan una vez al conectar. */
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function exportaciones() { try { return JSON.parse(ls('lrAgendaExport')) || {}; } catch (e) { return {}; } }
  document.addEventListener('agenda-exportado', function (e) { var o = exportaciones(); o[e.detail] = new Date().toISOString(); try { localStorage.setItem('lrAgendaExport', JSON.stringify(o)); } catch (x) {} pronto(); });
  function soloFecha(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); if (!m) return ''; try { return new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString(idioma(), { dateStyle: 'medium' }); } catch (e) { return s; } }
  var versionesDrive = null, pidiendoVersiones = false;
  function contarVersiones(conectado) {
    if (!conectado) { versionesDrive = null; return; }
    if (versionesDrive !== null || pidiendoVersiones || !window.lrDrive || !window.lrDrive.versiones) return;
    pidiendoVersiones = true; window.lrDrive.versiones().then(function (n) { pidiendoVersiones = false; if (n !== null) { versionesDrive = n; pronto(); } }, function () { pidiendoVersiones = false; });
  }
  function copias() {
    var f = { nombre: 'Copias y exportaciones', clase: '', detalle: [], copia: true }, hoy = Date.now();
    var ultima = ls('rosinaAgendaCopia'), nube = !!(window.lrNube && window.lrNube.activa), drv = window.lrDrive && window.lrDrive.estado && window.lrDrive.estado(), drive = !!(drv && drv.conectado);
    var dias = ultima ? Math.floor((hoy - new Date(ultima + 'T12:00:00').getTime()) / 86400000) : null;
    if (ultima) f.detalle.push(['Última copia descargada:'], [soloFecha(ultima), true]); else f.detalle.push(['Todavía no has descargado una copia.']);
    if (nube) { var nb = ls('lrNubeBase'); f.detalle.push(['·', true], ['Última copia en tu cuenta:'], [nb ? fechaHora(nb) : '—', true]); }
    if (drive) { contarVersiones(true); f.detalle.push(['·', true], ['Versiones anteriores en Drive:'], [versionesDrive === null ? '…' : String(versionesDrive), true]); } else contarVersiones(false);
    var ex = exportaciones();
    if (ex.excel) f.detalle.push(['·', true], ['Última exportación a Excel:'], [fechaHora(ex.excel), true]);
    if (ex.ics) f.detalle.push(['·', true], ['Últimas fechas al calendario:'], [fechaHora(ex.ics), true]);
    var protegida = nube || drive || (dias !== null && dias < 14);
    f.estado = protegida ? 'Al día' : 'Conviene guardar una copia'; f.clase = protegida ? 'cx-si' : 'cx-alerta';
    f.nota = 'Estas fechas son de este aparato.';
    return f;
  }
  function pintar() {
    var previo = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-cx-ir');
    lista.textContent = '';
    filas().forEach(function (f) {
      var li = el('li', 'cx-fila'); li.setAttribute('data-cx', f.nombre);
      li.appendChild(el('span', 'cx-nombre', f.nombre));
      li.appendChild(el('span', 'cx-estado ' + f.clase, f.estado));
      var d = el('span', 'cx-detalle');
      f.detalle.forEach(function (x, i) { if (i) d.appendChild(document.createTextNode(' ')); d.appendChild(el('span', null, x[0], x[1])); });
      li.appendChild(d);
      if (f.aviso) { var a = el('span', 'cx-error'); a.appendChild(el('span', null, 'Último aviso:')); a.appendChild(document.createTextNode(' ')); a.appendChild(el('span', null, f.aviso)); li.appendChild(a); }
      if (f.copia) {
        li.appendChild(el('span', 'cx-detalle', f.nota));
        var g = el('button', 'enlace-copia cx-ir', 'Guardar una copia ahora'); g.type = 'button'; g.setAttribute('data-cx-ir', f.nombre);
        g.addEventListener('click', function () { var d = document.getElementById('agenda-descargar'); if (d) d.click(); setTimeout(pronto, 600); });
        li.appendChild(g);
      } else if (f.estado !== 'No disponible') {
        var b = el('button', 'enlace-copia cx-ir', 'Ver y administrar'); b.type = 'button'; b.setAttribute('data-cx-ir', f.nombre);
        b.addEventListener('click', function () {
          var c = document.getElementById(f.idCaja) || document.getElementById('nube-activar');
          if (c && c.hidden && f.idCaja === 'nube-activar') c = document.getElementById('nube-borrar') || c;
          if (!c) return; if (c.closest('.copia-agenda')) { window.lrAgendaConfig.abrir(document.getElementById('agenda-config').classList.contains('cfg-todo'), 'copias'); document.getElementById('cfg-b-copias').focus({ preventScroll: true }); return; }   // el foco no cae en «Borrar»
          if (window.lrAgendaConfig) window.lrAgendaConfig.abrir(document.getElementById('agenda-config').classList.contains('cfg-todo'), c);   // abre su parte y la lleva a la vista
          var foco = c.querySelector('button:not([hidden])') || (c.tagName === 'BUTTON' ? c : null); if (foco) foco.focus({ preventScroll: true });
        });
        li.appendChild(b);
      }
      lista.appendChild(li);
    });
    if (previo) { var otra = lista.querySelector('[data-cx-ir="' + previo.replace(/"/g, '') + '"]'); if (otra) otra.focus({ preventScroll: true }); }
  }
  var pendiente = null;
  function pronto() { clearTimeout(pendiente); pendiente = setTimeout(pintar, 60); }
  pintar();
  var obs = new MutationObserver(pronto);
  ['calendario-sync', 'drive-sync', 'drive-archivos', 'nube-estado', 'nube-activar', 'nube-borrar'].forEach(function (id) {
    var e = document.getElementById(id); if (e) obs.observe(e, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
  });
  [800, 2500, 6000].forEach(function (ms) { setTimeout(pintar, ms); });   // las tarjetas se arman después de consultar a Supabase
  document.addEventListener('agenda-guardada', pronto); document.addEventListener('conexiones-cambio', pronto);
  window.lrCentroConexiones = { actualizar: pintar };
})();
