/* «Arma tu muñeco»: vista 3D, tejida punto por punto, de un muñeco personalizado (página Personaliza).
   Uso en la página:  <div id="arma-tu-muneco"></div>  y  <script src="/js/arma-muneco/arma-muneco.js?v=1" defer></script>
   Las formas salen de las plantillas del diseñador de patrones de Lana Rosa (herramientas/disenador-patrones,
   exportar_modelos.js): solo puntos por vuelta y zona de color, sin el texto del patrón.
   La librería 3D (600 KB) se carga solo cuando el bloque se acerca a la pantalla. */
(function () {
  'use strict';
  var raiz = document.getElementById('arma-tu-muneco');
  if (!raiz) return;
  var V = '?v=1', BASE = raiz.dataset.base || '/js/arma-muneco/', TRES = raiz.dataset.three || '/js/vendor/three.min.js'; // data-base solo para la página de prueba
  var HILOS = [ // hilo de macramé Miratex (el que usamos para tejer los personalizados)
    ['blanco', '#FBFAF6'], ['piel claro', '#F3D2B8'], ['beige rosado', '#E6C3B4'], ['camel', '#C1915E'], ['café claro', '#A9774F'], ['café caramelo', '#9B5E2E'], ['café', '#6F4A33'],
    ['gris claro', '#C9C9CC'], ['negro', '#232023'], ['amarillo', '#F5D130'], ['amarillo mostaza', '#C99A1E'], ['naranja', '#F08A24'], ['naranja caramelo', '#D9822B'],
    ['rojo', '#D32F2F'], ['rojo carmín', '#B0172E'], ['vino rojizo', '#8E2433'], ['rosa', '#F28FB5'], ['rosa fuerte', '#E8478B'], ['fucsia oscuro', '#B0236E'], ['rosa antiguo', '#C98A8F'],
    ['lila', '#B9A6E3'], ['celeste claro', '#BFE0F5'], ['azul pálido', '#C9DDF2'], ['turquesa azulado', '#1FA3B0'], ['azul índigo', '#33357A'],
    ['verde lima', '#A7D13A'], ['verde limón', '#B9D532'], ['verde oscuro', '#1F5A33']
  ];
  var HEX = {}; HILOS.forEach(function (h) { HEX[h[0]] = h[1]; });
  var FIGURAS = {
    perro: { nombre: 'Perrito', zonas: [['base', 'Color principal', 'blanco'], ['dos', 'Segundo color', 'café']] },
    gato: { nombre: 'Gatito', zonas: [['base', 'Color principal', 'gris claro'], ['dos', 'Segundo color', 'negro']] },
    oso: { nombre: 'Osito', zonas: [['base', 'Color principal', 'café claro'], ['dos', 'Segundo color', 'café']] },
    conejo: { nombre: 'Conejito', zonas: [['base', 'Color principal', 'blanco'], ['dos', 'Segundo color', 'rosa']] },
    persona: { nombre: 'Persona', zonas: [['piel', 'Piel', 'piel claro'], ['pelo', 'Cabello', 'café'], ['camisa', 'Camisa o vestido', 'rosa'], ['abajo', 'Pantalón o falda', 'azul índigo'], ['zapatos', 'Zapatos', 'blanco']] },
    dino: { nombre: 'Dinosaurio', zonas: [['principal', 'Color principal', 'verde oscuro'], ['panza', 'Panza', 'amarillo'], ['borde', 'Borde de la panza', 'verde limón'], ['cresta', 'Cresta', 'amarillo mostaza']] }
  };
  var E = { fig: 'perro', manchas: 'manchas', pelo: 'corto', ropa: 'pantalon', tam: '15', col: {} };
  Object.keys(FIGURAS).forEach(function (f) { E.col[f] = {}; FIGURAS[f].zonas.forEach(function (z) { E.col[f][z[0]] = z[2]; }); });
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  var css = document.createElement('style');
  css.textContent = '.am{display:grid;gap:18px;grid-template-columns:minmax(0,1fr)}@media(min-width:900px){.am{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);align-items:start}}' +
    '.am-vista{position:relative;background:radial-gradient(circle at 50% 40%,#fff,var(--rosa-suave,#FBE4EF) 85%);border-radius:20px;overflow:hidden;min-height:320px}' +
    '.am-lienzo{display:block;width:100%;height:min(62vh,520px);touch-action:none}.am-lienzo[hidden],.am-carga[hidden]{display:none}.am-carga{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:20px;color:#6d5f67}' +
    '.am-ctrl{display:flex;gap:8px;justify-content:center;padding:8px;flex-wrap:wrap}.am-op h3{font-size:1rem;margin:14px 0 8px}.am-op h3:first-child{margin-top:0}' +
    '.am-chips{display:flex;flex-wrap:wrap;gap:8px}.am-chip{border:2px solid var(--rosa-suave,#FBE4EF);background:#fff;color:inherit;border-radius:999px;padding:8px 14px;min-height:44px;font:inherit;cursor:pointer}' +
    '.am-chip[aria-pressed="true"]{border-color:var(--rosa-principal,#E74E96);background:var(--rosa-suave,#FBE4EF);font-weight:700}' +
    '.am-zona{margin:0 0 10px}.am-zona p{margin:0 0 6px;font-size:.95rem}.am-zona p b{font-weight:700}.am-sws{display:flex;flex-wrap:wrap;gap:6px}' +
    '.am-pto{display:inline-block;width:16px;height:16px;border-radius:50%;border:1px solid #0003;margin-right:6px;vertical-align:-3px}' +
    '.am-sw{width:32px;height:32px;border-radius:50%;border:2px solid #0002;cursor:pointer;padding:0}.am-sw[aria-checked="true"]{outline:3px solid var(--rosa-principal,#E74E96);outline-offset:2px}' +
    '.am-aviso{font-size:.9rem;color:#6d5f67;margin:12px 0}.am-boton{display:inline-block;background:var(--rosa-boton,#E74E96);color:var(--sobre-principal,#fff);border:0;border-radius:999px;padding:12px 22px;font:inherit;font-weight:700;cursor:pointer;min-height:44px;text-decoration:none}' +
    '.am-sec{background:#fff;color:inherit;border:2px solid var(--rosa-suave,#FBE4EF);border-radius:999px;padding:8px 14px;font:inherit;cursor:pointer;min-height:40px}';
  document.head.appendChild(css);

  raiz.innerHTML = '<div class="am"><div class="am-vista"><canvas class="am-lienzo" id="am-lienzo" role="img" aria-label="Vista 3D de tu muñeco"></canvas>' +
    '<div class="am-carga" id="am-carga">Preparando tu muñeco…</div>' +
    '<div class="am-ctrl"><button type="button" class="am-sec" id="am-girar">Girar</button><button type="button" class="am-sec" id="am-frente">De frente</button><button type="button" class="am-sec" id="am-lado">De lado</button></div></div>' +
    '<div class="am-op" id="am-op"></div></div>';
  var op = document.getElementById('am-op');

  function chips(id, lista, val) {
    return '<div class="am-chips" role="group">' + lista.map(function (x) { return '<button type="button" class="am-chip" data-' + id + '="' + x[0] + '" aria-pressed="' + (x[0] === val) + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>';
  }
  function zonasVisibles() {
    var F = FIGURAS[E.fig];
    return F.zonas.filter(function (z) {
      if (E.fig === 'persona' && z[0] === 'abajo' && E.ropa === 'vestido') return false;
      if (F.zonas.length === 2 && z[0] === 'dos' && E.manchas === 'uno') return false;
      return true;
    });
  }
  function pintarOpciones() {
    var F = FIGURAS[E.fig], h = '<h3>¿Qué quieres tejer?</h3>' + chips('fig', Object.keys(FIGURAS).map(function (k) { return [k, FIGURAS[k].nombre]; }), E.fig);
    if (['perro', 'gato', 'oso', 'conejo'].indexOf(E.fig) >= 0) h += '<h3>Colores</h3>' + chips('manchas', [['uno', 'Un color'], ['dos', 'Orejas y cola de otro color'], ['manchas', 'Con manchas']], E.manchas);
    if (E.fig === 'persona') h += '<h3>Cabello</h3>' + chips('pelo', [['corto', 'Corto'], ['largo', 'Largo']], E.pelo) + '<h3>Ropa</h3>' + chips('ropa', [['pantalon', 'Pantalón'], ['falda', 'Falda'], ['vestido', 'Vestido']], E.ropa);
    var zs = zonasVisibles(); if (!zs.some(function (z) { return z[0] === E.zona; })) E.zona = zs[0][0];
    var zAct = zs.filter(function (z) { return z[0] === E.zona; })[0], act = E.col[E.fig][E.zona];
    h += '<h3>Elige los hilos</h3><p class="am-zona">Toca la parte y después su color.</p><div class="am-chips" role="group">' + zs.map(function (z) {
      return '<button type="button" class="am-chip" data-parte="' + z[0] + '" aria-pressed="' + (z[0] === E.zona) + '"><span class="am-pto" style="background:' + HEX[E.col[E.fig][z[0]]] + '"></span>' + esc(z[1]) + '</button>';
    }).join('') + '</div><div class="am-zona" style="margin-top:10px"><p>' + esc(zAct[1]) + ': <b>' + esc(act) + '</b></p><div class="am-sws" role="radiogroup" aria-label="' + esc(zAct[1]) + '">' +
      HILOS.map(function (hh) { return '<button type="button" class="am-sw" role="radio" data-zona="' + E.zona + '" data-hilo="' + esc(hh[0]) + '" aria-checked="' + (hh[0] === act) + '" aria-label="' + esc(hh[0]) + '" title="' + esc(hh[0]) + '" style="background:' + hh[1] + '"></button>'; }).join('') + '</div></div>';
    h += '<h3>Tamaño</h3>' + chips('tam', [['13', '13 cm'], ['15', '15 cm'], ['20', '20 cm']], E.tam);
    h += '<p class="am-aviso">Es una vista de referencia armada con puntos de crochet reales: así de cerca la podemos tejer. Tu muñeco se teje a mano y puede variar un poco; antes de despacharlo te enviamos una foto para que lo apruebes. Para mascotas o personas reales, envíanos también sus fotos en el formulario.</p>' +
      '<button type="button" class="am-boton" id="am-usar">Usar este diseño en mi pedido</button>';
    op.innerHTML = h;
  }
  function descripcion() {
    var F = FIGURAS[E.fig], extra = E.fig === 'persona' ? ' (cabello ' + E.pelo + ', ' + { pantalon: 'pantalón', falda: 'falda', vestido: 'vestido' }[E.ropa] + ')'
      : (['perro', 'gato', 'oso', 'conejo'].indexOf(E.fig) >= 0 ? ' (' + { uno: 'un color', dos: 'orejas y cola de otro color', manchas: 'con manchas' }[E.manchas] + ')' : '');
    var cols = zonasVisibles().map(function (z) { return z[1].toLowerCase() + ': ' + E.col[E.fig][z[0]]; }).join(', ');
    // código que Lana Rosa pega en su diseñador privado para generar el patrón del pedido (no lleva el patrón)
    var cod = ['LR3D 1', 'figura=' + E.fig].concat(E.fig === 'persona' ? ['cabello=' + E.pelo, 'ropa=' + E.ropa] : E.fig === 'dino' ? [] : ['colores=' + E.manchas])
      .concat(['tam=' + E.tam]).concat(zonasVisibles().map(function (z) { return z[0] + '=' + E.col[E.fig][z[0]]; }));
    return { texto: 'Diseño armado en «Arma tu muñeco»: ' + F.nombre + extra + ', ' + E.tam + ' cm.', colores: cols, codigo: '[' + cod.join(' · ') + ']' };
  }
  op.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.fig) E.fig = b.dataset.fig;
    else if (b.dataset.manchas) E.manchas = b.dataset.manchas;
    else if (b.dataset.pelo) E.pelo = b.dataset.pelo;
    else if (b.dataset.ropa) E.ropa = b.dataset.ropa;
    else if (b.dataset.tam) { E.tam = b.dataset.tam; pintarOpciones(); return; }
    else if (b.dataset.parte) { E.zona = b.dataset.parte; pintarOpciones(); return; }
    else if (b.dataset.zona) E.col[E.fig][b.dataset.zona] = b.dataset.hilo;
    else if (b.id === 'am-usar') { usar(); return; }
    else return;
    pintarOpciones(); mostrar();
  });
  function usar() {
    var d = descripcion(), desc = document.getElementById('descripcion'), col = document.getElementById('colores'), form = document.getElementById('pide-el-tuyo');
    if (desc && form) {
      var previo = (desc.value || '').split('\n').filter(function (l) { return l.indexOf('«Arma tu muñeco»') < 0 && l.indexOf('[LR3D') < 0; }).join('\n').trim();
      desc.value = (previo ? previo + '\n' : '') + d.texto + '\nCódigo de diseño: ' + d.codigo;
      if (col) col.value = d.colores.slice(0, 160);
      form.scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(function () { desc.focus({ preventScroll: true }); }, 600);
    } else {
      var a = document.createElement('a'); a.href = 'https://wa.me/573205072801?text=' + encodeURIComponent('Hola Lana Rosa 💕 Quiero cotizar este amigurumi. ' + d.texto + ' Colores: ' + d.colores + '. Código de diseño: ' + d.codigo); a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
    }
  }

  // ---------- 3D ----------
  var vista = null, cache = {};
  function cargar(src) { return new Promise(function (ok, mal) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = mal; document.head.appendChild(s); }); }
  function clave() {
    if (E.fig === 'persona') return 'persona-' + E.pelo + '-' + E.ropa;
    if (E.fig === 'dino') return 'dino';
    return E.fig + '-' + E.manchas;
  }
  function piezas(k) {
    if (cache[k]) return cache[k];
    return (cache[k] = window.LRModelos[k].map(function (p) {
      var vueltas = p.r.v.map(function (x, i) { var col = []; x[1].forEach(function (t) { for (var j = 0; j < t[1]; j++) col.push(t[0]); }); return { v: i + 1, n: x[0], col: col }; });
      return { parte: p.parte, papel: p.papel, cantidad: p.cantidad, detalles: p.detalles, res: { anchoPunto: p.r.aP, altoVuelta: p.r.aV, pieza: { cerrada: p.r.cerrada, forma: null }, resumen: { plana: p.r.plana, cerrada: p.r.cerrada }, vueltas: vueltas } };
    }));
  }
  function mostrar() {
    if (!vista) return;
    var cols = E.col[E.fig], hexDe = function (c) { return c === 'blanco' ? HEX.blanco : HEX[cols[c]] || '#cccccc'; };
    if (E.fig === 'persona' && E.ropa === 'vestido') hexDe = (function (f) { return function (c) { return c === 'abajo' ? HEX[cols.camisa] : f(c); }; })(hexDe);
    if (['perro', 'gato', 'oso', 'conejo'].indexOf(E.fig) >= 0 && E.manchas === 'uno') hexDe = (function (f) { return function (c) { return c === 'dos' ? HEX[cols.base] : f(c); }; })(hexDe);
    var lista = piezas(clave()).map(function (p, i) { return { key: p.parte + i, papel: p.papel, ajuste: null, cantidad: p.cantidad, geo: window.LRVisor3D.cuadritos(p.res, hexDe, p.detalles) }; });
    vista.mostrar(lista);
    raiz.querySelector('.am-lienzo').setAttribute('aria-label', 'Vista 3D de tu muñeco: ' + descripcion().texto.replace('Diseño armado en «Arma tu muñeco»: ', '') + ' Colores: ' + descripcion().colores + '.');
  }
  function iniciar() {
    if (iniciar.hecho) return; iniciar.hecho = true;
    cargar(TRES + V).catch(function () {}).then(function () { return cargar(BASE + 'visor3d.js' + V); })
      .then(function () { return cargar(BASE + 'hilo3d.js' + V); }).then(function () { return cargar(BASE + 'vista3d.js' + V); })
      .then(function () { return cargar(BASE + 'modelos.js' + V); })
      .then(function () {
        vista = window.LRVista3D.crear(document.getElementById('am-lienzo'));
        if (vista.hayHilo) vista.modo('hilo');
        document.getElementById('am-carga').hidden = true; mostrar(); vista.vista(-0.45, 0.12);
      })
      .catch(function () { document.getElementById('am-carga').textContent = 'No pudimos cargar la vista 3D en este aparato. Igual puedes elegir los colores y usar el diseño en tu pedido.'; });
  }
  document.getElementById('am-girar').addEventListener('click', function () { if (vista) { var g = !vista.estaGirando(); vista.girar(g); this.textContent = g ? 'Parar' : 'Girar'; } });
  document.getElementById('am-frente').addEventListener('click', function () { if (vista) vista.vista(-0.45, 0.12); });
  document.getElementById('am-lado').addEventListener('click', function () { if (vista) vista.vista(-1.4, 0.1); });
  pintarOpciones();
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { if (en.some(function (x) { return x.isIntersecting; })) { io.disconnect(); iniciar(); } }, { rootMargin: '300px' });
    io.observe(raiz);
  } else iniciar();
})();
