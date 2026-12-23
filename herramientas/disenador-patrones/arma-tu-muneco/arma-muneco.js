/* «Arma tu muñeco»: el cliente sube su foto, ve al lado cómo quedaría tejido, lo gira y lo pide (23-dic-2026).
   La foto NO sale del aparato: aquí mismo se leen sus colores y se buscan los hilos más parecidos. Nadie más la recibe.
   Uso en la página:  <div id="arma-tu-muneco"></div>  y  <script src="/js/arma-muneco/arma-muneco.js?v=3" defer></script>
   No hay 3D en vivo ni cuentas de tejido: son fotos ya dibujadas desde 36 lados (hornear.js) que aquí se tiñen
   con el color del hilo. Las imágenes se cargan solo cuando el bloque se acerca a la pantalla. */
(function () {
  'use strict';
  var raiz = document.getElementById('arma-tu-muneco');
  if (!raiz) return;
  var V = '?v=3', BASE = raiz.dataset.base || '/img/arma-muneco/'; // data-base solo para la página de prueba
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
    persona: { nombre: 'Persona', zonas: [['piel', 'Piel', 'piel claro'], ['pelo', 'Cabello', 'café'], ['camisa', 'Camisa o vestido', 'rosa'], ['abajo', 'Pantalón o falda', 'azul índigo'], ['zapatos', 'Zapatos', 'blanco']] }
  };
  var E = { fig: 'persona', manchas: 'manchas', pelo: 'melena', ropa: 'vestido', tam: '15', col: {} };
  Object.keys(FIGURAS).forEach(function (f) { E.col[f] = {}; FIGURAS[f].zonas.forEach(function (z) { E.col[f][z[0]] = z[2]; }); });
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  var css = document.createElement('style');
  css.textContent = '.am{display:grid;gap:18px;grid-template-columns:minmax(0,1fr)}@media(min-width:900px){.am{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);align-items:start}}' +
    '.am-vista{position:relative;background:radial-gradient(circle at 50% 40%,#fff,var(--rosa-suave,#FBE4EF) 85%);border-radius:20px;overflow:hidden;min-height:320px}' +
    '.am-lienzo{display:block;width:min(100%,62vh,520px);aspect-ratio:1;margin:0 auto;touch-action:pan-y;cursor:grab}.am-lienzo[hidden],.am-carga[hidden]{display:none}.am-carga{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:20px;color:#6d5f67}' +
    '.am-ctrl{display:flex;gap:8px;justify-content:center;padding:8px;flex-wrap:wrap}.am-op h3{font-size:1rem;margin:14px 0 8px}.am-op h3:first-child{margin-top:0}' +
    '.am-chips{display:flex;flex-wrap:wrap;gap:8px}.am-chip{border:2px solid var(--rosa-suave,#FBE4EF);background:#fff;color:inherit;border-radius:999px;padding:8px 14px;min-height:44px;font:inherit;cursor:pointer}' +
    '.am-chip[aria-pressed="true"]{border-color:var(--rosa-principal,#E74E96);background:var(--rosa-suave,#FBE4EF);font-weight:700}' +
    '.am-zona{margin:0 0 10px}.am-zona p{margin:0 0 6px;font-size:.95rem}.am-zona p b{font-weight:700}.am-sws{display:flex;flex-wrap:wrap;gap:6px}' +
    '.am-pto{display:inline-block;width:16px;height:16px;border-radius:50%;border:1px solid #0003;margin-right:6px;vertical-align:-3px}' +
    '.am-sw{width:38px;height:38px;border-radius:50%;border:2px solid #0002;cursor:pointer;padding:0}.am-sw[aria-checked="true"]{outline:3px solid var(--rosa-principal,#E74E96);outline-offset:2px}' +
    '.am-aviso{font-size:.9rem;color:#6d5f67;margin:12px 0}.am-boton{display:inline-block;background:var(--rosa-boton,#E74E96);color:var(--sobre-principal,#fff);border:0;border-radius:999px;padding:12px 22px;font:inherit;font-weight:700;cursor:pointer;min-height:44px;text-decoration:none}' +
    '.am-quiero{display:block;text-align:center;margin-top:20px;font-size:1.1rem}.am-boton:focus-visible,.am-chip:focus-visible,.am-sec:focus-visible,.am-lienzo:focus-visible{outline:3px solid #2b2228;outline-offset:2px}.am-sec{background:#fff;color:inherit;border:2px solid var(--rosa-suave,#FBE4EF);border-radius:999px;padding:8px 14px;font:inherit;cursor:pointer;min-height:44px}';
  css.textContent += '@media(max-width:899px){.am-vista{position:sticky;top:0;z-index:2;min-height:0;box-shadow:0 6px 14px #fff}.am-lienzo{width:min(100%,36vh)}.am-ctrl{flex-wrap:nowrap;gap:6px;padding:4px 6px 8px}.am-ctrl .am-sec{padding:6px 10px;font-size:.88rem;white-space:nowrap}}' + // en celular el muñeco sigue a la vista mientras se escoge
    '@media(min-width:900px){.am-vista{position:sticky;top:16px}}' +
    '.am-dos{display:flex}.am-dos>div{flex:1 1 0;min-width:0;position:relative}.am-dos>div[hidden],.am-rot[hidden],.am-acomoda[hidden]{display:none}.am-rot{margin:0;text-align:center;font-weight:700;padding:8px 4px 4px;font-size:.95rem}' +
    '.am-foto{display:block;width:calc(100% - 12px);aspect-ratio:1;margin:0 0 0 12px;border-radius:14px;background:#fff;touch-action:none;cursor:grab}.am-foto:focus-visible{outline:3px solid #2b2228;outline-offset:2px}.am-con-foto .am-lienzo{width:100%}' +
    '.am-acomoda{padding:6px 14px 0;font-size:.9rem;text-align:center}.am-acomoda p{margin:0 0 4px}.am-acomoda label{display:flex;gap:10px;align-items:center;justify-content:center}.am-acomoda input{flex:0 1 240px;min-height:32px;accent-color:var(--rosa-boton,#C2185B)}' +
    '.am-subir{position:relative;cursor:pointer;display:block;text-align:center}.am-subir input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}.am-subir:focus-within{outline:3px solid #2b2228;outline-offset:2px}.am-sube .am-aviso{margin:8px 0 18px}';
  document.head.appendChild(css);

  raiz.innerHTML = '<div class="am"><div class="am-vista"><div class="am-dos"><div class="am-lado-foto" id="am-lado-foto" hidden><p class="am-rot">Tu foto</p><canvas class="am-foto" id="am-foto" width="500" height="500" tabindex="0" role="img" aria-label="Tu foto. Arrástrala para acomodarla."></canvas></div><div class="am-lado-m"><p class="am-rot" id="am-rot" hidden>Así quedaría</p><canvas class="am-lienzo" id="am-lienzo" role="img" tabindex="0" aria-label="Tu muñeco"></canvas>' +
    '<div class="am-carga" id="am-carga">Preparando tu muñeco…</div></div></div>' +
    '<div class="am-acomoda" id="am-acomoda" hidden><p id="am-guia"></p><label>Acercar <input type="range" id="am-zoom" min="100" max="500" value="100"></label></div>' +
    '<div class="am-ctrl"><button type="button" class="am-sec" id="am-girar">Girar</button><button type="button" class="am-sec" id="am-frente">De frente</button><button type="button" class="am-sec" id="am-lado">De lado</button><button type="button" class="am-sec" id="am-atras">Por detrás</button></div></div>' +
    '<div class="am-der"><div class="am-sube"><label class="am-boton am-subir" id="am-subir"><span>Subir una foto</span><input type="file" accept="image/*" id="am-archivo"></label><p class="am-aviso" id="am-privado">Tu foto se queda en tu celular o computador: solo la usamos aquí para escoger los colores. No la guardamos ni se la enviamos a nadie.</p></div><div class="am-op" id="am-op"></div></div></div>';
  var op = document.getElementById('am-op'), foto = null; // foto = { im, x, y, z }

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
    var F = FIGURAS[E.fig], h = '<h3>1. ¿A quién quieres tejer?</h3>' + chips('fig', ['persona', 'perro', 'gato', 'oso', 'conejo'].map(function (k) { return [k, FIGURAS[k].nombre]; }), E.fig);
    if (['perro', 'gato', 'oso', 'conejo'].indexOf(E.fig) >= 0) h += '<h3>2. ¿Cómo es?</h3>' + chips('manchas', [['uno', 'Un color'], ['dos', 'Orejas y cola de otro color'], ['manchas', 'Con manchas']], E.manchas);
    if (E.fig === 'persona') h += '<h3>2. Cabello</h3>' + chips('pelo', [['corto', 'Corto'], ['melena', 'A los hombros'], ['largo', 'Largo'], ['crespo', 'Crespo']], E.pelo) + '<h3>Ropa</h3>' + chips('ropa', [['pantalon', 'Pantalón'], ['falda', 'Falda'], ['vestido', 'Vestido']], E.ropa);
    var zs = zonasVisibles(); if (!zs.some(function (z) { return z[0] === E.zona; })) E.zona = zs[0][0];
    var zAct = zs.filter(function (z) { return z[0] === E.zona; })[0], act = E.col[E.fig][E.zona];
    h += '<h3>3. Elige los colores</h3><p class="am-zona">' + (foto ? 'Los escogimos de tu foto. Para cambiar uno, toca la parte y después toca la foto o un hilo.' : 'Toca la parte y después su color.') + '</p><div class="am-chips" role="group">' + zs.map(function (z) {
      return '<button type="button" class="am-chip" data-parte="' + z[0] + '" aria-pressed="' + (z[0] === E.zona) + '"><span class="am-pto" style="background:' + HEX[E.col[E.fig][z[0]]] + '"></span>' + esc(z[1]) + '</button>';
    }).join('') + '</div><div class="am-zona" style="margin-top:10px"><p>' + esc(zAct[1]) + ': <b>' + esc(act) + '</b></p><div class="am-sws" role="radiogroup" aria-label="' + esc(zAct[1]) + '">' +
      HILOS.map(function (hh) { return '<button type="button" class="am-sw" role="radio" data-zona="' + E.zona + '" data-hilo="' + esc(hh[0]) + '" aria-checked="' + (hh[0] === act) + '" aria-label="' + esc(hh[0]) + '" title="' + esc(hh[0]) + '" style="background:' + hh[1] + '"></button>'; }).join('') + '</div></div>';
    h += '<h3>4. Tamaño</h3>' + chips('tam', [['13', '13 cm'], ['15', '15 cm'], ['20', '20 cm']], E.tam);
    h += '<a class="am-boton am-quiero" id="am-usar" target="_blank" rel="noopener" href="' + esc(enlace()) + '">Quiero este</a>' +
      '<p class="am-aviso"><b>¿Es tu mascota o una persona especial?</b> Envíanos su foto por WhatsApp y te confirmamos el diseño y el precio.</p>' +
      '<p class="am-aviso">Es una imagen de referencia: tu muñeco se teje a mano y puede variar un poco. Antes de despacharlo te enviamos una foto para que lo apruebes.</p>';
    op.innerHTML = h;
  }
  function descripcion() {
    var F = FIGURAS[E.fig], extra = E.fig === 'persona' ? ' (cabello ' + { corto: 'corto', melena: 'a los hombros', largo: 'largo', crespo: 'crespo' }[E.pelo] + ', ' + { pantalon: 'pantalón', falda: 'falda', vestido: 'vestido' }[E.ropa] + ')'
      : (['perro', 'gato', 'oso', 'conejo'].indexOf(E.fig) >= 0 ? ' (' + { uno: 'un color', dos: 'orejas y cola de otro color', manchas: 'con manchas' }[E.manchas] + ')' : '');
    var cols = zonasVisibles().map(function (z) { return z[1].toLowerCase() + ': ' + E.col[E.fig][z[0]]; }).join(', ');
    // código que Lana Rosa pega en su diseñador privado para generar el patrón del pedido (no lleva el patrón)
    var cod = ['LR3D 1', 'figura=' + E.fig].concat(E.fig === 'persona' ? ['cabello=' + E.pelo, 'ropa=' + E.ropa] : ['colores=' + E.manchas])
      .concat(['tam=' + E.tam]).concat(zonasVisibles().map(function (z) { return z[0] + '=' + E.col[E.fig][z[0]]; }));
    return { texto: 'Diseño armado en «Arma tu muñeco»: ' + F.nombre + extra + ', ' + E.tam + ' cm.', colores: cols, codigo: '[' + cod.join(' · ') + ']' };
  }
  op.addEventListener('click', function (ev) {
    var u = ev.target.closest('#am-usar'); if (u) { if (llenarFormulario()) ev.preventDefault(); return; }
    var b = ev.target.closest('button'); if (!b) return;
    var foco = ['fig', 'manchas', 'pelo', 'ropa', 'tam', 'parte', 'hilo'].filter(function (k) { return b.dataset[k]; })[0], valor = b.dataset[foco];
    if (b.dataset.fig) { E.fig = b.dataset.fig; if (foto) { textoGuia(); coloresDeFoto(); } }
    else if (b.dataset.manchas) { E.manchas = b.dataset.manchas; if (foto) foto.fijo.manchas = true; }
    else if (b.dataset.pelo) E.pelo = b.dataset.pelo;
    else if (b.dataset.ropa) E.ropa = b.dataset.ropa;
    else if (b.dataset.tam) E.tam = b.dataset.tam;
    else if (b.dataset.parte) { E.zona = b.dataset.parte; pintarOpciones(); enfocar(foco, valor); return; }
    else if (b.dataset.zona) { E.col[E.fig][b.dataset.zona] = b.dataset.hilo; if (foto) foto.fijo[E.fig + b.dataset.zona] = true; }
    else return;
    pintarOpciones(); mostrar(); enfocar(foco, valor);
  });
  function enfocar(k, v) { var x = [].filter.call(op.querySelectorAll('[data-' + k + ']'), function (e) { return e.dataset[k] === v; })[0]; if (x) x.focus({ preventScroll: true }); } // al repintar no se pierde el lugar con teclado
  function enlace() {
    var d = descripcion();
    return 'https://wa.me/573205072801?text=' + encodeURIComponent('Hola, Lana Rosa 💕 Quiero cotizar este amigurumi. ' + d.texto + ' Colores: ' + d.colores + '. Código de diseño: ' + d.codigo + (foto ? ' Te envío la foto por aquí.' : ''));
  }
  function llenarFormulario() { // en Personaliza llena el formulario; en otra página abre WhatsApp
    var d = descripcion(), desc = document.getElementById('descripcion'), col = document.getElementById('colores'), form = document.getElementById('pide-el-tuyo');
    if (!desc || !form) return false;
    var previo = (desc.value || '').split('\n').filter(function (l) { return l.indexOf('«Arma tu muñeco»') < 0 && l.indexOf('[LR3D') < 0; }).join('\n').trim();
    desc.value = (previo ? previo + '\n' : '') + d.texto + '\nCódigo de diseño: ' + d.codigo;
    if (col) col.value = d.colores.slice(0, 160);
    form.scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(function () { desc.focus({ preventScroll: true }); }, 600);
    return true;
  }

  // ---------- el muñeco: 36 lados en 4 hojas; la hoja h trae los lados h, h+4, h+8… ----------
  var LADO = 500, N = 36, HOJAS = 4, lienzo = document.getElementById('am-lienzo'), carga = document.getElementById('am-carga'), cx = lienzo.getContext('2d');
  var tmp = document.createElement('canvas'), tx = tmp.getContext('2d', { willReadFrequently: true }), giros = {}, lado = 0, empezo = false, girando = false, aviso = 0;
  lienzo.width = lienzo.height = tmp.width = tmp.height = LADO;
  var ZONAS = { persona: ['piel', 'pelo', 'camisa', 'abajo', 'zapatos'], animal: ['base', 'partes', 'manchas'] };
  function clave() { return E.fig === 'persona' ? 'persona-' + E.pelo + '-' + E.ropa : E.fig; }
  function imagen(src) {
    return new Promise(function (ok, mal) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = mal; i.src = BASE + src + V; });
  }
  function giro(k) { // pide primero la hoja 0 (nueve lados) y después las demás, para que se vea rápido
    if (giros[k]) return giros[k];
    var g = giros[k] = { hojas: [] }, z = k.indexOf('persona') === 0 ? 2 : 1;
    function hoja(h) {
      var pide = [imagen(k + '-luz' + h + '.webp')]; for (var s = 0; s < z; s++) pide.push(imagen(k + '-z' + s + h + '.webp'));
      return Promise.all(pide).then(function (x) { g.hojas[h] = x; if (k === clave()) dibujar(); });
    }
    hoja(0).then(function () { return hoja(2); }).then(function () { return Promise.all([hoja(1), hoja(3)]); })
      .catch(function () { if (!g.hojas[0]) { delete giros[k]; if (k === clave()) { carga.textContent = 'No pudimos cargar la imagen. Revisa tu conexión y vuelve a tocar el muñeco; también puedes pedirlo así.'; carga.hidden = false; } } });
    return g;
  }
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function colorDe(z) {
    var c = E.col[E.fig];
    if (E.fig === 'persona') return c[z === 'abajo' && E.ropa === 'vestido' ? 'camisa' : z];
    if (z === 'partes') return E.manchas === 'uno' ? c.base : c.dos;
    if (z === 'manchas') return E.manchas === 'manchas' ? c.dos : c.base;
    return c[z];
  }
  var CURVA = []; for (var q = 0; q < 256; q++) CURVA[q] = Math.min(1.06, Math.pow(q / 172, 1.15)); // 172: la luz media del hilo gris con que se dibujó
  function dibujar() {
    var g = giros[clave()]; if (!g || !g.hojas[0]) return;
    var l = lado; for (var d = 0; d < 4 && !g.hojas[l % HOJAS]; d++) l = (lado + (d % 2 ? -1 : 1) * Math.ceil((d + 1) / 2) + N) % N; // el lado más cercano que ya llegó
    if (!g.hojas[l % HOJAS]) l = Math.round(lado / HOJAS) * HOJAS % N;
    var h = l % HOJAS, j = (l - h) / HOJAS, x = j % 3 * LADO, y = Math.floor(j / 3) * LADO;
    var capas = g.hojas[h].map(function (im) { tx.clearRect(0, 0, LADO, LADO); tx.drawImage(im, x, y, LADO, LADO, 0, 0, LADO, LADO); return tx.getImageData(0, 0, LADO, LADO); });
    var luz = capas[0], L = luz.data, A = capas[1].data, B = capas[2] ? capas[2].data : null;
    var C = ZONAS[E.fig === 'persona' ? 'persona' : 'animal'].map(function (z) { return rgb(HEX[colorDe(z)]); }); while (C.length < 6) C.push([0, 0, 0]);
    for (var i = 0; i < L.length; i += 4) {
      if (!L[i + 3]) continue;
      var w = [A[i] / 255, A[i + 1] / 255, A[i + 2] / 255, B ? B[i] / 255 : 0, B ? B[i + 1] / 255 : 0, 0], t = w[0] + w[1] + w[2] + w[3] + w[4]; if (t < 0.02) continue;
      if (t > 1) { for (var m = 0; m < 5; m++) w[m] /= t; t = 1; }
      var rub = Math.max(0, L[i] - L[i + 1] - 14) * t, r0 = L[i]; // cachetes: donde el hilo gris salió rosado
      for (var c = 0; c < 3; c++) {
        var tinte = 0; for (var n = 0; n < 5; n++) if (w[n]) tinte += w[n] * C[n][c];
        L[i + c] = L[i + c] * (1 - t) + tinte * CURVA[rub ? r0 : L[i + c]] * (rub && c ? 1 - Math.min(0.42, rub * (c === 1 ? 0.011 : 0.007)) : 1) + t * Math.max(0, L[i + c] - 115) * 0.3 * (1 - tinte / 255); // el último término: brillo del hilo oscuro
      }
    }
    cx.putImageData(luz, 0, 0); carga.hidden = true;
  }
  function pedir() { if (!aviso) aviso = requestAnimationFrame(function () { aviso = 0; dibujar(); }); }
  function mover(n) { lado = ((lado + n) % N + N) % N; pedir(); }
  function mostrar() {
    var d = descripcion(); lienzo.setAttribute('aria-label', 'Tu muñeco: ' + d.texto.replace('Diseño armado en «Arma tu muñeco»: ', '') + ' Colores: ' + d.colores + '. Gíralo con las flechas.');
    if (!empezo) return;
    var g = giro(clave()); if (g.hojas[0]) dibujar(); else { carga.textContent = 'Preparando tu muñeco…'; carga.hidden = false; }
  }
  var toma = null;
  lienzo.addEventListener('pointerdown', function (e) { girar(false); toma = e.clientX; try { lienzo.setPointerCapture(e.pointerId); } catch (x) {} });
  lienzo.addEventListener('pointermove', function (e) { if (toma === null) return; var n = Math.trunc((e.clientX - toma) / 14); if (n) { toma += n * 14; mover(-n); } });
  ['pointerup', 'pointercancel'].forEach(function (v) { lienzo.addEventListener(v, function () { toma = null; }); });
  lienzo.addEventListener('keydown', function (e) { var n = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (n) { e.preventDefault(); girar(false); mover(n); } });
  var bg = document.getElementById('am-girar'), reloj = 0;
  function girar(si) { girando = si; clearInterval(reloj); if (si) reloj = setInterval(function () { mover(1); }, 110); bg.textContent = si ? 'Parar' : 'Girar'; }
  bg.addEventListener('click', function () { girar(!girando); });
  [['am-frente', 0], ['am-lado', 32], ['am-atras', 18]].forEach(function (b) { document.getElementById(b[0]).addEventListener('click', function () { girar(false); lado = b[1]; pedir(); }); });
  // ---------- la foto: se queda en este aparato; de aquí solo salen los nombres de los hilos ----------
  var fc = document.getElementById('am-foto'), fx = fc.getContext('2d', { willReadFrequently: true }), zoom = document.getElementById('am-zoom'), guia = document.getElementById('am-guia');
  var NATURAL = { piel: ['piel claro', 'beige rosado', 'camel', 'café claro', 'café caramelo', 'café'], pelo: ['negro', 'café', 'café caramelo', 'café claro', 'camel', 'amarillo mostaza', 'naranja caramelo', 'vino rojizo', 'gris claro', 'blanco'] };
  NATURAL.base = NATURAL.dos = NATURAL.pelo.concat('piel claro');
  // dónde se lee cada color, en el cuadro de 500: la guía le pide a la persona acomodar la cara
  var MIRA = { persona: { cx: 250, cy: 205, rx: 82, ry: 108, piel: [[-38, 30], [38, 30], [0, 12]], pelo: [[-22, -118], [0, -120], [22, -118]], camisa: [[-45, 190], [0, 200], [45, 190]] },
    animal: { cx: 250, cy: 205, rx: 108, ry: 108, base: [[0, 165], [-25, 175], [25, 175]], dos: [[-108, 0], [108, 0], [-100, 30], [100, 30]] } };
  function lab(h) { var c = (typeof h === 'string' ? rgb(h) : h).map(function (v) { v /= 255; return v > 0.04045 ? Math.pow((v + 0.055) / 1.055, 2.4) : v / 12.92; });
    var f = [0.4124 * c[0] + 0.3576 * c[1] + 0.1805 * c[2], 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], 0.0193 * c[0] + 0.1192 * c[1] + 0.9505 * c[2]].map(function (v, i) { v /= [0.9505, 1, 1.089][i]; return v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116; });
    return [116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])]; }
  function dista(a, b) { return Math.hypot((a[0] - b[0]) * 0.75, a[1] - b[1], a[2] - b[2]); }
  function hiloParecido(c, z) { var a = lab(c), l = NATURAL[z] || HILOS.map(function (h) { return h[0]; }); return l.slice().sort(function (m, n) { return dista(a, lab(HEX[m])) - dista(a, lab(HEX[n])); })[0]; }
  function pintarFoto(limpia) {
    if (!foto) return; var k = 500 / Math.min(foto.im.width, foto.im.height) * foto.z, w = foto.im.width * k, h = foto.im.height * k;
    foto.x = Math.min(w / 2, Math.max(500 - w / 2, foto.x)); foto.y = Math.min(h / 2, Math.max(500 - h / 2, foto.y));
    fx.clearRect(0, 0, 500, 500); fx.drawImage(foto.im, foto.x - w / 2, foto.y - h / 2, w, h); if (limpia) return;
    var m = MIRA[E.fig === 'persona' ? 'persona' : 'animal']; fx.lineWidth = 7; fx.strokeStyle = 'rgba(0,0,0,.35)'; fx.setLineDash([]); fx.beginPath(); fx.ellipse(m.cx, m.cy, m.rx, m.ry, 0, 0, 7); fx.stroke();
    fx.lineWidth = 4; fx.strokeStyle = '#fff'; fx.setLineDash([16, 10]); fx.stroke();
  }
  function leer(pts) { // color del medio de varios cuadritos: un brillo o una sombra no lo dañan
    var a = [[], [], []]; pts.forEach(function (p) { var d = fx.getImageData(Math.max(0, Math.min(488, p[0] - 6)), Math.max(0, Math.min(488, p[1] - 6)), 12, 12).data; for (var i = 0; i < d.length; i += 4) if (d[i + 3] > 200) for (var c = 0; c < 3; c++) a[c].push(d[i + c]); });
    return a[0].length ? a.map(function (v) { v.sort(function (x, y) { return x - y; }); return v[v.length >> 1]; }) : null;
  }
  function coloresDeFoto() {
    if (!foto) return; pintarFoto(true); var per = E.fig === 'persona', m = MIRA[per ? 'persona' : 'animal'], c = E.col[E.fig], v = {};
    (per ? ['piel', 'pelo', 'camisa'] : ['base', 'dos']).forEach(function (z) { v[z] = leer(m[z].map(function (p) { return [m.cx + p[0], m.cy + p[1]]; })); if (v[z] && !foto.fijo[E.fig + z]) c[z] = hiloParecido(v[z], z); });
    if (!per && v.base && v.dos && !foto.fijo.manchas) E.manchas = c.base === c.dos || dista(lab(v.base), lab(v.dos)) < 16 ? 'uno' : 'dos';
    pintarFoto(); pintarOpciones(); mostrar();
  }
  function textoGuia() { guia.textContent = E.fig === 'persona' ? 'Mueve la foto hasta que la cara llene el óvalo.' : 'Mueve la foto hasta que la cabeza llene el círculo.'; }
  document.getElementById('am-archivo').addEventListener('change', function () {
    var f = this.files && this.files[0], yo = this; if (!f) return; var u = URL.createObjectURL(f), im = new Image();
    im.onload = function () { URL.revokeObjectURL(u); yo.value = '';
      var k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); // copia liviana
      foto = { im: c, x: 250, y: 250, z: 1, fijo: {} }; zoom.value = 100; raiz.querySelector('.am').classList.add('am-con-foto');
      ['am-lado-foto', 'am-rot', 'am-acomoda'].forEach(function (i) { document.getElementById(i).hidden = false; }); document.querySelector('#am-subir span').textContent = 'Cambiar la foto'; textoGuia(); coloresDeFoto();
      if (innerWidth < 900) raiz.scrollIntoView({ block: 'start' }); };
    im.onerror = function () { URL.revokeObjectURL(u); yo.value = ''; document.getElementById('am-privado').textContent = 'No pudimos abrir esa foto. Prueba con otra en formato JPG o PNG.'; };
    im.src = u;
  });
  zoom.addEventListener('input', function () { if (!foto) return; var z = zoom.value / 100, r = z / foto.z; foto.x = 250 + (foto.x - 250) * r; foto.y = 205 + (foto.y - 205) * r; foto.z = z; pintarFoto(); });
  zoom.addEventListener('change', coloresDeFoto);
  var ft = null;
  fc.addEventListener('pointerdown', function (e) { if (!foto) return; ft = { x: e.clientX, y: e.clientY, fx: foto.x, fy: foto.y, m: false }; try { fc.setPointerCapture(e.pointerId); } catch (x) {} });
  fc.addEventListener('pointermove', function (e) { if (!ft) return; var k = 500 / fc.clientWidth, dx = (e.clientX - ft.x) * k, dy = (e.clientY - ft.y) * k; if (Math.hypot(dx, dy) > 12) ft.m = true; if (ft.m) { foto.x = ft.fx + dx; foto.y = ft.fy + dy; pintarFoto(); } });
  fc.addEventListener('pointercancel', function () { ft = null; });
  fc.addEventListener('pointerup', function (e) { if (!ft) return; var m = ft.m; ft = null; if (m) { coloresDeFoto(); return; }
    var r = fc.getBoundingClientRect(), k = 500 / r.width; pintarFoto(true); var c = leer([[(e.clientX - r.left) * k, (e.clientY - r.top) * k]]); pintarFoto(); if (!c) return; // un toque: ese color para la parte escogida
    E.col[E.fig][E.zona] = hiloParecido(c, E.zona); foto.fijo[E.fig + E.zona] = true; pintarOpciones(); mostrar(); });
  fc.addEventListener('keydown', function (e) { var d = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]; if (!d || !foto) return; e.preventDefault(); foto.x += d[0]; foto.y += d[1]; coloresDeFoto(); });
  function iniciar() { if (empezo) return; empezo = true; mostrar(); }
  pintarOpciones(); mostrar();
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { if (en.some(function (x) { return x.isIntersecting; })) { io.disconnect(); iniciar(); } }, { rootMargin: '300px' });
    io.observe(raiz);
  } else iniciar();
})();
