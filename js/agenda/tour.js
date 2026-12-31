/* Agenda para tejedoras: tutorial de bienvenida (29-oct-2026, pedido de Sara: «cuando alguien ingrese por primera vez le hacemos un tour»; desde el 29-oct se llama «tutorial» en lo que se ve; el archivo, las clases y `?tour=` conservan el nombre técnico).
   5 pasos cortos: bienvenida, qué hacer primero, el menú, buscar y ayuda, y la cuenta (nombre, copia y app).
   Sale solo la primera vez y solo con la sesión iniciada (se recuerda en `localStorage.lrAgendaTour`) y se repite con «Ver el tour de bienvenida» en Configuración o con `?tour=1`; `?tour=0` lo omite.
   No sale si el navegador es automático (`navigator.webdriver`: las pruebas) salvo con `?tour=1`. Un foco recorta la pantalla alrededor del elemento y una tarjeta explica el paso. */
(function () {
  'use strict';
  /* 30-dic-2026 (pedido de Jennifer): el orden es el de una persona nueva —qué hacer primero, el menú, buscar y ayuda, y al final su cuenta—; antes empezaba por Configuración.
     La línea del 💎 (días gratis y precio) no se cambia sin permiso de Jennifer. */
  var PASOS = [
    { t: '¡Bienvenida a tu agenda!', x: 'En un minuto te muestro lo más importante: qué hacer primero, dónde está cada cosa y cómo pedir ayuda.' },
    { t: 'Empieza por aquí', x: 'Toca lo que quieres hacer hoy, por ejemplo «Anotar un pedido». La agenda abre la hoja y te hace pocas preguntas.', sel: ['#panel-agenda .pn-hacer'] },
    { t: 'Todo está en este menú', x: 'Toca una sección para ver sus hojas.\n💎 7 días gratis con todas las hojas. Después, Inicio (con Mi tablero), Mis proyectos y Ventas y gastos siguen gratis; las demás hojas desde $5.000 al mes.', sel: ['#pestanas-agenda'] },
    { t: '¿No encuentras algo?', x: 'Toca «Buscar» y escribe una hoja, una clienta o un pedido.\nTambién puedes tocar «Ayuda» (?) y preguntarle a Rosina.', sel: ['#buscar-lupa'] },
    { t: 'Tu cuenta y tu copia', x: 'Toca tu foto para poner tu nombre, elegir colores, guardar una copia de tu agenda o instalarla como app.\nEsta bienvenida la puedes volver a ver en Configuración. ¡Y a tejer!', sel: ['#mc-boton'], final: true }
  ];
  var q = new URLSearchParams(location.search).get('tour'), paso = 0, capa, foco, tarjeta, activo = false;
  function haySesion() { try { var t = JSON.parse(localStorage.getItem('sb-ngjoognzvehwjtpqwrqe-auth-token') || 'null'); return !!(t && t.user && t.user.id); } catch (e) { return false; } }   // el tutorial solo sale solo para quien ya entró con su cuenta (1-nov-2026, pedido de Sara)
  function visto() { try { return !!localStorage.getItem('lrAgendaTour'); } catch (e) { return true; } }
  function marcar(como) { try { localStorage.setItem('lrAgendaTour', como + ':' + new Date().toISOString().slice(0, 10)); } catch (e) {} (window.dataLayer = window.dataLayer || []).push({ event: 'resource_use', recurso: 'agenda_tour', accion: como }); }
  function fijo(e) { for (; e && e !== document.body; e = e.parentElement) if (/fixed|sticky/.test(getComputedStyle(e).position)) return true; return false; }
  function visible(el) { return el && !el.hidden && el.getClientRects().length > 0; }
  function buscar(sels) { for (var i = 0; sels && i < sels.length; i++) { var e = document.querySelector(sels[i]); if (visible(e)) return e; } return null; }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function construir() {
    capa = el('div', 'tour-capa'); foco = el('div', 'tour-foco'); tarjeta = el('div', 'tour-tarjeta');
    tarjeta.setAttribute('role', 'dialog'); tarjeta.setAttribute('aria-modal', 'true'); tarjeta.setAttribute('aria-labelledby', 'tour-titulo'); tarjeta.setAttribute('aria-describedby', 'tour-texto');
    document.body.appendChild(capa); document.body.appendChild(foco); document.body.appendChild(tarjeta);
  }
  function cerrar(como) {
    if (!activo) return; activo = false; marcar(como);
    [capa, foco, tarjeta].forEach(function (e) { if (e && e.parentNode) e.parentNode.removeChild(e); });
    document.removeEventListener('keydown', teclas); window.removeEventListener('resize', colocar); window.removeEventListener('scroll', colocar, true);
    window.scrollTo({ top: 0 });
    var b = document.getElementById('agenda-config-btn'); if (b) b.focus({ preventScroll: true });
  }
  function teclas(e) { if (e.key === 'Escape') cerrar('saltado'); else if (e.key === 'ArrowRight') siguiente(); else if (e.key === 'ArrowLeft') atras(); }
  function colocar() {
    if (!activo) return; var P = PASOS[paso], objetivo = buscar(P.sel), vw = window.innerWidth, vh = window.innerHeight;
    var angosto = vw < 640;
    if (!objetivo) { foco.style.display = 'none'; capa.classList.add('tour-sin-foco'); tarjeta.style.cssText = 'left:50%;top:50%;transform:translate(-50%,-50%);width:' + Math.min(400, vw - 24) + 'px'; return; }
    capa.classList.remove('tour-sin-foco'); foco.style.display = 'block';
    var r = objetivo.getBoundingClientRect(), pad = 8, t = Math.max(6, r.top - pad), l = Math.max(6, r.left - pad), b = Math.min(vh - 6, r.bottom + pad), rr = Math.min(vw - 6, r.right + pad);
    foco.style.cssText = 'display:block;top:' + t + 'px;left:' + l + 'px;width:' + (rr - l) + 'px;height:' + Math.max(30, b - t) + 'px';
    /* La tarjeta nunca tapa lo que señala: debajo, encima o al lado, lo que quepa; y siempre completa en la pantalla (30-dic-2026) */
    var ancho = angosto ? Math.min(420, vw - 24) : Math.min(380, vw - 24); tarjeta.style.cssText = 'left:0;top:0;transform:none;width:' + ancho + 'px';
    var alto = tarjeta.offsetHeight, x = angosto ? (vw - ancho) / 2 : l, y;
    if (vh - b >= alto + 24) y = b + 12; else if (t >= alto + 24) y = t - alto - 12; else { y = t; if (vw - rr >= ancho + 24) x = rr + 12; else if (l >= ancho + 24) x = l - ancho - 12; else y = vh - alto - 12; }
    tarjeta.style.left = Math.max(12, Math.min(vw - ancho - 12, x)) + 'px'; tarjeta.style.top = Math.max(12, Math.min(vh - alto - 12, y)) + 'px';
  }
  function mostrar() {
    var P = PASOS[paso]; tarjeta.textContent = '';
    var objetivo = buscar(P.sel);
    window.scrollTo({ top: 0, behavior: 'instant' });   // el menú, el buscador y la cuenta están fijos: solo se baja si debajo de lo señalado no cabe la tarjeta
    if (objetivo) { var c = objetivo.getBoundingClientRect(); if (c.bottom > window.innerHeight - 290 && !fijo(objetivo)) window.scrollTo({ top: Math.max(0, c.top - 62), behavior: 'instant' }); }
    var cab = el('p', 'tour-paso', 'Paso ' + (paso + 1) + ' de ' + PASOS.length), h = el('h2', 'tour-titulo', P.t), p = el('div', 'tour-texto');
    P.x.split('\n').forEach(function (linea) { p.appendChild(el('p', null, linea)); });
    h.id = 'tour-titulo'; p.id = 'tour-texto';
    var fila = el('div', 'tour-botones'), salt = el('button', 'tour-saltar', P.final ? 'Cerrar' : 'Saltar'), at = el('button', 'tour-atras', '← Atrás'), sig = el('button', 'tour-siguiente', P.final ? '¡Listo!' : 'Siguiente →');
    [salt, at, sig].forEach(function (b) { b.type = 'button'; });
    salt.addEventListener('click', function () { cerrar(P.final ? 'completo' : 'saltado'); }); at.addEventListener('click', atras); sig.addEventListener('click', siguiente);
    if (paso === 0) at.hidden = true; if (P.final) salt.hidden = true;
    fila.appendChild(salt); fila.appendChild(at); fila.appendChild(sig);
    var puntos = el('div', 'tour-puntos'); puntos.setAttribute('aria-hidden', 'true'); PASOS.forEach(function (_, i) { puntos.appendChild(el('i', i === paso ? 'on' : '')); });
    tarjeta.appendChild(cab); tarjeta.appendChild(h); tarjeta.appendChild(p); tarjeta.appendChild(puntos); tarjeta.appendChild(fila);
    setTimeout(function () { colocar(); sig.focus({ preventScroll: true }); }, 60); colocar();
  }
  function siguiente() { if (paso >= PASOS.length - 1) { cerrar('completo'); return; } paso++; mostrar(); }
  function atras() { if (paso > 0) { paso--; mostrar(); } }
  function iniciar() {
    if (activo) return; activo = true; paso = 0; construir();
    var pn = document.getElementById('panel-agenda'); if (pn && !visible(pn) && window.lrIrAHoja) window.lrIrAHoja('panel-agenda');   // los pasos señalan cosas de Mi panel
    document.addEventListener('keydown', teclas); window.addEventListener('resize', colocar); window.addEventListener('scroll', colocar, true); mostrar();
  }
  window.lrAgendaTour = { iniciar: iniciar, saleSolo: saleSolo };
  var b = document.getElementById('agenda-tour-btn'); if (b) b.addEventListener('click', function () { if (window.lrAgendaConfig) window.lrAgendaConfig.cerrar(); iniciar(); });
  function saleSolo(ignorarRobot) { return q === '1' || (q !== '0' && haySesion() && !visto() && (ignorarRobot || !navigator.webdriver)); }
  var auto = saleSolo(false);
  if (auto) setTimeout(function () { if (document.getElementById('agenda')) iniciar(); }, 1800);
})();
