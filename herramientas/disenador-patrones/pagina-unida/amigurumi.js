/* «Tu amigurumi en 3D»: el juego de vestir (28-dic-2026). La persona escoge mujer, hombre, pareja o mascota y arma su muñeco desde el cuerpo base:
   piel, cabello, ropa, zapatos y colores, en 13, 15 o 20 cm. Lo ve girar y lo pide por WhatsApp con la imagen de cómo quedaría.
   La foto NO sale del aparato por sí sola: aquí mismo se leen los colores y la ropa. Solo se comparte si la persona toca el botón de enviarla.
   No hay 3D en vivo ni cuentas de tejido: son imágenes por capas (hornear-vestir.js) que aquí se tiñen con el color del hilo. Todos los tamaños
   están dibujados a la misma escala: al cambiar de tamaño crece o se achica el muñeco y el punto queda igual.
   Lo que se puede escoger sale de lista.js (LRListaVestir).
   Uso:  <div id="tu-amigurumi" data-base="img/" data-mini="mini/"></div>, lista.js y este archivo. */
(function () {
  'use strict';
  var raiz = document.getElementById('tu-amigurumi'), LISTA = window.LRListaVestir;
  if (!raiz || !LISTA) return;
  var V = '?v=7', BASE = raiz.dataset.base || '/img/tu-amigurumi/', MINI = raiz.dataset.mini || BASE + 'mini/';
  var HILOS = [ // hilo de macramé Miratex (el que usamos para tejer los personalizados)
    ['blanco', '#FBFAF6'], ['piel claro', '#F3D2B8'], ['beige rosado', '#E6C3B4'], ['camel', '#C1915E'], ['café claro', '#A9774F'], ['café caramelo', '#9B5E2E'], ['café', '#6F4A33'],
    ['gris claro', '#C9C9CC'], ['negro', '#232023'], ['amarillo', '#F5D130'], ['amarillo mostaza', '#C99A1E'], ['naranja', '#F08A24'], ['naranja caramelo', '#D9822B'],
    ['rojo', '#D32F2F'], ['rojo carmín', '#B0172E'], ['vino rojizo', '#8E2433'], ['rosa', '#F28FB5'], ['rosa fuerte', '#E8478B'], ['fucsia oscuro', '#B0236E'], ['rosa antiguo', '#C98A8F'],
    ['lila', '#B9A6E3'], ['celeste claro', '#BFE0F5'], ['azul pálido', '#C9DDF2'], ['turquesa azulado', '#1FA3B0'], ['azul índigo', '#33357A'],
    ['verde lima', '#A7D13A'], ['verde limón', '#B9D532'], ['verde oscuro', '#1F5A33']
  ];
  var HEX = {}; HILOS.forEach(function (h) { HEX[h[0]] = h[1]; }); // el orden de HILOS va en la referencia del diseño (LRV1): los nuevos se suman al final. Igual a LRCuerpo.HILOS
  var ANIMALES = { perro: 'Perrito', gato: 'Gatito', conejo: 'Conejito', oso: 'Osito' }, PIELES = ['piel claro', 'beige rosado', 'camel', 'café claro', 'café caramelo', 'café'];
  var PARTIDA = { m: { piel: 'piel claro', pelo: 'café', arriba: 'rosa fuerte', abajo: 'azul índigo', zapatos: 'blanco' }, h: { piel: 'piel claro', pelo: 'café', arriba: 'turquesa azulado', abajo: 'azul índigo', zapatos: 'blanco' } };
  var TAMS = LISTA.tam.map(String);
  function figura(clase) { return { clase: clase, tam: '15', barba: false, esp: 'perro', dis: {}, pelo: { m: 'melena', h: 'clasico' }, arriba: { m: '0', h: '0' }, abajo: { m: '0', h: '0' }, col: {}, fijo: {}, parte: 'piel', x: 250, y: 250, z: 1, o: 1 }; }
  var E = { quien: 'mujer', modo: '', act: 0, figs: [figura('m'), figura('h')] }, foto = null; // foto: copia liviana, solo en memoria
  function F() { return E.figs[E.act]; }
  function visibles() { return E.quien === 'pareja' ? E.figs : [E.figs[0]]; }
  function per(f) { return f.clase !== 'a'; }
  function nombre(l, k) { var x = l.filter(function (q) { return q[0] === k; })[0]; return x ? x[1] : ''; }
  function diseno(f) { var l = LISTA.mascotas[f.esp], k = f.dis[f.esp]; return l.filter(function (d) { return d[0] === k; })[0] || l[0]; } // [clave, nombre, hilo principal, segundo hilo, cuántos colores, alto del cuadro]
  function partes(f) { // [clave, nombre, ¿tiene color?]
    if (!per(f)) return [['dis', 'Mascota', false], ['base', diseno(f)[4] > 1 ? 'Color principal' : 'Color', true]].concat(diseno(f)[4] > 1 ? [['dos', 'Segundo color', true]] : [], [['tam', 'Tamaño', false]]);
    var g = f.clase; return [['piel', 'Piel', true], ['pelo', 'Cabello', true], ['arriba', g === 'h' ? 'Camisa' : 'Blusa', f.arriba[g] !== '0'], ['abajo', g === 'h' ? 'Pantalón' : 'Falda o pantalón', f.abajo[g] !== '0'], ['zapatos', 'Zapatos', true], ['tam', 'Tamaño', false]];
  }
  function zonas(f) { return partes(f).filter(function (z) { return z[2]; }).map(function (z) { return z[0]; }); }
  function claveCol(f, z) { return per(f) ? z : f.esp + '-' + diseno(f)[0] + '-' + z; }
  function color(f, z) { return f.col[claveCol(f, z)] || (per(f) ? PARTIDA[f.clase][z] : diseno(f)[z === 'dos' ? 3 : 2]); }
  function pinta(f, z, hilo) { f.col[claveCol(f, z)] = hilo; }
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
    '@media(min-width:900px){.am-vista{position:sticky;top:16px}}@media(max-width:899px){.am-pide .am-vista{position:relative}}' + // con el pedido abierto, el muñeco no tapa los pasos
    
    '.am-dos{display:flex}.am-dos>div{flex:1 1 0;min-width:0;position:relative}.am-dos>div[hidden],.am-rot[hidden],.am-acomoda[hidden]{display:none}.am-rot{margin:0;text-align:center;font-weight:700;padding:8px 4px 4px;font-size:.95rem}' +
    '.am-foto{display:block;width:calc(100% - 12px);aspect-ratio:1;margin:0 0 0 12px;border-radius:14px;background:#fff;touch-action:none;cursor:grab}.am-foto:focus-visible{outline:3px solid #2b2228;outline-offset:2px}.am-con-foto .am-lienzo{width:100%}' +
    '.am-acomoda{padding:6px 14px 0;font-size:.9rem;text-align:center}.am-acomoda p{margin:0 0 4px}.am-acomoda label{display:flex;gap:10px;align-items:center;justify-content:center}.am-ajustes{display:grid;grid-template-columns:1fr 1fr;gap:4px 16px;max-width:520px;margin:0 auto}.am-ajustes label{display:block!important;font-size:.88rem}.am-acomoda input{width:100%;min-height:32px;accent-color:var(--rosa-boton,#C2185B)}' +
    '.am-subir{position:relative;cursor:pointer;display:block;text-align:center}.am-subir input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}.am-subir:focus-within{outline:3px solid #2b2228;outline-offset:2px}.am-sube .am-aviso{margin:8px 0 18px}';
  css.textContent += '.am-lienzo.am-par{aspect-ratio:38/25;width:min(100%,94vh,700px)}@media(max-width:899px){.am-lienzo.am-par{width:min(100%,55vh)}}.am-con-foto .am-par{width:100%}.am-con-par .am-lado-m{flex:1.52 1 0!important}' +
    '.am-cartas{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}.am-carta{border:2px solid var(--rosa-suave,#FBE4EF);background:#fff;color:inherit;border-radius:16px;padding:6px 4px 8px;font:inherit;font-size:.88rem;line-height:1.2;cursor:pointer;text-align:center}.am-carta img{display:block;width:72px;height:72px;margin:0 auto 4px;object-fit:contain}' +
    '.am-carta[aria-pressed="true"]{border-color:var(--rosa-principal,#E74E96);background:var(--rosa-suave,#FBE4EF);font-weight:700}.am-carta:focus-visible,.am-sw:focus-visible,.am-entrada:focus-visible,.am-entrada:focus-within{outline:3px solid #2b2228;outline-offset:2px}' +
    '.am-entradas{display:grid;grid-template-columns:1fr 1fr;gap:10px}.am-entrada{position:relative;border:2px solid var(--rosa-suave,#FBE4EF);background:#fff;color:inherit;border-radius:18px;padding:14px 12px;font:inherit;text-align:left;cursor:pointer;min-height:76px}.am-entrada b{display:block;font-size:1.05rem}.am-entrada span{font-size:.88rem;color:#6d5f67}' +
    '.am-entrada input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}.am-entrada.am-si{border-color:var(--rosa-principal,#E74E96);background:var(--rosa-suave,#FBE4EF)}.am-der h3{font-size:1.02rem;margin:18px 0 8px}.am-der>div:first-child h3{margin-top:0}.am-der .am-op h3:first-child{margin-top:18px}.am-aviso[hidden]{display:none}';
  css.textContent += '.am-lienzo{aspect-ratio:26/25!important}.am-lienzo.am-par{aspect-ratio:43/25!important}.am-carta img{width:84px;height:84px}.am-cartas{grid-template-columns:repeat(auto-fill,minmax(104px,1fr))}' +
    '.am-tab{display:grid;grid-template-rows:42px auto;justify-items:center;align-items:center;gap:3px;border:2px solid var(--rosa-suave,#FBE4EF);background:#fff;color:inherit;border-radius:16px;padding:6px 3px;width:100%;min-height:72px;font:inherit;font-size:.86rem;line-height:1.12;cursor:pointer;text-align:center;align-content:start}.am-tab[aria-selected="true"]{border-color:var(--rosa-principal,#E74E96);background:var(--rosa-suave,#FBE4EF);font-weight:700;box-shadow:0 3px 10px #C2185B33}.am-tab:focus-visible,.am-flecha:focus-visible{outline:3px solid #2b2228;outline-offset:2px}' +
    '.am-ico{position:relative;display:grid;place-items:center;width:42px;height:42px}.am-ico img{width:42px;height:42px;object-fit:contain}.am-ico svg{width:34px;height:34px}.am-ico i{display:block;width:32px;height:32px;border-radius:50%;border:2px solid #0002}.am-ico img+i{position:absolute;right:-5px;bottom:-1px;width:15px;height:15px;border:2px solid #fff;box-shadow:0 0 0 1px #0003}.am-ico b{font-size:1.25rem;line-height:1}.am-ico b small{display:block;font-size:.68rem;font-weight:400}' +
    '.am-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0}.am-partes[hidden],.am-elige[hidden]{display:none}.am-partes .am-tabs{position:static;margin:0;display:contents}.am-partes .am-tab{position:absolute;width:92px;z-index:1}' +
    '.am-elige{display:flex;align-items:center;justify-content:center;gap:10px;padding:10px 8px 0}.am-elige p{margin:0;flex:0 1 250px;text-align:center;line-height:1.2;font-weight:700}.am-elige p small{display:block;font-weight:400;font-size:.84rem;color:#6d5f67}.am-flecha{width:44px;height:44px;flex:none;border-radius:50%;border:0;background:var(--rosa-boton,#C2185B);color:var(--sobre-principal,#fff);cursor:pointer;display:grid;place-items:center;padding:0}.am-flecha svg{width:20px;height:20px}' +
    '@media(max-width:899px){.am-partes .am-tab{width:62px;font-size:.75rem;min-height:66px;grid-template-rows:38px auto;padding:4px 1px;border-radius:14px}.am-partes .am-ico{width:38px;height:38px}.am-partes .am-ico img{width:38px;height:38px}.am-elige{padding:6px 4px 0}.am-solo .am-lado-m{min-height:252px}.am-panel .am-cartas{grid-template-columns:repeat(auto-fill,minmax(88px,1fr))}.am-panel .am-carta{font-size:.82rem}.am-panel .am-carta img{width:68px;height:68px}}' +
    '.am-panel{border:2px solid var(--rosa-suave,#FBE4EF);border-radius:18px;padding:12px}.am-panel h4{margin:0 0 8px;font-size:.98rem}.am-panel h4:not(:first-child){margin-top:16px}.am-pareja{display:grid;gap:10px}.am-pareja p{margin:0 0 6px;font-weight:700}' +
    '.am-vimos{background:var(--rosa-suave,#FBE4EF);border-radius:14px;padding:10px 14px;margin:14px 0 0;font-size:.95rem}' +
    '.am-pedido{border:2px solid var(--rosa-principal,#E74E96);border-radius:20px;padding:16px;margin-top:16px}.am-pedido:focus{outline:none}.am-pedido[hidden]{display:none}.am-pedido h3{margin:0 0 8px!important}.am-fotos{display:flex;gap:10px;margin:10px 0}.am-fotos img{width:50%;max-height:260px;object-fit:contain;border-radius:14px;background:#fff;border:1px solid var(--rosa-suave,#FBE4EF)}.am-pedido ol{padding-left:22px;margin:10px 0}.am-pedido li{margin:0 0 14px}.am-pedido .am-chips{margin-top:8px}.am-msj{white-space:pre-wrap;background:#F6F6F7;border-radius:14px;padding:12px;font:inherit;font-size:.92rem;margin:8px 0;overflow-wrap:anywhere}.am-pedido label{display:flex;gap:8px;align-items:center;min-height:44px}.am-pedido input{width:22px;height:22px;accent-color:var(--rosa-boton,#C2185B)}';
  css.textContent += '.am-rosina{display:flex;align-items:center;gap:10px;margin:0 0 12px}.am-rosina img{flex:none;width:72px;height:72px;object-fit:contain}.am-rosina p{position:relative;margin:0;background:var(--rosa-suave,#FBE4EF);border-radius:16px;padding:10px 14px;font-size:.95rem;line-height:1.4}.am-rosina p:before{content:"";position:absolute;left:-8px;top:50%;margin-top:-8px;border:8px solid transparent;border-left:0;border-right-color:var(--rosa-suave,#FBE4EF)}';
  css.textContent += '.am-publica{border:2px solid var(--rosa-suave,#FBE4EF);border-radius:14px;padding:10px 14px;margin:10px 0}.am-publica summary{cursor:pointer;font-weight:700;min-height:32px}.am-publica p{font-size:.92rem;margin:8px 0}.am-pedido .am-publica input{flex:none}';
  css.textContent += '.am-publica ul{margin:8px 0;padding-left:20px;font-size:.92rem}.am-permiso details{margin:0 0 18px}.am-permiso{border:0;border-radius:24px;padding:0;width:min(600px,calc(100vw - 24px));max-height:min(88vh,88dvh);color:inherit;overflow:auto}.am-permiso::backdrop{background:#2b222880}.am-permiso>div{padding:20px 20px 0}.am-permiso h3{margin:0 0 8px!important;font-size:1.15rem;line-height:1.25}.am-permiso p{margin:0 0 10px;font-size:.95rem}.am-permiso a{color:var(--rosa-boton,#C2185B)}.am-permiso label{display:flex;gap:12px;align-items:flex-start;background:var(--rosa-suave,#FBE4EF);border-radius:14px;padding:12px;margin:0 0 18px;font-weight:700;cursor:pointer}.am-permiso input{flex:none;width:24px;height:24px;margin:0;accent-color:var(--rosa-boton,#C2185B)}.am-permiso fieldset{border:2px solid var(--rosa-suave,#FBE4EF);border-radius:14px;padding:4px 14px 10px;margin:0 0 18px;display:flex;flex-wrap:wrap;gap:8px}.am-permiso legend{font-weight:700;padding:0 6px}.am-permiso fieldset label{margin:0;padding:10px 18px;align-items:center;min-height:44px}.am-permiso .am-fin{position:sticky;bottom:0;background:#fff;display:flex;flex-wrap:wrap;gap:10px;padding:12px 20px 16px;border-top:2px solid var(--rosa-suave,#FBE4EF)}.am-permiso .am-boton{flex:1 1 auto;margin:0}.am-permiso .am-boton:disabled{background:#8a7f85;cursor:not-allowed}';
  document.head.appendChild(css);

  raiz.innerHTML = '<div class="am"><div class="am-vista"><div class="am-elige" id="am-elige" hidden></div><div class="am-dos"><div class="am-lado-foto" id="am-lado-foto" hidden><p class="am-rot">Tu foto</p><canvas class="am-foto" id="am-foto" width="500" height="500" tabindex="0" role="img" aria-label="Tu foto. Arrástrala para acomodarla."></canvas></div><div class="am-lado-m"><p class="am-rot" id="am-rot">Un ejemplo</p><canvas class="am-lienzo" id="am-lienzo" role="img" tabindex="0" aria-label="Tu muñeco"></canvas>' +
    '<div class="am-partes" id="am-partes" hidden></div><div class="am-carga" id="am-carga">Preparando tu muñeco…</div></div></div>' +
    '<div class="am-acomoda" id="am-acomoda" hidden><p id="am-guia"></p><div class="am-ajustes"><label>Acercar la foto <input type="range" id="am-zoom" min="100" max="900" value="100"></label><label><span id="am-oval-t">Tamaño del óvalo</span> <input type="range" id="am-oval" min="45" max="175" value="100"></label></div></div>' +
    '<div class="am-ctrl"><button type="button" class="am-sec" id="am-girar">Girar</button><button type="button" class="am-sec" id="am-frente">De frente</button><button type="button" class="am-sec" id="am-lado">De lado</button><button type="button" class="am-sec" id="am-atras">Por detrás</button></div></div>' +
    '<div class="am-der"><div id="am-quien"></div><div><h3>2. ¿Cómo empezamos?</h3><div class="am-entradas"><label class="am-entrada" id="am-con-foto"><b>Con mi foto</b><span id="am-foto-txt">Buscamos los colores y la ropa</span><input type="file" accept="image/*" id="am-archivo"></label><button type="button" class="am-entrada" id="am-yo"><b>Armarlo yo</b><span>Lo vistes a tu gusto</span></button></div>' +
    '<p class="am-aviso" id="am-privado">Mientras diseñas, tu foto se queda en tu celular o computador: esta página no la guarda. Solo nos llega si tú nos la envías por WhatsApp.</p></div><div class="am-op" id="am-op"></div><div class="am-pedido" id="am-pedido" hidden tabindex="-1"></div></div></div>';
  var VERSION_PERMISO = '29-dic-2026, segunda', PERMISO = null, PUBLICA = ''; // PUBLICA: si deja publicar el amigurumi terminado (si, no o sin contestar). PERMISO: lo que la persona autorizó para la foto que está puesta
  var op = document.getElementById('am-op'), quien = document.getElementById('am-quien'), der = raiz.querySelector('.am-der'), ped = document.getElementById('am-pedido');

  function chips(id, lista, val, extra) {
    return '<div class="am-chips" role="group">' + lista.map(function (x) { return '<button type="button" class="am-chip" data-' + id + '="' + x[0] + '"' + (extra || '') + ' aria-pressed="' + (x[0] === val) + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>';
  }
  function cartas(id, lista, val) {
    return '<div class="am-cartas" role="group">' + lista.map(function (x) { return '<button type="button" class="am-carta" data-' + id + '="' + x[0] + '" aria-pressed="' + (x[0] === val) + '"><img src="' + MINI + x[2] + '.webp" alt="" width="84" height="84" loading="lazy">' + esc(x[1]) + '</button>'; }).join('') + '</div>';
  }
  function muestras_(f, z, titulo) { // los hilos para pintar una parte; en la piel solo van los tonos de piel
    var act = color(f, z), l = z === 'piel' ? HILOS.filter(function (h) { return PIELES.indexOf(h[0]) >= 0; }) : HILOS;
    return '<h4>' + esc(titulo) + ': ' + esc(act) + '</h4><div class="am-sws" role="radiogroup" aria-label="' + esc(titulo) + '">' + l.map(function (h) { return '<button type="button" class="am-sw" role="radio" data-hilo="' + esc(h[0]) + '" aria-checked="' + (h[0] === act) + '" aria-label="' + esc(h[0]) + '" title="' + esc(h[0]) + '" style="background:' + h[1] + '"></button>'; }).join('') + '</div>';
  }
  var ZAPATO = 'M4 9c0-2 1-4 3-4h5c1.500 0 2 1 2.500 3 .8 3.200 2.500 4.500 6 5.500 4 1.200 7.500 2.500 7.500 6v2.500c0 1.500-1 2-2 2H6c-1.500 0-2-.8-2-2z';
  function icono(f, z) { // dibujo de cada parte, con lo que lleva puesto y su color
    var g = f.clase, img = function (n) { return '<img src="' + MINI + n + '.webp" alt="" width="42" height="42">'; }, gota = function () { return '<i style="background:' + HEX[color(f, z)] + '"></i>'; };
    if (z === 'tam') return '<b>' + f.tam + '<small>cm</small></b>'; if (z === 'dis') return img(f.esp + '-' + diseno(f)[0]);
    if (z === 'pelo') return img('p' + g + '-' + f.pelo[g]) + gota(); if (z === 'arriba' || z === 'abajo') return f[z][g] === '0' ? img('a' + g + '-0') : img((z === 'arriba' ? 'a' : 'b') + g + '-' + f[z][g]) + gota();
    if (z === 'zapatos') return '<svg viewBox="0 0 32 28" aria-hidden="true"><path d="' + ZAPATO + '" fill="' + HEX[color(f, z)] + '" stroke="#6d5f67" stroke-width="1.500" stroke-linejoin="round"/><path d="M4 21h24" stroke="#6d5f67" stroke-width="1.500"/></svg>';
    return gota();
  }
  function botones(f, lados) { // las partes, todas a la vista: a los lados del muñeco o en cuadrícula
    var ps = partes(f), mitad = Math.ceil(ps.length / 2);
    return '<div class="am-tabs" role="tablist" aria-label="Partes del muñeco">' + ps.map(function (z, i) { var izq = i < mitad, n = izq ? mitad : ps.length - mitad, k = izq ? i : i - mitad;
      return '<button type="button" class="am-tab" role="tab" data-parte="' + z[0] + '" aria-selected="' + (z[0] === f.parte) + '"' + (lados ? ' style="' + (izq ? 'left' : 'right') + ':6px;top:' + (n > 1 ? 'calc(6px + (100% - 100px) * ' + k / (n - 1) * (n === 2 ? 0.5 : 1) + ')' : '30%') + '"' : '') + '><span class="am-ico">' + icono(f, z[0]) + '</span>' + esc(z[1]) + '</button>'; }).join('') + '</div>';
  }
  function opciones(f) { // lo que recorren las flechas en la parte abierta: [qué cambia, lista, cuál está]
    var g = f.clase, p = f.parte; if (p === 'tam') return ['tam', TAMS.map(function (t) { return [t, t + ' cm']; }), f.tam]; if (p === 'dis') return ['dis', LISTA.mascotas[f.esp], diseno(f)[0]];
    if (p === 'pelo') return ['pelo', LISTA.pelos[g], f.pelo[g]]; if (p === 'arriba' || p === 'abajo') return [p, [['0', 'Sin prenda']].concat(LISTA[p][g]), f[p][g]];
    return ['hilo', (p === 'piel' ? PIELES : HILOS.map(function (h) { return h[0]; })).map(function (h) { return [h, h.charAt(0).toUpperCase() + h.slice(1)]; }), color(f, p)];
  }
  function flechas(f) {
    var o = opciones(f), i = o[1].map(function (x) { return x[0]; }).indexOf(o[2]), t = nombre(partes(f), f.parte), b = function (n, d, q) { return '<button type="button" class="am-flecha" data-mueve="' + n + '" aria-label="' + q + ': ' + esc(t.toLowerCase()) + '"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg></button>'; };
    return b(-1, 'M13 3 6 10l7 7', 'Anterior') + '<p aria-live="polite"><small>' + esc(t) + (E.quien === 'pareja' ? ' del muñeco ' + (E.act + 1) : '') + '</small>' + esc(i < 0 ? 'Escoge' : o[1][i][1]) + '</p>' + b(1, 'M7 3l7 7-7 7', 'Siguiente');
  }
  function panel(f) { // lo que se escoge en la parte que está abierta
    var g = f.clase, p = f.parte, h = '';
    if (p === 'tam') return '<h4>Tamaño</h4>' + chips('tam', TAMS.map(function (t) { return [t, t + ' cm']; }), f.tam);
    if (p === 'dis') return '<h4>Escoge la mascota</h4>' + chips('esp', Object.keys(ANIMALES).map(function (a) { return [a, ANIMALES[a]]; }), f.esp) + '<h4>Escoge su diseño</h4>' + cartas('dis', LISTA.mascotas[f.esp].map(function (d) { return [d[0], d[1], f.esp + '-' + d[0]]; }), diseno(f)[0]);
    if (!per(f)) return muestras_(f, p, p === 'dos' ? 'Segundo color' : 'Color principal');
    if (p === 'pelo') { h = '<h4>Escoge el cabello</h4>' + cartas('pelo', LISTA.pelos[g].map(function (x) { return [x[0], x[1], 'p' + g + '-' + x[0]]; }), f.pelo[g]) + muestras_(f, 'pelo', 'Color del cabello'); if (g === 'h') h += '<h4>Barba</h4>' + chips('barba', [['no', 'Sin barba'], ['si', 'Con barba y bigote']], f.barba ? 'si' : 'no'); return h; }
    if (p === 'arriba' || p === 'abajo') { var a = p === 'arriba', l = LISTA[p][g];
      h = '<h4>' + (a ? (g === 'h' ? 'Escoge la camisa' : 'Escoge la blusa') : g === 'h' ? 'Escoge el pantalón' : 'Escoge la falda o el pantalón') + '</h4>' + cartas(p, [['0', 'Sin prenda', 'a' + g + '-0']].concat(l.map(function (x) { return [x[0], x[1], (a ? 'a' : 'b') + g + '-' + x[0]]; })), f[p][g]);
      return f[p][g] === '0' ? h : h + muestras_(f, p, nombre(l, f[p][g])); }
    return muestras_(f, p, p === 'piel' ? 'Tono de piel' : 'Color de los zapatos');
  }
  // Rosina acompaña con frases fijas (no es el chat): un consejo según la parte que está abierta. Solo si la página trae sus dibujos (data-marca)
  var MARCA = raiz.dataset.marca || '', DICE = { piel: ['ovillo-sentada', 'Empecemos por el tono de piel.'], pelo: ['diadema', '¡El cabello le da mucha personalidad!'], arriba: ['bolso', 'Ahora la ropa. Escoge la prenda y su color.'], abajo: ['bolso', 'Combina esta prenda con la de arriba.'], zapatos: ['feliz', 'Un color de zapatos y queda completo.'], tam: ['idea', 'Mira la regla: así de alto quedaría.'], dis: ['ovillo-abrazo', '¿Cuál se parece más a tu mascota?'], base: ['ovillo-sentada', 'Escoge el color principal de su pelito.'], dos: ['ovillo-sentada', 'Este color va en los detalles.'] };
  function rosina(f, ayuda) { var d = DICE[f.parte]; return MARCA && d ? '<div class="am-rosina"><img src="' + MARCA + 'r-' + d[0] + '.webp" alt="Rosina" width="72" height="72"><p><b>' + d[1] + '</b> ' + ayuda + '</p></div>' : '<p class="am-aviso" style="margin:0 0 10px">' + ayuda + '</p>'; }
  var LOGO = null; if (MARCA) { LOGO = new Image(); LOGO.src = MARCA + 'logo.webp'; }
  function pintarOpciones() {
    ped.hidden = true; raiz.querySelector('.am').classList.remove('am-pide');
    quien.innerHTML = '<h3>1. ¿A quién quieres tejer?</h3>' + chips('quien', [['mujer', 'Una mujer'], ['hombre', 'Un hombre'], ['pareja', 'Una pareja'], ['mascota', 'Una mascota']], E.quien);
    document.getElementById('am-con-foto').classList.toggle('am-si', E.modo === 'foto'); var yo = document.getElementById('am-yo'); yo.classList.toggle('am-si', E.modo === 'yo'); yo.setAttribute('aria-pressed', E.modo === 'yo');
    document.getElementById('am-foto-txt').textContent = foto ? 'Tocar para cambiar la foto' : 'Buscamos los colores y la ropa';
    document.getElementById('am-privado').hidden = E.modo === 'yo';
    document.getElementById('am-rot').textContent = foto ? 'Así quedaría' : E.modo ? 'Tu diseño' : 'Un ejemplo';
    var pz = document.getElementById('am-partes'), el = document.getElementById('am-elige'), vista = raiz.querySelector('.am-vista'); if (!E.modo) { op.innerHTML = ''; return; } // primero escoge cómo empezar
    var f = F(), n = 3, h = '', par = E.quien === 'pareja', CL = [['m', 'Mujer'], ['h', 'Hombre'], ['a', 'Mascota']], tt = function (x) { return nombre(CL, x.clase).toLowerCase() + ', ' + x.tam + ' cm'; };
    if (par) h += '<h3>' + n++ + '. ¿Quiénes son?</h3><div class="am-pareja">' + E.figs.map(function (x, i) { return '<div><p>Muñeco ' + (i + 1) + '</p>' + chips('clase', CL, x.clase, ' data-cual="' + i + '"') + '</div>'; }).join('') + '</div><h3>' + n++ + '. ¿A cuál vas a vestir?</h3>' + chips('act', E.figs.map(function (x, i) { return [String(i), 'Muñeco ' + (i + 1) + ' (' + tt(x) + ')']; }), String(E.act));
    var ps = partes(f); if (!ps.some(function (z) { return z[0] === f.parte; })) f.parte = ps[0][0];
    if (f.vimos) h += '<p class="am-vimos" id="am-vimos">' + esc(f.vimos) + '</p>';
    var lados = !par && !foto; // un solo muñeco: las partes van a los lados, como en un videojuego
    h += '<h3>' + n++ + '. ' + (per(f) ? 'Viste tu muñeco' : 'Arma tu mascota') + '</h3>' + rosina(f, foto && (!par || f.puesta) ? 'Toca una parte y luego un hilo. También puedes tocar tu foto para tomar de ahí el color.' : lados ? 'Toca una parte al lado del muñeco y escoge aquí o con las flechas.' : 'Toca una parte y escoge aquí o con las flechas.') + (lados ? '' : botones(f, false)) + '<div class="am-panel" role="tabpanel">' + panel(f) + '</div>';
    pz.innerHTML = lados ? botones(f, true) : ''; pz.hidden = !lados; el.innerHTML = flechas(f); el.hidden = false; vista.classList.toggle('am-solo', lados); document.getElementById('am-rot').hidden = !foto;
    h += '<button type="button" class="am-boton am-quiero" id="am-usar" style="width:100%">' + (par ? 'Quiero esta pareja' : 'Quiero este') + '</button>' +
      '<p class="am-aviso">Es una imagen de referencia: tu muñeco se teje a mano y puede variar un poco. Antes de despacharlo te enviamos una foto para que lo apruebes.</p>';
    op.innerHTML = h;
  }

  // ---------- el pedido ----------
  function describe(f) { // título y renglones en palabras
    var g = f.clase; if (g === 'a') { var d = diseno(f); return { t: ANIMALES[f.esp] + ' de ' + f.tam + ' cm', l: [['Diseño', d[1].toLowerCase()], [d[4] > 1 ? 'Color principal' : 'Color', color(f, 'base')]].concat(d[4] > 1 ? [['Segundo color', color(f, 'dos')]] : []) }; }
    var l = [['Piel', color(f, 'piel')], ['Cabello', nombre(LISTA.pelos[g], f.pelo[g]).toLowerCase() + ', color ' + color(f, 'pelo')]]; if (g === 'h' && f.barba) l.push(['Barba y bigote', 'sí']);
    ['arriba', 'abajo'].forEach(function (p) { if (f[p][g] !== '0') l.push([nombre(LISTA[p][g], f[p][g]), color(f, p)]); }); if (f.arriba[g] === '0' && f.abajo[g] === '0') l.push(['Ropa', 'sin ropa por ahora']);
    return { t: (g === 'h' ? 'Hombre' : 'Mujer') + ' de ' + f.tam + ' cm', l: l.concat([['Zapatos', color(f, 'zapatos')]]) };
  }
  function referencia(f) { // abre el mismo diseño en el diseñador de Lana Rosa; no lleva el patrón
    var num = function (z) { return HILOS.map(function (h) { return h[0]; }).indexOf(color(f, z)); }, g = f.clase;
    return g === 'a' ? ['LRV1', f.esp + f.tam, diseno(f)[0], [num('base'), num('dos')].join('.')].join('-') : ['LRV1', g + f.tam, f.pelo[g], f.arriba[g], f.abajo[g], g === 'h' && f.barba ? 'barba' : '0', ['piel', 'pelo', 'arriba', 'abajo', 'zapatos'].map(num).join('.')].join('-');
  }
  function mensaje(conFoto) { // solo letras, asteriscos y guiones: los dibujitos y símbolos se dañan en algunos celulares
    var v = visibles(), par = v.length > 1;
    return 'Hola, Lana Rosa. Quiero cotizar ' + (par ? 'esta pareja de amigurumis' : 'este amigurumi') + ':\n\n' + v.map(function (f, i) { var d = describe(f); return '*' + (par ? (i + 1) + '. ' : '') + d.t + '*\n' + d.l.map(function (x) { return '- ' + x[0] + ': ' + x[1]; }).join('\n'); }).join('\n\n') +
      '\n\nEnseguida te envío la imagen de cómo quedaría' + (conFoto ? ' y mi foto de referencia' : '') + '.\n\n' + (conFoto && PERMISO ? constancia() + '\n\n' : '') + (PUBLICA ? '*Publicar fotos del amigurumi terminado*\n- ' + (PUBLICA === 'si' ? 'Sí, autorizo' : 'No autorizo') + ' (versión ' + VERSION_PERMISO + ')\n\n' : '') + (par ? 'Referencias' : 'Referencia') + ' del diseño:\n' + v.map(referencia).join('\n');
  }
  function constancia() { // la página no guarda nada: la constancia de lo que se autorizó viaja en el mensaje
    var d = PERMISO.cuando, dos = function (n) { return (n < 10 ? '0' : '') + n; };
    return '*Autorización de la foto*\n- Tratamiento de datos personales: aceptada\n- Niño, niña o adolescente en la foto: ' + (PERMISO.menor ? 'sí. Autoriza su padre, madre o representante legal' : 'no') + (CON_IA ? '\n- Uso de inteligencia artificial: ' + (PERMISO.ia ? 'aceptada' : 'no aceptada') : '') + '\n- Fecha: ' + dos(d.getDate()) + '/' + dos(d.getMonth() + 1) + '/' + d.getFullYear() + ', ' + dos(d.getHours()) + ':' + dos(d.getMinutes()) + '\n- Texto: versión ' + VERSION_PERMISO;
  }
  function enlace(conFoto) { return 'https://wa.me/573205072801?text=' + encodeURIComponent(mensaje(conFoto)); }
  function imagenPedido() { // la imagen de cómo quedaría: de frente y por detrás, o la pareja de frente
    var vs = visibles(), par = vs.length > 1, c = document.createElement('canvas'), x = c.getContext('2d'), alto = 760; c.width = 1200; c.height = 1000; x.fillStyle = '#fff'; x.fillRect(0, 0, 1200, 1000);
    var gr = x.createRadialGradient(600, 470, 80, 600, 470, 700); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#FBE4EF'); x.fillStyle = gr; x.fillRect(0, 0, 1200, 1000); x.imageSmoothingQuality = 'high';
    var t = document.createElement('canvas'), pone = function (l, cx, w) { var m = medidas(vs); t.width = m.w; t.height = m.h; escena(t.getContext('2d'), vs, l, m, false); 
      var sube = Math.min(m.piso, Math.max.apply(null, vs.map(function (f) { return f.tam * CM * (per(f) ? 1.12 : diseno(f)[5] * 1.05); })) + 14), sy = m.piso - sube, sh = m.h - sy, sw = Math.min(m.w, sh * w / alto), k = Math.min(w / sw, alto / sh); x.drawImage(t, (m.w - sw) / 2, sy, sw, sh, cx - sw * k / 2, 110 + (alto - sh * k), sw * k, sh * k); }; // se recorta el aire de arriba para que el muñeco se vea grande
    if (par) pone(ladoListo(0), 600, 1200); else { pone(ladoListo(0), 370, 740); pone(ladoListo(18), 880, 640); }
    x.fillStyle = '#2b2228'; x.textAlign = 'center'; x.font = '700 44px "Hanken Grotesk",system-ui,sans-serif'; x.fillText(vs.map(function (f) { return describe(f).t; }).join('  y  '), 600, 78);
    x.font = '400 27px "Hanken Grotesk",system-ui,sans-serif'; x.fillText(par ? (LOGO ? 'De frente' : 'Lana Rosa Crochet') : 'De frente y por detrás', 600, 926); if (LOGO && LOGO.naturalWidth) x.drawImage(LOGO, 1010, 884, 166, 98); // el logo, abajo a la derecha
    x.font = '400 22px "Hanken Grotesk",system-ui,sans-serif'; x.fillStyle = '#6d5f67'; x.fillText('Imagen de referencia: se teje a mano y puede variar un poco.', 600, 966); return c;
  }
  function archivo(c, n) { return new Promise(function (ok) { c.toBlob(function (b) { ok(new File([b], n, { type: 'image/jpeg' })); }, 'image/jpeg', 0.9); }); }
  var DESC = null; if (window.claude && window.claude.use) window.claude.use('downloads').then(function (d) { DESC = d; }, function () {});
  function guardar(a, avisa) { // guardar una imagen en el aparato
    if (DESC) { DESC.save({ filename: a.name, data: a }).then(function () { avisa('Imagen guardada. Ahora adjúntala en el chat.'); }, function (e) { avisa(e && e.code === 'declined' ? 'No se guardó la imagen.' : 'No se pudo guardar. Mantén el dedo sobre la imagen y escoge «Guardar».'); }); return; }
    var u = URL.createObjectURL(a), l = document.createElement('a'); l.href = u; l.download = a.name; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000); avisa('Imagen guardada. Ahora adjúntala en el chat.');
  }
  function abrirPedido() {
    var c = imagenPedido(), par = E.quien === 'pareja'; Promise.all([archivo(c, 'mi-amigurumi.jpg'), foto ? archivo(foto, 'foto-de-referencia.jpg') : null]).then(function (as) {
      var res = as[0], ref = as[1], con = !!ref, toca = matchMedia('(pointer:coarse)').matches, lista = function () { return con ? [res, ref] : [res]; }, puede = false; try { puede = toca && !!navigator.canShare && navigator.canShare({ files: [res] }); } catch (e) {}
      var copia = !toca && !!(navigator.clipboard && window.ClipboardItem);
      ped.innerHTML = (MARCA ? '<div class="am-rosina"><img src="' + MARCA + 'r-corazon-grande.webp" alt="Rosina" width="72" height="72"><p><b>¡Quedó hermoso!</b> Sigue estos dos pasos y nos llega tu pedido.</p></div>' : '') + '<h3>Tu pedido está listo</h3><div class="am-fotos"><img id="am-img-res" alt="Imagen de cómo quedaría tu ' + (par ? 'pareja' : 'muñeco') + '"><img id="am-img-ref" alt="Tu foto de referencia"' + (ref ? '' : ' hidden') + '></div>' +
        (ref ? '<label><input type="checkbox" id="am-incluye" checked> Enviar también mi foto de referencia</label>' : '') +
        // texto de Jennifer (29-dic-2026), opcional y sin nada marcado: la respuesta viaja en el mensaje
        '<details class="am-publica"><summary>Autorización opcional para publicar fotografías del producto terminado</summary><p>Autorizo libremente a Lana Rosa Crochet para fotografiar, reproducir y publicar imágenes del amigurumi elaborado a partir de mi solicitud, en su página web, redes sociales, portafolio, catálogo y demás medios de comunicación comercial de la marca.</p><p>Esta autorización se limita a la exhibición del producto terminado. No incluye la publicación de la fotografía original, nombres, datos personales ni información que permita identificar a la persona representada.</p><p>Cuando el amigurumi reproduzca características reconocibles de una persona real distinta del cliente, su publicación requerirá también la autorización de dicha persona o de su representante legal, cuando corresponda.</p><p>Esta autorización es voluntaria, gratuita e independiente de la compra. Su negativa no afecta la fabricación ni la entrega del pedido. Puedo solicitar su revocación para usos futuros.</p>' +
        '<label><input type="radio" name="am-publica" value="si"> Sí, autorizo la publicación del amigurumi terminado.</label><label><input type="radio" name="am-publica" value="no"> No autorizo su publicación.</label></details>' +
        '<ol><li><b>Envía el mensaje.</b> Se abre el chat de Lana Rosa con todo escrito.<div class="am-chips"><a class="am-boton" id="am-wa" target="_blank" rel="noopener">Abrir WhatsApp</a></div></li>' +
        '<li><b>Envía ' + (ref ? 'las imágenes' : 'la imagen') + '</b> en ese mismo chat. WhatsApp no deja adjuntarla' + (ref ? 's' : '') + ' solita' + (ref ? 's' : '') + '.<div class="am-chips">' + (puede ? '<button type="button" class="am-boton" id="am-comparte">Enviar ' + (ref ? 'imágenes' : 'imagen') + '</button>' : '') + (copia ? '<button type="button" class="am-boton" id="am-copia">Copiar imagen</button>' : '') + '<button type="button" class="am-sec" id="am-guarda">Guardar imagen</button></div><p class="am-aviso" id="am-dice" role="status"></p></li></ol>' +
        '<details><summary>Ver el mensaje</summary><div class="am-msj" id="am-msj"></div></details><p class="am-aviso">WhatsApp de Lana Rosa: 320 507 2801</p>';
      var $ = function (i) { return document.getElementById(i); }, dice = function (t) { $('am-dice').textContent = t; }, al = function () { $('am-wa').href = enlace(con); $('am-msj').textContent = mensaje(con); if (ref) $('am-img-ref').hidden = !con; };
      PUBLICA = ''; ped.querySelector('.am-publica').addEventListener('change', function (e) { PUBLICA = e.target.value; al(); });
      $('am-img-res').src = c.toDataURL('image/jpeg', 0.9); if (ref) { $('am-img-ref').src = foto.toDataURL('image/jpeg', 0.85); $('am-incluye').addEventListener('change', function () { con = this.checked; al(); }); } al();
      if (puede) $('am-comparte').addEventListener('click', function () { navigator.share({ files: lista() }).then(function () { dice('Listo. Si escogiste el chat de Lana Rosa, ya nos llegan las imágenes.'); }, function (e) { if (e && e.name === 'AbortError') return; dice('Aquí no se pueden enviar directo. Toca «Guardar imagen» y adjúntala en el chat.'); }); });
      if (copia) $('am-copia').addEventListener('click', function () { try { navigator.clipboard.write([new ClipboardItem({ 'image/png': new Promise(function (ok) { c.toBlob(ok, 'image/png'); }) })]).then(function () { dice('Imagen copiada. En el chat de WhatsApp pégala con Ctrl + V' + (con ? ' y después adjunta tu foto.' : '.')); }, function () { dice('No se pudo copiar. Toca «Guardar imagen» y adjúntala en el chat.'); }); } catch (e) { dice('No se pudo copiar. Toca «Guardar imagen» y adjúntala en el chat.'); } });
      $('am-guarda').addEventListener('click', function () { guardar(res, dice); });
      llenarFormulario(con); ped.hidden = false; raiz.querySelector('.am').classList.add('am-pide'); ped.focus({ preventScroll: true }); ped.scrollIntoView({ behavior: 'smooth', block: innerWidth < 900 ? 'start' : 'nearest' });
    });
  }
  function llenarFormulario(con) { // en Personaliza, además, deja escrito el diseño en el formulario
    var desc = document.getElementById('descripcion'), col = document.getElementById('colores'); if (!desc || !document.getElementById('pide-el-tuyo')) return;
    var ini = 'Diseño de «Tu amigurumi en 3D»', previo = (desc.value || '').split(ini)[0].trim(); desc.value = (previo ? previo + '\n\n' : '') + ini + '\n' + mensaje(con).split('\n\n').filter(function (x) { return /^\*|^Referencia/.test(x); }).join('\n').replace(/\*/g, ''); if (col) col.value = visibles().map(function (f) { return zonas(f).map(function (z) { return color(f, z); }).join(', '); }).join(' / ').slice(0, 160);
  }
  function llegaClase(f, c) { f.clase = c; f.vimos = ''; f.parte = c === 'a' ? 'dis' : 'piel'; }
  function tocar(ev) {
    if (ev.target.closest('#am-pedido')) return; if (ev.target.closest('#am-usar')) { abrirPedido(); return; }
    var b = ev.target.closest('button'); if (!b) return; var d = b.dataset, f = F(), va = d.mueve; if (va) { var o = opciones(f), m = o[1].length, u = o[1].map(function (x) { return x[0]; }).indexOf(o[2]); d = {}; d[o[0]] = o[1][u < 0 ? 0 : (u + +va + m) % m][0]; } var k = ['quien', 'act', 'clase', 'pelo', 'arriba', 'abajo', 'esp', 'dis', 'barba', 'tam', 'parte', 'hilo'].filter(function (x) { return d[x] !== undefined; })[0], relee = false, g = f.clase;
    if (b.id === 'am-yo') { E.modo = 'yo'; quitarFoto(); }
    else if (k === 'quien') { var c = { mujer: 'm', hombre: 'h', mascota: 'a' }[d.quien]; E.quien = d.quien; E.act = 0; if (c) { if (E.figs[0].clase !== c) llegaClase(E.figs[0], c); } else if (!E.escogio && E.figs[0].clase !== 'a' && E.figs[0].clase === E.figs[1].clase) llegaClase(E.figs[1], E.figs[0].clase === 'h' ? 'm' : 'h'); relee = true; } // la pareja empieza con mujer y hombre; después cada uno se cambia
    else if (k === 'act') { E.act = +d.act; relee = true; }
    else if (k === 'clase') { E.escogio = true; E.act = +d.cual; llegaClase(F(), d.clase); relee = true; }
    else if (k === 'barba') f.barba = d.barba === 'si';
    else if (k === 'pelo') { f.pelo[g] = d.pelo; f.fijo.peinado = true; }
    else if (k === 'arriba' || k === 'abajo') { f[k][g] = d[k]; f.fijo['p-' + k] = true; }
    else if (k === 'esp') { f.esp = d.esp; relee = true; }
    else if (k === 'dis') { f.dis[f.esp] = d.dis; relee = true; }
    else if (k === 'tam') f.tam = d.tam;
    else if (k === 'parte') { f.parte = d.parte; pintarOpciones(); enfocar(k, d[k]); asomar(); return; }
    else if (k === 'hilo') { pinta(f, f.parte, d.hilo); f.fijo[claveCol(f, f.parte)] = true; punto(f, null); }
    else return;
    if (relee && foto) { zoom.value = F().z * 100; oval.value = F().o * 100; textoGuia(); visibles().forEach(leerFoto); pintarFoto(); }
    pintarOpciones(); mostrar(); if (va) enfocar('mueve', va); else if (k) enfocar(k, d[k], d.cual);
  }
  der.addEventListener('click', tocar); raiz.querySelector('.am-vista').addEventListener('click', tocar);
  function asomar() { // en celular, al tocar una parte junto al muñeco, lo que se escoge sube hasta quedar debajo de él
    var p = op.querySelector('.am-panel'); if (innerWidth > 899 || !p) return; var v = raiz.querySelector('.am-vista').offsetHeight, t = p.getBoundingClientRect().top; if (t > innerHeight - 170 || t < v) scrollBy({ top: t - v - 10, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }
  function enfocar(k, v, cual) { var x = [].filter.call(raiz.querySelectorAll('[data-' + k + ']'), function (e) { return e.dataset[k] === v && (cual === undefined || e.dataset.cual === cual); })[0]; if (x) x.focus({ preventScroll: true }); } // al repintar no se pierde el lugar con teclado

  // ---------- el muñeco: 36 lados en 4 hojas; la hoja h trae los lados h, h+4, h+8… ----------
  var N = 36, HOJAS = 4, lienzo = document.getElementById('am-lienzo'), carga = document.getElementById('am-carga'), cx = lienzo.getContext('2d');
  var tmp = document.createElement('canvas'), tx = tmp.getContext('2d', { willReadFrequently: true }), giros = {}, lado = 0, empezo = false, girando = false, aviso = 0;
  function cuadroDe(f) { return Math.round(LISTA.px * f.tam / 20 * (per(f) ? 1 : diseno(f)[5])); } // lado del cuadro: la misma escala para todos
  function capas(f) { // capas que se piden y cuántas hojas de datos trae cada una
    if (!per(f)) return [{ k: f.esp + f.tam + '-' + diseno(f)[0], z: 1 }];
    var g = f.clase; return [{ k: g + f.tam + '-' + f.arriba[g] + '-' + f.abajo[g], z: 2 }].concat(g === 'h' && f.barba ? [{ k: 'b' + f.tam, z: 1 }] : [], [{ k: 'p' + g + f.tam + '-' + f.pelo[g], z: 1 }]);
  }
  var PAQ = {}, PEDIDOS = {}; window.LRCapa = function (k, hojas) { Object.keys(hojas).forEach(function (h) { PAQ[k + '-' + h] = hojas[h]; }); }; // paquetes de empacar.js: a trae la hoja 0 y b las otras tres
  function paquete(k, l) { var u = BASE + 'p/' + k + '-' + l + '.js' + V; return PEDIDOS[u] || (PEDIDOS[u] = new Promise(function (ok, mal) { var e = document.createElement('script'); e.onload = ok; e.onerror = function () { delete PEDIDOS[u]; mal(); }; e.src = u; document.head.appendChild(e); })); }
  function traer(p, n, h) { return paquete(p.k, h ? 'b' : 'a').then(function () { var c = p.k + '-' + n + h, i = new Image(); return new Promise(function (ok, mal) { i.onload = function () { delete PAQ[c]; ok(i); }; i.onerror = mal; i.src = 'data:image/webp;base64,' + PAQ[c]; }); }); }
  function giro(p) { // pide primero la hoja 0 (nueve lados) y después las demás, para que se vea rápido
    var k = p.k; if (giros[k]) return giros[k]; var g = giros[k] = { hojas: [] };
    function hoja(h) { var pide = [traer(p, 'luz', h)]; for (var s = 0; s < p.z; s++) pide.push(traer(p, 'z' + s, h)); return Promise.all(pide).then(function (x) { g.hojas[h] = x; dibujar(); }); }
    hoja(0).then(function () { return hoja(2); }).then(function () { return Promise.all([hoja(1), hoja(3)]); })
      .catch(function () { if (!g.hojas[0]) { delete giros[k]; carga.textContent = 'No pudimos cargar la imagen. Revisa tu conexión y vuelve a tocar lo que escogiste.'; carga.hidden = false; } });
    return g;
  }
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  var CURVA = []; for (var q = 0; q < 256; q++) CURVA[q] = Math.min(1.2, q / 180); // 180: el hilo gris con que se dibujó (#b4b4b4); sin brillo, la luz solo multiplica el color
  function recorte(im, x, y, L) { if (tmp.width !== L) tmp.width = tmp.height = L; else tx.clearRect(0, 0, L, L); tx.drawImage(im, x, y, L, L, 0, 0, L, L); return tx.getImageData(0, 0, L, L); }
  function hilo(h) { // color con que se ve tejido: los hilos muy oscuros suben un poco para que se distingan los puntos (igual que hilo3d.js)
    var c = rgb(h).map(function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }), s = 0.035 * Math.pow(1 - (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]), 6);
    return c.map(function (v) { v += s; return 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055); });
  }
  function tenir(L, i, t, r, g, b) { // tiñe un punto: t = cuánto es hilo; r, g, b = color de hilo ya pesado
    var r0 = L[i], rub = Math.max(0, r0 - L[i + 1] - 14) * t, c = [r, g, b]; // cachetes: donde el hilo gris salió rosado
    for (var n = 0; n < 3; n++) { var v = L[i + n]; L[i + n] = v * (1 - t) + c[n] * CURVA[rub ? Math.round(r0 - rub * 0.35) : v] * (rub && n ? 1 - Math.min(0.24, rub * (n === 1 ? 0.0065 : 0.004)) : 1); }
  }
  function componer(f, l) {
    var LD = cuadroDe(f), ps = capas(f), h = l % HOJAS, j = (l - h) / HOJAS, x = j % 3 * LD, y = Math.floor(j / 3) * LD, hs = ps.map(function (p) { return giros[p.k].hojas[h]; });
    var base = hs[0].map(function (im) { return recorte(im, x, y, LD); }), luz = base[0], L = luz.data, D = base.slice(1).map(function (d) { return d.data; });
    var C = (per(f) ? ['piel', 'arriba', 'abajo', 'zapatos'] : ['base'].concat(diseno(f)[4] > 1 ? ['dos'] : [])).map(function (z) { return hilo(HEX[color(f, z)]); }), n = C.length, i, z;
    for (i = 0; i < L.length; i += 4) {
      if (!L[i + 3]) continue; var t = 0, r = 0, g = 0, b = 0;
      for (z = 0; z < n; z++) { var w = D[z / 3 | 0][i + z % 3]; if (w) { w /= 255; t += w; r += w * C[z][0]; g += w * C[z][1]; b += w * C[z][2]; } }
      if (t < 0.02) continue; if (t > 1) { r /= t; g /= t; b /= t; t = 1; }
      tenir(L, i, t, r, g, b);
    }
    if (n < 4) return luz; var B = D[1], H = hilo(HEX[color(f, 'pelo')]);
    hs.slice(1).forEach(function (hc) { // la barba y el cabello van encima donde quedan más adelante; si no, los tapan la ropa o los brazos
      var P = recorte(hc[0], x, y, LD).data, Q = recorte(hc[1], x, y, LD).data;
      for (i = 0; i < P.length; i += 4) {
        var a = P[i + 3] / 255; if (!a || (B[i + 1] && L[i + 3] > 128 && Q[i + 1] > B[i + 1] + 4)) continue;
        var s = Math.min(1, Q[i] / 255 / a); if (s > 0.02) tenir(P, i, s, H[0] * s, H[1] * s, H[2] * s);
        var o = L[i + 3] / 255 * (1 - a), T = a + o; for (z = 0; z < 3; z++) L[i + z] = (P[i + z] * a + L[i + z] * o) / T; L[i + 3] = T * 255; if (Q[i + 1] && a > 0.5) B[i + 1] = Q[i + 1];
      }
    });
    return luz;
  }
  function cuadro(f, l) { // guarda los lados ya teñidos mientras no cambie el diseño: la segunda vuelta es suave también en un celular lento
    var k = JSON.stringify([capas(f), zonas(f).map(function (z) { return color(f, z); })]); if (!f.lados || f.lados.k !== k) f.lados = { k: k };
    var c = f.lados[l]; if (!c) { c = f.lados[l] = document.createElement('canvas'); c.width = c.height = cuadroDe(f); c.getContext('2d').putImageData(componer(f, l), 0, 0); } return c;
  }
  // El lienzo mide siempre lo mismo (cabe un muñeco de 20 cm): por eso el de 13 cm se ve más pequeño y el punto no cambia. Solo las orejas largas piden más alto.
  function medidas(vs) { var k = Math.max.apply(null, vs.map(function (f) { return per(f) ? 1 : diseno(f)[5]; })), h = Math.round(500 * (k > 1 ? k * 1.04 : 1)); return { h: h, w: Math.round(h * (vs.length > 1 ? 1.72 : 1.04)), piso: h - 34 }; }
  function escena(x, vs, l, m, regla) {
    x.clearRect(0, 0, m.w, m.h); var par = vs.length > 1, an = vs.map(function (f) { return f.tam / 20 * (per(f) ? 150 : 175); }), lejos = par ? (an[0] + an[1]) * 1.08 : 0;
    vs.forEach(function (f, i) { var c = cuadro(f, l), cxm = m.w / 2 + (par ? (i ? 1 : -1) * lejos / 2 : 0) + (par ? (an[0] - an[1]) * 0.27 : 0), pie = LISTA.piso[cuadroDe(f)] * c.width; x.drawImage(c, cxm - c.width / 2, m.piso - pie);
      if (regla) { var al = f.tam * CM, rx = par ? (i ? m.w - 14 : 14) : Math.max(90, Math.round(m.w / 2 - (per(f) ? 158 : 182) * f.tam / 20 - 8)), s = i && par ? -1 : 1; x.strokeStyle = '#C2185B'; x.fillStyle = '#C2185B'; x.lineWidth = 2; x.beginPath(); x.moveTo(rx, m.piso); x.lineTo(rx, m.piso - al); x.moveTo(rx - 6, m.piso); x.lineTo(rx + 6, m.piso); x.moveTo(rx - 6, m.piso - al); x.lineTo(rx + 6, m.piso - al); x.stroke(); x.font = '700 ' + Math.round(17 * m.h / 500) + 'px "Hanken Grotesk",system-ui,sans-serif'; x.textAlign = !par || s > 0 ? 'left' : 'right'; x.fillText(f.tam + ' cm', par ? rx + 10 * s : rx - 6, m.piso - al + (par ? 14 : -9)); } });
  }
  var CM = LISTA.px * 0.0352; // puntos de pantalla por centímetro
  function hay(h) { return [].concat.apply([], visibles().map(capas)).every(function (p) { return giros[p.k] && giros[p.k].hojas[h]; }); }
  function ladoListo(q) { var l = q; for (var d = 0; d < 4 && !hay(l % HOJAS); d++) l = (q + (d % 2 ? -1 : 1) * Math.ceil((d + 1) / 2) + N) % N; return hay(l % HOJAS) ? l : Math.round(q / HOJAS) * HOJAS % N; } // el lado más cercano que ya llegó
  function dibujar() {
    if (!hay(0)) return; var vs = visibles(), par = vs.length > 1, m = medidas(vs);
    if (lienzo.width !== m.w || lienzo.height !== m.h) { lienzo.width = m.w; lienzo.height = m.h; } escena(cx, vs, ladoListo(lado), m, true);
    lienzo.classList.toggle('am-par', par); raiz.querySelector('.am').classList.toggle('am-con-par', par); carga.hidden = true;
  }
  function pedir() { if (!aviso) aviso = requestAnimationFrame(function () { aviso = 0; dibujar(); }); }
  function mover(n) { lado = ((lado + n) % N + N) % N; pedir(); }
  function mostrar() {
    lienzo.setAttribute('aria-label', 'Tu muñeco: ' + visibles().map(function (f) { var d = describe(f); return d.t + '. ' + d.l.map(function (x) { return x.join(': '); }).join('. '); }).join('. Y ') + '. Gíralo con las flechas.');
    if (!empezo) return; var listo = [].concat.apply([], visibles().map(capas)).map(giro).every(function (g) { return g.hojas[0]; });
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
  var fc = document.getElementById('am-foto'), fx = fc.getContext('2d', { willReadFrequently: true }), zoom = document.getElementById('am-zoom'), oval = document.getElementById('am-oval'), guia = document.getElementById('am-guia');
  var NATURAL = { piel: PIELES, pelo: ['negro', 'café', 'café caramelo', 'café claro', 'camel', 'amarillo mostaza', 'naranja caramelo', 'vino rojizo', 'gris claro', 'blanco'] };
  NATURAL.base = NATURAL.dos = NATURAL.pelo.concat('piel claro');
  // el óvalo (persona) o el círculo (mascota), en el cuadro de 500; f.o es el tamaño que le da la persona
  var MIRA = { persona: { cx: 250, cy: 200, rx: 104, ry: 136 }, mascota: { cx: 250, cy: 200, rx: 126, ry: 126 } };
  function mira(f) { var m = MIRA[per(f) ? 'persona' : 'mascota']; return { cx: m.cx, cy: m.cy, rx: m.rx * f.o, ry: m.ry * f.o }; }
  function lab(h) { var c = (typeof h === 'string' ? rgb(h) : h).map(function (v) { v /= 255; return v > 0.04045 ? Math.pow((v + 0.055) / 1.055, 2.4) : v / 12.92; });
    var f = [0.4124 * c[0] + 0.3576 * c[1] + 0.1805 * c[2], 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], 0.0193 * c[0] + 0.1192 * c[1] + 0.9505 * c[2]].map(function (v, i) { v /= [0.9505, 1, 1.089][i]; return v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116; });
    return [116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])]; }
  function dista(a, b) { return Math.hypot((a[0] - b[0]) * 0.75, a[1] - b[1], a[2] - b[2]); }
  function hiloParecido(c, z) { var a = lab(c), l = NATURAL[z] || HILOS.map(function (h) { return h[0]; }); return l.slice().sort(function (m, n) { return dista(a, lab(HEX[m])) - dista(a, lab(HEX[n])); })[0]; }
  function pintarFoto(limpia, de) {
    if (!foto) return; var f = de || F(), k = 500 / Math.min(foto.width, foto.height) * f.z, w = foto.width * k, h = foto.height * k;
    f.x = Math.min(w / 2, Math.max(500 - w / 2, f.x)); f.y = Math.min(h / 2, Math.max(500 - h / 2, f.y));
    fx.clearRect(0, 0, 500, 500); fx.drawImage(foto, f.x - w / 2, f.y - h / 2, w, h); if (limpia) return;
    var m = mira(f); fx.lineWidth = 7; fx.strokeStyle = 'rgba(0,0,0,.35)'; fx.setLineDash([]); fx.beginPath(); fx.ellipse(m.cx, m.cy, m.rx, m.ry, 0, 0, 7); fx.stroke();
    fx.lineWidth = 4; fx.strokeStyle = '#fff'; fx.setLineDash([16, 10]); fx.stroke(); fx.setLineDash([]);
    (f.puntos || []).forEach(function (p) { fx.beginPath(); fx.arc(p.x, p.y, 15, 0, 7); fx.fillStyle = 'rgb(' + p.c.join(',') + ')'; fx.fill(); fx.lineWidth = 9; fx.strokeStyle = 'rgba(0,0,0,.45)'; fx.stroke(); fx.lineWidth = 5; fx.strokeStyle = '#fff'; fx.stroke(); }); // de dónde salió cada color
  }
  function leer(pts) { // color del medio de varios cuadritos: un brillo o una sombra no lo dañan
    var a = [[], [], []]; pts.forEach(function (p) { var d = fx.getImageData(Math.max(0, Math.min(488, p[0] - 6)), Math.max(0, Math.min(488, p[1] - 6)), 12, 12).data; for (var i = 0; i < d.length; i += 4) if (d[i + 3] > 200) for (var c = 0; c < 3; c++) a[c].push(d[i + c]); });
    return a[0].length ? a.map(function (v) { v.sort(function (x, y) { return x - y; }); return v[v.length >> 1]; }) : null;
  }
  // Los colores se leen en zonas amplias y no en un punto: así cambian poco si el óvalo queda corrido o de otro tamaño.
  function muestras() { var im = fx.getImageData(0, 0, 500, 500).data; return function (x, y) { x = Math.round(x); y = Math.round(y); var i = (y * 500 + x) * 4; return x >= 0 && x < 500 && y >= 0 && y < 500 && im[i + 3] > 200 ? { x: x, y: y, c: [im[i], im[i + 1], im[i + 2]], l: lab([im[i], im[i + 1], im[i + 2]]) } : null; }; }
  function medio(l, de, a) { // el tono del medio entre los puntos que van del «de» al «a» de oscuro a claro, y el punto de la foto que mejor lo muestra
    if (!l.length) return null; l = l.slice().sort(function (u, v) { return u.l[0] - v.l[0]; }).slice(Math.floor(l.length * de), Math.max(1, Math.ceil(l.length * a)));
    var c = [0, 1, 2].map(function (i) { var v = l.map(function (p) { return p.c[i]; }).sort(function (u, w) { return u - w; }); return v[v.length >> 1]; }), q = lab(c), mejor = l[0]; l.forEach(function (p) { if (dista(p.l, q) < dista(mejor.l, q)) mejor = p; });
    return { c: c, x: mejor.x, y: mejor.y };
  }
  function sin(l, f) { var q = l.filter(function (p) { return !f(p); }); return q.length > l.length * 0.12 ? q : l; }
  function leerMascota(m) {
    var en = muestras(), B = [], O = [], x, y, k, p;
    for (y = 1.35; y <= 1.8; y += 0.05) for (x = -0.35; x <= 0.35; x += 0.05) if ((p = en(m.cx + x * m.rx, Math.min(492, m.cy + y * m.ry)))) B.push(p);
    for (k = -1; k < 2; k += 2) for (x = 0.86; x <= 1.08; x += 0.04) for (y = -0.12; y <= 0.4; y += 0.04) if ((p = en(m.cx + k * x * m.rx, m.cy + y * m.ry))) O.push(p);
    return { base: medio(B, 0.2, 0.8), dos: medio(O, 0.2, 0.8) };
  }
  // ---------- leer a la persona de cuerpo entero ----------
  // Todo se mide con la cara: el óvalo dice dónde está y de qué tamaño es; la foto completa se mira renglón por renglón desde el mentón hasta el piso.
  function leerPersona(f) {
    var m = mira(f), k = 500 / Math.min(foto.width, foto.height) * f.z, W = foto.width, Hf = foto.height, x0 = f.x - W * k / 2, y0 = f.y - Hf * k / 2;
    var es = Math.min(1, 700 / Math.max(W, Hf)), c = document.createElement('canvas'), w = c.width = Math.round(W * es), h = c.height = Math.round(Hf * es), z = c.getContext('2d', { willReadFrequently: true }); z.drawImage(foto, 0, 0, w, h); var im = z.getImageData(0, 0, w, h).data, e = es / k;
    var X = (m.cx - x0) * e, Y = (m.cy - y0) * e, rx = m.rx * e, ry = m.ry * e, H = 2 * ry; // la cara, en la copia pequeña
    function en(x, y) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h) return null; var i = (y * w + x) * 4; if (im[i + 3] < 200) return null; var q = [im[i], im[i + 1], im[i + 2]]; return { x: x / e + x0, y: y / e + y0, c: q, l: lab(q) }; }
    var P = [], C = [], x, y, a, p, r = {};
    for (y = -0.2; y <= 0.5; y += 0.05) for (x = -0.45; x <= 0.45; x += 0.05) if ((p = en(X + x * rx, Y + y * ry))) P.push(p);
    r.piel = medio(P, 0.35, 0.9); var pl = r.piel && lab(r.piel.c), igualPiel = function (q, d) { return pl && Math.hypot((q.l[0] - pl[0]) * 0.3, q.l[1] - pl[1], q.l[2] - pl[2]) < (d || 11); };
    // fondo de cada renglón: lo que se ve lejos del cuerpo, a los dos lados
    var fondos = {}; function fondo(y) { var j = Math.round(y / 4); if (fondos[j]) return fondos[j]; var l = []; [-5.2, -4.6, -4, 4, 4.6, 5.2].forEach(function (d) { var q = en(lim(X + d * rx, 2, w - 3), j * 4); if (q && Math.abs(q.x - (X / e + x0)) * e > 2.7 * rx) l.push(q.l); }); return (fondos[j] = l); }
    function esFondo(q, y, d) { var l = fondo(y); return l.some(function (g) { return dista(q.l, g) < (d || 9); }); }
    for (a = 180; a <= 360; a += 4) { // de sien a sien, de la cara hacia afuera: el cabello es lo primero que deja de ser piel
      var van = [], co = Math.cos(a * Math.PI / 180), se = Math.sin(a * Math.PI / 180);
      for (var u = 0.5; u <= 1.5 && van.length < 9; u += 0.025) { p = en(X + rx * u * co, Y + ry * u * se); if (!p) break; if (!igualPiel(p, 9) || dista(p.l, pl) > 26) van.push(p); else if (van.length < 4) van = []; else break; }
      if (van.length >= 4) C = C.concat(van.slice(1));
    }
    r.pelo = medio(sin(C, function (q) { return esFondo(q, Y - ry); }), 0.1, 0.55); var pe = r.pelo && lab(r.pelo.c), menton = Y + ry;
    if (pe) { var cae = function (d1, d2) { var si = 0, no = 0; [-1, 1].forEach(function (g) { for (var d = d1; d <= d2; d += 0.05) for (var x = 0.75; x <= 1.3; x += 0.09) { var q = en(X + g * x * rx, menton + d * H); if (!q) continue; if (dista(q.l, pe) < 12 && !esFondo(q, menton + d * H, 7)) si++; else no++; } }); return si / Math.max(1, si + no); }; r.melena = cae(0.4, 0.7) > 0.35 ? 'largo' : cae(0, 0.2) > 0.35 ? 'medio' : 'corto'; } // hasta dónde cae el cabello a los lados del cuello
    // renglones: de cada uno, cuánto es piel, cuánto tela, qué tan ancho y si se ve el fondo en el medio
    var R = [], paso = H * 0.08; for (y = menton + H * 0.3; y < h - 1 && y < menton + H * 7.5; y += paso) {
      var t = [], s = 0, fo = 0, izq = 0, der2 = 0, hueco = 0, corre; for (x = -1.5; x <= 1.5; x += 0.1) { p = en(X + x * rx, y); if (!p) continue; if (!(y < menton + H * 1.6 && Math.abs(x) < 1.05) && esFondo(p, y)) { fo++; if (Math.abs(x) < 0.25) hueco++; } else if (igualPiel(p)) s++; else t.push(p); }
      [-1, 1].forEach(function (g) { corre = 0; var van2 = 0; for (x = 0; x < 4; x += 0.1) { p = en(X + g * x * rx, y); if (!p) break; if (!esFondo(p, y) && !igualPiel(p)) { van2 = x; corre = 0; } else if (++corre > (van2 < 0.6 ? 8 : 2)) break; } if (g < 0) izq = van2; else der2 = van2; });
      R.push({ d: (y - menton) / H, t: t, piel: s, tela: t.length, fondo: fo, ancho: izq + der2, hueco: hueco >= 3 });
    }
    while (R.length && R[R.length - 1].piel + R[R.length - 1].tela < 3) R.pop(); // debajo de los pies ya no hay persona
    var tono = function (l, de, a2) { return medio([].concat.apply([], l.map(function (q) { return q.t; })), de == null ? 0.2 : de, a2 == null ? 0.8 : a2); }, tramo = function (a, b) { return R.filter(function (q) { return q.d >= a && q.d < b; }); };
    var tor = tramo(0.45, 1.5); tor.forEach(function (q) { if (pe && q.d < 1.1) { var s2 = q.t.filter(function (v) { return dista(v.l, pe) > 9; }); if (s2.length > q.t.length * 0.3) q.t = s2; } }); // el cabello largo no es la blusa
    var nT = tor.reduce(function (n, q) { return n + q.tela; }, 0); r.arriba = nT > 25 ? tono(tor) : null; var fin = R.length ? R[R.length - 1].d : 0, corta = y >= h - 1 && fin > 0 && (h - menton) / H < 3.1; // corta: la foto no llega a las piernas
    r.ve = {}; if (!r.arriba) return r; r.ve.arriba = 1; var A = lab(r.arriba.c);
    // mangas: a los lados del cuerpo, arriba y en el antebrazo
    var brazo = function (d1, d2) { var pi2 = 0, te = 0; for (var d = d1; d <= d2; d += 0.08) [-1, 1].forEach(function (g) { for (var x = 1.45; x < 3; x += 0.1) { var q = en(X + g * x * rx, menton + d * H); if (!q || esFondo(q, menton + d * H)) continue; if (igualPiel(q)) pi2++; else if (dista(q.l, A) < 20) te++; } }); return pi2 + te > 6 ? pi2 / (pi2 + te) : null; };
    var b1 = brazo(0.55, 0.95), b2 = brazo(1.35, 2.1); r.manga = b1 != null && b1 > 0.5 ? 'sin' : b2 != null && b2 > 0.4 ? 'corta' : b1 == null && b2 == null ? null : 'larga';
    if (corta || fin < 2.2) return r;
    // dónde termina la prenda de arriba: el renglón en que la tela cambia de color (o empieza la piel de las piernas)
    var li = R.map(function (q) { var c = q.tela > 3 ? medio(q.t, 0.25, 0.75) : null; return { d: q.d, l: c && lab(c.c), q: q, piel: q.piel > q.tela * 1.1 && q.piel > 2 }; }), i0 = -1, iP = -1, i;
    for (i = 0; i < li.length - 2; i++) if (li[i].d > 1.1 && li[i].d < 3 && [0, 1, 2].every(function (j) { return li[i + j].l && !li[i + j].piel && dista(li[i + j].l, A) > 13; })) { i0 = i; break; }
    for (i = Math.max(0, i0); i < li.length - 2; i++) if (li[i].d > 1.9 && [0, 1, 2].every(function (j) { return li[i + j].piel; })) { iP = i; break; }
    if (i0 < 0) for (i = 0; i < li.length; i++) if (li[i].d >= 1.75) { i0 = i; break; } // vestido o conjunto del mismo color: la cintura va donde suele ir
    if (i0 < 0) return r; var hasta = iP > 0 ? iP : li.length - Math.max(2, Math.round(li.length * 0.09)), B = R.slice(i0, hasta); if (B.length < 3) return r;
    r.abajo = tono(B); if (!r.abajo) return r; r.ve.abajo = 1; var largo = (R[Math.min(R.length - 1, hasta)].d - R[i0].d) / Math.max(0.5, fin - R[i0].d), cin = Math.max.apply(null, R.slice(i0, i0 + 3).map(function (q) { return q.ancho; })) || 1, bajo = B.slice(-Math.max(3, Math.round(B.length * 0.3))), anc = bajo.reduce(function (n, q) { return n + q.ancho; }, 0) / bajo.length, huecos = B.slice(Math.floor(B.length * 0.35)).filter(function (q) { return q.hueco; }).length / Math.max(1, B.length * 0.65);
    var costura = 0; B.slice(Math.floor(B.length * 0.4)).forEach(function (q) { var o = q.t.filter(function (v) { return Math.abs(v.x - (X / e + x0)) * e < 0.22 * rx; }), z = lab(r.abajo.c)[0]; if (o.length && Math.min.apply(null, o.map(function (v) { return v.l[0]; })) < z - 9) costura++; }); costura /= Math.max(1, B.length * 0.6); // piernas juntas: entre las dos se ve una línea oscura
    r.falda = huecos < 0.2 && (anc > cin * 1.12 || (iP > 0 && anc > cin * 0.92 && costura < 0.5)); r.largo = largo; r.piernas = iP > 0;
    var pie = R.slice(-Math.max(2, Math.round(H * 0.3 / paso))), nz = pie.reduce(function (n, q) { return n + q.tela; }, 0); if (fin > 3.6 && nz > 6) { var zp = tono(pie, 0.2, 0.75); if (zp && (iP > 0 || dista(lab(zp.c), lab(r.abajo.c)) > 10)) { r.zapatos = zp; r.ve.zapatos = 1; } }
    return r;
  }
  function lim(x, a, b) { return Math.max(a, Math.min(b, x)); }
  // Busca la cara sola: prueba óvalos de varios tamaños y se queda con el que tiene piel adentro, otra cosa alrededor y dos ojos más oscuros. Si no la encuentra, la persona acomoda el óvalo.
  function buscarCara(desde, hastaX) {
    var es = Math.min(1, 300 / Math.max(foto.width, foto.height)), w = Math.round(foto.width * es), h = Math.round(foto.height * es), c = document.createElement('canvas'), W1 = w + 1, T = [0, 1, 2, 3].map(function () { return new Float64Array(W1 * (h + 1)); }), x, y, k; c.width = w; c.height = h;
    var z = c.getContext('2d', { willReadFrequently: true }); z.imageSmoothingQuality = 'high'; z.drawImage(foto, 0, 0, w, h); var d = z.getImageData(0, 0, w, h).data;
    for (y = 0; y < h; y++) { var fila = [0, 0, 0, 0]; for (x = 0; x < w; x++) { var i = (y * w + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2], cb = 128 - 0.169 * r - 0.331 * g + 0.5 * b, cr = 128 + 0.5 * r - 0.419 * g - 0.081 * b, q = lab([r, g, b]), v = [q[0], q[1], q[2], r > 50 && cr > 134 && cr < 178 && cb > 76 && cb < 128 ? 1 : 0]; for (k = 0; k < 4; k++) { fila[k] += v[k]; T[k][(y + 1) * W1 + x + 1] = T[k][y * W1 + x + 1] + fila[k]; } } }
    function caja(k, xa, ya, xb, yb) { xa = Math.max(0, Math.round(xa)); ya = Math.max(0, Math.round(ya)); xb = Math.min(w, Math.max(xa + 1, Math.round(xb))); yb = Math.min(h, Math.max(ya + 1, Math.round(yb))); var n = (xb - xa) * (yb - ya); return n > 0 ? (T[k][yb * W1 + xb] - T[k][ya * W1 + xb] - T[k][yb * W1 + xa] + T[k][ya * W1 + xa]) / n : null; }
    function tono(xa, ya, xb, yb) { return [0, 1, 2].map(function (k) { return caja(k, xa, ya, xb, yb); }); }
    var mejor = null, M = Math.max(w, h); for (var R = Math.max(5, M * 0.022); R < w * 0.36; R *= 1.12) { var p = Math.max(1, R * 0.14);
      for (y = R; y < h * 0.7; y += p) for (x = Math.max(R * 0.9, desde * w); x < Math.min(w - R * 0.9, hastaX * w); x += p) {
        var piel = caja(3, x - 0.7 * R, y - 0.6 * R, x + 0.7 * R, y + 0.9 * R); if (piel < 0.55) continue;
        var me = tono(x - 0.6 * R, y + 0.1 * R, x + 0.6 * R, y + 0.55 * R), lados = [[x - 1.6 * R, y - 0.5 * R, x - 1.2 * R, y + 0.5 * R], [x + 1.2 * R, y - 0.5 * R, x + 1.6 * R, y + 0.5 * R], [x - 0.5 * R, y - 1.75 * R, x + 0.5 * R, y - 1.35 * R]].map(function (b) { return b[2] < 1 || b[0] > w - 1 || b[3] < 1 ? 12 : dista(tono(b[0], b[1], b[2], b[3]), me); });
        var bor = Math.min(24, Math.min.apply(null, lados)) / 24; if (bor < 0.2) continue;
        var claro = Math.min(me[0], caja(0, x - 0.1 * R, y - 0.35 * R, x + 0.1 * R, y)), oj = Math.min(claro - caja(0, x - 0.58 * R, y - 0.3 * R, x - 0.22 * R, y), claro - caja(0, x + 0.22 * R, y - 0.3 * R, x + 0.58 * R, y));
        var ti = Math.atan2(me[2], me[1]), men = dista(tono(x - 0.4 * R, y + 0.6 * R, x + 0.4 * R, y + 0.95 * R), me); if (ti < 0.3 || ti > 1.32 || me[1] < 3) continue;
        var nota = piel * piel * Math.pow(R / M, 0.3) * 3 * (1 - lim(men - 5, 0, 12) / 16) * Math.sqrt(bor) * (0.2 + lim(oj, 0, 7) / 7) * (1.2 - 0.9 * y / h); if (!mejor || nota > mejor.n) mejor = { n: nota, x: x, y: y, r: R }; } }
    if (!mejor || mejor.n < 0.2) return null;
    // con los dos ojos se corrige el tamaño: entre ojo y centro de la cara va casi media cara
    var r0 = mejor.r, ojos = null, mancha = function (x, y, a) { var o = function (u, v) { return caja(0, x + (u - 0.26) * a, y + (v - 0.18) * a, x + (u + 0.26) * a, y + (v + 0.18) * a); }; return Math.min(o(-0.72, 0), o(0.72, 0), o(0, 0.6)) - o(0, 0); };
    for (var a = r0 * 0.2; a <= r0 * 0.56; a += Math.max(0.35, r0 * 0.02)) for (y = mejor.y - 0.45 * r0; y <= mejor.y + 0.3 * r0; y += Math.max(0.5, r0 * 0.04)) for (x = mejor.x - 0.25 * r0; x <= mejor.x + 0.25 * r0; x += Math.max(0.5, r0 * 0.04)) { var n = Math.min(mancha(x - a, y, a), mancha(x + a, y, a)); if (n > 3 && (!ojos || n > ojos.n)) ojos = { n: n, x: x, y: y, a: a }; }
    if (ojos) { r0 = ojos.a / 0.42; mejor = { x: ojos.x, y: ojos.y + 0.2 * r0, r: r0 }; }
    return { x: mejor.x / w, y: (mejor.y + 0.05 * r0) / h, r: r0 / w };
  }
  function acomodaCara(f, i) { // deja el óvalo sobre la cara encontrada
    var par = E.quien === 'pareja' && per(E.figs[0]) && per(E.figs[1]), q = par ? buscarCara(i ? 0.5 : 0, i ? 1 : 0.5) : buscarCara(0, 1); if (!q) return false;
    var k0 = 500 / Math.min(foto.width, foto.height), rx = q.r * foto.width * k0; f.o = 1; f.z = lim(MIRA.persona.rx * 0.97 / rx, 1, 9); f.x = MIRA.persona.cx - (q.x - 0.5) * foto.width * k0 * f.z; f.y = MIRA.persona.cy - (q.y - 0.5) * foto.height * k0 * f.z; return true;
  }
  function leerFoto(f) { // de la foto salen los colores y la ropa; lo que la persona ya escogió a mano no se toca
    if (!foto || (E.quien === 'pareja' && !f.puesta)) return; // en una pareja se espera a que acomode cada cara
    f.puntos = []; f.vimos = ''; pintarFoto(true, f); var P = per(f), v = P ? leerPersona(f) : leerMascota(mira(f)), g = f.clase, pon = function (z, q) { if (!q || f.fijo[claveCol(f, z)]) return; pinta(f, z, hiloParecido(q.c, z)); if (q.x > 0 && q.x < 500 && q.y > 0 && q.y < 500) f.puntos.push(Object.assign({ z: z }, q)); };
    if (!P) { pon('base', v.base); pon('dos', v.dos); return; }
    var prenda = function (p, k) { if (!f.fijo['p-' + p]) f[p][g] = k; };
    pon('piel', v.piel); pon('pelo', v.pelo);
    if (v.melena && !f.fijo.peinado) f.pelo[g] = g === 'h' ? (v.melena === 'corto' ? 'clasico' : 'suelto') : { largo: 'largo', medio: 'lado', corto: 'melena' }[v.melena];
    if (v.arriba) { prenda('arriba', g === 'h' ? (v.manga === 'larga' ? 'camisa' : 'camiseta') : v.manga === 'larga' ? 'larga' : v.manga ? 'sisa' : 'larga'); pon('arriba', v.arriba); }
    if (v.abajo) { prenda('abajo', g === 'h' ? (v.piernas && v.largo < 0.85 ? 'pantaloneta' : 'pantalon') : v.falda ? (v.piernas && v.largo < 0.66 ? 'corta' : 'falda') : v.piernas && v.largo < 0.45 ? 'corta' : 'pantalon'); pon('abajo', v.abajo); }
    pon('zapatos', v.zapatos);
    var vi = []; ['arriba', 'abajo'].forEach(function (p) { if (v[p] && f[p][g] !== '0') vi.push(nombre(LISTA[p][g], f[p][g]).toLowerCase() + ' color ' + color(f, p)); }); if (v.zapatos) vi.push('zapatos color ' + color(f, 'zapatos'));
    f.vimos = vi.length ? 'En tu foto vimos: ' + vi.join(', ').replace(/, ([^,]*)$/, ' y $1') + '. ' + (v.abajo ? '¿Algo no es así? Cámbialo aquí abajo.' : 'No alcanzamos a ver bien la parte de abajo: escógela tú.') : 'En esta foto no alcanzamos a ver bien la ropa: escógela aquí abajo. Con una foto de cuerpo entero se ve mejor.';
  }
  function punto(f, p) { if (!foto) return; f.puntos = (f.puntos || []).filter(function (q) { return q.z !== f.parte; }).concat(p || []); pintarFoto(); } // el color escogido a mano quita o mueve su punto
  function coloresDeFoto(ev) { if (!foto) return; if (ev) F().puesta = true; leerFoto(F()); pintarFoto(); pintarOpciones(); mostrar(); }
  function textoGuia() { var q = E.quien === 'pareja' ? ' del muñeco ' + (E.act + 1) : ''; guia.innerHTML = (per(F()) ? 'Acerca y mueve la foto hasta que el óvalo rodee la cara' : 'Acerca y mueve la foto hasta que el círculo rodee la cabeza') + q + '. <b>Los puntos</b> muestran de dónde sale cada color.'; document.getElementById('am-oval-t').textContent = per(F()) ? 'Tamaño del óvalo' : 'Tamaño del círculo'; }
  function verFoto(si) { raiz.querySelector('.am').classList.toggle('am-con-foto', si); ['am-lado-foto', 'am-acomoda'].forEach(function (i) { document.getElementById(i).hidden = !si; }); }
  function quitarFoto() { if (!foto) return; foto = null; PERMISO = null; fx.clearRect(0, 0, 500, 500); verFoto(false); } // «Armarlo yo» conserva los colores ya escogidos y suelta la foto
  // Autorización antes de cargar una foto. Textos de Jennifer del 29-dic-2026: no se cambian sin su sí; si cambian, sube VERSION_PERMISO.
  // La casilla de inteligencia artificial es aparte y voluntaria; solo sale con data-ia="si" (hoy la página NO envía la foto a ninguna inteligencia artificial).
  var CON_IA = raiz.dataset.ia === 'si', pide = document.createElement('dialog'), entrada = document.getElementById('am-archivo'), abre = false, listo = false; pide.className = 'am-permiso'; pide.setAttribute('aria-labelledby', 'am-permiso-t');
  pide.innerHTML = '<div><h3 id="am-permiso-t">Autorización para el tratamiento de datos personales</h3><p>Al cargar esta fotografía, autorizo de manera previa, expresa e informada a Sara Loaiza Muñoz, responsable de Lana Rosa Crochet, para recibir, almacenar, consultar y utilizar la imagen suministrada exclusivamente con el propósito de comprender mis indicaciones, diseñar, personalizar y elaborar el amigurumi solicitado, así como gestionar la atención y entrega del pedido.</p>' +
    '<p>Declaro que he leído la <a href="https://lanarosacrochet.com/politicas.html" target="_blank" rel="noopener">Política de Tratamiento de Datos Personales</a> y conozco mis derechos a consultar, actualizar, rectificar y solicitar la supresión de mis datos personales, así como a revocar esta autorización cuando sea legalmente procedente.</p>' +
    '<p>Entiendo que suministrar la fotografía es voluntario y que puedo solicitar información sobre su tratamiento a través de contacto@lanarosacrochet.com.</p><label><input type="checkbox" id="am-acepta"> <span>He leído y autorizo el tratamiento de mis datos personales en los términos indicados.</span></label>' +
    '<h3>Declaración sobre fotografías de terceros</h3><p>Declaro que tengo autorización de las personas adultas identificables que aparecen en la fotografía para suministrarla a Lana Rosa Crochet y permitir su utilización con las finalidades informadas en esta página.</p><p>Me comprometo a no cargar imágenes de terceros cuando no tenga autorización para hacerlo.</p><p>Entiendo que esta declaración no sustituye las autorizaciones individuales que sean legalmente necesarias.</p>' +
    '<fieldset><legend>¿En la foto sale un niño, niña o adolescente?</legend><label><input type="radio" name="am-menor" value="no"> No</label><label><input type="radio" name="am-menor" value="si"> Sí</label></fieldset><div id="am-menores" hidden><h3>Autorización para el tratamiento de fotografías de niños, niñas y adolescentes</h3>' +
    '<p>Cuando la fotografía contenga la imagen identificable de un niño, niña o adolescente, declaro que soy su padre, madre o representante legal y que cuento con las facultades necesarias para autorizar el tratamiento de su imagen por parte de Lana Rosa Crochet.</p><p>Autorizo a Sara Loaiza Muñoz, responsable de Lana Rosa Crochet, para recibir, almacenar y utilizar la fotografía exclusivamente para comprender las características solicitadas, diseñar y elaborar el amigurumi personalizado.</p>' +
    '<p>Declaro que he sido informado sobre las finalidades del tratamiento, los derechos del menor y las medidas de protección aplicables. Me comprometo a respetar su opinión y a tener en cuenta su madurez y capacidad de comprensión frente al uso de su imagen.</p><p>Entiendo que esta autorización no permite publicar la fotografía del menor, utilizarla con fines publicitarios ni emplearla para entrenar sistemas de inteligencia artificial.</p>' +
    '<p>La fotografía será tratada con acceso restringido y eliminada conforme a los plazos establecidos en la Política de Tratamiento de Datos Personales.</p><label><input type="checkbox" id="am-acepta-menor"> <span>Declaro ser el padre, madre o representante legal del menor y autorizo expresamente el tratamiento de su fotografía en las condiciones descritas.</span></label></div>' +
    (CON_IA ? '<h3>Autorización para el procesamiento de imágenes mediante inteligencia artificial</h3><p>Autorizo expresamente a Lana Rosa Crochet para utilizar herramientas de inteligencia artificial de proveedores tecnológicos externos, que pueden estar ubicados fuera de Colombia, con el fin de analizar visualmente la fotografía suministrada, identificar características generales, describir elementos de apariencia, colores, vestuario y otros detalles necesarios para diseñar una representación artesanal personalizada.</p>' +
    '<p>Este procesamiento podrá incluir el envío de la fotografía o de una versión adaptada de ella al proveedor tecnológico correspondiente, bajo las condiciones de privacidad y seguridad aplicables.</p><p>La imagen no será utilizada para identificar biométricamente a las personas, entrenar modelos de inteligencia artificial por cuenta de Lana Rosa ni desarrollar finalidades distintas a las autorizadas.</p>' +
    '<p>Esta autorización es voluntaria. Si no la otorgo, podré solicitar mi amigurumi mediante una descripción manual o instrucciones proporcionadas directamente a Lana Rosa Crochet.</p><label><input type="checkbox" id="am-acepta-ia"> <span>Autorizo el procesamiento de mi fotografía mediante herramientas de inteligencia artificial externas.</span></label>' : '') +
    '<details class="am-publica"><summary>Conservación y eliminación de fotografías</summary><p>Las fotografías suministradas por los clientes para la personalización de amigurumis serán conservadas durante los siguientes periodos:</p><ul><li>Solicitudes de cotización sin pedido confirmado: hasta treinta (30) días calendario después de la última interacción con el cliente.</li><li>Pedidos confirmados: hasta noventa (90) días calendario después de la entrega del producto.</li><li>Reclamaciones o controversias: durante el tiempo estrictamente necesario para atenderlas y cumplir las obligaciones legales o contractuales aplicables.</li></ul>' +
    '<p>Una vez vencidos estos plazos, Lana Rosa Crochet procederá a eliminar las fotografías de sus sistemas, dispositivos y canales empresariales, así como a gestionar su eliminación de los servicios tecnológicos utilizados, de acuerdo con sus condiciones de funcionamiento y los periodos de respaldo aplicables.</p><p>La información documental que deba conservarse por obligaciones legales, contables o contractuales podrá mantenerse separadamente, sin que ello implique conservar indefinidamente las fotografías originales.</p><p>El titular podrá solicitar la supresión de sus fotografías cuando legalmente proceda, a través de contacto@lanarosacrochet.com.</p></details>' +
    '</div><div class="am-fin"><button type="button" class="am-boton" id="am-sigue" disabled>Escoger mi foto</button><button type="button" class="am-sec" id="am-ahora-no">Ahora no</button></div>';
  raiz.appendChild(pide);
  var acepta = pide.querySelector('#am-acepta'), sigue = pide.querySelector('#am-sigue'), aceptaIA = pide.querySelector('#am-acepta-ia'), aceptaMenor = pide.querySelector('#am-acepta-menor'), menores = pide.querySelector('#am-menores');
  function menor() { var x = pide.querySelector('[name="am-menor"]:checked'); return x ? x.value : ''; }
  function completo() { return acepta.checked && (menor() === 'no' || (menor() === 'si' && aceptaMenor.checked)); } // con un menor en la foto hace falta además la autorización de su representante
  document.getElementById('am-con-foto').addEventListener('click', function (ev) { if (abre) return; ev.preventDefault(); listo = false; [].forEach.call(pide.querySelectorAll('input'), function (x) { x.checked = false; }); menores.hidden = true; sigue.disabled = true; pide.showModal(); pide.scrollTop = 0; });
  pide.addEventListener('change', function () { menores.hidden = menor() !== 'si'; if (menores.hidden) aceptaMenor.checked = false; sigue.disabled = !completo(); });
  pide.querySelector('#am-ahora-no').addEventListener('click', function () { pide.close(); });
  sigue.addEventListener('click', function () { if (!completo()) return; listo = true; pide.close(); abre = true; entrada.click(); abre = false; });
  entrada.addEventListener('change', function () {
    var a = this.files && this.files[0], yo = this; if (!a) return; if (!listo) { yo.value = ''; return; } listo = false; PERMISO = { cuando: new Date(), menor: menor() === 'si', ia: !!(aceptaIA && aceptaIA.checked) }; var u = URL.createObjectURL(a), im = new Image(), pv = document.getElementById('am-privado');
    im.onload = function () { URL.revokeObjectURL(u); yo.value = '';
      var k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); // copia liviana
      foto = c; E.modo = 'foto'; E.act = 0; lado = 0; E.figs.forEach(function (f, i) { f.x = E.quien === 'pareja' ? 250 + (i ? -0.2 : 0.2) * 500 * c.width / Math.min(c.width, c.height) : 250; f.y = 250; f.z = 1; f.o = 1; f.puntos = null; f.puesta = false; Object.keys(f.fijo).forEach(function (q) { if (q !== 'peinado') delete f.fijo[q]; }); f.vimos = ''; if (per(f) && acomodaCara(f, i)) f.puesta = true; }); visibles().forEach(leerFoto); zoom.value = F().z * 100; oval.value = 100; verFoto(true); textoGuia(); coloresDeFoto();
      if (innerWidth < 900) raiz.scrollIntoView({ block: 'start' }); };
    im.onerror = function () { URL.revokeObjectURL(u); yo.value = ''; pv.hidden = false; pv.textContent = 'No pudimos abrir esa foto. Prueba con otra en formato JPG o PNG.'; };
    im.src = u;
  });
  zoom.addEventListener('input', function () { if (!foto) return; var f = F(), z = zoom.value / 100, r = z / f.z; f.x = 250 + (f.x - 250) * r; f.y = 200 + (f.y - 200) * r; f.z = z; f.puntos = null; pintarFoto(); });
  zoom.addEventListener('change', coloresDeFoto);
  oval.addEventListener('input', function () { if (!foto) return; F().o = oval.value / 100; F().puntos = null; pintarFoto(); });
  oval.addEventListener('change', coloresDeFoto);
  var ft = null;
  fc.addEventListener('pointerdown', function (e) { if (!foto) return; ft = { x: e.clientX, y: e.clientY, fx: F().x, fy: F().y, m: false }; try { fc.setPointerCapture(e.pointerId); } catch (x) {} });
  fc.addEventListener('pointermove', function (e) { if (!ft) return; var k = 500 / fc.clientWidth, dx = (e.clientX - ft.x) * k, dy = (e.clientY - ft.y) * k; if (Math.hypot(dx, dy) > 12) ft.m = true; if (ft.m) { F().puntos = null; F().x = ft.fx + dx; F().y = ft.fy + dy; pintarFoto(); } });
  fc.addEventListener('pointercancel', function () { ft = null; });
  fc.addEventListener('pointerup', function (e) { if (!ft) return; var m = ft.m, f = F(); ft = null; if (m) { coloresDeFoto(e); return; }
    var r = fc.getBoundingClientRect(), k = 500 / r.width; pintarFoto(true); var c = leer([[(e.clientX - r.left) * k, (e.clientY - r.top) * k]]); pintarFoto(); if (!c) return; // un toque: ese color para la parte escogida
    if (zonas(f).indexOf(f.parte) < 0) return; pinta(f, f.parte, hiloParecido(c, f.parte)); f.fijo[claveCol(f, f.parte)] = true; punto(f, { z: f.parte, c: c, x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k }); pintarOpciones(); mostrar(); });
  fc.addEventListener('keydown', function (e) { var d = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]; if (!d || !foto) return; e.preventDefault(); F().x += d[0]; F().y += d[1]; coloresDeFoto(e); });
  function iniciar() { if (empezo) return; empezo = true; mostrar(); }
  pintarOpciones(); mostrar();
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { if (en.some(function (x) { return x.isIntersecting; })) { io.disconnect(); iniciar(); } }, { rootMargin: '300px' });
    io.observe(raiz);
  } else iniciar();
})();
