/* «Tu amigurumi en 3D», la página que une «Arma tu muñeco» con el modo feria (MUESTRA, 25-dic-2026).
   El cliente empieza con su foto o lo arma a mano, para una persona, una mascota o una pareja; lo ve girar y lo pide.
   La foto NO sale del aparato: aquí mismo se leen sus colores y se buscan los hilos más parecidos. Nadie más la recibe.
   No hay 3D en vivo ni cuentas de tejido: son imágenes por capas (hornear.js) que aquí se tiñen con el color del hilo.
   La lista de muñecos y cabellos sale de lista.js (LRListaMunecos); al hornear una plantilla nueva aparece sola.
   Uso:  <div id="tu-amigurumi" data-base="img/" data-mini="mini/"></div>, lista.js y este archivo. */
(function () {
  'use strict';
  var raiz = document.getElementById('tu-amigurumi'), LISTA = window.LRListaMunecos;
  if (!raiz || !LISTA) return;
  var V = '?v=1', BASE = raiz.dataset.base || '/img/tu-amigurumi/', MINI = raiz.dataset.mini || BASE + 'mini/';
  var HILOS = [ // hilo de macramé Miratex (el que usamos para tejer los personalizados)
    ['blanco', '#FBFAF6'], ['piel claro', '#F3D2B8'], ['beige rosado', '#E6C3B4'], ['camel', '#C1915E'], ['café claro', '#A9774F'], ['café caramelo', '#9B5E2E'], ['café', '#6F4A33'],
    ['gris claro', '#C9C9CC'], ['negro', '#232023'], ['amarillo', '#F5D130'], ['amarillo mostaza', '#C99A1E'], ['naranja', '#F08A24'], ['naranja caramelo', '#D9822B'],
    ['rojo', '#D32F2F'], ['rojo carmín', '#B0172E'], ['vino rojizo', '#8E2433'], ['rosa', '#F28FB5'], ['rosa fuerte', '#E8478B'], ['fucsia oscuro', '#B0236E'], ['rosa antiguo', '#C98A8F'],
    ['lila', '#B9A6E3'], ['celeste claro', '#BFE0F5'], ['azul pálido', '#C9DDF2'], ['turquesa azulado', '#1FA3B0'], ['azul índigo', '#33357A'],
    ['verde lima', '#A7D13A'], ['verde limón', '#B9D532'], ['verde oscuro', '#1F5A33']
  ];
  var HEX = {}; HILOS.forEach(function (h) { HEX[h[0]] = h[1]; });
  var ANIMALES = { perro: ['Perrito', 'blanco', 'café'], gato: ['Gatito', 'gris claro', 'negro'], oso: ['Osito', 'café claro', 'café'], conejo: ['Conejito', 'blanco', 'rosa'] };
  var MANCHAS = [['uno', 'Un color', 'un color'], ['dos', 'Orejas y cola de otro color', 'orejas y cola de otro color'], ['manchas', 'Con manchas', 'con manchas']];
  var MUN = {}; LISTA.munecos.forEach(function (m) { MUN[m.id] = m; });
  function figura(clase, muneco) {
    var f = { clase: clase, animal: LISTA.animales[0], manchas: 'manchas', muneco: muneco, tam: '15', tamA: '15', col: {}, fijo: {}, x: 250, y: 250, z: 1 }; ponMuneco(f, muneco); return f;
  }
  function ponMuneco(f, id) { // cada muñeco llega con su cabello y su tamaño, salvo lo que la persona ya escogió
    var m = MUN[id]; f.muneco = id; if (!f.fijo.peinado || !sirve(m, f.peinado)) { f.peinado = m.pelo; f.fijo.peinado = false; } if (!f.fijo.pelo) f.pelo = m.colorPelo;
    if (m.tam.map(String).indexOf(f.tam) < 0) f.tam = String(m.tam.length > 1 ? 15 : m.tam[0]);
  }
  function sirve(m, c) { return !!LISTA.cabellos[c] && LISTA.cabellos[c].en.indexOf(m.capa) >= 0 && m.sin.indexOf(c) < 0; }
  var otro = LISTA.munecos[1] ? LISTA.munecos[1].id : LISTA.munecos[0].id;
  var E = { quien: 'persona', modo: '', act: 0, figs: [figura('persona', LISTA.munecos[0].id), figura('persona', otro)] }, foto = null; // foto: copia liviana, solo en memoria
  function F() { return E.figs[E.act]; }
  function visibles() { return E.quien === 'pareja' ? E.figs : [E.figs[0]]; }
  function modelo(f) { return f.clase === 'persona' ? f.muneco : f.animal; }
  function zonasDe(f) { // [clave, nombre, hilo de inicio]
    if (f.clase === 'mascota') { var a = ANIMALES[f.animal], z = [['base', 'Color principal', a[1]]]; return f.manchas === 'uno' ? z : z.concat([['dos', 'Segundo color', a[2]]]); }
    var zs = MUN[f.muneco].zonas; return [zs[0], ['pelo', 'Cabello', 'café']].concat(zs.slice(1));
  }
  function color(f, z) { // nombre del hilo de una zona
    if (z === 'pelo') return f.pelo; var c = (f.col[modelo(f)] || {})[z]; if (c) return c;
    if (f.clase === 'mascota') return ANIMALES[f.animal][z === 'dos' ? 2 : 1];
    return MUN[f.muneco].zonas.filter(function (x) { return x[0] === z; })[0][2];
  }
  function pinta(f, z, hilo) { if (z === 'pelo') f.pelo = hilo; else (f.col[modelo(f)] = f.col[modelo(f)] || {})[z] = hilo; }
  function clave(f, z) { return z === 'pelo' ? 'pelo' : modelo(f) + '|' + z; } // para no pisar con la foto lo que la persona escogió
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
  css.textContent += '.am-lienzo.am-par{aspect-ratio:38/25;width:min(100%,94vh,700px)}@media(max-width:899px){.am-lienzo.am-par{width:min(100%,55vh)}}.am-con-foto .am-par{width:100%}.am-con-par .am-lado-m{flex:1.52 1 0!important}' +
    '.am-cartas{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}.am-carta{border:2px solid var(--rosa-suave,#FBE4EF);background:#fff;color:inherit;border-radius:16px;padding:6px 4px 8px;font:inherit;font-size:.88rem;line-height:1.2;cursor:pointer;text-align:center}.am-carta img{display:block;width:72px;height:72px;margin:0 auto 4px;object-fit:contain}' +
    '.am-carta[aria-pressed="true"]{border-color:var(--rosa-principal,#E74E96);background:var(--rosa-suave,#FBE4EF);font-weight:700}.am-carta:focus-visible,.am-sw:focus-visible,.am-entrada:focus-visible,.am-entrada:focus-within{outline:3px solid #2b2228;outline-offset:2px}' +
    '.am-entradas{display:grid;grid-template-columns:1fr 1fr;gap:10px}.am-entrada{position:relative;border:2px solid var(--rosa-suave,#FBE4EF);background:#fff;color:inherit;border-radius:18px;padding:14px 12px;font:inherit;text-align:left;cursor:pointer;min-height:76px}.am-entrada b{display:block;font-size:1.05rem}.am-entrada span{font-size:.88rem;color:#6d5f67}' +
    '.am-entrada input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}.am-entrada.am-si{border-color:var(--rosa-principal,#E74E96);background:var(--rosa-suave,#FBE4EF)}.am-der h3{font-size:1.02rem;margin:18px 0 8px}.am-der>div:first-child h3{margin-top:0}.am-der .am-op h3:first-child{margin-top:18px}.am-aviso[hidden]{display:none}';
  document.head.appendChild(css);

  raiz.innerHTML = '<div class="am"><div class="am-vista"><div class="am-dos"><div class="am-lado-foto" id="am-lado-foto" hidden><p class="am-rot">Tu foto</p><canvas class="am-foto" id="am-foto" width="500" height="500" tabindex="0" role="img" aria-label="Tu foto. Arrástrala para acomodarla."></canvas></div><div class="am-lado-m"><p class="am-rot" id="am-rot">Un ejemplo</p><canvas class="am-lienzo" id="am-lienzo" role="img" tabindex="0" aria-label="Tu muñeco"></canvas>' +
    '<div class="am-carga" id="am-carga">Preparando tu muñeco…</div></div></div>' +
    '<div class="am-acomoda" id="am-acomoda" hidden><p id="am-guia"></p><label>Acercar <input type="range" id="am-zoom" min="100" max="500" value="100"></label></div>' +
    '<div class="am-ctrl"><button type="button" class="am-sec" id="am-girar">Girar</button><button type="button" class="am-sec" id="am-frente">De frente</button><button type="button" class="am-sec" id="am-lado">De lado</button><button type="button" class="am-sec" id="am-atras">Por detrás</button></div></div>' +
    '<div class="am-der"><div id="am-quien"></div><div><h3>2. ¿Cómo empezamos?</h3><div class="am-entradas"><label class="am-entrada" id="am-con-foto"><b>Con mi foto</b><span id="am-foto-txt">Sacamos los colores de tu foto</span><input type="file" accept="image/*" id="am-archivo"></label><button type="button" class="am-entrada" id="am-yo"><b>Armarlo yo</b><span>Escoges cada parte a tu gusto</span></button></div>' +
    '<p class="am-aviso" id="am-privado">Tu foto se queda en tu celular o computador: solo la usamos aquí para escoger los colores. No la guardamos ni se la enviamos a nadie.</p></div><div class="am-op" id="am-op"></div></div></div>';
  var op = document.getElementById('am-op'), quien = document.getElementById('am-quien'), der = raiz.querySelector('.am-der');

  function chips(id, lista, val) {
    return '<div class="am-chips" role="group">' + lista.map(function (x) { return '<button type="button" class="am-chip" data-' + id + '="' + x[0] + '" aria-pressed="' + (x[0] === val) + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>';
  }
  function cartas(id, lista, val) {
    return '<div class="am-cartas" role="group">' + lista.map(function (x) { return '<button type="button" class="am-carta" data-' + id + '="' + x[0] + '" aria-pressed="' + (x[0] === val) + '"><img src="' + MINI + x[2] + '.webp" alt="" width="72" height="72" loading="lazy">' + esc(x[1]) + '</button>'; }).join('') + '</div>';
  }
  function pintarOpciones() {
    quien.innerHTML = '<h3>1. ¿A quién quieres tejer?</h3>' + chips('quien', [['persona', 'Una persona'], ['mascota', 'Una mascota'], ['pareja', 'Una pareja']], E.quien);
    document.getElementById('am-con-foto').classList.toggle('am-si', E.modo === 'foto'); var yo = document.getElementById('am-yo'); yo.classList.toggle('am-si', E.modo === 'yo'); yo.setAttribute('aria-pressed', E.modo === 'yo');
    document.getElementById('am-foto-txt').textContent = foto ? 'Tocar para cambiar la foto' : 'Sacamos los colores de tu foto';
    document.getElementById('am-privado').hidden = E.modo === 'yo';
    var rot = document.getElementById('am-rot'); rot.textContent = foto ? 'Así quedaría' : E.modo ? 'Tu diseño' : 'Un ejemplo';
    if (!E.modo) { op.innerHTML = ''; return; } // primero escoge cómo empezar
    var f = F(), per = f.clase === 'persona', n = 3, h = '', m = MUN[f.muneco], par = E.quien === 'pareja';
    if (par) h += '<h3>' + n++ + '. ¿Cuál estás armando?</h3>' + chips('act', [['0', 'Muñeco 1'], ['1', 'Muñeco 2']], String(E.act)) + '<div style="height:8px"></div>' + chips('clase', [['persona', 'Es una persona'], ['mascota', 'Es una mascota']], f.clase);
    if (per) {
      h += '<h3>' + n++ + '. Escoge el muñeco</h3>' + cartas('muneco', LISTA.munecos.map(function (x) { return [x.id, x.t, 'p-' + x.id]; }), f.muneco);
      h += '<h3>' + n++ + '. Escoge el cabello</h3>' + cartas('pelo', Object.keys(LISTA.cabellos).filter(function (c) { return sirve(m, c); }).map(function (c) { return [c, LISTA.cabellos[c].t, 'c-' + c]; }), f.peinado);
    } else h += '<h3>' + n++ + '. ¿Qué mascota es?</h3>' + chips('animal', LISTA.animales.map(function (a) { return [a, ANIMALES[a][0]]; }), f.animal) + '<h3>' + n++ + '. ¿Cómo es?</h3>' + chips('manchas', MANCHAS, f.manchas);
    var zs = zonasDe(f); if (!zs.some(function (z) { return z[0] === f.zona; })) f.zona = zs[0][0];
    var zAct = zs.filter(function (z) { return z[0] === f.zona; })[0], act = color(f, f.zona);
    h += '<h3>' + n++ + '. Elige los colores</h3><p class="am-zona">' + (foto && (!par || f.puesta) ? 'Los escogimos de tu foto. Para cambiar uno, toca la parte y después toca la foto o un hilo.' : 'Toca la parte y después su color.') + '</p><div class="am-chips" role="group">' + zs.map(function (z) {
      return '<button type="button" class="am-chip" data-parte="' + esc(z[0]) + '" aria-pressed="' + (z[0] === f.zona) + '"><span class="am-pto" style="background:' + HEX[color(f, z[0])] + '"></span>' + esc(z[1]) + '</button>';
    }).join('') + '</div><div class="am-zona" style="margin-top:10px"><p>' + esc(zAct[1]) + ': <b>' + esc(act) + '</b></p><div class="am-sws" role="radiogroup" aria-label="' + esc(zAct[1]) + '">' +
      HILOS.map(function (hh) { return '<button type="button" class="am-sw" role="radio" data-hilo="' + esc(hh[0]) + '" aria-checked="' + (hh[0] === act) + '" aria-label="' + esc(hh[0]) + '" title="' + esc(hh[0]) + '" style="background:' + hh[1] + '"></button>'; }).join('') + '</div></div>';
    var tams = per ? m.tam.map(String) : ['13', '15', '20'];
    h += '<h3>' + n++ + '. Tamaño</h3>' + (tams.length > 1 ? chips('tam', tams.map(function (t) { return [t, t + ' cm']; }), tamDe(f)) : '<p class="am-zona">Este diseño mide unos <b>' + tams[0] + ' cm</b>.</p>');
    h += '<a class="am-boton am-quiero" id="am-usar" target="_blank" rel="noopener" href="' + esc(enlace()) + '">' + (par ? 'Quiero esta pareja' : 'Quiero este') + '</a>' +
      '<p class="am-aviso"><b>¿Es alguien especial?</b> Envíanos su foto por WhatsApp y te confirmamos el diseño y el precio.</p>' +
      '<p class="am-aviso">Es una imagen de referencia: tu muñeco se teje a mano y puede variar un poco. Antes de despacharlo te enviamos una foto para que lo apruebes.</p>';
    op.innerHTML = h;
  }
  function tamDe(f) { return f.clase === 'persona' ? f.tam : f.tamA; }
  // ---------- el pedido: el código abre el mismo diseño en el diseñador privado de Lana Rosa (no lleva el patrón) ----------
  function dice(f) {
    var m = MUN[f.muneco], zs = zonasDe(f), per = f.clase === 'persona', cols = zs.map(function (z) { return z[1].toLowerCase() + ': ' + color(f, z[0]); }).join(', '), cod = ['LR3D 1', 'figura=' + (per ? 'persona' : f.animal)];
    cod = cod.concat(per ? ['cabello=' + f.peinado, 'ropa=' + f.muneco] : ['colores=' + f.manchas], ['tam=' + tamDe(f)], zs.map(function (z) { return z[0] + '=' + color(f, z[0]); }));
    return { que: (per ? m.t + ', cabello ' + LISTA.cabellos[f.peinado].t.toLowerCase() : ANIMALES[f.animal][0] + ', ' + MANCHAS.filter(function (x) { return x[0] === f.manchas; })[0][2]) + ', ' + tamDe(f) + ' cm', colores: cols, codigo: '[' + cod.join(' · ') + ']' };
  }
  function lineas() {
    var v = visibles().map(dice); if (v.length === 1) return ['Diseño armado en «Tu amigurumi en 3D»: ' + v[0].que + '. Colores: ' + v[0].colores + '.', 'Código de diseño: ' + v[0].codigo];
    return v.reduce(function (a, d, i) { return a.concat('Muñeco ' + (i + 1) + ' de «Tu amigurumi en 3D»: ' + d.que + '. Colores: ' + d.colores + '.', 'Código de diseño ' + (i + 1) + ': ' + d.codigo); }, []);
  }
  function enlace() { return 'https://wa.me/573205072801?text=' + encodeURIComponent('Hola, Lana Rosa 💕 Quiero cotizar ' + (E.quien === 'pareja' ? 'esta pareja de amigurumis' : 'este amigurumi') + '.\n' + lineas().join('\n') + (foto ? '\nTe envío la foto por aquí.' : '')); }
  function llenarFormulario() { // en Personaliza llena el formulario; en otra página abre WhatsApp
    var desc = document.getElementById('descripcion'), col = document.getElementById('colores'), form = document.getElementById('pide-el-tuyo'); if (!desc || !form) return false;
    var previo = (desc.value || '').split('\n').filter(function (l) { return l.indexOf('«Tu amigurumi en 3D»') < 0 && l.indexOf('[LR3D') < 0; }).join('\n').trim();
    desc.value = (previo ? previo + '\n' : '') + lineas().join('\n'); if (col) col.value = visibles().map(function (f) { return dice(f).colores; }).join(' / ').slice(0, 160);
    form.scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(function () { desc.focus({ preventScroll: true }); }, 600); return true;
  }
  der.addEventListener('click', function (ev) {
    if (ev.target.closest('#am-usar')) { if (llenarFormulario()) ev.preventDefault(); return; }
    var b = ev.target.closest('button'); if (!b) return; var d = b.dataset, f = F(), k = ['quien', 'act', 'clase', 'muneco', 'pelo', 'animal', 'manchas', 'tam', 'parte', 'hilo'].filter(function (x) { return d[x]; })[0], relee = false;
    if (b.id === 'am-yo') { E.modo = 'yo'; quitarFoto(); }
    else if (k === 'quien') { E.quien = d.quien; E.act = 0; if (d.quien !== 'pareja') E.figs[0].clase = d.quien; else if (E.figs[0].clase !== 'persona') E.figs[1].clase = 'persona'; relee = true; }
    else if (k === 'act') { E.act = +d.act; relee = true; }
    else if (k === 'clase') { f.clase = d.clase; relee = true; }
    else if (k === 'muneco') { ponMuneco(f, d.muneco); relee = true; }
    else if (k === 'pelo') { f.peinado = d.pelo; f.fijo.peinado = true; }
    else if (k === 'animal') { f.animal = d.animal; relee = true; }
    else if (k === 'manchas') { f.manchas = d.manchas; f.fijo.manchas = true; }
    else if (k === 'tam') f[f.clase === 'persona' ? 'tam' : 'tamA'] = d.tam;
    else if (k === 'parte') { f.zona = d.parte; pintarOpciones(); enfocar(k, d[k]); return; }
    else if (k === 'hilo') { pinta(f, f.zona, d.hilo); f.fijo[clave(f, f.zona)] = true; }
    else return;
    if (relee && foto) { zoom.value = F().z * 100; textoGuia(); visibles().forEach(coloresDe); pintarFoto(); }
    pintarOpciones(); mostrar(); if (k) enfocar(k, d[k]);
  });
  function enfocar(k, v) { var x = [].filter.call(der.querySelectorAll('[data-' + k + ']'), function (e) { return e.dataset[k] === v; })[0]; if (x) x.focus({ preventScroll: true }); } // al repintar no se pierde el lugar con teclado

  // ---------- el muñeco: 36 lados en 4 hojas; la hoja h trae los lados h, h+4, h+8… ----------
  var LADO = 500, N = 36, HOJAS = 4, PAR = 760, lienzo = document.getElementById('am-lienzo'), carga = document.getElementById('am-carga'), cx = lienzo.getContext('2d');
  var tmp = document.createElement('canvas'), tx = tmp.getContext('2d', { willReadFrequently: true }), giros = {}, lado = 0, empezo = false, girando = false, aviso = 0;
  tmp.width = tmp.height = LADO;
  function partes(f) { // capas que se piden: el muñeco y, si es persona, su cabello. z: cuántas hojas de datos trae cada una
    if (f.clase === 'mascota') return [{ k: f.animal, z: 1 }];
    var m = MUN[f.muneco]; return [{ k: m.id, z: Math.ceil((m.zonas.length + 1) / 3) }, { k: m.capa + f.peinado, z: 1 }];
  }
  function imagen(src) { return new Promise(function (ok, mal) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = mal; i.src = BASE + src + V; }); }
  function giro(p) { // pide primero la hoja 0 (nueve lados) y después las demás, para que se vea rápido
    var k = p.k; if (giros[k]) return giros[k]; var g = giros[k] = { hojas: [] };
    function hoja(h) {
      var pide = [imagen(k + '-luz' + h + '.webp')]; for (var s = 0; s < p.z; s++) pide.push(imagen(k + '-z' + s + h + '.webp'));
      return Promise.all(pide).then(function (x) { g.hojas[h] = x; dibujar(); });
    }
    hoja(0).then(function () { return hoja(2); }).then(function () { return Promise.all([hoja(1), hoja(3)]); })
      .catch(function () { if (!g.hojas[0]) { delete giros[k]; carga.textContent = 'No pudimos cargar la imagen. Revisa tu conexión y vuelve a tocar el muñeco; también puedes pedirlo así.'; carga.hidden = false; } });
    return g;
  }
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  var CURVA = []; for (var q = 0; q < 256; q++) CURVA[q] = Math.min(1.06, Math.pow(q / 172, 1.15)); // 172: la luz media del hilo gris con que se dibujó
  function recorte(im, x, y) { tx.clearRect(0, 0, LADO, LADO); tx.drawImage(im, x, y, LADO, LADO, 0, 0, LADO, LADO); return tx.getImageData(0, 0, LADO, LADO); }
  function tenir(L, i, t, r, g, b, brillo) { // tiñe un punto: t = cuánto es hilo; r, g, b = color de hilo ya pesado
    var r0 = L[i], rub = Math.max(0, r0 - L[i + 1] - 14) * t, c = [r, g, b]; // cachetes: donde el hilo gris salió rosado
    for (var n = 0; n < 3; n++) { var v = L[i + n]; L[i + n] = v * (1 - t) + c[n] * CURVA[rub ? r0 : v] * (rub && n ? 1 - Math.min(0.42, rub * (n === 1 ? 0.011 : 0.007)) : 1) + t * Math.max(0, v - 115) * (brillo || 0.3) * (1 - c[n] / 255); } // el último término: brillo del hilo oscuro
  }
  function componer(f, l) {
    var ps = partes(f), h = l % HOJAS, j = (l - h) / HOJAS, x = j % 3 * LADO, y = Math.floor(j / 3) * LADO, hs = ps.map(function (p) { return giros[p.k].hojas[h]; });
    var base = hs[0].map(function (im) { return recorte(im, x, y); }), luz = base[0], L = luz.data, D = base.slice(1).map(function (d) { return d.data; });
    var C = f.clase === 'mascota' ? [color(f, 'base'), color(f, f.manchas === 'uno' ? 'base' : 'dos'), color(f, f.manchas === 'manchas' ? 'dos' : 'base')] : MUN[f.muneco].zonas.map(function (z) { return color(f, z[0]); });
    C = C.map(function (c) { return rgb(HEX[c]); }); var n = C.length, i, z;
    for (i = 0; i < L.length; i += 4) {
      if (!L[i + 3]) continue; var t = 0, r = 0, g = 0, b = 0;
      for (z = 0; z < n; z++) { var w = D[z / 3 | 0][i + z % 3]; if (w) { w /= 255; t += w; r += w * C[z][0]; g += w * C[z][1]; b += w * C[z][2]; } }
      if (t < 0.02) continue; if (t > 1) { r /= t; g /= t; b /= t; t = 1; } 
      tenir(L, i, t, r, g, b);
    }
    if (hs[1]) { // el cabello va encima donde queda más adelante; si no, lo tapan la ropa o los brazos
      var P = recorte(hs[1][0], x, y).data, Q = recorte(hs[1][1], x, y).data, B = D[n / 3 | 0], cb = n % 3, H = rgb(HEX[f.pelo]);
      for (i = 0; i < P.length; i += 4) {
        var a = P[i + 3] / 255; if (!a || (B[i + cb] && L[i + 3] > 128 && Q[i + 1] > B[i + cb] + 4)) continue;
        var s = Q[i] / 255 / a; if (s > 1) s = 1; if (s > 0.02) tenir(P, i, s, H[0] * s, H[1] * s, H[2] * s, 0.12); // menos brillo que la ropa: si no, el negro y el café se ven más claros
        var o = L[i + 3] / 255 * (1 - a), T = a + o; for (z = 0; z < 3; z++) L[i + z] = (P[i + z] * a + L[i + z] * o) / T; L[i + 3] = T * 255;
      }
    }
    return luz;
  }
  function cuadro(f, l) { // guarda los lados ya teñidos mientras no cambie el diseño: la segunda vuelta es suave también en un celular lento
    var k = JSON.stringify([partes(f), f.manchas, zonasDe(f).map(function (z) { return color(f, z[0]); })]); if (!f.lados || f.lados.k !== k) f.lados = { k: k };
    var c = f.lados[l]; if (!c) { c = f.lados[l] = document.createElement('canvas'); c.width = c.height = LADO; c.getContext('2d').putImageData(componer(f, l), 0, 0); } return c;
  }
  function dibujar() {
    var vs = visibles(), par = vs.length > 1, todas = [].concat.apply([], vs.map(partes)), hay = function (h) { return todas.every(function (p) { return giros[p.k] && giros[p.k].hojas[h]; }); };
    if (!hay(0)) return;
    var l = lado; for (var d = 0; d < 4 && !hay(l % HOJAS); d++) l = (lado + (d % 2 ? -1 : 1) * Math.ceil((d + 1) / 2) + N) % N; // el lado más cercano que ya llegó
    if (!hay(l % HOJAS)) l = Math.round(lado / HOJAS) * HOJAS % N;
    if (!par) { if (lienzo.width !== LADO) { lienzo.width = LADO; lienzo.height = LADO; } cx.clearRect(0, 0, LADO, LADO); cx.drawImage(cuadro(vs[0], l), 0, 0); }
    else {
      if (lienzo.width !== PAR) { lienzo.width = PAR; lienzo.height = LADO; } cx.clearRect(0, 0, PAR, LADO); var mayor = Math.max(+tamDe(vs[0]), +tamDe(vs[1]));
      vs.forEach(function (f, i) { var e = Math.max(0.62, tamDe(f) / mayor), w = LADO * e; cx.drawImage(cuadro(f, l), (i ? 505 : 255) - w / 2, PISO - PISO * e, w, w); }); // los dos pisan la misma línea
    }
    lienzo.classList.toggle('am-par', par); raiz.querySelector('.am').classList.toggle('am-con-par', par); carga.hidden = true;
  }
  var PISO = 462;
  function pedir() { if (!aviso) aviso = requestAnimationFrame(function () { aviso = 0; dibujar(); }); }
  function mover(n) { lado = ((lado + n) % N + N) % N; pedir(); }
  function mostrar() {
    lienzo.setAttribute('aria-label', 'Tu muñeco: ' + visibles().map(function (f) { var d = dice(f); return d.que + '. ' + d.colores; }).join('. Y ') + '. Gíralo con las flechas.');
    if (!empezo) return; var listo = [].concat.apply([], visibles().map(partes)).map(giro).every(function (g) { return g.hojas[0]; });
    if (listo) dibujar(); else { carga.textContent = 'Preparando tu muñeco…'; carga.hidden = false; }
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
  var MIRA = { persona: { cx: 250, cy: 205, rx: 82, ry: 108, piel: [[-38, 30], [38, 30], [0, 12]], ropa: [[-45, 190], [0, 200], [45, 190]] },
    mascota: { cx: 250, cy: 205, rx: 108, ry: 108, base: [[0, 165], [-25, 175], [25, 175]], dos: [[-108, 0], [108, 0], [-100, 30], [100, 30]] } };
  function lab(h) { var c = (typeof h === 'string' ? rgb(h) : h).map(function (v) { v /= 255; return v > 0.04045 ? Math.pow((v + 0.055) / 1.055, 2.4) : v / 12.92; });
    var f = [0.4124 * c[0] + 0.3576 * c[1] + 0.1805 * c[2], 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], 0.0193 * c[0] + 0.1192 * c[1] + 0.9505 * c[2]].map(function (v, i) { v /= [0.9505, 1, 1.089][i]; return v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116; });
    return [116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])]; }
  function dista(a, b) { return Math.hypot((a[0] - b[0]) * 0.75, a[1] - b[1], a[2] - b[2]); }
  function hiloParecido(c, z) { var a = lab(c), l = NATURAL[z] || HILOS.map(function (h) { return h[0]; }); return l.slice().sort(function (m, n) { return dista(a, lab(HEX[m])) - dista(a, lab(HEX[n])); })[0]; }
  function pintarFoto(limpia, de) {
    if (!foto) return; var f = de || F(), k = 500 / Math.min(foto.width, foto.height) * f.z, w = foto.width * k, h = foto.height * k;
    f.x = Math.min(w / 2, Math.max(500 - w / 2, f.x)); f.y = Math.min(h / 2, Math.max(500 - h / 2, f.y));
    fx.clearRect(0, 0, 500, 500); fx.drawImage(foto, f.x - w / 2, f.y - h / 2, w, h); if (limpia) return;
    var m = MIRA[f.clase]; fx.lineWidth = 7; fx.strokeStyle = 'rgba(0,0,0,.35)'; fx.setLineDash([]); fx.beginPath(); fx.ellipse(m.cx, m.cy, m.rx, m.ry, 0, 0, 7); fx.stroke();
    fx.lineWidth = 4; fx.strokeStyle = '#fff'; fx.setLineDash([16, 10]); fx.stroke();
  }
  function leer(pts) { // color del medio de varios cuadritos: un brillo o una sombra no lo dañan
    var a = [[], [], []]; pts.forEach(function (p) { var d = fx.getImageData(Math.max(0, Math.min(488, p[0] - 6)), Math.max(0, Math.min(488, p[1] - 6)), 12, 12).data; for (var i = 0; i < d.length; i += 4) if (d[i + 3] > 200) for (var c = 0; c < 3; c++) a[c].push(d[i + c]); });
    return a[0].length ? a.map(function (v) { v.sort(function (x, y) { return x - y; }); return v[v.length >> 1]; }) : null;
  }
  // El cabello no se lee en un punto: arriba de la frente están el brillo, la frente y el fondo. Se mira toda la franja alrededor del óvalo,
  // se quita lo que se parece a la piel o al fondo y se toma el tono de base, que es el oscuro, no el del brillo.
  function leerPelo(m, piel) {
    var im = fx.getImageData(0, 0, 500, 500).data, P = [], tono = function (x, y) { var i = (Math.round(y) * 500 + Math.round(x)) * 4; return im[i + 3] > 200 ? [im[i], im[i + 1], im[i + 2]] : null; };
    for (var a = 170; a <= 370; a += 4) for (var k = 1.06; k <= 1.3; k += 0.03) { // de una sien a la otra, pasando por arriba
      var x = m.cx + m.rx * k * Math.cos(a * Math.PI / 180), y = m.cy + m.ry * k * Math.sin(a * Math.PI / 180), c = x >= 0 && x < 500 && y >= 0 && y < 500 && tono(x, y); if (c) P.push({ c: c, l: lab(c) });
    }
    if (!P.length) return null;
    var fondo = [[14, 14], [486, 14], [14, 90], [486, 90]].map(function (p) { return leer([p]); }).filter(Boolean).map(lab), pl = piel && lab(piel), quita = function (l, f) { var q = l.filter(function (p) { return !f(p); }); return q.length > l.length * 0.15 ? q : l; };
    var Q = quita(P, function (p) { return pl && dista(p.l, pl) < 13; }); Q = quita(Q, function (p) { return fondo.some(function (f) { return dista(p.l, f) < 9; }); });
    Q.sort(function (u, v) { return u.l[0] - v.l[0]; }); Q = Q.slice(Math.floor(Q.length * 0.1), Math.max(1, Math.ceil(Q.length * 0.55)));
    return [0, 1, 2].map(function (i) { var v = Q.map(function (p) { return p.c[i]; }).sort(function (u, w) { return u - w; }); return v[v.length >> 1]; });
  }
  function ropaDe(f) { var zs = MUN[f.muneco].zonas, a = zs.filter(function (z) { return /^(abrigo|chaqueta)/i.test(z[1]); })[0]; return (a || zs[1])[0]; } // la prenda que más se ve
  function coloresDe(f) {
    if (!foto || (E.quien === 'pareja' && !f.puesta)) return; // en una pareja se espera a que acomode cada cara: antes, el óvalo cae en el fondo
    pintarFoto(true, f); var per = f.clase === 'persona', m = MIRA[f.clase], v = {};
    (per ? ['piel', 'pelo', 'ropa'] : ['base', 'dos']).forEach(function (z) { v[z] = z === 'pelo' ? leerPelo(m, v.piel) : leer(m[z].map(function (p) { return [m.cx + p[0], m.cy + p[1]]; })); var zz = z === 'ropa' ? ropaDe(f) : z; if (v[z] && !f.fijo[clave(f, zz)]) pinta(f, zz, hiloParecido(v[z], z)); });
    if (!per && v.base && v.dos && !f.fijo.manchas) f.manchas = color(f, 'base') === color(f, 'dos') || dista(lab(v.base), lab(v.dos)) < 16 ? 'uno' : 'dos';
  }
  function coloresDeFoto(ev) { if (!foto) return; if (ev) F().puesta = true; coloresDe(F()); pintarFoto(); pintarOpciones(); mostrar(); }
  function textoGuia() { var q = E.quien === 'pareja' ? ' del muñeco ' + (E.act + 1) : ''; guia.textContent = F().clase === 'persona' ? 'Mueve la foto hasta que la cara' + q + ' llene el óvalo.' : 'Mueve la foto hasta que la cabeza' + q + ' llene el círculo.'; }
  function verFoto(si) { raiz.querySelector('.am').classList.toggle('am-con-foto', si); ['am-lado-foto', 'am-acomoda'].forEach(function (i) { document.getElementById(i).hidden = !si; }); }
  function quitarFoto() { if (!foto) return; foto = null; fx.clearRect(0, 0, 500, 500); verFoto(false); } // «Armarlo yo» conserva los colores ya escogidos y suelta la foto
  document.getElementById('am-archivo').addEventListener('change', function () {
    var a = this.files && this.files[0], yo = this; if (!a) return; var u = URL.createObjectURL(a), im = new Image(), pv = document.getElementById('am-privado');
    im.onload = function () { URL.revokeObjectURL(u); yo.value = '';
      var k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); // copia liviana
      foto = c; E.modo = 'foto'; E.act = 0; E.figs.forEach(function (f, i) { f.x = E.quien === 'pareja' ? 250 + (i ? -0.2 : 0.2) * 500 * c.width / Math.min(c.width, c.height) : 250; f.y = 250; f.z = 1; f.puesta = false; Object.keys(f.fijo).forEach(function (q) { if (q !== 'peinado') delete f.fijo[q]; }); }); zoom.value = 100; verFoto(true); textoGuia(); coloresDeFoto();
      if (innerWidth < 900) raiz.scrollIntoView({ block: 'start' }); };
    im.onerror = function () { URL.revokeObjectURL(u); yo.value = ''; pv.hidden = false; pv.textContent = 'No pudimos abrir esa foto. Prueba con otra en formato JPG o PNG.'; };
    im.src = u;
  });
  zoom.addEventListener('input', function () { if (!foto) return; var f = F(), z = zoom.value / 100, r = z / f.z; f.x = 250 + (f.x - 250) * r; f.y = 205 + (f.y - 205) * r; f.z = z; pintarFoto(); });
  zoom.addEventListener('change', coloresDeFoto);
  var ft = null;
  fc.addEventListener('pointerdown', function (e) { if (!foto) return; ft = { x: e.clientX, y: e.clientY, fx: F().x, fy: F().y, m: false }; try { fc.setPointerCapture(e.pointerId); } catch (x) {} });
  fc.addEventListener('pointermove', function (e) { if (!ft) return; var k = 500 / fc.clientWidth, dx = (e.clientX - ft.x) * k, dy = (e.clientY - ft.y) * k; if (Math.hypot(dx, dy) > 12) ft.m = true; if (ft.m) { F().x = ft.fx + dx; F().y = ft.fy + dy; pintarFoto(); } });
  fc.addEventListener('pointercancel', function () { ft = null; });
  fc.addEventListener('pointerup', function (e) { if (!ft) return; var m = ft.m, f = F(); ft = null; if (m) { coloresDeFoto(e); return; }
    var r = fc.getBoundingClientRect(), k = 500 / r.width; pintarFoto(true); var c = leer([[(e.clientX - r.left) * k, (e.clientY - r.top) * k]]); pintarFoto(); if (!c) return; // un toque: ese color para la parte escogida
    pinta(f, f.zona, hiloParecido(c, f.zona)); f.fijo[clave(f, f.zona)] = true; pintarOpciones(); mostrar(); });
  fc.addEventListener('keydown', function (e) { var d = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]; if (!d || !foto) return; e.preventDefault(); F().x += d[0]; F().y += d[1]; coloresDeFoto(e); });
  function iniciar() { if (empezo) return; empezo = true; mostrar(); }
  pintarOpciones(); mostrar();
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { if (en.some(function (x) { return x.isIntersecting; })) { io.disconnect(); iniciar(); } }, { rootMargin: '300px' });
    io.observe(raiz);
  } else iniciar();
})();
