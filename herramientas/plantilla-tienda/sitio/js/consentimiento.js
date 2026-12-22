/* Cookies y consentimiento. Las visitas solo se miden si hay GTM_ID en la configuración Y la persona acepta:
   antes de eso no se carga nada de Google. Sin GTM_ID no sale el aviso, porque no hay nada que autorizar.
   Si la política cambia de forma importante, sube VERSION y se vuelve a preguntar. */
(function () {
  'use strict';
  var CLAVE = 'consentimiento', VERSION = 1, gtm = window.TIENDA.gtm, caja, cargado = false, previo;
  var dl = window.dataLayer = window.dataLayer || [];
  function gtag() { dl.push(arguments); }
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });

  function leer() {
    try { var c = JSON.parse(localStorage.getItem(CLAVE)); return c && c.v === VERSION ? c : null; } catch (e) { return null; }
  }
  function aplicar(si) {
    gtag('consent', 'update', { analytics_storage: si ? 'granted' : 'denied' });
    if (!si || !gtm || cargado) return;
    cargado = true;
    dl.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(gtm);
    document.head.appendChild(s);
  }
  function guardar(si) {
    try { localStorage.setItem(CLAVE, JSON.stringify({ v: VERSION, a: si, t: new Date().toISOString() })); } catch (e) {}
    aplicar(si); cerrar();
  }
  function cerrar() { if (caja) caja.remove(); caja = null; if (previo) previo.focus(); previo = null; }
  function mostrar(titulo, cuerpo) {
    if (caja) caja.remove();
    caja = document.createElement('div');
    caja.className = 'cookies'; caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-labelledby', 'ck-t');
    caja.innerHTML = '<h2 id="ck-t">' + titulo + '</h2>' + cuerpo;
    document.body.appendChild(caja);
    caja.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ck]'); if (!b) return;
      if (b.dataset.ck === 'si') guardar(true);
      else if (b.dataset.ck === 'no') guardar(false);
      else if (b.dataset.ck === 'opciones') opciones();
      else if (b.dataset.ck === 'guardar') guardar(document.getElementById('ck-a').checked);
      else { cerrar(); if (gtm && !leer()) aviso(); }
    });
  }
  function aviso() {
    mostrar('¿Nos dejas contar las visitas?',
      '<p>Lo necesario para el carrito siempre funciona. Si aceptas, también medimos con Google qué páginas se visitan. Puedes cambiar de opinión cuando quieras. <a href="/politicas/#cookies">Política de cookies</a></p>' +
      '<div class="fila"><button type="button" class="boton" data-ck="si">Aceptar</button><button type="button" class="boton" data-ck="no">Rechazar</button><button type="button" class="boton claro" data-ck="opciones">Configurar</button></div>');
  }
  function opciones() {
    var c = leer();
    mostrar('Tus opciones de cookies',
      '<label><input type="checkbox" checked disabled><span><strong>Necesarias.</strong> Guardan tu carrito, tus favoritos y esta decisión en tu aparato.</span></label>' +
      (gtm ? '<label><input type="checkbox" id="ck-a"' + (c && c.a ? ' checked' : '') + '><span><strong>Medición.</strong> Google nos cuenta qué páginas se visitan.</span></label>' +
        '<div class="fila"><button type="button" class="boton" data-ck="guardar">Guardar</button><button type="button" class="boton claro" data-ck="cerrar">Cancelar</button></div>'
        : '<p>Por ahora esta página no usa ninguna otra.</p><button type="button" class="boton" data-ck="cerrar">Cerrar</button>'));
    (document.getElementById('ck-a') || caja.querySelector('button')).focus();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-abrir-cookies]'); if (b) { previo = b; opciones(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && caja) { cerrar(); if (gtm && !leer()) aviso(); } });
  var c = leer();
  if (c) aplicar(c.a); else if (gtm) aviso();
})();
