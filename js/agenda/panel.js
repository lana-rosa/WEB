/* Agenda para tejedoras: «Mi panel» (lo primero que se ve) y vista de sección (30-oct-2026, pedido de Sara).
   - #panel-agenda (26-dic-2026, más sencillo): saludo, «¿Qué quieres hacer?» (4 botones), «Lo que viene», «Este mes», y las gráficas detrás de un botón.
     Todo sale de lo que la persona ya escribió en las otras hojas (mismos datos de siempre; no guarda nada propio).
   - window.lrSeccion.abrir(i): al tocar una sección del menú lateral se ven sus hojas como tarjetas (#vista-seccion); cerrar() la oculta. */
(function () {
  'use strict';
  var N = window.lrAgendaNucleo, hoja = document.getElementById('panel-agenda'), cont = document.getElementById('panel-contenido');
  if (!N || !hoja || !cont) return;
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var TIPOS = { pedido: 'Entrega', pedidoEnvio: 'Envío', ficha: 'Entrega', proyecto: 'Proyecto', fecha: 'Fecha', feria: 'Feria', clienta: 'Cumpleaños' };
  var HOJA_DE = { pedido: 'control-pedidos', pedidoEnvio: 'control-pedidos', ficha: 'ficha-proyecto', proyecto: 'proyectos-fila', fecha: 'fechas-especiales', feria: 'ferias-mercados', clienta: 'mis-clientas' };
  /* 26-dic-2026, «agenda más sencilla», parte 3: las cuatro cosas que más se hacen, con palabras y sin íconos */
  var ACCIONES = [['Anotar un pedido', 'control-pedidos', 'tabla-pedidos'], ['Anotar una venta o gasto', 'fin-movimientos', ''], ['Seguir un proyecto', 'proyectos-fila', ''], ['Ver mi calendario', 'calendario-anual', '']];
  var MAS_INICIO = [['Planeador del día', 'planeador-dia', 'Tus tareas y notas de hoy'], ['Mi tablero', 'tablero-agenda', 'Cómo va toda tu agenda'], ['Aprende y compra', 'aprende-compra', 'Clases, patrones y más'], ['Portada', 'portada-agenda', 'Para imprimir tu cuaderno']];
  function el(id) { return document.getElementById(id); }
  function dd(n) { return ('0' + n).slice(-2); }
  function iso(d) { return d.getFullYear() + '-' + dd(d.getMonth() + 1) + '-' + dd(d.getDate()); }
  function pesos(t) { var n = parseInt(String(t || '').replace(/[^0-9]/g, ''), 10); return isFinite(n) ? n : 0; }
  function fm(x) { return (x < 0 ? '−$ ' : '$ ') + Math.abs(Math.round(x)).toLocaleString('es-CO'); }
  function txt(tag, cls, t) { var e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; }
  function filas(tabla, cols) {
    var T = N.tablas[tabla], out = []; if (!T) return out;
    for (var r = 1; r <= T.n; r++) {
      var o = {}, alguno = false;
      cols.forEach(function (c) { var e = document.getElementById(T.prefijo + r + '-' + c); var v = e ? (e.type === 'checkbox' ? e.checked : String(e.value || '').trim()) : ''; o[c] = v; if (v) alguno = true; });
      if (alguno) out.push(o);
    }
    return out;
  }
  function ir(id) { if (window.lrIrAHoja) window.lrIrAHoja(id); }
  function icono(nombre) { return window.lrIconos ? window.lrIconos(nombre) : null; }

  function saludo(hoy) {
    var h = hoy.getHours(), s = h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
    var nombre = String(N.datos()['ag-duena'] || '').trim().split(/\s+/)[0];
    return s + (nombre ? ', ' + nombre : '');
  }
  function proximas(hoy, max) {
    var evs = (window.lrAgenda && window.lrAgenda.eventos) ? window.lrAgenda.eventos() : [], out = [], lim = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 45);
    evs.forEach(function (e) {
      var p = String(e.fecha).split('-'); if (p.length !== 3) return;
      var f = new Date(+p[0], +p[1] - 1, +p[2]);
      if (e.anual) { f = new Date(hoy.getFullYear(), +p[1] - 1, +p[2]); if (f < hoy) f = new Date(hoy.getFullYear() + 1, +p[1] - 1, +p[2]); }
      if (e.hasta && f < hoy && e.hasta >= iso(hoy)) f = new Date(hoy);   // una feria que ya empezó sigue saliendo hasta su último día
      if (f < hoy || f > lim) return;
      out.push({ f: f, hasta: e.hasta ? window.lrAgenda.hastaTxt(e) : '', tipo: String(e.clave || '').split(':')[0], titulo: e.titulo, det: String(e.detalle || '').split('\n')[0] });
    });
    out.sort(function (a, b) { return a.f - b.f; });
    return out.slice(0, max);
  }
  // Iniciales de lunes a domingo según el idioma elegido (js/agenda/idioma.js)
  function INICIALES() { var l = window.lrI18n ? window.lrI18n.lang : 'es'; return l === 'en' ? ['M', 'T', 'W', 'T', 'F', 'S', 'S'] : l === 'pt' ? ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'] : ['L', 'M', 'M', 'J', 'V', 'S', 'D']; }
  // Mes abreviado en el idioma elegido (no pasa por el diccionario: «mar» sería a la vez marzo y martes)
  function MES3(i) { var l = window.lrI18n ? window.lrI18n.lang : 'es', A = { en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], pt: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'] }; return A[l] ? A[l][i] : MESES[i].slice(0, 3); }
  var FRASES = ['Tejer es mi terapia', 'Una vuelta más y lo logras', 'Tú puedes con este proyecto', 'Hecho a mano, con amor', 'Hoy también cuenta: una vuelta a la vez', 'Tu talento tiene valor'];
  var ESTADOS = [['Terminado', 'Terminados', 'var(--gr-c)'], ['Tejiendo', 'Tejiendo', 'var(--gr-a)'], ['Por empezar', 'Por empezar', 'var(--gr-b)']];
  var SVGNS = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs) { var e = document.createElementNS(SVGNS, tag); Object.keys(attrs || {}).forEach(function (k) { if (String(attrs[k]).indexOf('var(') === 0) e.style.setProperty(k, attrs[k]); else e.setAttribute(k, attrs[k]); }); return e; }
  function ic(nombre) { return window.lrIconos && window.lrIconos.por ? window.lrIconos.por(nombre) : document.createComment(''); }
  function bloque(titulo, clase) { var s = txt('section', 'pn-bloque ' + clase); s.appendChild(txt('h4', 'pn-sub', titulo)); return s; }
  function cabecera(titulo, enlaceTxt, hojaId) {
    var h = txt('h4', '', titulo); if (enlaceTxt) { var v = txt('button', 'pn-enlace', enlaceTxt); v.type = 'button'; v.addEventListener('click', function () { ir(hojaId); }); h.appendChild(v); } return h;
  }
  function donut(cuentas, total) {
    var s = sv('svg', { viewBox: '0 0 42 42', 'class': 'pn-donut', role: 'img', 'aria-label': total + (total === 1 ? ' proyecto' : ' proyectos') + ': ' + ESTADOS.map(function (e, i) { return cuentas[i] + ' ' + e[1].toLowerCase(); }).join(', ') });
    s.appendChild(sv('circle', { cx: 21, cy: 21, r: 15.9, fill: 'none', stroke: 'var(--gr-fondo)', 'stroke-width': 6 }));
    var acum = 0;
    cuentas.forEach(function (n, i) {
      if (!n || !total) return; var pct = n / total * 100;
      s.appendChild(sv('circle', { cx: 21, cy: 21, r: 15.9, fill: 'none', stroke: ESTADOS[i][2], 'stroke-width': 6, 'stroke-dasharray': pct + ' ' + (100 - pct), 'stroke-dashoffset': 25 - acum }));
      acum += pct;
    });
    var t1 = sv('text', { x: 21, y: 23, 'text-anchor': 'middle', 'font-size': 9, 'font-weight': 800, fill: 'var(--sec-fg)' }); t1.textContent = String(total); s.appendChild(t1);
    var t2 = sv('text', { x: 21, y: 29, 'text-anchor': 'middle', 'font-size': 3.4, fill: '#64646A' }); t2.textContent = total === 1 ? 'proyecto' : 'proyectos'; s.appendChild(t2);
    return s;
  }
  function semanaVentas(hoy, ventas) {
    var lun = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - ((hoy.getDay() + 6) % 7)), v = [0, 0, 0, 0, 0, 0, 0];
    ventas.forEach(function (f) {
      var d = N.leerFecha ? N.leerFecha(f.fecha) : null; if (!d || d.sinAnio) return;
      var i = Math.round((new Date(d.a, d.m - 1, d.d) - lun) / 86400000); if (i >= 0 && i < 7) v[i] += pesos(f.precio);
    });
    return { v: v, hoy: (hoy.getDay() + 6) % 7 };
  }
  function calendarioMini(hoy, evs) {
    var a = hoy.getFullYear(), m = hoy.getMonth(), marcados = {};
    evs.forEach(function (e) {
      var p = String(e.fecha).split('-'); if (p.length !== 3) return;
      if (e.anual ? +p[1] - 1 === m : +p[0] === a && +p[1] - 1 === m) marcados[+p[2]] = 1;
    });
    var g = txt('div', 'pn-cal'), ini = (new Date(a, m, 1).getDay() + 6) % 7, n = new Date(a, m + 1, 0).getDate(), con = Object.keys(marcados);
    g.setAttribute('role', 'img'); g.setAttribute('aria-label', MESES[m] + ' ' + a + (con.length ? ': hay algo agendado los días ' + con.join(', ') : ': nada agendado este mes'));
    INICIALES().forEach(function (d) { g.appendChild(txt('span', 'pn-cal-t', d)); });
    for (var i = 0; i < ini; i++) g.appendChild(txt('span', ''));
    for (var d = 1; d <= n; d++) g.appendChild(txt('span', (d === hoy.getDate() ? 'hoy ' : '') + (marcados[d] ? 'ev' : ''), String(d)));
    return g;
  }
  var avisosTodos = false, graficasAbiertas = false, diaPintado = '';
  function pintar() {
    var hoy = new Date(); hoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()); diaPintado = iso(hoy);
    var enMes = function (t) { var f = N.leerFecha ? N.leerFecha(t) : null; return !!f && f.a === hoy.getFullYear() && f.m === hoy.getMonth() + 1; };
    /* el dinero sale del lector único (lrDinero): ventas + ingresos y gastos de las tres hojas, sin contar dos veces lo mismo (4-nov-2026) */
    var regs = window.lrDinero ? window.lrDinero.registros() : [];
    var todasVentas = regs.filter(function (r) { return r.tipo === 'venta' || r.tipo === 'ingreso'; }).map(function (r) { return { fecha: r.f, precio: String(r.v) }; });
    var ventas = todasVentas.filter(function (f) { return enMes(f.fecha); }), vend = ventas.reduce(function (s, f) { return s + pesos(f.precio); }, 0);
    var todosGastos = regs.filter(function (r) { return r.tipo === 'gasto'; }).map(function (r) { return { fecha: r.f, valor: String(r.v) }; });
    var gastos = todosGastos.filter(function (f) { return enMes(f.fecha); }), gas = gastos.reduce(function (s, f) { return s + pesos(f.valor); }, 0);
    var ped = filas('tabla-pedidos', ['cliente', 'pedido', 'entrega', 'estado', 'precio', 'totalcompra', 'abono']);
    var activos = ped.filter(function (p) { return !/entreg|cancel|despachad|terminad/i.test(p.estado); });
    var saldoDe = function (p) { return p.estado === 'Cotizado' ? 0 : Math.max(0, (pesos(p.totalcompra) || pesos(p.precio)) - pesos(p.abono)); };   // una cotización no es deuda (30-dic-2026)
    var cobrar = activos.reduce(function (s, p) { return s + saldoDe(p); }, 0);
    var todosProy = filas('tabla-fila', ['proyecto', 'para', 'fecha', 'estado']).filter(function (p) { return p.proyecto; });
    var proy = todosProy.filter(function (p) { return p.estado !== 'Terminado'; });
    proy.sort(function (a, b) { return (a.estado === 'Tejiendo' ? 0 : 1) - (b.estado === 'Tejiendo' ? 0 : 1); });
    var tejiendo = proy.filter(function (p) { return p.estado === 'Tejiendo'; }).length;
    var prox = proximas(hoy, 5), evs = (window.lrAgenda && window.lrAgenda.eventos) ? window.lrAgenda.eventos() : [];

    cont.textContent = '';
    /* Saludo corto con Rosina y «¿Qué quieres hacer?» */
    var hero = txt('section', 'pn-saludo'), tx = txt('div', 'pn-saludo-t'); tx.appendChild(txt('h4', '', saludo(new Date())));
    tx.appendChild(txt('p', '', DIAS[hoy.getDay()].replace(/^./, function (c) { return c.toUpperCase(); }) + ' ' + hoy.getDate() + ' de ' + MESES[hoy.getMonth()]));
    var dia = Math.floor((hoy - new Date(hoy.getFullYear(), 0, 0)) / 86400000); tx.appendChild(txt('p', 'pn-frase', FRASES[dia % FRASES.length]));
    hero.appendChild(tx); var im = document.createElement('img'); im.className = 'pn-rosina'; im.src = '/img/agenda/rosina/tejiendo.webp'; im.alt = ''; im.width = 110; im.height = 110; hero.appendChild(im);
    cont.appendChild(hero);
    var ca = bloque('¿Qué quieres hacer?', 'pn-hacer'), ac = txt('div', 'pn-botones');
    ACCIONES.forEach(function (a) {
      var b = txt('button', 'pn-boton', a[0]); b.type = 'button';
      b.addEventListener('click', function () { ir(a[1]); if (a[1] === 'fin-movimientos' && window.lrFinNuevo) window.lrFinNuevo('i'); if (a[2]) setTimeout(function () { if (window.lrFichas) window.lrFichas.agregar(a[2]); else if (N.agregarRenglon) N.agregarRenglon(a[2]); }, 80); });
      ac.appendChild(b);
    });
    ca.appendChild(ac); cont.appendChild(ca);

    /* Avisos de hoy y consejo de Rosina (Plus, etapa 1, 31-oct-2026): solo leen lo ya escrito; no guardan nada (salvo el «Entendido» del consejo) */
    var dif = function (t) { var f = N.leerFecha ? N.leerFecha(t) : null; return (!f || f.sinAnio) ? null : Math.round((new Date(f.a, f.m - 1, f.d) - hoy) / 86400000); };
    var av = [], quien = function (p) { return p.cliente || p.pedido || 'pedido'; };
    /* av: [prioridad, nivel, texto, hoja, días, grupo]; dentro de cada prioridad, primero el más atrasado / el que vence antes */
    activos.forEach(function (p) {
      var d = dif(p.entrega); if (d === null || d > 3) return;
      var sal = saldoDe(p), extra = sal ? ' · saldo ' + fm(sal) : '';
      if (d < 0) av.push([0, 'mal', 'Entrega atrasada: ' + quien(p) + extra, 'control-pedidos', d, 'atr', p.cliente ? p.pedido : '']);
      else if (d === 0) av.push([1, 'alerta', 'Entrega de hoy: ' + quien(p) + extra, 'control-pedidos', d, 'prox', p.cliente ? p.pedido : '']);
      else if (d === 1) av.push([2, 'alerta', 'Entrega mañana: ' + quien(p) + extra, 'control-pedidos', d, 'prox', p.cliente ? p.pedido : '']);
      else av.push([3, 'alerta', 'Entrega en ' + d + ' días: ' + quien(p) + extra, 'control-pedidos', d, 'prox', p.cliente ? p.pedido : '']);
    });
    ped.filter(function (p) { return /entreg/i.test(p.estado) && saldoDe(p) > 0; }).forEach(function (p) { av.push([4, 'alerta', 'Saldo pendiente de ' + quien(p) + ': ' + fm(saldoDe(p)), 'control-pedidos', dif(p.entrega) || 0, 'cob']); });
    todosProy.filter(function (p) { var d = dif(p.fecha); return p.estado !== 'Terminado' && d !== null && d < 0; }).forEach(function (p) { av.push([5, 'mal', 'El proyecto «' + p.proyecto + '» ya pasó su fecha', 'proyectos-fila', dif(p.fecha), 'proy']); });
    av.sort(function (a, b) { return a[0] - b[0] || a[4] - b[4]; });
    /* «Lo que viene»: primero lo urgente, luego las próximas fechas (sin repetir las entregas ya avisadas) y las tareas de hoy sin hacer */
    var lv = bloque('Lo que viene', 'pn-viene'), filasV = 0;
    if (av.length) {
      var ta = txt('div', 'pn-avisos');
      (avisosTodos ? av : av.slice(0, 3)).forEach(function (a) {
        var fila = txt('button', 'pn-fila pn-aviso ' + a[1]); fila.type = 'button'; fila.addEventListener('click', function () { ir(a[3]); });
        var at = txt('span', 'pn-t', a[2]); if (a[6]) { var aq = txt('small', '', a[6]); aq.setAttribute('data-no-traducir', ''); at.appendChild(aq); } fila.appendChild(at); ta.appendChild(fila); filasV++;
      });
      if (av.length > 3) {
        var mas = txt('button', 'pn-enlace pn-av-mas', avisosTodos ? 'Ver menos' : 'Ver todos los avisos (' + av.length + ')'); mas.type = 'button'; mas.setAttribute('aria-expanded', avisosTodos ? 'true' : 'false');
        mas.addEventListener('click', function () { avisosTodos = !avisosTodos; pintar(); var m = cont.querySelector('.pn-av-mas'); if (m) m.focus({ preventScroll: true }); }); ta.appendChild(mas);
      }
      lv.appendChild(ta);
    }
    prox.filter(function (e) { return !(e.tipo === 'pedido' && (e.f - hoy) / 86400000 < 3.5); }).slice(0, av.length ? 2 : 4).forEach(function (e) {
      var fila = txt('button', 'pn-fila'); fila.type = 'button'; fila.addEventListener('click', function () { ir(HOJA_DE[e.tipo] || 'calendario-anual'); });
      var fe = txt('span', 'pn-fecha'); fe.appendChild(txt('small', '', MES3(e.f.getMonth()))); fe.appendChild(txt('b', '', dd(e.f.getDate())));
      var t = txt('span', 'pn-t'); t.appendChild(txt('b', '', e.titulo)); var tp = TIPOS[e.tipo] || 'Fecha'; if (String(e.titulo).indexOf(tp) !== 0) t.appendChild(txt('small', '', tp)); if (e.hasta) { var hs = txt('small', '', e.hasta); hs.setAttribute('data-no-traducir', ''); t.appendChild(hs); }
      fila.appendChild(fe); fila.appendChild(t); lv.appendChild(fila); filasV++;
    });
    var reg = (N.datos()._dias || {})[iso(hoy)];
    (reg && reg.t ? reg.t : []).filter(function (t) { return !t.ok && String(t.x || '').trim(); }).slice(0, 3).forEach(function (t) {
      var b = txt('button', 'pn-fila pn-tarea-hoy'); b.type = 'button'; b.addEventListener('click', function () { ir('planeador-dia'); });
      var s = txt('span', 'pn-t'), n = txt('b', '', String(t.x)); n.setAttribute('data-no-traducir', ''); s.appendChild(n); s.appendChild(txt('small', '', 'Para hacer hoy')); b.appendChild(s); lv.appendChild(b); filasV++;
    });
    if (!filasV) lv.appendChild(txt('p', 'pn-nada', 'Nada por ahora. Cuando anotes un pedido o una fecha, aparece aquí.'));
    cont.appendChild(lv);

    /* «Este mes»: lo que quedó y los pedidos, en dos renglones */
    var me = bloque('Este mes', 'pn-mes');
    if (!vend && !gas && !activos.length) me.appendChild(txt('p', 'pn-nada', 'Aquí verás cuánto te queda cuando anotes ventas y gastos.'));
    else {
      var renglon = function (clase, titulo, valor, partes, id) {
        var b = txt('button', 'pn-fila ' + clase); b.type = 'button'; b.addEventListener('click', function () { ir(id); });
        var s = txt('span', 'pn-t'); s.appendChild(txt('b', '', titulo)); var m = txt('small'); partes.forEach(function (x, i) { if (i) m.appendChild(document.createTextNode(' · ')); m.appendChild(txt('span', '', x[0])); if (x[1]) { m.appendChild(document.createTextNode(' ')); m.appendChild(txt('span', '', x[1])); } }); s.appendChild(m);
        b.appendChild(s); b.appendChild(txt('strong', 'pn-valor', valor)); me.appendChild(b);
      };
      renglon('pn-quedo' + (vend - gas > 0 ? ' bien' : vend - gas < 0 ? ' mal' : ''), 'Te quedó', fm(vend - gas), [['Ventas', fm(vend)], ['Gastos', fm(gas)]], 'fin-movimientos');
      if (activos.length) renglon('pn-pedidos', 'Pedidos activos', String(activos.length), [cobrar ? ['Por cobrar', fm(cobrar)] : ['Todo cobrado']], 'control-pedidos');
    }
    cont.appendChild(me);

    var off = {}; try { off = JSON.parse(localStorage.getItem('lrAgendaConsejos') || '{}') || {}; } catch (e) { off = {}; }
    var CONSEJOS = [
      ['abono', activos.some(function (p) { return pesos(p.totalcompra) && !pesos(p.abono); }), 'Tienes pedidos activos sin abono. Pedir un anticipo antes de tejer cuida tus materiales y tu tiempo.', 'control-pedidos'],
      ['gastos', activos.length >= 3 && !gastos.length, 'Ya tienes varios pedidos y ningún gasto anotado este mes. Anota lo que gastas en materiales para saber cuánto te queda por cada pedido.', 'fin-movimientos'],
      ['fechas', activos.some(function (p) { return !String(p.entrega || '').trim(); }), 'Algunos pedidos activos no tienen fecha de entrega. Con la fecha, la agenda te avisa a tiempo.', 'control-pedidos'],
      ['gancho', tejiendo >= 4, 'Tienes muchos proyectos en el gancho a la vez. Terminar uno antes de empezar otro ayuda a cumplir las fechas.', 'proyectos-fila']
    ].filter(function (c) { return c[1] && !off[c[0]]; })[0];
    if (CONSEJOS) {
      var cr = txt('div', 'pn-card pn-consejo'); var cimg = document.createElement('img'); cimg.className = 'pn-consejo-img'; cimg.src = '/img/agenda/rosina/pensando.webp'; cimg.alt = ''; cimg.width = 72; cimg.height = 72; cimg.setAttribute('aria-hidden', 'true'); cr.appendChild(cimg); cr.appendChild(txt('h4', '', 'Consejo de Rosina'));
      cr.appendChild(txt('p', '', CONSEJOS[2]));
      var bs = txt('div', 'pn-acciones');
      var b1 = txt('button', 'pn-accion', 'Ir a la hoja'); b1.type = 'button'; b1.addEventListener('click', function () { ir(CONSEJOS[3]); });
      var b2 = txt('button', 'pn-accion sec', 'Entendido'); b2.type = 'button'; b2.addEventListener('click', function () { off[CONSEJOS[0]] = 1; try { localStorage.setItem('lrAgendaConsejos', JSON.stringify(off)); } catch (e) { /* sin almacenamiento: vuelve a salir */ } pintar(); });
      bs.appendChild(b1); bs.appendChild(b2); cr.appendChild(bs); cont.appendChild(cr);
    }

    /* Las gráficas quedan detrás de un botón (igual que en las secciones); lo abierto sigue abierto hasta recargar */
    var gx = txt('div', 'pn-graficas'); gx.id = 'pn-graficas'; gx.hidden = !graficasAbiertas;
    var bg = txt('button', 'vs-mas'); bg.type = 'button'; bg.setAttribute('aria-controls', 'pn-graficas');
    function rotular() { bg.textContent = graficasAbiertas ? 'Ocultar mis gráficas' : 'Ver mis gráficas'; bg.setAttribute('aria-expanded', String(graficasAbiertas)); }
    bg.addEventListener('click', function () { graficasAbiertas = !graficasAbiertas; gx.hidden = !graficasAbiertas; rotular(); }); rotular();
    cont.appendChild(bg); cont.appendChild(gx);
    /* Horas tejidas (cronómetro de «Proyectos», E34): solo se ve cuando ya hay tiempo anotado o un cronómetro en marcha */
    if (window.lrCrono) {
      var cr0 = window.lrCrono.resumen();
      if (cr0.totalSeg > 0 || cr0.enMarcha) {
        var ch = txt('div', 'pn-card pn-horas de-1'); ch.appendChild(cabecera('Horas tejidas', 'Ver proyectos', 'proyectos-fila'));
        var chf = txt('p', 'pn-horas-t'), cs = txt('strong', '', window.lrCrono.formato(cr0.semanaSeg)); cs.setAttribute('data-crono-semana', ''); cs.setAttribute('data-no-traducir', '');
        chf.appendChild(cs); chf.appendChild(document.createTextNode(' esta semana · ')); var ct = txt('strong', '', window.lrCrono.formato(cr0.totalSeg)); ct.setAttribute('data-no-traducir', ''); chf.appendChild(ct); chf.appendChild(document.createTextNode(' en total'));
        ch.appendChild(chf);
        if (cr0.enMarcha) ch.appendChild(txt('p', 'pn-horas-s', '⏱ Tejiendo ahora: ' + cr0.enMarcha));
        else if (cr0.porProyecto.length) ch.appendChild(txt('p', 'pn-horas-s', 'El que más tiempo lleva: ' + cr0.porProyecto[0].nombre + ' (' + window.lrCrono.formato(cr0.porProyecto[0].seg) + ')'));
        gx.appendChild(ch);
      }
    }

    /* Punto de equilibrio del mes, en gráfica (solo si ya hay gastos fijos y margen; Plus, 31-oct-2026) */
    if (window.lrGraficas) {
      var pe = txt('div', 'pn-card pn-equilibrio de-3'); pe.appendChild(cabecera('Punto de equilibrio del mes', 'Ver finanzas', 'fin-resumen'));
      var cuerpo = txt('div', 'pn-pe-cuerpo'); pe.appendChild(cuerpo);
      if (window.lrGraficas.equilibrio(cuerpo)) gx.appendChild(pe);
    }
    /* Tres tarjetas con gráficos: proyectos, ventas de la semana y calendario del mes */
    var gr = txt('div', 'pn-graf');
    var cp = txt('div', 'pn-card de-1'); cp.appendChild(cabecera('Mis proyectos', 'Ver todos', 'proyectos-fila'));
    if (!todosProy.length) { var vp = txt('div', 'pn-vacio-rosina'); var ii = document.createElement('img'); ii.src = '/img/agenda/rosina/idea.webp'; ii.alt = ''; ii.width = 86; ii.height = 86; vp.appendChild(ii); vp.appendChild(txt('p', 'pn-vacio', 'Aquí verás tus proyectos terminados, tejiéndose y por empezar. Agrega el primero con «Nuevo proyecto».')); cp.appendChild(vp); }
    else {
      var cuentas = ESTADOS.map(function (e, i) { return todosProy.filter(function (p) { return i === 2 ? (p.estado !== 'Terminado' && p.estado !== 'Tejiendo') : p.estado === e[0]; }).length; });
      var dn = txt('div', 'pn-donut-caja'); dn.appendChild(donut(cuentas, todosProy.length));
      var ley = txt('div', 'pn-leyenda'); ESTADOS.forEach(function (e, i) { var s = txt('span', '', e[1] + ' · ' + cuentas[i]); var pt = txt('i'); pt.style.background = e[2]; s.insertBefore(pt, s.firstChild); ley.appendChild(s); });
      dn.appendChild(ley); cp.appendChild(dn);
      proy.slice(0, 3).forEach(function (p) {
        var fila = txt('button', 'pn-fila'); fila.type = 'button'; fila.addEventListener('click', function () { ir('proyectos-fila'); });
        var t = txt('span', 'pn-t'); t.appendChild(txt('b', '', p.proyecto)); var sub = [p.para ? 'Para ' + p.para : '', p.fecha ? 'Fecha: ' + p.fecha : ''].filter(Boolean).join(' · '); if (sub) t.appendChild(txt('small', '', sub));
        fila.appendChild(t); fila.appendChild(txt('span', 'pn-chip' + (p.estado === 'Tejiendo' ? ' av' : ''), p.estado || 'Por empezar')); cp.appendChild(fila);
      });
    }
    gr.appendChild(cp);
    var cv = txt('div', 'pn-card de-3'); cv.appendChild(cabecera('Ventas de la semana', 'Ver ventas', 'fin-movimientos'));
    var sw = semanaVentas(hoy, todasVentas), mx = Math.max.apply(null, sw.v), tot = sw.v.reduce(function (a, b) { return a + b; }, 0);
    if (!tot) cv.appendChild(txt('p', 'pn-vacio', 'Cuando anotes ventas en «Ventas y gastos», aquí verás cómo te fue cada día de esta semana.'));
    else {
      var ba = txt('div', 'pn-barras'); ba.setAttribute('role', 'img'); ba.setAttribute('aria-label', 'Ventas de esta semana, de lunes a domingo: ' + sw.v.map(function (x) { return fm(x); }).join(', '));
      INICIALES().forEach(function (d, i) {
        var c = txt('div', i === sw.hoy ? 'hoy' : ''), b = txt('b'); b.style.height = Math.max(6, Math.round(sw.v[i] / mx * 120)) + 'px'; b.title = fm(sw.v[i]); c.appendChild(b); c.appendChild(txt('span', '', d)); ba.appendChild(c);
      });
      cv.appendChild(ba); cv.appendChild(txt('p', 'pn-total', 'Esta semana: ' + fm(tot)));
    }
    gr.appendChild(cv);
    var cc = txt('div', 'pn-card de-4'); cc.appendChild(cabecera(MESES[hoy.getMonth()].replace(/^./, function (c) { return c.toUpperCase(); }) + ' ' + hoy.getFullYear(), 'Ver calendario', 'calendario-anual')); cc.appendChild(calendarioMini(hoy, evs)); gr.appendChild(cc);
    gx.appendChild(gr);

    var mi = bloque('Más en Inicio', 'pn-otras'), lm = txt('div', 'pn-irs');
    MAS_INICIO.forEach(function (a) { var b = txt('button', 'pn-ir'); b.appendChild(txt('strong', '', a[0])); b.appendChild(txt('small', '', a[2])); b.type = 'button'; b.addEventListener('click', function () { ir(a[1]); }); lm.appendChild(b); });
    mi.appendChild(lm); cont.appendChild(mi);
  }
  window.lrPintarPanel = pintar;
  /* Si la página queda abierta de un día para otro (o se vuelve a ella), los avisos se renuevan con la fecha de hoy */
  function nuevoDia() { if (hoja.classList.contains('abierta') && diaPintado && diaPintado !== iso(new Date())) pintar(); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) nuevoDia(); });
  setInterval(nuevoDia, 60000);
  document.addEventListener('agenda-guardada', function () { if (hoja.classList.contains('abierta')) pintar(); });
  pintar();

  /* ---------- Vista de sección: las hojas de una sección como tarjetas ---------- */
  var POSES = [[/proyect/i, 'gancho'], [/material/i, 'ovillo'], [/negocio/i, 'cartel'], [/finanz/i, 'calculadora'], [/fecha|bienestar/i, 'flor']];   // la pose de Rosina de cada sección
  var ABIERTAS = {};   // 29-dic-2026: con las hojas unidas en pestañas, cada sección muestra todas sus entradas (5 o menos); solo las gráficas van detrás de un botón
  var DESC = { 'calendario-anual': 'Entregas, ferias, cumpleaños y fechas especiales', 'diario-tejido': 'Tu diario, tus pausas y hábitos, y tu brújula', 'proyectos-fila': 'Lo que estás tejiendo, su ficha y tu semana', 'coleccion-patrones': 'Guarda, diseña y calcula prendas a medida', 'mis-ideas': 'Escríbelas o dibújalas', 'vision-anio': 'Del año, del mes y lo que ya terminaste', 'recursos-rosina': 'Glosario, calculadoras y lo que aprendiste', 'fin-movimientos': 'Ventas, gastos, resumen, presupuesto y deudas', 'catalogo-precios': 'Cuánto cobras por cada producto y tus ferias' };   // hojas cuyo subtítulo lleva un campo y no sirve como descripción
  var vista = null;
  function crearVista() {
    vista = txt('section', 'vista-seccion no-imprimir'); vista.id = 'vista-seccion'; vista.hidden = true; vista.setAttribute('aria-labelledby', 'vs-titulo');
    var padre = document.querySelector('.hojas-contenido'); var filaH = padre.querySelector('.fila-hojas'), cajaB = document.getElementById('caja-buscar'), selH = padre.querySelector('.selector-hoja'), tras = cajaB && cajaB.parentNode === padre ? cajaB : (filaH && filaH.parentNode === padre ? filaH : (selH && selH.parentNode === padre ? selH : null));   // la lista de hojas va dentro de la fila de la lupa
    padre.insertBefore(vista, tras ? tras.nextSibling : padre.firstChild);
  }
  function limpio(t) { return String(t || '').replace(/^[^\p{L}\p{N}]+/u, '').trim(); }
  window.lrSeccion = {
    abrir: function (titulo, enlaces, bloqueo) {
      if (!vista) crearVista();
      vista.textContent = '';
      document.querySelectorAll('#agenda .hoja-agenda.abierta').forEach(function (h) { h.classList.remove('abierta'); });
      var cab = txt('div', 'vs-cab'), ct = txt('div', 'vs-cab-t'); var h = txt('h2', '', titulo); h.id = 'vs-titulo'; h.tabIndex = -1; ct.appendChild(h);
      cab.appendChild(ct);
      var pose = POSES.filter(function (x) { return x[0].test(titulo); })[0];
      if (pose) { var im = document.createElement('img'); im.className = 'vs-rosina'; im.src = '/img/agenda/rosina/' + pose[1] + '.webp'; im.alt = ''; im.width = 120; im.height = 120; cab.appendChild(im); }
      vista.appendChild(cab);
      function filaHoja(a) {
        var id = a.dataset.hoja, src = document.getElementById(id), corta = document.querySelector('#indice-agenda .atajo[data-ir="' + id + '"] small'), p = corta || (src ? src.querySelector(':scope > header p') : null), bl = src && src.classList.contains('sin-membresia');
        var b = txt('button', 'pn-card vs-hoja' + (bl ? ' bloq' : '')); b.type = 'button';
        var ic = window.lrIconos && window.lrIconos.hoja ? window.lrIconos.hoja(id, a.textContent) : null;
        if (ic) { var ins = txt('span', 'vs-ic'); ins.appendChild(ic); b.appendChild(ins); }
        var tx = txt('span', 'vs-tx'); tx.appendChild(txt('b', '', limpio(a.textContent))); if (DESC[id] || p) tx.appendChild(txt('small', '', DESC[id] || p.textContent));
        if (bl) tx.appendChild(txt('span', 'pn-chip', 'Con membresía'));
        b.appendChild(tx); b.addEventListener('click', function () { ir(id); }); return b;
      }
      function lista(as) { var g = txt('div', 'vs-hojas'); as.forEach(function (a) { g.appendChild(filaHoja(a)); }); return g; }
      /* botón que muestra u oculta una parte; lo que la persona dejó abierto sigue abierto mientras no recargue */
      function plegable(clave, abrir, cerrar, caja, alAbrir) {
        var b = txt('button', 'vs-mas'); b.type = 'button'; b.setAttribute('aria-controls', caja.id);
        function poner(on) { caja.hidden = !on; b.setAttribute('aria-expanded', String(on)); b.textContent = on ? cerrar : abrir; if (on && alAbrir) alAbrir(); }
        b.addEventListener('click', function () { var on = caja.hidden; ABIERTAS[clave] = on; poner(on); });
        poner(!!ABIERTAS[clave]); vista.appendChild(b); vista.appendChild(caja);
      }
      vista.appendChild(lista(enlaces));
      if (window.lrDashboards && window.lrDashboards.hay(titulo)) {
        var db = txt('div', 'vs-dash'); db.id = 'vs-dash'; db.setAttribute('role', 'region'); db.setAttribute('aria-label', 'Cómo vas en ' + titulo);
        plegable(titulo + '|dash', 'Ver mis gráficas', 'Ocultar mis gráficas', db, function () { window.lrDashboards.pintar(titulo, db); });
      }
      vista.hidden = false;
      var sel = el('selector-hoja'); if (sel) sel.hidden = true;   /* en el teléfono la lista «Hojas de…» queda arriba (3-nov-2026); en pantallas grandes las tarjetas y el menú lateral bastan */
      h.focus({ preventScroll: true });
      if (window.innerWidth < 900) vista.scrollIntoView({ block: 'start' });
    },
    cerrar: function () { if (vista) vista.hidden = true; },
    abierta: function () { return !!vista && !vista.hidden; }
  };
})();
