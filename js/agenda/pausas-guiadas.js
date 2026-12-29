/* Agenda para tejedoras: pausa guiada «Tejer con responsabilidad» (23-nov-2026).
   Rutina corta paso a paso (respirar, cuello, hombros, manos y muñecas, descanso visual, celebrar), con cuenta regresiva en cada paso.
   Al terminar ofrece marcar el día de hoy en «Registro de pausas activas» (casilla `ag-pa<día>`).
   Se abre desde esa hoja y desde el aviso de pausa de los ciclos de tejido (cronometro.js). Los ejercicios son los de la Revista («Pausas activas para tejedoras»).
   API: window.lrPausas.abrir(). */
(function () {
  'use strict';
  var hoja = document.getElementById('registro-pausas'); if (!hoja) return;
  var PASOS = [
    ['🌬️', 'Respira', 'Siéntate cómoda, cierra los ojos y respira profundo por la nariz 5 veces, soltando el aire despacio por la boca.', 30],
    ['🙆‍♀️', 'Cuello', 'Pon una mano sobre la cabeza e inclina la oreja hacia el hombro, sin forzar. Sostén 15 segundos y cambia de lado.', 30],
    ['💪', 'Hombros', 'Cruza un brazo por delante del pecho y sostenlo con la otra mano, sin subir los hombros. 15 segundos por lado.', 30],
    ['🤲', 'Manos y muñecas', 'Estira los brazos al frente, entrelaza los dedos y empuja suavemente las palmas hacia afuera. Tus manos trabajan mucho al tejer: ¡consiéntelas!', 30],
    ['👀', 'Descanso visual', 'Mira un punto lejano, por la ventana si puedes, durante 20 segundos y parpadea despacio varias veces.', 20],
    ['🎉', '¡Celebra!', 'Sube los brazos, sacude suavemente las manos y sonríe. Ya estás lista para volver a tu tejido.', 10]
  ];
  var caja = null, paso = 0, resto = 0, reloj = 0, previo = null;
  function T(t) { return window.lrI18n && window.lrI18n.t ? window.lrI18n.t(t) : t; }
  function el(tag, cls, t) { var e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; }
  function boton(txt, cls, fn) { var b = el('button', 'boton-chico ' + cls, T(txt)); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function cerrar() { clearInterval(reloj); if (caja) { caja.remove(); caja = null; } document.removeEventListener('keydown', tecla); if (previo && previo.focus) { try { previo.focus(); } catch (e) {} } }
  function tecla(e) {
    if (e.key === 'Escape') { cerrar(); return; }
    if (e.key === 'Tab' && caja) { var f = caja.querySelectorAll('button'); if (!f.length) return; var a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  }
  function marcarHoy() { return marcar(true); }
  function pintar() {
    var cu = caja.querySelector('.pg-cuerpo'); cu.textContent = ''; clearInterval(reloj);
    if (paso >= PASOS.length) {
      var ya = marcarHoy();
      cu.appendChild(el('p', 'pg-ic', '🌸')); cu.appendChild(el('h3', 'pg-t', T('¡Pausa terminada!')));
      cu.appendChild(el('p', 'pg-tx', T(ya ? 'Marcamos el día de hoy en tu registro de pausas activas.' : 'Cuidar tus manos también es parte de tejer.')));
      var fin = el('div', 'pg-bot'); fin.appendChild(boton('Volver al tejido', 'boton-primario', cerrar)); cu.appendChild(fin); fin.firstChild.focus(); return;
    }
    var p = PASOS[paso]; resto = p[3];
    cu.appendChild(el('p', 'pg-cont', (paso + 1) + ' / ' + PASOS.length));
    cu.appendChild(el('p', 'pg-ic', p[0])); cu.appendChild(el('h3', 'pg-t', T(p[1]))); cu.appendChild(el('p', 'pg-tx', T(p[2])));
    var rel = el('p', 'pg-reloj', resto + ' s'); rel.setAttribute('role', 'timer'); rel.setAttribute('data-no-traducir', ''); cu.appendChild(rel);
    var bot = el('div', 'pg-bot'), sig = boton(paso === PASOS.length - 1 ? 'Terminar' : 'Siguiente', 'boton-primario', function () { paso++; pintar(); });
    if (paso > 0) bot.appendChild(boton('Atrás', 'boton-secundario', function () { paso--; pintar(); }));
    bot.appendChild(sig); cu.appendChild(bot); sig.focus();
    reloj = setInterval(function () { resto--; if (resto <= 0) { clearInterval(reloj); rel.textContent = T('¡Listo!'); try { if (navigator.vibrate) navigator.vibrate(150); } catch (e) {} } else rel.textContent = resto + ' s'; }, 1000);
  }
  function abrir() {
    if (caja) return; previo = document.activeElement; paso = 0;
    caja = el('div', 'pg-fondo no-imprimir'); var d = el('div', 'pg-caja'); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', T('Pausa guiada'));
    var x = el('button', 'pg-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', T('Cerrar')); x.addEventListener('click', cerrar); d.appendChild(x);
    d.appendChild(el('p', 'pg-tit', T('Tejer con responsabilidad')));
    d.appendChild(el('div', 'pg-cuerpo'));
    d.appendChild(el('p', 'pg-aviso', T('Muévete despacio, sin rebotar y sin llegar al dolor. Si tienes alguna lesión o molestia, consulta primero con un profesional de la salud.')));
    caja.appendChild(d); document.body.appendChild(caja); document.addEventListener('keydown', tecla); pintar();
  }
  /* La hoja (30-dic-2026, pedido de Jennifer): la pausa guiada, «Hoy hice mi pausa» y los días del mes plegados.
     Las casillas ag-pa1…31 no dicen de qué mes son: datos._pausas = { mes: 'AAAA-MM', antes: { 'AAAA-MM': [días] } } lo guarda. Al empezar otro mes, los días marcados pasan a `antes` (se ven en «Meses anteriores») y la hoja queda limpia. */
  var N = window.lrAgendaNucleo, rej = hoja.querySelector('.dias-pausas'), texto = rej.previousElementSibling, campoMes = document.getElementById('ag-pa-mes'), linea = campoMes.closest('.linea');
  var MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  function esteMes() { var h = new Date(); return h.getFullYear() + '-' + ('0' + (h.getMonth() + 1)).slice(-2); }
  function P() { var d = N.datos(), x = d._pausas; if (!x || typeof x !== 'object' || Array.isArray(x)) x = d._pausas = {}; if (!x.antes || typeof x.antes !== 'object') x.antes = {}; return x; }
  function casilla(i) { return document.getElementById('ag-pa' + i); }
  function marcados() { var a = []; for (var i = 1; i <= 31; i++) if (casilla(i).checked) a.push(i); return a; }
  function mesAnterior() { var h = new Date(), a = new Date(h.getFullYear(), h.getMonth() - 1, 1); return a.getFullYear() + '-' + ('0' + (a.getMonth() + 1)).slice(-2); }
  function mesNuevo() {
    var d = N.datos(), hay = marcados(), ya = d._pausas && d._pausas.mes, hoyK = esteMes(); if (!hay.length && !ya) return;
    if (ya === hoyK || (ya && ya > hoyK)) return;
    var x = P(), viejo = ya || (hay[hay.length - 1] > new Date().getDate() ? mesAnterior() : '');   // sin mes anotado: un día que aún no llega solo puede ser del mes pasado
    if (viejo && hay.length) {
      x.antes[viejo] = (x.antes[viejo] || []).concat(hay).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort(function (a, b) { return a - b; });
      hay.forEach(function (i) { casilla(i).checked = false; d['ag-pa' + i] = false; });
      campoMes.value = ''; d['ag-pa-mes'] = '';
    }
    x.mes = hoyK; N.guardar();
  }
  function marcar(si) { mesNuevo(); var c = casilla(new Date().getDate()); if (c.checked !== si) { c.checked = si; c.dispatchEvent(new Event('change', { bubbles: true })); } return true; }
  var tarj = el('div', 'pg-tarjeta no-imprimir'); tarj.appendChild(el('p', 'pg-tarjeta-t', 'Pausa guiada de 3 minutos')); tarj.appendChild(el('p', 'pg-tarjeta-s', 'Respira, estira cuello, hombros y manos, y descansa la vista.'));
  tarj.appendChild(boton('Empezar mi pausa guiada', 'boton-primario', abrir));
  var hoyB = el('button', 'pg-hoy no-imprimir'), cuenta = el('span', 'pg-cuenta'); hoyB.type = 'button'; hoyB.setAttribute('role', 'checkbox'); hoyB.appendChild(el('span', 'pg-hoy-t', 'Hoy hice mi pausa')); hoyB.appendChild(cuenta);
  hoyB.addEventListener('click', function () { marcar(hoyB.getAttribute('aria-checked') !== 'true'); pintarHoja(); });
  var ver = el('button', 'vs-mas pg-ver no-imprimir', 'Ver los días del mes'), dias = el('div', 'pg-dias'), antes = el('div', 'pg-antes'); ver.type = 'button'; ver.setAttribute('aria-expanded', 'false'); dias.id = 'pg-dias'; ver.setAttribute('aria-controls', 'pg-dias');
  ver.addEventListener('click', function () { ver.setAttribute('aria-expanded', dias.classList.toggle('ver') ? 'true' : 'false'); });
  linea.parentNode.insertBefore(tarj, linea); [hoyB, ver, dias].forEach(function (e) { linea.parentNode.insertBefore(e, linea); }); [linea, texto, rej, antes].forEach(function (e) { dias.appendChild(e); });
  function pintarHoja() {
    var n = marcados().length, x = N.datos()._pausas, a = x && x.antes || {}, ks = Object.keys(a).filter(function (k) { return a[k] && a[k].length; }).sort().reverse();
    hoyB.setAttribute('aria-checked', String(casilla(new Date().getDate()).checked)); cuenta.textContent = ''; if (n) { cuenta.appendChild(el('b', '', n + ' ')); cuenta.appendChild(el('span', '', n === 1 ? 'día este mes' : 'días este mes')); }   // las palabras en su propio <span>: el traductor las alcanza aunque el diccionario llegue después
    antes.textContent = ''; if (!ks.length) return;
    antes.appendChild(el('h4', 'pg-antes-t', T('Meses anteriores')));
    ks.forEach(function (k) { var p = el('p', 'pg-antes-l'), x = k.split('-'), s = el('strong'); s.appendChild(el('span', '', MESES[+x[1] - 1])); s.appendChild(document.createTextNode(' ' + x[0] + ': ')); p.appendChild(s); p.appendChild(el('span', '', a[k].join(', '))); antes.appendChild(p); });
  }
  rej.addEventListener('change', function () { if (!(N.datos()._pausas || {}).mes) { P().mes = esteMes(); N.guardar(); } pintarHoja(); });
  function revisar() { mesNuevo(); pintarHoja(); }
  new MutationObserver(function () { if (hoja.classList.contains('abierta')) revisar(); }).observe(hoja, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('agenda-guardada', function () { setTimeout(pintarHoja, 0); });
  revisar();
  window.lrPausas = { abrir: abrir };
})();
