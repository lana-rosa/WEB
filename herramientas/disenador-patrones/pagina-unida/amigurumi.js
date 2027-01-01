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
  var V = '?v=13', BASE = raiz.dataset.base || '/img/tu-amigurumi/', MINI = raiz.dataset.mini || BASE + 'mini/';
  var HILOS = [ // hilo de macramé Miratex (el que usamos para tejer los personalizados)
    ['blanco', '#FBFAF6'], ['piel claro', '#F3D2B8'], ['beige rosado', '#E6C3B4'], ['camel', '#C1915E'], ['café claro', '#A9774F'], ['café caramelo', '#9B5E2E'], ['café', '#6F4A33'],
    ['gris claro', '#C9C9CC'], ['negro', '#232023'], ['amarillo', '#F5D130'], ['amarillo mostaza', '#C99A1E'], ['naranja', '#F08A24'], ['naranja caramelo', '#D9822B'],
    ['rojo', '#D32F2F'], ['rojo carmín', '#B0172E'], ['vino rojizo', '#8E2433'], ['rosa', '#F28FB5'], ['rosa fuerte', '#E8478B'], ['fucsia oscuro', '#B0236E'], ['rosa antiguo', '#C98A8F'],
    ['lila', '#B9A6E3'], ['celeste claro', '#BFE0F5'], ['azul pálido', '#C9DDF2'], ['turquesa azulado', '#1FA3B0'], ['azul índigo', '#33357A'],
    ['verde lima', '#A7D13A'], ['verde limón', '#B9D532'], ['verde oscuro', '#1F5A33']
  ];
  var HEX = {}; HILOS.forEach(function (h) { HEX[h[0]] = h[1]; }); // el orden de HILOS va en la referencia del diseño (LRV1): los nuevos se suman al final. Igual a LRCuerpo.HILOS
  var ANIMALES = { perro: 'Perrito', gato: 'Gatito', conejo: 'Conejito', oso: 'Osito' }, PIELES = ['piel claro', 'beige rosado', 'camel', 'café claro', 'café caramelo', 'café'];
  var PARTIDA = { m: { piel: 'piel claro', pelo: 'café', arriba: 'rosa fuerte', abajo: 'azul índigo', zapatos: 'blanco', abrigo: 'amarillo mostaza', gorro: 'lila', gafas: 'rojo', alambre: 'dorado' }, h: { piel: 'piel claro', pelo: 'café', arriba: 'turquesa azulado', abajo: 'azul índigo', zapatos: 'blanco', abrigo: 'amarillo mostaza', gorro: 'gris claro', gafas: 'negro', alambre: 'dorado' } };
  var EXTRA = [['abrigo', 'Abrigo largo'], ['gorro', 'Gorro con doblez'], ['gorra', 'Gorra con visera'], ['pescador', 'Sombrero pescador'], ['sombrero', 'Sombrero de ala con cinta café'], ['redondas', 'Gafas redondas forradas en hilo'], ['cuadradas', 'Gafas cuadradas forradas en hilo'], ['redondasalambre', 'Gafas redondas de alambre'], ['cuadradasalambre', 'Gafas cuadradas de alambre']], GORROS = ['gorro', 'gorra', 'pescador', 'sombrero'], GAFAS = ['redondas', 'cuadradas', 'redondasalambre', 'cuadradasalambre'], SIN_GORRO = ['cola', 'coletas', 'mono', 'monitos', 'copete']; // cabellos que no caben debajo del gorro: igual a LRBases.SIN_GORRO
  // Gafas de solo alambre (1-ene-2027): su color es del alambre, no un hilo. El orden va en la referencia: igual a LRCuerpo.ALAMBRE
  var ALAMBRE = [['dorado', '#B5821B'], ['plateado', '#B4B8BE'], ['negro', '#2A292B'], ['cobre', '#B5683C']]; ALAMBRE.forEach(function (h) { HEX[h[0]] = HEX[h[0]] || h[1]; });
  function deAlambre(f) { return /alambre$/.test(f.extra[f.clase] || ''); }
  // Vestido (1-ene-2027), solo en la mujer: va en f.arriba como «v» y la manga, y f.abajo dice el largo. Es de un solo color, el de arriba
  var VESTIDO = [['vsisa', 'Sin mangas'], ['vmcorta', 'Manga corta'], ['vmmedia', 'Manga a medio brazo'], ['vlarga', 'Manga larga']], LARGOS = [['corta', 'Vestido corto'], ['falda', 'Vestido largo']];
  function vestido(f) { return f.clase === 'm' && f.arriba.m[0] === 'v'; }
  var CALZADO = [['0', 'Zapatos cerrados'], ['sandalias', 'Sandalias'], ['botas', 'Botas largas']];
  var BARBAS = [['0', 'Sin barba'], ['bigote', 'Bigote'], ['solo', 'Barba'], ['si', 'Barba y bigote']]; // solo en el hombre; del color del cabello mientras no se escoja otro
  var TAMS = LISTA.tam.map(String);
  function figura(clase) { return { clase: clase, tam: '15', barba: '', zapato: '', boca: false, esp: 'perro', dis: {}, pelo: { m: 'melena', h: 'clasico' }, arriba: { m: '0', h: '0' }, abajo: { m: '0', h: '0' }, extra: { m: '0', h: '0' }, col: {}, fijo: {}, parte: 'piel', x: 250, y: 250, z: 1, o: 1 }; }
  function inicial() { return { pant: 'quien', seg: 'modelo', pag: null, nombre: '', quien: 'mujer', modo: '', act: 0, figs: [figura('m'), figura('h')] }; }
  var E = inicial(), foto = null; // foto: copia liviana, solo en memoria
  function F() { return E.figs[E.act]; }
  function visibles() { return E.quien === 'pareja' ? E.figs : [E.figs[0]]; }
  function per(f) { return f.clase !== 'a'; }
  function nombre(l, k) { var x = l.filter(function (q) { return q[0] === k; })[0]; return x ? x[1] : ''; }
  function diseno(f) { var l = LISTA.mascotas[f.esp], k = f.dis[f.esp]; return l.filter(function (d) { return d[0] === k; })[0] || l[0]; } // [clave, nombre, hilo principal, segundo hilo, cuántos colores, alto del cuadro]
  function partes(f) { // [clave, nombre, ¿tiene color?]
    if (!per(f)) return [['dis', 'Mascota', false], ['base', diseno(f)[4] > 1 ? 'Color principal' : 'Color', true]].concat(diseno(f)[4] > 1 ? [['dos', 'Segundo color', true]] : [], [['tam', 'Tamaño', false]]);
    var g = f.clase; return [['piel', 'Piel', true], ['pelo', 'Cabello', true]].concat(g === 'h' ? [['barba', 'Barba', !!f.barba]] : [], [['arriba', g === 'h' ? 'Camisa' : vestido(f) ? 'Vestido' : 'Blusa o vestido', f.arriba[g] !== '0'], ['abajo', g === 'h' ? 'Pantalón' : vestido(f) ? 'Largo del vestido' : 'Falda o pantalón', f.abajo[g] !== '0' && !vestido(f)], ['extra', 'Accesorios', false], ['zapatos', 'Zapatos', true], ['tam', 'Tamaño', false]]);
  }
  // Un solo botón, «Accesorios», y adentro se escoge abrigo, gorro o gafas (Jennifer, 31-dic-2026). f.parte guarda cuál de los tres está abierto. f.extra junta lo que lleva, siempre en el orden de EXTRA: abrigosombreroredondas; '0' es nada
  var GRUPO = { abrigo: ['abrigo'], gorro: GORROS, gafas: GAFAS };
  function cual(f, k) { return per(f) ? GRUPO[k].filter(function (x) { return f.extra[f.clase].indexOf(x) >= 0; }).sort(function (a, b) { return b.length - a.length; })[0] || '' : ''; } // k: abrigo, gorro (cualquiera de los tres) o gafas
  function elGorro(f) { return { gorro: 'el gorro', gorra: 'la gorra' }[cual(f, 'gorro')] || 'el sombrero'; }
  function lleva(f, k) { return !!cual(f, k); }
  function ponExtra(f, k, x) { f.extra[f.clase] = ['abrigo', 'gorro', 'gafas'].map(function (q) { return q === k ? x : cual(f, q); }).join('') || '0'; } // x: cuál, o '' para quitarlo
  var ACC = [['abrigo', 'Abrigo'], ['gorro', 'Gorro'], ['gafas', 'Gafas']];
  function botonDe(k) { return GRUPO[k] ? 'extra' : k; } // el botón al que pertenece lo que está abierto
  function primeroDe(k) { return k === 'extra' ? 'abrigo' : k; } // lo primero que se ve al tocar un botón
  function zonas(f) { return partes(f).reduce(function (l, z) { return l.concat(z[0] === 'extra' ? ACC.map(function (x) { return x[0]; }).filter(function (k) { return lleva(f, k); }) : z[2] ? [z[0]] : []); }, []); }
  // El recorrido de «Siguiente» (Jennifer, 31-dic-2026): parte por parte, en el orden de partes(); en la pareja, primero todo un muñeco y luego el otro. «Listo» sale solo en la última parte
  function recorrido() {
    var r = []; visibles().forEach(function (f, i) { var ks = partes(f).map(function (z) { return z[0]; }); if (E.quien === 'pareja') ks = ['tam'].concat(ks.filter(function (k) { return k !== 'tam'; })); /* en la pareja, «Tamaño» también dice quién es: va primero */ (foto ? ['foto'] : []).concat(ks).forEach(function (k) { r.push([i, k]); }); }); return r;
  }
  function vecino(n) { var r = recorrido(), i = 0; r.forEach(function (x, j) { if (x[0] === E.act && x[1] === botonDe(F().parte)) i = j; }); return r[i + n]; } // la parte que sigue (1) o la de antes (-1)
  function irParte(x) { var cambia = x[0] !== E.act; F().vimos = F().aviso = ''; E.act = x[0]; F().parte = primeroDe(x[1]); E.seg = 'modelo'; E.pag = null; if (foto && (cambia || x[1] === 'foto')) { zoom.value = F().z * 100; oval.value = F().o * 100; textoGuia(); leerFoto(F()); pintarFoto(); } pintarOpciones(); mostrar(); if (cambia) brinca(); }
  function claveCol(f, z) { return per(f) ? (z === 'gafas' && deAlambre(f) ? 'alambre' : z === 'abajo' && vestido(f) ? 'arriba' : z) : f.esp + '-' + diseno(f)[0] + '-' + z; }
  function color(f, z) { if (z === 'barba' && !f.col.barba) z = 'pelo'; return f.col[claveCol(f, z)] || (per(f) ? PARTIDA[f.clase][claveCol(f, z)] : diseno(f)[z === 'dos' ? 3 : 2]); }
  function pinta(f, z, hilo) { f.col[claveCol(f, z)] = hilo; }
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  // Formato de juego (29-dic-2026): cuatro pantallas a pantalla completa (escoger, vestir, final y pedir). Cada una deja un solo botón principal abajo.
  var css = document.createElement('style');
  css.textContent = [
    '.am{--fuerte:var(--rosa-boton,#C2185B);--filo:#8C0F40;--suave:var(--rosa-suave,#FBE4EF);--sombra:#F2C3D8;--gris:#6d5f67;--t:var(--titulo,"DynaPuff",system-ui,sans-serif);display:flex;flex-direction:column;height:calc(100vh - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));height:calc(100dvh - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));background:linear-gradient(#FFF6FA,var(--suave));overflow:hidden;color:var(--ink,#2b2228);line-height:1.35}',
    '.am button,.am label,.am a{-webkit-tap-highlight-color:transparent;touch-action:manipulation}.am :focus-visible,.am-permiso :focus-visible,.am-foto-si:focus-within{outline:3px solid #2b2228;outline-offset:2px}.am [tabindex="-1"]:focus{outline:none}.am [hidden]{display:none!important}',
    // barra de arriba
    '.am-top{flex:none;display:flex;align-items:center;gap:8px;padding:10px max(14px,env(safe-area-inset-right,0px)) 8px max(14px,env(safe-area-inset-left,0px))}.am-tit{flex:1;margin:0!important;text-align:center;font-family:var(--t);font-size:clamp(1.12rem,5.4vw,1.75rem);font-weight:600;line-height:1.1;color:var(--fuerte)}.am-logo{display:none;height:62px;width:auto}',
    '.am-red{flex:none;width:46px;height:46px;border-radius:50%;border:2px solid var(--suave);background:#fff;color:var(--fuerte);box-shadow:0 3px 0 var(--sombra);display:grid;place-items:center;padding:0;cursor:pointer;font:700 1.2rem var(--t)}.am-red svg,.am-gran svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}.am-red:disabled{opacity:.4;cursor:default}.am-red[aria-pressed="true"]{background:var(--fuerte);color:#fff;border-color:var(--fuerte);box-shadow:0 3px 0 var(--filo)}',
    '.am-gran{flex:1;display:flex;align-items:center;justify-content:center;gap:10px;min-height:56px;border-radius:18px;border:2px solid var(--suave);background:#fff;color:var(--fuerte);box-shadow:0 4px 0 var(--sombra);font:600 1.12rem/1.1 var(--t);padding:8px 12px;cursor:pointer;text-align:center}.am-gran.am-si{border-color:var(--fuerte);background:var(--fuerte);color:#fff;box-shadow:0 4px 0 var(--filo)}.am-red:not(:disabled):active,.am-gran:active,.am-tab:active,.am-carta:active,.am-quien-c:active{transform:translateY(3px);box-shadow:none}.am-cuad{flex:none;width:58px;height:56px;border-radius:18px}',
    '.am-cuerpo{flex:1;min-height:0;display:flex;flex-direction:column}',
    // Rosina y sus frases fijas
    '.am-rosina{display:flex;align-items:center;gap:12px;margin:0}.am-rosina img{flex:none;width:72px;height:72px;object-fit:contain}.am-rosina p{position:relative;margin:0;background:#fff;border-radius:16px;padding:10px 14px;font-size:.95rem}.am-op .am-rosina p,.am-pedido .am-rosina p{background:var(--suave)}.am-rosina p:before{content:"";position:absolute;left:-8px;top:50%;margin-top:-8px;border:8px solid transparent;border-left:0;border-right-color:#fff}.am-op .am-rosina p:before,.am-pedido .am-rosina p:before{border-right-color:var(--suave)}',
    // 1. a quién tejer
    '.am-quien{flex:1;min-height:0;display:flex;flex-direction:column;gap:12px;padding:0 max(16px,env(safe-area-inset-right,0px)) 12px max(16px,env(safe-area-inset-left,0px));width:100%;max-width:1180px;margin:0 auto;overflow-y:auto}.am-quienes{flex:1 1 0;min-height:290px;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:minmax(0,1fr);gap:14px 12px}',
    '.am-quien-c{position:relative;display:flex;flex-direction:column;align-items:center;min-height:0;border:2px solid var(--suave);border-radius:24px;background:#fff;color:inherit;box-shadow:0 4px 0 var(--sombra);padding:12px 8px 10px;font:600 1.08rem/1.1 var(--t);cursor:pointer}.am-quien-c span{flex:1 1 0;min-height:0;width:100%;margin-bottom:8px;background:center/contain no-repeat}.am-quien-c[aria-pressed="true"]{border-color:var(--fuerte);background:#FFF0F6;color:var(--fuerte);box-shadow:0 4px 0 var(--fuerte)}.am-quien-c i{position:absolute;right:10px;top:10px;width:28px;height:28px;border-radius:50%;background:var(--fuerte);color:#fff;display:none;place-items:center}.am-quien-c[aria-pressed="true"] i{display:grid}.am-quien-c i svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}',
    '.am-fila{flex:none;display:flex;gap:10px}.am-foto-si{position:relative}.am-foto-si input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}.am-aviso{font-size:.86rem;color:var(--gris);margin:0}.am-quien .am-aviso{flex:none;text-align:center;text-wrap:balance}',
    // 2. vestir: el muñeco siempre a la vista, las partes a los lados y la bandeja abajo
    '.am-vestir{flex:1;min-height:0;display:flex;flex-direction:column}.am-vista{position:relative;flex:1 1 0;min-height:0;display:flex;flex-direction:column}.am-dos{position:relative;flex:1 1 0;min-height:0;display:flex}.am-lado-m{position:relative;flex:1 1 0;min-width:0;overflow:hidden}.am-lienzo{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:50% 100%;transform:scale(var(--z,1));transform-origin:50% 95%;touch-action:pan-y;cursor:grab}.am-carga{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:20px 90px;color:var(--gris)}',
    '.am-partes .am-tab{position:absolute;z-index:1;width:72px}.am{--ht:clamp(62px,9.6vh,84px)}.am-5{--ht:clamp(44px,7.3vh,84px)}.am-con-par:not(.am-con-foto) .am-act .am-chips{justify-content:space-between}.am-con-par:not(.am-con-foto) .am-act{left:10px;right:10px;transform:none;width:auto}.am-tab{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;height:var(--ht);border:2px solid var(--suave);background:#fff;color:inherit;border-radius:18px;box-shadow:0 4px 0 var(--sombra);padding:4px 2px;font:500 .8rem/1.1 var(--cuerpo,"Hanken Grotesk",system-ui,sans-serif);cursor:pointer;text-align:center}.am-tab[aria-selected="true"]{background:var(--fuerte);border-color:var(--fuerte);color:#fff;font-weight:700;box-shadow:0 4px 0 var(--filo)}',
    '.am-ico{position:relative;display:grid;place-items:center;width:38px;height:38px}.am-ico img{width:42px;height:42px;object-fit:contain}.am-ico svg{width:32px;height:32px}.am-ico i{display:block;width:32px;height:32px;border-radius:50%;border:2px solid #0002}.am-ico img+i{position:absolute;right:-7px;bottom:-1px;width:16px;height:16px;border:2px solid #fff;box-shadow:0 0 0 1px #0003}.am-ico b{font:600 1.35rem/1 var(--t)}.am-ico b small{font:600 .68rem/1 var(--t);margin-left:1px}',
    '.am-abajo{flex:none;padding:6px 10px 12px}.am-abajo .am-tabs{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:5px}.am-abajo .am-tab{height:66px;font-size:.75rem;border-radius:14px}.am-act{position:absolute;z-index:2;left:50%;top:0;transform:translateX(-50%)}',
    '.am-con-foto:not(.am-con-par) .am-act{left:max(25%,86px);top:auto;bottom:6px}.am-con-par .am-lado-foto{padding-top:48px}.am-lado-foto{position:relative;flex:1 1 0;min-width:0;display:grid;place-items:center;padding-left:10px}.am-foto{display:block;max-width:100%;max-height:100%;width:100%;aspect-ratio:1;object-fit:contain;border-radius:16px;touch-action:none;cursor:grab}.am-con-par .am-lado-m{flex-grow:1.5}',
    '.am-ctrl{display:none;gap:8px;justify-content:center;padding:4px 8px 12px}.am-sec{background:#fff;color:inherit;border:2px solid var(--suave);border-radius:999px;padding:8px 16px;font:inherit;font-weight:600;cursor:pointer;min-height:44px}.am-pedido .am-sec{border-color:var(--sombra)}',
    '.am-bandeja{flex:none;height:min(57%,416px);display:flex;flex-direction:column;background:#fff;border-radius:26px 26px 0 0;box-shadow:0 -4px 0 var(--sombra);padding:12px max(12px,env(safe-area-inset-right,0px)) 14px max(12px,env(safe-area-inset-left,0px));position:relative;z-index:3}.am-op{flex:1;min-height:0;display:flex;flex-direction:column;overflow-y:auto;overflow-x:hidden;margin:0 -4px;padding:0 4px}',
    '.am-cab{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;margin-bottom:8px}.am-cab h3{margin:0;font:600 1.1rem/1.1 var(--t)}.am-cab h3 small{display:block;font:400 .84rem/1.2 "Hanken Grotesk",system-ui,sans-serif;color:var(--gris);margin-top:2px}.am-seg{flex:none;display:flex;background:var(--suave);border-radius:14px;padding:3px}.am-seg button{border:0;background:none;color:inherit;border-radius:11px;min-height:44px;padding:4px 13px;font:inherit;font-size:.92rem;font-weight:700;cursor:pointer}.am-seg button[aria-pressed="true"]{background:#fff;color:var(--fuerte)}',
    '.am-cartas{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.am-carta{border:2px solid var(--suave);background:#fff;color:inherit;border-radius:16px;padding:3px 1px 6px;font:500 .8rem/1.1 "Hanken Grotesk",system-ui,sans-serif;cursor:pointer;text-align:center;min-height:84px}.am-carta img{display:block;width:60px;height:60px;margin:0 auto 1px;object-fit:contain}.am-carta[aria-pressed="true"]{border-color:var(--fuerte);background:#FFF0F6;color:var(--fuerte);font-weight:700}',
    '.am-pag{display:flex;align-items:center;justify-content:center;gap:16px;margin-top:8px;font-weight:700;font-size:.92rem}.am-pag .am-red{width:44px;height:44px}',
    '.am-chips{display:flex;flex-wrap:wrap;gap:8px}.am-chip{border:2px solid var(--suave);background:#fff;color:inherit;border-radius:14px;padding:6px 12px;min-height:44px;font:inherit;font-size:.95rem;font-weight:600;cursor:pointer}.am-chip[aria-pressed="true"]{border-color:var(--fuerte);background:#FFF0F6;color:var(--fuerte);font-weight:700}.am-igual{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}.am-igual .am-chip{padding:6px 2px}.am-act .am-chips{flex-wrap:nowrap}.am-act .am-chip{white-space:nowrap}.am-cartas+.am-aviso,.am-chips+.am-cartas,.am-chips+.am-chips,.am-chips+.am-rosina,.am-cartas+.am-rosina,.am-sws+.am-rosina{margin-top:10px}',
    '.am-tams .am-chip{min-height:76px;font:600 1.5rem/1 var(--t)}.am-tams small{font-size:.8rem}.am-cual p{margin:0 0 6px;font-weight:700;font-size:.95rem}.am-cual .am-chips+p{margin-top:10px}',
    '.am-sws{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;max-width:400px;margin:0 auto;width:100%}.am-pieles{grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}.am-sw{aspect-ratio:1;min-width:0;border:0;background:none;cursor:pointer;padding:3px;border-radius:50%}.am-sw i{display:block;width:100%;height:100%;border-radius:50%;border:2px solid #0002}.am-sw[aria-checked="true"]{box-shadow:0 0 0 3px var(--fuerte)}',
    '.am-acomoda{font-size:.9rem;margin-top:8px}.am-acomoda p{margin:0 0 6px}.am-ajustes{display:grid;grid-template-columns:1fr 1fr;gap:4px 16px}.am-ajustes label{display:block;font-size:.88rem}.am-acomoda input{width:100%;min-height:36px;accent-color:var(--fuerte)}',
    '.am-pie{flex:none;display:flex;gap:10px;padding-top:10px}',
    // 3. el final
    '.am-final{flex:1;min-height:0;position:relative;display:flex;flex-direction:column;gap:12px;padding:4px 18px 14px;width:100%;max-width:1080px;margin:0 auto;overflow-y:auto}.am-tarjeta{position:relative;flex:1 1 0;min-height:230px;display:flex;flex-direction:column;background:#fff;border:7px solid #F28FC0;border-radius:28px;box-shadow:0 6px 0 var(--fuerte);padding:10px;text-align:center}.am-marco{position:relative;flex:1 1 0;min-height:0;border-radius:16px;background:linear-gradient(#fff,var(--suave));overflow:hidden}.am-tarjeta h3{margin:8px 0 0;font:600 1.5rem/1.1 var(--t);color:var(--fuerte);overflow-wrap:anywhere}.am-tarjeta p{margin:3px 0 0;font-size:.94rem}',
    '.am-acc{flex:none;display:flex;flex-direction:column;gap:10px}.am-acc .am-gran{flex:none}.am-nombre{flex:1;min-width:0;font-weight:700;font-size:.95rem;background:#fff;border-radius:16px;padding:8px 12px}.am-nombre input{display:block;width:100%;margin-top:4px;min-height:44px;border:2px solid var(--sombra);border-radius:12px;padding:6px 12px;font:600 1rem "Hanken Grotesk",system-ui,sans-serif;color:inherit;background:#fff}.am-acc .am-aviso{text-align:center;text-wrap:balance}',
    '.am-papel{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:4}.am-papel i{position:absolute;top:-24px;width:10px;height:18px;border-radius:5px;opacity:0}',
    // 4. el pedido
    '.am-pide{flex:1;min-height:0;overflow-y:auto;padding:4px 16px 20px}.am-pedido{background:#fff;border-radius:24px;box-shadow:0 5px 0 var(--sombra);padding:18px;max-width:680px;margin:0 auto}.am-pedido h3{margin:14px 0 8px;font:600 1.3rem/1.15 var(--t);color:var(--fuerte)}.am-fotos{display:flex;gap:10px;margin:10px 0;justify-content:center}.am-fotos img{flex:0 1 auto;min-width:0;max-width:100%;max-height:280px;object-fit:contain;border-radius:14px;border:2px solid var(--suave)}.am-fotos img+img:not([hidden]){width:48%}.am-fotos img:has(+img:not([hidden])){width:48%}',
    '.am-pedido ol{padding-left:22px;margin:12px 0}.am-pedido li{margin:0 0 14px}.am-pedido .am-chips{margin-top:8px}.am-pedido .am-aviso{margin:10px 0 0}.am-msj{white-space:pre-wrap;background:#F6F6F7;border-radius:14px;padding:12px;font:inherit;font-size:.92rem;margin:8px 0;overflow-wrap:anywhere}.am-pedido summary{cursor:pointer;min-height:44px;padding:10px 0;font-weight:700}.am-pedido label{display:flex;gap:8px;align-items:center;min-height:44px}.am-pedido input{flex:none;width:22px;height:22px;accent-color:var(--fuerte)}',
    '.am-boton{display:inline-flex;align-items:center;justify-content:center;background:var(--rosa-boton,#C2185B);color:var(--sobre-principal,#fff);border:0;border-radius:16px;box-shadow:0 4px 0 #8C0F40;padding:10px 22px;font:600 1.05rem/1.1 var(--titulo,"DynaPuff",system-ui,sans-serif);cursor:pointer;min-height:48px;text-decoration:none}',
    '.am-publica{border:2px solid var(--rosa-suave,#FBE4EF);border-radius:14px;padding:4px 14px;margin:10px 0}.am-publica summary{cursor:pointer;font-weight:700;min-height:44px;padding:10px 0}.am-publica p,.am-publica ul{font-size:.92rem;margin:8px 0}.am-publica ul{padding-left:20px}',
    // el puesto de la feria: código QR y «Nuevo cliente»
    '.am-qr{border:3px solid #F28FC0;border-radius:20px;padding:4px 16px 14px;margin:12px 0}.am-qr:not([open]){padding-bottom:4px}.am-qr>div{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px 22px}.am-qr canvas{flex:none;max-width:100%;height:auto;image-rendering:pixelated;cursor:zoom-in}.am-qr div .am-sec{margin:0 0 10px}.am-qr-gran{border:0;border-radius:0!important;padding:0;margin:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#fff}.am-qr-gran[open]{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}.am-qr-gran canvas{flex:none;image-rendering:pixelated}@media(min-width:720px){.am-pedido:has(.am-qr){max-width:1000px}.am-doble{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:center}.am-doble .am-fotos{flex-direction:column;align-items:center}.am-doble .am-fotos img{width:auto!important;max-height:340px}.am-doble .am-fotos:has(#am-img-ref:not([hidden])) img{max-height:230px}.am-doble .am-qr{margin:0;text-align:center}.am-doble .am-qr summary{display:none}.am-doble .am-qr>div{flex-direction:column;padding-top:14px}.am-doble .am-qr div div{flex:none}}.am-qr div div{flex:1 1 220px}.am-qr p{margin:0 0 8px}.am-qr p:first-child{font:600 1.2rem/1.2 var(--t);color:var(--fuerte)}.am-nuevo{width:100%;margin-top:14px}.am-quien .am-nuevo{width:auto;align-self:center;margin:0}.am-carga .am-sec,.am-sin .am-sec{display:block;margin:10px auto 0;pointer-events:auto}.am-carga{pointer-events:none}.am-sin{position:absolute;inset:0;display:grid;place-content:center;text-align:center;padding:16px;color:var(--gris);font-size:1rem}.am-sin[hidden]{display:none}',
    // la autorización de la foto
    '.am-permiso details{margin:0 0 18px}.am,.am-permiso{color-scheme:light only}.am-permiso{border:0;border-radius:24px;padding:0;width:min(600px,calc(100vw - 24px));max-height:min(88vh,88dvh);background:#fff;color:#2b2228;overflow:auto;scrollbar-width:thin}.am-permiso .am-falta{flex:1 0 100%;margin:0;font-weight:700;font-size:.92rem}.am-permiso::backdrop{background:#2b222880}.am-permiso>div{padding:20px 20px 0}.am-permiso h3{margin:0 0 8px!important;font-size:1.15rem;line-height:1.25}.am-permiso p{margin:0 0 10px;font-size:.95rem}.am-permiso a{color:var(--rosa-boton,#C2185B)}.am-permiso label{display:flex;gap:12px;align-items:flex-start;background:var(--rosa-suave,#FBE4EF);border-radius:14px;padding:12px;margin:0 0 18px;font-weight:700;cursor:pointer}.am-permiso input{flex:none;width:24px;height:24px;margin:0;accent-color:var(--rosa-boton,#C2185B)}.am-permiso fieldset{border:2px solid var(--rosa-suave,#FBE4EF);border-radius:14px;padding:4px 14px 10px;margin:0 0 18px;display:flex;flex-wrap:wrap;gap:8px}.am-permiso legend{font-weight:700;padding:0 6px}.am-permiso fieldset label{margin:0;padding:10px 18px;align-items:center;min-height:44px}.am-permiso .am-fin{position:sticky;bottom:0;background:#fff;display:flex;flex-wrap:wrap;gap:10px;padding:12px 20px 16px;border-top:2px solid var(--rosa-suave,#FBE4EF)}.am-permiso .am-boton{flex:1 1 auto;margin:0}.am-permiso .am-boton:disabled{background:#8a7f85;box-shadow:none;cursor:not-allowed}',
    // pantallas bajitas: la frase de Rosina cede el lugar a las opciones
    '@media(max-width:719px) and (max-height:739px){.am-bandeja{height:max(58.5%,368px)}.am-op .am-rosina.am-sobra{display:none}.am-carta{min-height:78px}.am-pag{margin-top:5px}.am-chips+.am-cartas{margin-top:6px}.am-quien{gap:9px}.am-quien .am-rosina img{width:52px;height:52px}.am-quien .am-aviso{font-size:.8rem}.am-top{padding-top:6px;padding-bottom:6px}.am-tab{gap:0;font-size:.76rem;line-height:1}.am-ico{width:32px;height:32px}.am-ico img{width:34px;height:34px}.am-ico i{width:26px;height:26px}.am-cab{margin-bottom:4px}.am-tams .am-chip{min-height:50px}.am-cual p{margin-bottom:3px;font-size:.86rem}.am-cual .am-chips+p{margin-top:5px}.am-cab:not(:has(.am-seg)):not(:has(small)){min-height:26px}.am-con-foto .am-op .am-rosina:has(#am-vimos) img{display:none}.am-op #am-vimos{font-size:.84rem;padding:7px 10px;line-height:1.25}.am-op #am-vimos:before{display:none}.am-acomoda{font-size:.82rem;line-height:1.25;margin-top:6px}.am-acomoda p{margin-bottom:2px}.am-ajustes label{font-size:.8rem}.am-acomoda input{min-height:28px}}@media(max-width:719px){.am-op .am-rosina.am-lleno{display:none}}',
    '@media(max-width:719px) and (max-height:739px){.am{--ht:46px}.am-5{--ht:44px}.am-5 .am-bandeja{height:calc(100% - 250px)}.am-partes .am-tab{padding:1px 2px;font-size:.68rem;border-radius:14px}.am-partes .am-ico{width:25px;height:25px}.am-partes .am-ico img{width:27px;height:27px}.am-partes .am-ico i{width:20px;height:20px}.am-partes .am-ico img+i{width:13px;height:13px}.am-partes .am-ico b{font-size:1.1rem}.am-partes .am-ico svg{width:25px;height:25px}}',
    // tableta acostada y computador: el muñeco a la izquierda y la bandeja a la derecha
    '@media(min-width:720px){.am-top{padding:12px 24px;gap:12px}.am-logo{display:block}.am-red{width:50px;height:50px}.am-vestir{flex-direction:row;gap:18px;padding:0 24px 22px;width:100%;max-width:1500px;margin:0 auto}.am-bandeja{width:clamp(340px,36vw,450px);height:auto;border-radius:28px;box-shadow:0 5px 0 var(--sombra);padding:18px}.am-ctrl{display:flex}.am-partes .am-tab{width:clamp(84px,9vw,112px);font-size:.95rem}.am{--ht:clamp(74px,14vh,112px)}.am-5{--ht:clamp(55px,12vh,112px)}.am-partes .am-ico{width:48px;height:48px}.am-partes .am-ico img{width:50px;height:50px}.am-abajo .am-tab{height:78px;font-size:.88rem}.am-quienes{grid-template-columns:repeat(4,1fr);max-height:480px}.am-quien{justify-content:center}.am-quien .am-fila{width:100%;max-width:620px;margin:8px auto 0}.am-quien .am-rosina{align-self:center}.am-carta{font-size:.86rem;min-height:98px}.am-carta img{width:72px;height:72px}.am-op{gap:0}.am-op .am-rosina{margin-top:14px}.am-final{flex-direction:row;align-items:center;gap:40px;padding-bottom:28px}.am-tarjeta{align-self:stretch;max-height:680px;margin:auto 0;height:100%}.am-acc{flex:0 0 min(400px,40%);gap:16px}.am-tarjeta h3{font-size:2rem}}',
    '@media(min-width:720px) and (max-height:560px){.am-quien .am-rosina{display:none}.am-quienes{min-height:120px}.am-quien .am-fila{margin-top:0}.am-quien{padding-bottom:8px;gap:10px}.am-carta{min-height:70px;font-size:.76rem}.am-carta img{width:50px;height:50px}.am-pag{margin-top:4px}.am-chips+.am-cartas{margin-top:6px}.am-pie{padding-top:6px}.am-sws{gap:3px}.am-tarjeta{min-height:0}.am-final{padding-bottom:10px}.am-acc{gap:9px}.am-logo{height:44px}.am-top{padding:6px 24px}.am-red{width:44px;height:44px}.am-ctrl,.am-op .am-rosina:not(:has(#am-vimos)){display:none}.am-tams .am-chip{min-height:50px}.am-cab{margin-bottom:4px}.am-cual p{margin-bottom:2px;font-size:.86rem}.am-cual .am-chips+p{margin-top:4px}.am-con-foto .am-op .am-rosina img{display:none}.am-op #am-vimos{font-size:.8rem;padding:5px 10px;line-height:1.2}.am-op #am-vimos:before{display:none}.am-acomoda{font-size:.78rem;line-height:1.2;margin-top:4px}.am-acomoda p{margin-bottom:0}.am-ajustes label{font-size:.78rem}.am-acomoda input{min-height:22px}.am-cab:not(:has(.am-seg)):not(:has(small)){min-height:24px}.am-vestir{padding-bottom:10px}.am-bandeja{padding:10px 14px}}',
    '@media(max-width:719px){.am-abajo:has([data-parte=extra]) .am-tabs{grid-auto-flow:row;grid-template-columns:repeat(4,minmax(0,1fr))}.am-abajo:has([data-parte=extra]) .am-tab{height:48px;padding:1px 2px;gap:0;font-size:.7rem;line-height:1;border-radius:13px}.am-abajo:has([data-parte=extra]) .am-ico{width:22px;height:22px}.am-abajo:has([data-parte=extra]) .am-ico img{width:24px;height:24px}.am-abajo:has([data-parte=extra]) .am-ico i{width:18px;height:18px}.am-abajo:has([data-parte=extra]) .am-ico img+i{width:12px;height:12px}.am-abajo:has([data-parte=extra]) .am-ico b{font-size:1rem}.am-abajo:has([data-parte=extra]) .am-ico svg{width:22px;height:22px}}',
    '@media(max-width:719px) and (max-height:739px){.am-abajo:has([data-parte=extra]) .am-tabs{grid-template-columns:repeat(7,minmax(0,1fr));gap:3px}.am-abajo:has([data-parte=extra]) .am-tab{font-size:0;height:46px}.am-abajo:has([data-parte=extra]) .am-ico{width:32px;height:32px}.am-abajo:has([data-parte=extra]) .am-ico img{width:34px;height:34px}.am-abajo:has([data-parte=extra]) .am-ico i{width:24px;height:24px}.am-abajo:has([data-parte=extra]) .am-ico svg{width:28px;height:28px}.am-abajo:has([data-parte=extra]) .am-ico img+i{right:-3px}}',
    '@media(min-width:720px) and (max-height:560px){.am-abajo:has([data-parte=extra]) .am-tab{font-size:.63rem}.am-abajo:has([data-parte=barba]) .am-tab{font-size:.54rem;letter-spacing:-.03em;padding:0}.am-abajo:has([data-parte=barba]) .am-ico{width:32px;height:32px}.am-abajo:has([data-parte=barba]) .am-ico img{width:33px;height:33px}.am-partes [data-parte=abajo]{font-size:.76rem}.am-partes [data-parte=extra]{font-size:.8rem;gap:0}.am-partes [data-parte=extra] .am-ico{width:32px;height:32px}.am-partes [data-parte=extra] .am-ico img{width:34px;height:34px}}',
    '@media(max-width:719px){.am-cartas.am-cinco{grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}.am-cinco .am-carta{font-size:.66rem;padding-left:1px;padding-right:1px}.am-cinco .am-carta img{width:54px;height:54px}}',
    '.am-acc-tres .am-chip{display:flex;align-items:center;justify-content:center;gap:4px}.am-acc-tres svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.am-acc-tres+.am-sws{margin-top:8px}@media(max-width:719px) and (max-height:739px){.am-acc-tres+.am-sws{margin-top:0;gap:0 3px;max-width:327px}.am-acc-tres~.am-rosina.am-lleno{display:none}}@media(min-width:720px) and (max-height:560px){.am-acc-tres:has(+.am-sws){display:none}.am-acc-tres+.am-cartas .am-carta img{width:44px;height:44px}}', // en el celular acostado no caben los tres botones con los colores: se vuelve con «Modelo»
    '@media(prefers-reduced-motion:no-preference){.am-lienzo{transition:transform .35s cubic-bezier(.3,1.3,.5,1)}.am-brinca{animation:am-brinca .38s}@keyframes am-brinca{35%{scale:1.04 .95}70%{scale:.98 1.03}}.am-pant{animation:am-entra .28s ease-out}@keyframes am-entra{from{opacity:0;translate:0 14px}}.am-papel i{animation:am-cae var(--d) var(--r) ease-in}@keyframes am-cae{0%{opacity:1;transform:rotate(0)}85%{opacity:1}100%{opacity:0;transform:translate(var(--x),95vh) rotate(var(--g))}}.am-tarjeta{animation:am-gana .5s cubic-bezier(.3,1.5,.5,1)}@keyframes am-gana{from{transform:scale(.8);opacity:0}}}'
  ].join('');
  document.head.appendChild(css);

  var TRAZO = { atras: 'M15 5l-7 7 7 7', sig: 'M9 5l7 7-7 7', undo: 'M9 5L4 10l5 5M4 10h10a5.5 5.5 0 0 1 0 11h-3', dado: 'M5 4h14v16H5zM9 8.5h.01M15 8.5h.01M12 12h.01M9 15.5h.01M15 15.5h.01', mudo: 'M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4', son: 'M4 10v4h4l5 4V6L8 10zM17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11', girar: 'M20 12a8 8 0 1 1-3-6l3 2M20 3v5h-5', ok: 'M5 13l5 5L20 7' };
  function dib(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + TRAZO[n] + '"/></svg>'; }
  function redondo(id, n, t, extra) { return '<button type="button" class="am-red" id="' + id + '" aria-label="' + t + '" title="' + t + '"' + (extra || '') + '>' + (TRAZO[n] ? dib(n) : n) + '</button>'; }
  var AVISO_FOTO = 'Tu foto no sale de tu celular o computador: aquí solo miramos los colores y la ropa para proponerte el muñeco. No la guardamos ni nos llega.';
  var MARCA = raiz.dataset.marca || '', WEB = raiz.dataset.web === 'si'; // data-web="si": la página pública (31-dic-2026). La foto solo se lee en el aparato del cliente (si quiere que nos llegue, la sube en Personaliza), sin «Nuevo cliente» y con el código QR solo en pantallas anchas
  raiz.innerHTML = '<div class="am"><header class="am-top">' + redondo('inicio', 'atras', 'Volver') + (MARCA ? '<img class="am-logo" src="' + MARCA + 'logo.webp" width="560" height="331" alt="Lana Rosa Crochet">' : '') + '<h2 class="am-tit" id="am-tit" tabindex="-1"></h2>' + redondo('am-girar', 'girar', 'Girar el muñeco', ' aria-pressed="false"') + redondo('ayuda', '?', '¿Cómo funciona?') + redondo('am-son', 'mudo', 'Prender los sonidos', ' aria-pressed="false"') + '</header>' +
    '<div class="am-cuerpo"><section class="am-quien am-pant" data-pant="quien"><div id="am-quien"></div><div class="am-quienes" id="am-quienes" role="group" aria-label="¿A quién vas a tejer?"></div>' +
    '<div class="am-fila"><label class="am-gran am-foto-si" id="am-con-foto"><span id="am-foto-txt">Con mi foto</span><input type="file" accept="image/*" id="am-archivo" aria-label="Con mi foto"></label><button type="button" class="am-gran am-si" id="am-yo">Armarlo yo</button></div>' + (MARCA && !WEB ? '<button type="button" class="am-sec am-nuevo" data-nuevo="1" hidden>Nuevo cliente</button>' : '') +
    '<p class="am-aviso" id="am-privado">Mientras diseñas, tu foto se queda en tu celular o computador: esta página no la guarda. Solo nos llega si tú nos la envías por WhatsApp.</p></section>' +
    '<section class="am-vestir am-pant" data-pant="vestir" hidden><div class="am-vista"><div class="am-dos"><div class="am-act" id="am-act" hidden></div><div class="am-lado-foto" id="am-lado-foto" hidden><canvas class="am-foto" id="am-foto" width="500" height="500" tabindex="0" role="img" aria-label="Tu foto. Arrástrala para acomodarla."></canvas></div><div class="am-lado-m"><canvas class="am-lienzo" id="am-lienzo" role="img" tabindex="0" aria-label="Tu muñeco"></canvas>' +
    '<div class="am-partes" id="am-partes" hidden></div><div class="am-carga" id="am-carga">Preparando tu muñeco…</div></div></div><div class="am-abajo" id="am-abajo" hidden></div>' +
    '<div class="am-ctrl"><button type="button" class="am-sec" id="am-frente">De frente</button><button type="button" class="am-sec" id="am-lado">De lado</button><button type="button" class="am-sec" id="am-atras">Por detrás</button></div></div>' +
    '<div class="am-bandeja"><div class="am-op"><div id="am-op"></div><div class="am-acomoda" id="am-acomoda" hidden><p id="am-guia"></p><div class="am-ajustes"><label>Acercar la foto <input type="range" id="am-zoom" min="100" max="900" value="100"></label><label><span id="am-oval-t">Tamaño del óvalo</span> <input type="range" id="am-oval" min="45" max="175" value="100"></label></div></div></div>' +
    '<div class="am-pie">' + redondo('am-dado', 'dado', 'Sorpréndeme') .replace('am-red', 'am-red am-cuad') + redondo('am-deshacer', 'undo', 'Deshacer').replace('am-red', 'am-red am-cuad') + '<button type="button" class="am-gran am-si" id="am-listo"></button></div></div></section>' +
    '<section class="am-final am-pant" data-pant="final" hidden><div class="am-papel" id="am-papel" aria-hidden="true"></div><div class="am-tarjeta"><div class="am-marco"><canvas class="am-lienzo" id="am-final-lienzo" role="img" tabindex="0"></canvas><div class="am-sin" id="am-sin" role="status" hidden></div></div><h3 id="am-final-t"></h3><p id="am-final-d"></p></div>' +
    '<div class="am-acc"><div class="am-rosina">' + (MARCA ? '<img src="' + MARCA + 'rosina-corazon.webp?v=2" alt="Rosina" width="72" height="72">' : '') + '<label class="am-nombre"><span id="am-nombre-t"></span><input type="text" id="am-nombre" maxlength="24" autocomplete="off" placeholder="Si quieres, ponle nombre"></label></div>' +
    '<button type="button" class="am-gran am-si" id="am-usar">Pedir por WhatsApp</button><button type="button" class="am-gran" id="am-seguir">Seguir cambiando</button><p class="am-aviso">Es una imagen de referencia: tu muñeco se teje a mano y puede variar un poco. Antes de despacharlo te enviamos una foto para que lo apruebes.</p></div></section>' +
    '<section class="am-pide am-pant" data-pant="pedir" hidden><div class="am-pedido" id="am-pedido" tabindex="-1"></div></section></div></div>';
  var VERSION_PERMISO = '29-dic-2026, segunda', PERMISO = null, PUBLICA = ''; // PUBLICA: si deja publicar el amigurumi terminado (si, no o sin contestar). PERMISO: lo que la persona autorizó para la foto que está puesta
  var $id = function (i) { return document.getElementById(i); }, am = raiz.querySelector('.am'), op = $id('am-op'), ped = $id('am-pedido');
  if (WEB) { $id('am-foto-txt').textContent = 'Tengo una foto'; document.getElementById('am-archivo').setAttribute('aria-label', 'Tengo una foto'); $id('am-privado').textContent = AVISO_FOTO; } // en la web la foto solo propone el muñeco: no se guarda, no se envía y no va en el pedido. Por eso no sale la ventana de autorización, que es para cuando nos llega la foto

  function chips(id, lista, val, extra, clase) {
    return '<div class="am-chips ' + (clase || '') + '" role="group">' + lista.map(function (x) { return '<button type="button" class="am-chip" data-' + id + '="' + x[0] + '"' + (extra || '') + ' aria-pressed="' + (x[0] === val) + '">' + (x[2] || esc(x[1])) + '</button>'; }).join('') + '</div>';
  }
  // Nombres cortos para las tarjetas; el nombre completo queda para el lector de pantalla y para el pedido
  var CORTO = { m: { melena: 'Flequillo', largo: 'Largo', lado: 'De lado', crespo: 'Crespo', rizado: 'Largo rizado', cola: 'Cola', coletas: 'Coletas', trenza: 'Trenza', trenzas: 'Dos trenzas', mono: 'Moño', monitos: 'Dos moñitos', sisa: 'Manga sisa', larga: 'Manga larga', vmmedia: 'A medio brazo', corta: 'Falda corta', falda: 'Falda larga' }, h: { clasico: 'De lado', copete: 'Copete', flequillo: 'Flequillo', rizos: 'Crespo', ras: 'Al ras', suelto: 'Largo' }, x: { abrigo: 'Abrigo', gorro: 'Gorro', gorra: 'Gorra', pescador: 'Pescador', sombrero: 'De ala', redondas: 'Redondas en hilo', cuadradas: 'Cuadradas en hilo', redondasalambre: 'Redondas de alambre', cuadradasalambre: 'Cuadradas de alambre' } };
  function cabe() { return innerWidth > 719 ? (innerHeight > 700 ? 12 : innerHeight > 560 ? 8 : 4) : innerHeight > 739 ? 8 : 4; } // tarjetas por página: nunca una barra que se deslice
  function cartas(id, lista, val, g) { // por páginas, con flechas y «1 de 2»
    var n = cabe(), cinco = (n === 4 || id === 'gorro' || id === 'gafas') && lista.length === 5 && innerWidth < 720; if (cinco) n = 5; /* cinco caben en una sola fila: así no hacen falta las flechas */ var t = Math.ceil(lista.length / n), i = lista.map(function (x) { return x[0]; }).indexOf(val); if (E.pag == null) E.pag = Math.max(0, Math.floor(i / n)); E.pag = Math.min(E.pag, t - 1);
    return '<div class="am-cartas' + (cinco ? ' am-cinco' : '') + '" role="group">' + lista.slice(E.pag * n, E.pag * n + n).map(function (x) { return '<button type="button" class="am-carta" data-' + id + '="' + x[0] + '" aria-pressed="' + (x[0] === val) + '" aria-label="' + esc(x[1]) + '" title="' + esc(x[1]) + '"><img src="' + MINI + x[2] + '.webp' + V + '" alt="" width="72" height="72">' + esc((CORTO[g] || {})[x[0]] || x[1]) + '</button>'; }).join('') + '</div>' +
      (t > 1 ? '<div class="am-pag"><button type="button" class="am-red" data-pag="' + (E.pag - 1) + '" aria-label="Página anterior"' + (E.pag ? '' : ' disabled') + '>' + dib('atras') + '</button><span aria-live="polite">' + (E.pag + 1) + ' de ' + t + '</span><button type="button" class="am-red" data-pag="' + (E.pag + 1) + '" aria-label="Página siguiente"' + (E.pag < t - 1 ? '' : ' disabled') + '>' + dib('sig') + '</button></div>' : '');
  }
  function muestras_(f, z, titulo) { // los hilos para pintar una parte; en la piel solo van los tonos de piel
    var act = color(f, z), l = z === 'piel' ? HILOS.filter(function (h) { return PIELES.indexOf(h[0]) >= 0; }) : z === 'gafas' && deAlambre(f) ? ALAMBRE : HILOS;
    return '<div class="am-sws' + (z === 'piel' ? ' am-pieles' : '') + '" role="radiogroup" aria-label="' + esc(titulo) + '">' + l.map(function (h) { return '<button type="button" class="am-sw" role="radio" data-hilo="' + esc(h[0]) + '" aria-checked="' + (h[0] === act) + '" aria-label="' + esc(h[0]) + '" title="' + esc(h[0]) + '"><i style="background:' + h[1] + '"></i></button>'; }).join('') + '</div>';
  }
  var ZAPATO = 'M4 9c0-2 1-4 3-4h5c1.5 0 2 1 2.5 3 .8 3.2 2.5 4.5 6 5.5 4 1.2 7.5 2.5 7.5 6v2.5c0 1.5-1 2-2 2H6c-1.5 0-2-.8-2-2z';
  function icono(f, z) { // dibujo de cada parte, con lo que lleva puesto y su color
    var g = f.clase, img = function (n) { return '<img src="' + MINI + n + '.webp' + V + '" alt="" width="42" height="42">'; }, gota = function () { return '<i style="background:' + HEX[color(f, z)] + '"></i>'; };
    if (z === 'tam') return '<b>' + f.tam + '<small>cm</small></b>'; if (z === 'dis') return img(f.esp + '-' + diseno(f)[0]);
    if (z === 'barba') return f.barba ? img('yh-' + f.barba) + gota() : img('yh-0').replace('<img', '<img style="opacity:.45"');
    if (z === 'pelo') return img('p' + g + '-' + f.pelo[g]) + gota(); if (z === 'arriba' && vestido(f)) return img('v-' + f.arriba.m.slice(1)) + gota(); if (z === 'abajo' && vestido(f)) return img('v-l-' + f.abajo.m); if (z === 'arriba' || z === 'abajo') return f[z][g] === '0' ? img('a' + g + '-0') : img((z === 'arriba' ? 'a' : 'b') + g + '-' + f[z][g]) + gota();
    if (z === 'extra') { var a = ['gorro', 'gafas', 'abrigo'].filter(function (k) { return lleva(f, k); })[0]; z = a; return a ? img('x' + g + '-' + cual(f, a)) + gota() : img('x' + g + '-gorro').replace('<img', '<img style="opacity:.45"'); }
    if (z === 'zapatos' && f.zapato) return img('z-' + f.zapato) + gota();
    if (z === 'zapatos') return '<svg viewBox="0 0 32 28" aria-hidden="true"><path d="' + ZAPATO + '" fill="' + HEX[color(f, z)] + '" stroke="#6d5f67" stroke-width="1.5" stroke-linejoin="round"/><path d="M4 21h24" stroke="#6d5f67" stroke-width="1.5"/></svg>';
    return gota();
  }
  function rotulo(f, z) { // el nombre corto que va en el botón
    if (z[0] === 'tam') return E.quien === 'pareja' ? 'Quién y tamaño' : 'Tamaño'; if (z[0] === 'base') return diseno(f)[4] > 1 ? 'Color 1' : 'Color'; if (z[0] === 'dos') return 'Color 2';
    if (z[0] === 'arriba' && f.clase === 'm' && f.arriba.m !== '0' && !vestido(f)) return 'Blusa'; if (z[0] !== 'abajo' || vestido(f)) return z[1]; var k = f.abajo[f.clase]; return k === 'pantalon' ? 'Pantalón' : k === 'pantaloneta' ? 'Pantaloneta' : k === 'short' ? 'Short' : k !== '0' ? 'Falda' : f.clase === 'h' ? 'Pantalón' : 'Falda o pantalón';
  }
  function botones(f, lados) { // las partes, todas a la vista: a los lados del muñeco o en una fila debajo
    var ps = partes(f), mitad = Math.ceil(ps.length / 2);
    return '<div class="am-tabs" role="tablist" aria-label="Partes del muñeco">' + ps.map(function (z, i) { var izq = i < mitad, n = izq ? mitad : ps.length - mitad, k = izq ? i : i - mitad;
      return '<button type="button" class="am-tab" role="tab" data-parte="' + z[0] + '" aria-label="' + esc(z[1]) + '" aria-selected="' + (z[0] === botonDe(f.parte)) + '"' + (lados ? ' style="' + (izq ? 'left' : 'right') + ':12px;top:' + (n > 1 ? 'calc(4px + (100% - var(--ht) - 14px) * ' + k / (n - 1) * (n === 2 ? 0.6 : 1) + ')' : '30%') + '"' : '') + '><span class="am-ico">' + icono(f, z[0]) + '</span>' + esc(rotulo(f, z)) + '</button>'; }).join('') + '</div>';
  }
  // Rosina acompaña con frases fijas (no es el chat): un consejo según la parte que está abierta. Solo si la página trae sus dibujos (data-marca)
  var DICE = { piel: ['tejiendo', 'Empecemos por el tono de piel.'], pelo: ['gancho', '¡El cabello le da mucha personalidad!'], barba: ['lupa', '¿Lleva barba o bigote?'], arriba: ['ovillo', 'Ahora la ropa. Escoge la prenda y su color.'], abajo: ['ovillo', 'Combina esta prenda con la de arriba.'], abrigo: ['ovillo', '¿Le ponemos un abrigo?'], gorro: ['idea', 'El gorro va con el cabello suelto o corto.'], gafas: ['lupa', '¿Usa gafas?'], zapatos: ['lista', 'Escoge los zapatos y su color.'], tam: ['idea', 'Mira la regla: así de alto quedaría.'], dis: ['lupa', '¿Cuál se parece más a tu mascota?'], base: ['tejiendo', 'Escoge el color principal de su pelito.'], dos: ['tejiendo', 'Este color va en los detalles.'] };
  function habla(dibujo, texto, clase, id) { return '<div class="am-rosina ' + (clase || '') + '">' + (MARCA ? '<img src="' + MARCA + 'rosina-' + dibujo + '.webp?v=2" alt="Rosina" width="72" height="72">' : '') + '<p' + (id ? ' id="' + id + '"' : '') + '>' + texto + '</p></div>'; }
  var LOGO = null; if (MARCA) { LOGO = new Image(); LOGO.src = MARCA + 'logo.webp'; }
  var CLASES = [['m', 'Mujer'], ['h', 'Hombre'], ['a', 'Mascota']];
  function vistas(f) { // lo que se puede cambiar en la parte abierta: modelo y color
    var g = f.clase, p = f.parte; if (p === 'piel' && g !== 'a') return [['modelo', 'Color'], ['boca', 'Boca']]; if (p === 'pelo' || p === 'zapatos' || p === 'barba' && f.barba) return [['modelo', 'Modelo'], ['color', 'Color']]; if (p === 'barba') return [];
    if (GRUPO[p]) return lleva(f, p) ? [['modelo', 'Modelo'], ['color', 'Color']] : [];
    return (p === 'arriba' || p === 'abajo' && !vestido(f)) && f[p][g] !== '0' ? [['modelo', 'Modelo'], ['color', 'Color']] : [];
  }
  function bandeja(f) { // lo que se escoge en la parte que está abierta
    var g = f.clase, p = f.parte, vs = vistas(f), v = vs.some(function (x) { return x[0] === E.seg; }) ? E.seg : 'modelo', par = E.quien === 'pareja', t = nombre(partes(f), botonDe(p)), sub = '', h = '', lleno = false, d = p === 'piel' && v === 'boca' ? ['idea', 'Los amigurumis casi siempre van sin boca. Tú escoges.'] : DICE[p];
    if (p === 'foto') { t = 'Acomoda tu foto'; h = f.vimos ? habla('lista', esc(f.vimos), '', 'am-vimos') : ''; d = null; }
    else if (p === 'tam') { if (par) { t = 'Muñeco ' + (E.act + 1); h = '<div class="am-cual"><p>¿Quién es?</p>' + chips('clase', CLASES, f.clase, ' data-cual="' + E.act + '"', 'am-igual') + '<p>¿De qué tamaño?</p></div>'; }
      h += chips('tam', TAMS.map(function (x) { return [x, x, x + ' <small>cm</small>']; }), f.tam, '', 'am-igual am-tams'); }
    else if (p === 'dis') { h = chips('esp', Object.keys(ANIMALES).map(function (a) { return [a, ANIMALES[a]]; }), f.esp, '', 'am-igual') + cartas('dis', LISTA.mascotas[f.esp].map(function (x) { return [x[0], x[1], f.esp + '-' + x[0]]; }), diseno(f)[0]); lleno = true; }
    else if (v === 'boca') h = chips('boca', [['no', 'Sin boca'], ['si', 'Con boca']], f.boca ? 'si' : 'no', '', 'am-igual am-barba');
    else if (p === 'barba' && v === 'modelo') { h = cartas('barba', BARBAS.map(function (x) { return [x[0], x[1], 'yh-' + x[0]]; }), f.barba || '0'); sub = f.barba ? nombre(BARBAS, f.barba) : 'Si quieres'; }
    else if (p === 'zapatos' && v === 'modelo') { h = cartas('zapato', CALZADO.map(function (x) { return [x[0], x[1], 'z-' + x[0]]; }), f.zapato || '0'); sub = nombre(CALZADO, f.zapato || '0'); }
    else if (GRUPO[p] && v === 'modelo') { h = cartas(p, [['0', { abrigo: 'Sin abrigo', gorro: 'Sin gorro', gafas: 'Sin gafas' }[p], 'x' + g + '-0' + (p === 'abrigo' ? 'a' : '')]].concat(EXTRA.filter(function (x) { return GRUPO[p].indexOf(x[0]) >= 0; }).map(function (x) { return [x[0], x[1], 'x' + g + '-' + x[0]]; })), cual(f, p) || '0', 'x'); sub = lleva(f, p) ? nombre(EXTRA, cual(f, p)) : 'Si quieres'; if (f.aviso) d = ['idea', f.aviso]; }
    else if (v === 'color' || p === 'piel' || !vs.length && p !== 'arriba' && p !== 'abajo') { h = muestras_(f, p, GRUPO[p] ? nombre(ACC, p) : t); sub = color(f, p); lleno = p !== 'piel'; }
    else if (p === 'pelo') { h = cartas('pelo', LISTA.pelos[g].map(function (x) { return [x[0], x[1], 'p' + g + '-' + x[0]]; }), f.pelo[g], g); sub = nombre(LISTA.pelos[g], f.pelo[g]); lleno = !f.aviso; if (f.aviso) d = ['idea', f.aviso]; }
    else if (p === 'arriba' && vestido(f)) { h = cartas(p, VESTIDO.map(function (x) { return [x[0], x[1], 'v-' + x[0].slice(1)]; }), f.arriba.m, 'm'); sub = nombre(VESTIDO, f.arriba.m); }
    else if (p === 'abajo' && vestido(f)) { h = cartas(p, LARGOS.map(function (x) { return [x[0], x[1], 'v-l-' + x[0]]; }), f.abajo.m); sub = nombre(LARGOS, f.abajo.m); d = ['ovillo', '¿Corto o largo?']; }
    else { h = cartas(p, [['0', 'Sin prenda', 'a' + g + '-0']].concat(LISTA[p][g].map(function (x) { return [x[0], x[1], (p === 'arriba' ? 'a' : 'b') + g + '-' + x[0]]; })), f[p][g], g); sub = f[p][g] === '0' ? 'Escoge una' : nombre(LISTA[p][g], f[p][g]); }
    if (p === 'arriba' && g === 'm' && v === 'modelo') h = chips('prenda', [['blusa', 'Blusa'], ['vestido', 'Vestido']], vestido(f) ? 'vestido' : 'blusa', '', 'am-igual am-prenda') + h;
    if (GRUPO[p]) h = chips('acc', ACC.map(function (x) { return [x[0], x[1], x[1] + (lleva(f, x[0]) ? dib('ok') : '')]; }), p, '', 'am-igual am-acc-tres') + h; // la marca dice cuáles lleva puestos
    return '<div class="am-cab"><h3>' + esc(t) + (sub ? '<small aria-live="polite">' + esc(sub.charAt(0).toUpperCase() + sub.slice(1)) + '</small>' : '') + '</h3>' + (vs.length ? '<div class="am-seg" role="group" aria-label="Qué cambiar">' + vs.map(function (x) { return '<button type="button" data-seg="' + x[0] + '" aria-pressed="' + (x[0] === v) + '">' + x[1] + '</button>'; }).join('') + '</div>' : '') + '</div>' + h +
      (d && !(foto && v === 'color') ? habla(d[0], '<b>' + d[1] + '</b>', (lleno ? 'am-lleno ' : '') + (p === 'tam' && par || p === 'arriba' || p === 'abajo' || GRUPO[p] && !f.aviso ? 'am-sobra' : '')) : '');
  }
  var QUIENES = [['mujer', 'Una mujer'], ['hombre', 'Un hombre'], ['pareja', 'Una pareja'], ['mascota', 'Una mascota']], TITULO = { quien: '¿A quién vas a tejer?', final: '¡Quedó hermoso!', pedir: 'Tu pedido' };
  function pintarOpciones() { // repinta la pantalla que está a la vista
    var f = F(), par = E.quien === 'pareja', ve = E.pant === 'vestir';
    [].forEach.call(raiz.querySelectorAll('.am-pant'), function (s) { s.hidden = s.dataset.pant !== E.pant; });
    $id('am-tit').textContent = TITULO[E.pant] || (par ? 'Viste tu pareja' : per(f) ? 'Viste tu muñeco' : 'Arma tu mascota'); $id('am-girar').hidden = !ve; $id('ayuda').hidden = ve;
    if (E.pant === 'quien') {
      $id('am-quien').innerHTML = habla('saludo', WEB ? '<b>¡Hola!</b> Escoge a quién quieres tejer y cómo vas a empezar.' : '<b>¡Hola!</b> Escoge a quién quieres tejer y cómo vas a empezar.');
      $id('am-quienes').innerHTML = QUIENES.map(function (q) { return '<button type="button" class="am-quien-c" data-quien="' + q[0] + '" aria-pressed="' + (q[0] === E.quien) + '"><span' + (MARCA ? ' style="background-image:url(' + MARCA + 'q-' + q[0] + '.webp?v=14)"' : '') + '></span>' + q[1] + '<i>' + dib('ok') + '</i></button>'; }).join('');
      $id('am-foto-txt').textContent = foto ? 'Cambiar mi foto' : WEB ? 'Tengo una foto' : 'Con mi foto'; var nv = raiz.querySelector('.am-quien .am-nuevo'); if (nv) { nv.hidden = !E.modo && !foto; nv.textContent = 'Nuevo cliente'; } return;
    }
    if (E.pant === 'final') { var ds = visibles().map(describe), nom = E.nombre; $id('am-nombre-t').textContent = par ? '¿Cómo se llaman?' : '¿Cómo se llama?'; $id('am-final-t').textContent = nom || ds.map(function (d) { return d.t; }).join(' y '); $id('am-final-d').textContent = (nom ? ds.map(function (d) { return d.t; }).join(' y ') + '. ' : '') + (par ? 'Tejidos a mano' : 'Tejido a mano'); return; }
    if (!ve) return;
    var ps = partes(f); if (!ps.some(function (z) { return z[0] === botonDe(f.parte); }) && !(foto && f.parte === 'foto')) f.parte = ps[0][0];
    var lados = !par && !foto; // un solo muñeco: las partes van a los lados, como en un videojuego
    $id('am-partes').innerHTML = lados ? botones(f, true) : ''; $id('am-partes').hidden = !lados; am.classList.toggle('am-5', lados && ps.length > 8); $id('am-abajo').innerHTML = lados ? '' : botones(f, false); $id('am-abajo').hidden = lados;
    $id('am-act').hidden = !(par || foto); $id('am-act').innerHTML = '<div class="am-chips">' + (par ? E.figs.map(function (x, i) { return '<button type="button" class="am-chip" data-act="' + i + '" aria-pressed="' + (i === E.act) + '">' + (i + 1) + '. ' + (x.clase === 'a' ? ANIMALES[x.esp] : nombre(CLASES, x.clase)) + '</button>'; }).join('') : '') + (foto ? '<button type="button" class="am-chip" data-parte="foto" aria-pressed="' + (f.parte === 'foto') + '">' + (par ? 'Foto' : 'Acomodar la foto') + '</button>' : '') + '</div>';
    op.innerHTML = bandeja(f); $id('am-acomoda').hidden = !(foto && f.parte === 'foto'); $id('am-deshacer').disabled = !PASOS.length;
    var sg = vecino(1), bl = $id('am-listo'), ns = sg && (sg[1] === 'foto' ? 'Acomodar la foto' : nombre(partes(E.figs[sg[0]]), sg[1])) + (par ? ' del muñeco ' + (sg[0] + 1) : ''); bl.innerHTML = sg ? 'Siguiente ' + dib('sig') : 'Listo ' + dib('ok'); if (sg) bl.setAttribute('aria-label', 'Siguiente: ' + ns); else bl.removeAttribute('aria-label');
  }
  function acerca() { // la cámara se acerca al muñeco; al abrir «Tamaño» se aleja para comparar los tres tamaños con la regla
    var vs = visibles(), fin = E.pant === 'final', an = vs.reduce(function (n, f) { return n + f.tam / 20 * (per(f) ? 150 : 175); }, 0), alto = Math.max.apply(null, vs.map(function (f) { return f.tam * CM * (per(f) ? 1.12 : diseno(f)[5] * 1.05); })), z = 1;
    if (!fin && F().parte === 'tam') z = vs.length < 2 && !foto && innerWidth < 720 ? 0.84 : 1; else z = Math.max(1, Math.min(1.5, 450 * medidas(vs).h / 500 / alto, vs.length > 1 ? 810 / (an * 2.05) : 9));
    lienzo.style.setProperty('--z', z); fl.style.setProperty('--z', z);
  }
  function brinca() { lienzo.classList.remove('am-brinca'); void lienzo.offsetWidth; lienzo.classList.add('am-brinca'); }
  function ir(p) { // cambia de pantalla
    E.pant = p; girar(false); if (p === 'vestir') { vuelta = !matchMedia('(prefers-reduced-motion:reduce)').matches; lado = 0; } if (p === 'final') lado = 0;
    pintarOpciones(); mostrar(); var b = raiz.querySelector('[data-pant="' + p + '"]'); b.scrollTop = 0; if (p === 'final') { suena('gana'); papelitos(); } $id('am-tit').focus({ preventScroll: true });
  }
  function papelitos() {
    var h = '', c = ['#E74E96', '#F5D130', '#9EA2F9', '#93C7F9', '#F28FC0']; for (var i = 0; i < 36; i++) h += '<i style="left:' + (i * 37 % 100) + '%;background:' + c[i % 5] + ';--d:' + (1.8 + i * 7 % 13 / 8) + 's;--r:' + (i * 5 % 9 / 14) + 's;--x:' + (i * 29 % 90 - 45) + 'px;--g:' + (i * 97 % 720 - 360) + 'deg' + (i % 3 ? '' : ';height:10px') + '"></i>'; $id('am-papel').innerHTML = h;
  }
  // Sonidos cortos hechos aquí mismo. Empiezan apagados y la persona los prende si quiere
  var SON = null, conSonido = false;
  function suena(q) {
    if (!conSonido) return; try { SON = SON || new (window.AudioContext || window.webkitAudioContext)(); if (SON.state === 'suspended') SON.resume(); var t = SON.currentTime;
      ({ toca: [[620, 0]], pone: [[520, 0], [780, 0.06]], dado: [[440, 0], [560, 0.05], [700, 0.1], [880, 0.15]], atras: [[600, 0], [430, 0.07]], gana: [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.32]] }[q] || []).forEach(function (n) { var o = SON.createOscillator(), g = SON.createGain(); o.type = 'triangle'; o.frequency.value = n[0]; g.gain.setValueAtTime(0.0001, t + n[1]); g.gain.exponentialRampToValueAtTime(0.14, t + n[1] + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + n[1] + 0.2); o.connect(g).connect(SON.destination); o.start(t + n[1]); o.stop(t + n[1] + 0.22); });
    } catch (e) {}
  }
  // Deshacer: antes de cada cambio se guarda cómo estaba el diseño (solo en memoria). La posición de la foto no se deshace
  var PASOS = [];
  function paso() { PASOS.push(JSON.stringify({ act: E.act, figs: E.figs }, function (k, v) { return k === 'lados' ? undefined : v; })); if (PASOS.length > 40) PASOS.shift(); }
  function deshacer() {
    var p = PASOS.pop(); if (!p) return; p = JSON.parse(p); E.act = p.act; E.figs = p.figs.map(function (f, i) { var a = E.figs[i]; ['x', 'y', 'z', 'o', 'puesta'].forEach(function (k) { f[k] = a[k]; }); return f; }); E.pag = null; if (foto) { zoom.value = F().z * 100; oval.value = F().o * 100; textoGuia(); pintarFoto(); }
  }
  function sorprende() { // cambia el muñeco que se está vistiendo: respeta quién es, su piel y su tamaño
    var f = F(), g = f.clase, al = function (l) { return l[Math.floor(Math.random() * l.length)]; }, cl = function (l) { return al(l)[0]; }, telas = HILOS.map(function (h) { return h[0]; }).filter(function (h) { return ['piel claro', 'beige rosado', 'camel', 'café claro'].indexOf(h) < 0; });
    if (!per(f)) { f.dis[f.esp] = cl(LISTA.mascotas[f.esp]); var a = al(NATURAL.base), b = al(NATURAL.base.filter(function (h) { return h !== a; })); pinta(f, 'base', a); if (diseno(f)[4] > 1) pinta(f, 'dos', b); }
    else { f.pelo[g] = cl(LISTA.pelos[g]); f.arriba[g] = cl(LISTA.arriba[g]); f.abajo[g] = cl(LISTA.abajo[g]); f.fijo.peinado = f.fijo['p-arriba'] = f.fijo['p-abajo'] = true; pinta(f, 'pelo', al(NATURAL.pelo)); var c = al(telas); pinta(f, 'arriba', c); pinta(f, 'abajo', al(telas.filter(function (h) { return h !== c; }))); pinta(f, 'zapatos', al(['blanco', 'negro', 'café', 'gris claro', c])); delete f.col.barba; f.zapato = al(['', '', 'sandalias', 'botas']); if (g === 'h') f.barba = al(['', '', '', 'bigote', 'solo', 'si']); f.extra[g] = '0'; if (Math.random() < 0.3) ponExtra(f, 'abrigo', 'abrigo'); if (Math.random() < 0.35 && SIN_GORRO.indexOf(f.pelo[g]) < 0) ponExtra(f, 'gorro', al(GORROS)); if (Math.random() < 0.25) ponExtra(f, 'gafas', al(GAFAS)); pinta(f, 'gafas', deAlambre(f) ? cl(ALAMBRE) : al(['negro', 'café', 'rojo', 'azul índigo', 'vino rojizo'])); if (g === 'm' && Math.random() < 0.3) { f.arriba.m = cl(VESTIDO); f.abajo.m = cl(LARGOS); } pinta(f, 'abrigo', al(telas.filter(function (h) { return h !== c && h !== color(f, 'abajo'); }))); pinta(f, 'gorro', al(telas.filter(function (h) { return h !== color(f, 'pelo'); }))); f.aviso = ''; }
    zonas(f).forEach(function (z) { if (z !== 'piel') f.fijo[claveCol(f, z)] = true; }); if (foto) { f.puntos = (f.puntos || []).filter(function (q) { return q.z === 'piel'; }); pintarFoto(); } E.pag = null;
  }

  function nuevoCliente(b) { // en el puesto: borra todo lo del cliente anterior (diseño, nombre, foto y permisos) sin recargar, para que sirva sin internet. Pide un segundo toque
    if (b.dataset.nuevo === '1') { b.dataset.nuevo = '2'; b.textContent = '¿Borrar este diseño? Toca otra vez'; setTimeout(function () { b.dataset.nuevo = '1'; b.textContent = 'Nuevo cliente'; }, 4000); return; }
    quitarFoto(); PERMISO = null; PUBLICA = ''; PASOS = []; E = inicial(); lado = 0; $id('am-nombre').value = ''; $id('am-archivo').value = ''; ped.innerHTML = ''; zoom.value = oval.value = 100;
    ir('quien'); raiz.dispatchEvent(new CustomEvent('am-portada', { bubbles: true }));
  }

  // ---------- el pedido ----------
  function describe(f) { // título y renglones en palabras
    var g = f.clase; if (g === 'a') { var d = diseno(f); return { t: ANIMALES[f.esp] + ' de ' + f.tam + ' cm', l: [['Diseño', d[1].toLowerCase()], [d[4] > 1 ? 'Color principal' : 'Color', color(f, 'base')]].concat(d[4] > 1 ? [['Segundo color', color(f, 'dos')]] : []) }; }
    var l = [['Piel', color(f, 'piel')], ['Cabello', nombre(LISTA.pelos[g], f.pelo[g]).toLowerCase() + ', color ' + color(f, 'pelo')]]; if (g === 'h' && f.barba) l.push([nombre(BARBAS, f.barba), color(f, 'barba')]); l.push(['Boca', f.boca ? 'con boca' : 'sin boca']);
    if (vestido(f)) l.push([nombre(LARGOS, f.abajo.m) + ', ' + nombre(VESTIDO, f.arriba.m).toLowerCase(), color(f, 'arriba')]); else ['arriba', 'abajo'].forEach(function (p) { if (f[p][g] !== '0') l.push([nombre(LISTA[p][g], f[p][g]), color(f, p)]); }); if (lleva(f, 'abrigo')) l.push(['Abrigo largo', color(f, 'abrigo')]); if (lleva(f, 'gorro')) l.push([nombre(EXTRA, cual(f, 'gorro')), color(f, 'gorro')]); if (lleva(f, 'gafas')) l.push([nombre(EXTRA, cual(f, 'gafas')), color(f, 'gafas')]); if (f.arriba[g] === '0' && f.abajo[g] === '0' && !lleva(f, 'abrigo')) l.push(['Ropa', 'sin ropa por ahora']);
    return { t: (g === 'h' ? 'Hombre' : 'Mujer') + ' de ' + f.tam + ' cm', l: l.concat([[f.zapato ? nombre(CALZADO, f.zapato) : 'Zapatos', color(f, 'zapatos')]]) };
  }
  function referencia(f) { // abre el mismo diseño en el diseñador de Lana Rosa; no lleva el patrón
    var num = function (z) { return (z === 'gafas' && deAlambre(f) ? ALAMBRE : HILOS).map(function (h) { return h[0]; }).indexOf(color(f, z)); }, g = f.clase;
    return g === 'a' ? ['LRV1', f.esp + f.tam, diseno(f)[0], [num('base'), num('dos')].join('.')].join('-') : ['LRV1', g + f.tam, f.pelo[g], f.arriba[g], f.abajo[g], (g === 'h' && f.barba ? { si: 'barba', solo: 'solobarba', bigote: 'bigote' }[f.barba] + (color(f, 'barba') === color(f, 'pelo') ? '' : num('barba')) : f.boca ? '0' : '') + (f.boca ? '' : 'sinboca')].concat(f.extra[g] === '0' && !f.zapato ? [] : [(f.extra[g] === '0' ? '' : f.extra[g]) + f.zapato], [['piel', 'pelo', 'arriba', 'abajo', 'zapatos'].concat(f.extra[g] === '0' ? [] : ['abrigo', 'gorro'], lleva(f, 'gafas') ? ['gafas'] : []).map(num).join('.')]).join('-'); // accesorios: solo si los lleva, para que las referencias de siempre no cambien
  }
  function mensaje(conFoto, sinImagen) { // sinImagen: el pedido sale por el código QR o la imagen no cargó
    // solo letras, asteriscos y guiones: los dibujitos y símbolos se dañan en algunos celulares
    var v = visibles(), par = v.length > 1;
    if (sinImagen === 'qr') return 'Hola, Lana Rosa. Quiero cotizar ' + (par ? 'esta pareja' : 'este amigurumi') + (E.nombre ? ': ' + E.nombre : '') + '\n\n' + v.map(function (f) { var d = describe(f); return '*' + d.t + '*\n' + d.l.map(function (x) { return x[0] === 'Boca' ? x[1].charAt(0).toUpperCase() + x[1].slice(1) : x[0] + ': ' + x[1].replace(', color ', ', '); }).join('\n'); }).join('\n\n') + // lleva los mismos datos con menos palabras: entre más corto, más grandes salen los cuadritos y más fácil lo lee el celular
      '\n\nDiseñado en ' + (WEB ? 'la web' : 'el puesto') + (PUBLICA ? '\nPublicar fotos del terminado: ' + (PUBLICA === 'si' ? 'Sí, autorizo' : 'No autorizo') + ' (versión ' + VERSION_PERMISO + ')' : '') + '\n\n' + (par ? 'Referencias' : 'Referencia') + ' del diseño:\n' + v.map(referencia).join('\n');
    return 'Hola, Lana Rosa. Quiero cotizar ' + (par ? 'esta pareja de amigurumis' : 'este amigurumi') + ':\n\n' + (E.nombre ? (par ? 'Se llaman: ' : 'Se llama: ') + E.nombre + '\n\n' : '') + v.map(function (f, i) { var d = describe(f); return '*' + (par ? (i + 1) + '. ' : '') + d.t + '*\n' + d.l.map(function (x) { return '- ' + x[0] + ': ' + x[1]; }).join('\n'); }).join('\n\n') +
      (sinImagen ? (conFoto ? '\n\nEnseguida te envío mi foto de referencia.\n\n' : '\n\n') : '\n\nEnseguida te envío la imagen de cómo quedaría' + (conFoto ? ' y mi foto de referencia' : '') + '.\n\n') + (conFoto && PERMISO ? constancia() + '\n\n' : '') + (PUBLICA ? '*Publicar fotos del amigurumi terminado*\n- ' + (PUBLICA === 'si' ? 'Sí, autorizo' : 'No autorizo') + ' (versión ' + VERSION_PERMISO + ')\n\n' : '') + (par ? 'Referencias' : 'Referencia') + ' del diseño:\n' + v.map(referencia).join('\n');
  }
  function constancia() { // la página no guarda nada: la constancia de lo que se autorizó viaja en el mensaje
    var d = PERMISO.cuando, dos = function (n) { return (n < 10 ? '0' : '') + n; };
    return '*Autorización de la foto*\n- Tratamiento de datos personales: aceptada\n- Niño, niña o adolescente en la foto: ' + (PERMISO.menor ? 'sí. Autoriza su padre, madre o representante legal' : 'no') + (CON_IA ? '\n- Uso de inteligencia artificial: ' + (PERMISO.ia ? 'aceptada' : 'no aceptada') : '') + '\n- Fecha: ' + dos(d.getDate()) + '/' + dos(d.getMonth() + 1) + '/' + d.getFullYear() + ', ' + dos(d.getHours()) + ':' + dos(d.getMinutes()) + '\n- Texto: versión ' + VERSION_PERMISO;
  }
  function enlace(conFoto, sinImagen) { return 'https://wa.me/573205072801?text=' + encodeURIComponent(mensaje(conFoto, sinImagen)); }
  function pintarQR(c, ancho) { // el cliente lo lee con su celular y el pedido sale de su propio WhatsApp. No lleva la foto. Se hace aquí mismo (qr.js), sin internet
    // cada cuadrito mide un número entero de puntos de la pantalla: si se encoge a la fuerza quedan disparejos y el celular no lo lee
    var q = window.qrcode(0, 'L'); q.addData(enlace(false, 'qr').replace(/%3A/g, ':').replace(/%2C/g, ',')); q.make(); var n = q.getModuleCount(), b = 4, r = window.devicePixelRatio || 1, k = Math.max(1, Math.floor(ancho * r / (n + b * 2))), x = c.getContext('2d'); c.width = c.height = (n + b * 2) * k; c.style.width = c.width / r + 'px'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#000';
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect((j + b) * k, (i + b) * k, k, k);
  }
  function qrChico() { var c = $id('am-qr'); var w = c ? c.closest('.am-qr').clientWidth - 32 : 0; if (w > 0) pintarQR(c, Math.min(380, w)); } // 32: el margen de adentro
  function qrGrande() { // a pantalla completa, para leerlo de lejos o cuando el pedido trae mucho texto
    var d = document.createElement('dialog'); d.className = 'am-qr-gran'; d.setAttribute('aria-label', 'Código para pedir por WhatsApp'); d.innerHTML = '<canvas id="am-qr-g" role="img" aria-label="Código QR para pedir por WhatsApp"></canvas><button type="button" class="am-sec" autofocus>Cerrar</button>'; am.appendChild(d);
    var p = function () { pintarQR(d.firstChild, Math.min(innerWidth - 8, innerHeight - 76)); }; d.addEventListener('close', function () { removeEventListener('resize', p); d.remove(); }); d.addEventListener('click', function () { d.close(); }); addEventListener('resize', p); d.showModal(); p();
  }
  addEventListener('resize', qrChico);
  function imagenPedido() { // la imagen de cómo quedaría: de frente y por detrás, o la pareja de frente
    var vs = visibles(), par = vs.length > 1, c = document.createElement('canvas'), x = c.getContext('2d'), alto = 760; c.width = 1200; c.height = 1000; x.fillStyle = '#fff'; x.fillRect(0, 0, 1200, 1000);
    var gr = x.createRadialGradient(600, 470, 80, 600, 470, 700); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#FBE4EF'); x.fillStyle = gr; x.fillRect(0, 0, 1200, 1000); x.imageSmoothingQuality = 'high';
    var t = document.createElement('canvas'), pone = function (l, cx, w) { var m = medidas(vs); t.width = m.w; t.height = m.h; escena(t.getContext('2d'), vs, l, m, 0); 
      var sube = Math.min(m.piso, Math.max.apply(null, vs.map(function (f) { return f.tam * CM * (per(f) ? 1.12 : diseno(f)[5] * 1.05); })) + 14), sy = m.piso - sube, sh = m.h - sy, sw = Math.min(m.w, sh * w / alto), k = Math.min(w / sw, alto / sh); x.drawImage(t, (m.w - sw) / 2, sy, sw, sh, cx - sw * k / 2, 110 + (alto - sh * k), sw * k, sh * k); }; // se recorta el aire de arriba para que el muñeco se vea grande
    if (par) pone(ladoListo(0), 600, 1200); else { pone(ladoListo(0), 370, 740); pone(ladoListo(18), 880, 640); }
    x.fillStyle = '#2b2228'; x.textAlign = 'center'; x.font = '700 44px "Hanken Grotesk",system-ui,sans-serif'; x.fillText((E.nombre ? E.nombre + ': ' : '') + vs.map(function (f) { return describe(f).t; }).join(' y '), 600, 78, 1140);
    x.font = '400 27px "Hanken Grotesk",system-ui,sans-serif'; x.fillText(par ? (LOGO ? 'De frente' : 'Lana Rosa Crochet') : 'De frente y por detrás', 600, 926); if (LOGO && LOGO.naturalWidth) x.drawImage(LOGO, 1010, 884, 166, 98); // el logo, abajo a la derecha
    x.font = '400 22px "Hanken Grotesk",system-ui,sans-serif'; x.fillStyle = '#6d5f67'; x.fillText('Imagen de referencia: se teje a mano y puede variar un poco.', 600, 966); return c;
  }
  function archivo(c, n) { return new Promise(function (ok) { c.toBlob(function (b) { ok(new File([b], n, { type: 'image/jpeg' })); }, 'image/jpeg', 0.9); }); }
  var DESC = null; if (window.claude && window.claude.use) window.claude.use('downloads').then(function (d) { DESC = d; }, function () {});
  function guardar(a, avisa) { // guardar una imagen en el aparato
    if (DESC) { DESC.save({ filename: a.name, data: a }).then(function () { avisa('Imagen guardada. Ahora adjúntala en el chat.'); }, function (e) { avisa(e && e.code === 'declined' ? 'No se guardó la imagen.' : 'No se pudo guardar. Mantén el dedo sobre la imagen y escoge «Guardar».'); }); return; }
    if (window.claude) { avisa('Aquí no se puede guardar sola. Mantén el dedo sobre la imagen de arriba y escoge «Guardar»; en computador, usa el clic derecho.'); return; } // sin permiso de descargas: no decir que se guardó
    var u = URL.createObjectURL(a), l = document.createElement('a'); l.href = u; l.download = a.name; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000); avisa('Imagen guardada. Ahora adjúntala en el chat.');
  }
  function abrirPedido() {
    var c = hay(0) ? imagenPedido() : null, par = E.quien === 'pareja', ancho = innerWidth > 719, qr = !!window.qrcode && (ancho || !WEB); Promise.all([c ? archivo(c, 'mi-amigurumi.jpg') : null, foto && !WEB ? archivo(foto, 'foto-de-referencia.jpg') : null]).then(function (as) {
      var res = as[0], ref = as[1], con = !!ref, toca = matchMedia('(pointer:coarse)').matches, lista = function () { return [res, con ? ref : null].filter(Boolean); }, puede = false; try { puede = toca && !!navigator.canShare && lista().length && navigator.canShare({ files: lista() }); } catch (e) {}
      var copia = c && !toca && !!(navigator.clipboard && window.ClipboardItem);
      ped.innerHTML = (MARCA ? '<div class="am-rosina"><img src="' + MARCA + 'rosina-corazon.webp?v=2" alt="Rosina" width="72" height="72"><p><b>¡Ya casi!</b> ' + (qr && ancho ? 'Pídelo desde tu celular con el código.' : c || ref ? 'Sigue estos dos pasos y nos llega tu pedido.' : 'Envía el mensaje y nos llega tu pedido.') + '</p></div>' : '') + '<h3>Tu pedido está listo</h3>' + (WEB && window.LRAvisoEntrega ? '<p style="background:#FFF6D9;border-radius:14px;padding:10px 14px;margin:0 0 12px;font-weight:600">' + window.LRAvisoEntrega + '</p>' : '') + '<div class="am-doble"><div class="am-fotos">' + (c ? '<img id="am-img-res" alt="Imagen de cómo quedaría tu ' + (par ? 'pareja' : 'muñeco') + '">' : '<p class="am-aviso" id="am-sin-img">La imagen no cargó por el internet, pero puedes pedirlo igual: el mensaje lleva todo tu diseño.</p>') + '<img id="am-img-ref" alt="Tu foto de referencia"' + (ref ? '' : ' hidden') + '></div>' +
        (qr ? '<details class="am-qr"' + (ancho ? ' open' : '') + '><summary>' + (ancho ? 'Pídelo desde tu celular' : '¿Estás en nuestro puesto? Usa el código') + '</summary><div><canvas id="am-qr" role="img" aria-label="Código QR para pedir por WhatsApp"></canvas><div><button type="button" class="am-sec" id="am-qr-mas">Ver el código más grande</button><p>Apunta aquí la cámara de tu celular</p><p>Se abre WhatsApp con tu diseño ya escrito. Solo toca «Enviar».</p>' + (c ? '<p>Si quieres, tómale una foto a tu muñeco en esta pantalla.</p>' : '') + (ref ? '<p>El código no lleva tu foto. Si quieres, envíala tú en ese chat.</p>' : '') + '</div></div></details>' : '') + '</div>' +
        // texto de Jennifer (29-dic-2026), opcional y sin nada marcado: la respuesta viaja en el mensaje
        '<details class="am-publica"><summary>Autorización opcional para publicar fotografías del producto terminado</summary><p>Autorizo libremente a Lana Rosa Crochet para fotografiar, reproducir y publicar imágenes del amigurumi elaborado a partir de mi solicitud, en su página web, redes sociales, portafolio, catálogo y demás medios de comunicación comercial de la marca.</p><p>Esta autorización se limita a la exhibición del producto terminado. No incluye la publicación de la fotografía original, nombres, datos personales ni información que permita identificar a la persona representada.</p><p>Cuando el amigurumi reproduzca características reconocibles de una persona real distinta del cliente, su publicación requerirá también la autorización de dicha persona o de su representante legal, cuando corresponda.</p><p>Esta autorización es voluntaria, gratuita e independiente de la compra. Su negativa no afecta la fabricación ni la entrega del pedido. Puedo solicitar su revocación para usos futuros.</p>' +
        '<label><input type="radio" name="am-publica" value="si"> Sí, autorizo la publicación del amigurumi terminado.</label><label><input type="radio" name="am-publica" value="no"> No autorizo su publicación.</label></details>' +
        (qr && ancho ? '<h3>O envíalo desde este aparato</h3>' : '') +
        (WEB && foto ? '<p class="am-aviso" id="am-foto-aparte">Tu foto no va en este pedido. Si quieres que la veamos para tejer más detalles, <a href="/personaliza.html#pide-el-tuyo" target="_blank" rel="noopener" style="color:var(--fuerte);font-weight:700">súbela en Personaliza</a>.</p>' : '') +
        (ref ? '<label><input type="checkbox" id="am-incluye" checked> Enviar también mi foto de referencia</label>' : '') +
        '<ol><li><b>Envía el mensaje.</b> Se abre el chat de Lana Rosa con todo escrito.<div class="am-chips"><a class="am-boton" id="am-wa" target="_blank" rel="noopener">Abrir WhatsApp</a></div></li>' +
        (!c && !ref ? '' : '<li><b>Envía ' + (!c ? 'tu foto' : ref ? 'las imágenes' : 'la imagen') + '</b> en ese mismo chat. WhatsApp no deja adjuntarla' + (ref ? 's' : '') + ' solita' + (ref ? 's' : '') + '.<div class="am-chips">' + (puede ? '<button type="button" class="am-boton" id="am-comparte">Enviar ' + (!c ? 'foto' : ref ? 'imágenes' : 'imagen') + '</button>' : '') + (copia ? '<button type="button" class="am-boton" id="am-copia">Copiar imagen</button>' : '') + (c ? '<button type="button" class="am-sec" id="am-guarda">Guardar imagen</button>' : '') + '</div><p class="am-aviso" id="am-dice" role="status"></p></li>') + '</ol>' +
        '<details><summary>Ver el mensaje</summary><div class="am-msj" id="am-msj"></div></details><p class="am-aviso">WhatsApp de Lana Rosa: 320 507 2801</p>' + (MARCA && !WEB ? '<button type="button" class="am-sec am-nuevo" data-nuevo="1">Nuevo cliente</button>' : '');
      var $ = function (i) { return document.getElementById(i); }, dice = function (t) { $('am-dice').textContent = t; }, al = function () { $('am-wa').href = enlace(con, !c); $('am-msj').textContent = mensaje(con, !c); if (qr) qrChico(); if (ref) $('am-img-ref').hidden = !con; };
      PUBLICA = ''; ped.querySelector('.am-publica').addEventListener('change', function (e) { PUBLICA = e.target.value; al(); });
      if (c) $('am-img-res').src = c.toDataURL('image/jpeg', 0.9); if (ref) { $('am-img-ref').src = foto.toDataURL('image/jpeg', 0.85); $('am-incluye').addEventListener('change', function () { con = this.checked; al(); }); } al();
      if (puede) $('am-comparte').addEventListener('click', function () { navigator.share({ files: lista() }).then(function () { dice('Listo. Si escogiste el chat de Lana Rosa, ya nos llegan las imágenes.'); }, function (e) { if (e && e.name === 'AbortError') return; dice('Aquí no se pueden enviar directo. Toca «Guardar imagen» y adjúntala en el chat.'); }); });
      if (copia) $('am-copia').addEventListener('click', function () { try { navigator.clipboard.write([new ClipboardItem({ 'image/png': new Promise(function (ok) { c.toBlob(ok, 'image/png'); }) })]).then(function () { dice('Imagen copiada. En el chat de WhatsApp pégala con Ctrl + V' + (con ? ' y después adjunta tu foto.' : '.')); }, function () { dice('No se pudo copiar. Toca «Guardar imagen» y adjúntala en el chat.'); }); } catch (e) { dice('No se pudo copiar. Toca «Guardar imagen» y adjúntala en el chat.'); } });
      if (c) $('am-guarda').addEventListener('click', function () { guardar(res, dice); });
      llenarFormulario(con); ir('pedir'); if (qr) { qrChico(); ped.querySelector('.am-qr').addEventListener('toggle', qrChico); $('am-qr').addEventListener('click', qrGrande); $('am-qr-mas').addEventListener('click', qrGrande); }
    });
  }
  function llenarFormulario(con) { // en Personaliza, además, deja escrito el diseño en el formulario
    var desc = document.getElementById('descripcion'), col = document.getElementById('colores'); if (!desc || !document.getElementById('pide-el-tuyo')) return;
    var ini = 'Diseño de «Tu amigurumi en 3D»', previo = (desc.value || '').split(ini)[0].trim(); desc.value = (previo ? previo + '\n\n' : '') + ini + '\n' + mensaje(con).split('\n\n').filter(function (x) { return /^\*|^Referencia/.test(x); }).join('\n').replace(/\*/g, ''); if (col) col.value = visibles().map(function (f) { return zonas(f).map(function (z) { return color(f, z); }).join(', '); }).join(' / ').slice(0, 160);
  }
  function llegaClase(f, c) { f.clase = c; f.vimos = ''; f.parte = c === 'a' ? 'dis' : 'piel'; }
  function tocar(ev) {
    var b = ev.target.closest('button'); if (b && b.dataset.nuevo) { suena('atras'); nuevoCliente(b); return; } if (b && b.dataset.reintenta) { suena('toca'); mostrar(); return; } if (!b || b.closest('#am-pedido') || b.closest('.am-permiso')) return; var d = b.dataset, f = F(), g = f.clase, relee = false, i = b.id;
    if (i === 'inicio') { suena('atras'); var an = E.pant === 'vestir' && vecino(-1); if (an) { irParte(an); return; } if (E.pant === 'quien') raiz.dispatchEvent(new CustomEvent('am-portada', { bubbles: true })); else ir({ vestir: 'quien', final: 'vestir', pedir: 'final' }[E.pant]); return; }
    if (i === 'ayuda') { raiz.dispatchEvent(new CustomEvent('am-ayuda', { bubbles: true })); return; }
    if (i === 'am-son') { conSonido = !conSonido; b.innerHTML = dib(conSonido ? 'son' : 'mudo'); b.setAttribute('aria-pressed', conSonido); b.setAttribute('aria-label', conSonido ? 'Apagar los sonidos' : 'Prender los sonidos'); b.title = b.getAttribute('aria-label'); suena('pone'); return; }
    if (i === 'am-yo') { E.modo = 'yo'; quitarFoto(); E.act = 0; E.figs.forEach(function (x) { x.parte = E.quien === 'pareja' ? 'tam' : partes(x)[0][0]; }); E.seg = 'modelo'; E.pag = null; suena('toca'); ir('vestir'); return; }
    if (i === 'am-listo') { var sg = vecino(1); if (sg) { suena('toca'); irParte(sg); } else ir('final'); return; } if (i === 'am-seguir') { suena('atras'); ir('vestir'); return; } if (i === 'am-usar') { suena('toca'); abrirPedido(); return; }
    if (i === 'am-deshacer') { deshacer(); suena('atras'); pintarOpciones(); mostrar(); brinca(); return; }
    if (i === 'am-dado') { paso(); sorprende(); suena('dado'); pintarOpciones(); mostrar(); brinca(); return; }
    var k = ['quien', 'act', 'clase', 'pelo', 'prenda', 'arriba', 'abajo', 'acc', 'abrigo', 'gorro', 'gafas', 'esp', 'dis', 'barba', 'zapato', 'boca', 'tam', 'parte', 'seg', 'pag', 'hilo'].filter(function (x) { return d[x] !== undefined; })[0]; if (!k) return;
    if (k !== 'seg' && k !== 'pag') f.aviso = '';
    if (k === 'acc') { f.parte = d.acc; f.aviso = ''; E.seg = 'modelo'; E.pag = null; suena('toca'); pintarOpciones(); mostrar(); enfocar(k, d[k]); return; }
    if (k === 'parte') { f.parte = primeroDe(d.parte); if (d.parte !== 'foto') f.vimos = ''; E.seg = 'modelo'; E.pag = null; suena('toca'); pintarOpciones(); mostrar(); enfocar(k, d[k]); return; }
    if (k === 'seg' || k === 'pag') { E[k] = k === 'pag' ? +d.pag : d.seg; if (d.seg === 'boca') { girar(false); lado = 0; mostrar(); } suena('toca'); pintarOpciones(); if (k === 'seg') enfocar(k, d[k]); else (raiz.querySelector('[data-pag="' + (+d.pag + 1) + '"]:not(:disabled)') || raiz.querySelector('[data-pag]:not(:disabled)')).focus({ preventScroll: true }); return; }
    if (k === 'quien') { PASOS = []; E.pag = null; if (d.quien !== E.quien) quitarFoto(); } else if (k !== 'act') paso();
    if (k === 'quien') { var c = { mujer: 'm', hombre: 'h', mascota: 'a' }[d.quien]; E.quien = d.quien; E.act = 0; if (c) { if (E.figs[0].clase !== c) llegaClase(E.figs[0], c); } else if (!E.escogio && E.figs[0].clase !== 'a' && E.figs[0].clase === E.figs[1].clase) llegaClase(E.figs[1], E.figs[0].clase === 'h' ? 'm' : 'h'); } // la pareja empieza con mujer y hombre; después cada uno se cambia
    else if (k === 'act') { var pa = f.parte; E.act = +d.act; if (pa === 'tam' || pa === 'foto') F().parte = pa; E.pag = null; relee = true; }
    else if (k === 'clase') { E.escogio = true; E.act = +d.cual; llegaClase(F(), d.clase); F().parte = 'tam'; relee = true; }
    else if (k === 'barba') { f.barba = d.barba === '0' ? '' : d.barba; girar(false); lado = 0; }
    else if (k === 'zapato') f.zapato = d.zapato === '0' ? '' : d.zapato;
    else if (k === 'boca') { f.boca = d.boca === 'si'; girar(false); lado = 0; } // de frente, para verla
    else if (k === 'pelo') { f.pelo[g] = d.pelo; f.fijo.peinado = true; if (lleva(f, 'gorro') && SIN_GORRO.indexOf(d.pelo) >= 0) { f.aviso = 'Le quitamos ' + elGorro(f) + ': no cabe con este peinado.'; ponExtra(f, 'gorro', ''); } }
    else if (k === 'prenda') { E.pag = null; if ((d.prenda === 'vestido') !== vestido(f)) { if (d.prenda === 'vestido') { f.blusa = [f.arriba.m, f.abajo.m]; f.arriba.m = f.manga || 'vsisa'; if (!/^(corta|falda)$/.test(f.abajo.m)) f.abajo.m = 'falda'; } else { f.manga = f.arriba.m; f.arriba.m = (f.blusa || ['0'])[0]; if (f.blusa) f.abajo.m = f.blusa[1]; } f.fijo['p-arriba'] = f.fijo['p-abajo'] = true; } }
    else if (GRUPO[k]) { if (/alambre$/.test(d[k])) f.aviso = 'Si es para un niño menor de 3 años, escógelas en hilo.'; ponExtra(f, k, d[k] === '0' ? '' : d[k]); if (k === 'gorro' && lleva(f, 'gorro') && SIN_GORRO.indexOf(f.pelo[g]) >= 0) { f.pelo[g] = g === 'h' ? 'clasico' : 'largo'; f.fijo.peinado = true; f.aviso = (g === 'h' ? 'Le cambiamos el peinado' : 'Le soltamos el cabello') + ' para que quepa ' + elGorro(f) + '.'; } }
    else if (k === 'arriba' || k === 'abajo') { f[k][g] = d[k]; f.fijo['p-' + k] = true; }
    else if (k === 'esp') { f.esp = d.esp; E.pag = null; relee = true; }
    else if (k === 'dis') { f.dis[f.esp] = d.dis; relee = true; }
    else if (k === 'tam') f.tam = d.tam;
    else if (k === 'hilo') { var zh = f.parte; pinta(f, zh, d.hilo); f.fijo[claveCol(f, zh)] = true; punto(f, null); }
    if (relee && foto) { zoom.value = F().z * 100; oval.value = F().o * 100; textoGuia(); visibles().forEach(leerFoto); pintarFoto(); }
    suena(k === 'quien' || k === 'act' ? 'toca' : 'pone'); pintarOpciones(); mostrar(); if (E.pant === 'vestir' && k !== 'act') brinca(); enfocar(k, d[k], d.cual);
  }
  raiz.addEventListener('click', tocar);
  $id('am-nombre').addEventListener('input', function () { E.nombre = this.value.replace(/[^A-Za-z0-9áéíóúñÁÉÍÓÚÑüÜ' -]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24); pintarOpciones(); }); // solo letras y números: va en el mensaje y en la imagen
  addEventListener('resize', function () { if (E.pant === 'vestir') { E.pag = null; pintarOpciones(); } });
  function enfocar(k, v, cual) { var x = [].filter.call(raiz.querySelectorAll('[data-' + k + ']'), function (e) { return e.dataset[k] === v && (cual === undefined || e.dataset.cual === cual); })[0]; if (x) x.focus({ preventScroll: true }); } // al repintar no se pierde el lugar con teclado

  // ---------- el muñeco: 36 lados en 4 hojas; la hoja h trae los lados h, h+4, h+8… ----------
  var N = 36, HOJAS = 4, lienzo = document.getElementById('am-lienzo'), fl = document.getElementById('am-final-lienzo'), carga = document.getElementById('am-carga');
  var tmp = document.createElement('canvas'), tx = tmp.getContext('2d', { willReadFrequently: true }), giros = {}, lado = 0, empezo = false, girando = false, aviso = 0, vuelta = false;
  function cuadroDe(f) { return Math.round(LISTA.px * f.tam / 20 * (per(f) ? 1 : diseno(f)[5])); } // lado del cuadro: la misma escala para todos
  function capas(f) { // capas que se piden y cuántas hojas de datos trae cada una
    if (!per(f)) return [{ k: f.esp + f.tam + '-' + diseno(f)[0], z: 1 }];
    var g = f.clase; var ab = lleva(f, 'abrigo'), ar = f.arriba[g].replace(/^v/, ''); return [{ k: g + f.tam + '-' + (ab && /^(larga|mcorta|mmedia)$/.test(ar) ? 'sisa' : ar) + '-' + f.abajo[g] + (ab ? '-abrigo' : ''), z: 2 }] /* el abrigo tapa las mangas: la blusa manga larga usa la misma capa que la de manga sisa */.concat(f.boca ? [] : [{ k: 's' + g + f.tam, z: 1, c: 'piel' }], g === 'h' && f.barba ? [{ k: { si: 'b', solo: 'bo', bigote: 'bi' }[f.barba] + (f.boca ? '' : 's') + f.tam, z: 1, t: 'barba' }] : [], // s…: parche de piel que tapa la boca; con s al final, la barba sin boca
      f.zapato ? [{ k: (f.zapato === 'botas' ? 'zb' : 'zs') + f.tam, z: 1, t: 'zapatos' }] : [], // zs: suela y tiras de la sandalia (el pie queda en piel); zb: caña de la bota
      lleva(f, 'gafas') ? [{ k: { redondas: 'vr', cuadradas: 'vc', redondasalambre: 'vra', cuadradasalambre: 'vca' }[cual(f, 'gafas')] + f.tam, z: 1, c: 'gafas' }] : [], [{ k: 'p' + g + f.tam + '-' + f.pelo[g], z: 1 }], lleva(f, 'gorro') ? [{ k: { gorro: 'g', gorra: 'gv', pescador: 'gp', sombrero: 'gs' }[cual(f, 'gorro')] + f.tam + (/^(crespo|rizado|rizos)$/.test(f.pelo[g]) ? '-rizo' : f.pelo[g] === 'clasico' ? '-lado' : '-liso'), z: 1, c: 'gorro' }] : []); // c o t: de qué color va (sin ellos, el del cabello); con c va siempre encima
  }
  if (LISTA.unos) LISTA.unos = new RegExp(LISTA.unos); // capas que vienen completas en un solo archivo (armar-privada.js)
  var PAQ = {}, PEDIDOS = {}; window.LRCapa = function (k, hojas) { Object.keys(hojas).forEach(function (h) { PAQ[k + '-' + h] = hojas[h]; }); }; // paquetes de empacar.js: a trae la hoja 0 y b las otras tres
  function paquete(k, l) { var u = BASE + 'p/' + k + '-' + l + '.js' + V; return PEDIDOS[u] || (PEDIDOS[u] = new Promise(function (ok, mal) { var e = document.createElement('script'); e.onload = ok; e.onerror = function () { delete PEDIDOS[u]; mal(); }; e.src = u; document.head.appendChild(e); })); }
  function traer(p, n, h) { return paquete(p.k, h && !(LISTA.unos && LISTA.unos.test(p.k)) ? 'b' : 'a').then(function () { var c = p.k + '-' + n + h, i = new Image(); return new Promise(function (ok, mal) { i.onload = function () { delete PAQ[c]; ok(i); }; i.onerror = mal; i.src = 'data:image/webp;base64,' + PAQ[c]; }); }); }
  var espera = 0;
  function dicarga(t, falla) { // lo mismo en «vestir» y en el final; t vacío: ya cargó
    var fs = $id('am-sin'), h = esc(t) + (falla ? '<button type="button" class="am-sec" data-reintenta="1">Intentar de nuevo</button>' : ''); if (carga.dataset.t !== h) { carga.dataset.t = h; carga.innerHTML = '<div>' + h + '</div>'; fs.innerHTML = '<div>' + h + '</div>'; } carga.hidden = fs.hidden = !t; fl.style.visibility = t ? 'hidden' : '';
  }
  function faltan() { return [].concat.apply([], visibles().map(capas)).filter(function (p) { var g = giros[p.k]; return !g || [0, 1, 2, 3].some(function (h) { return !g.hojas[h]; }); }); }
  function reintenta() { clearTimeout(espera); espera = 0; if (E.pant !== 'quien') faltan().forEach(giro); }
  addEventListener('online', reintenta);
  function giro(p) { // pide primero la hoja 0 (nueve lados) y después las demás, para que se vea rápido. Si se cae el internet, vuelve a pedir solo lo que falta
    var k = p.k, g = giros[k] || (giros[k] = { hojas: [] }); if (g.va || g.hojas.filter(Boolean).length === HOJAS) return g; g.va = true;
    function hoja(h) { if (g.hojas[h]) return Promise.resolve(); var pide = [traer(p, 'luz', h)]; for (var s = 0; s < p.z; s++) pide.push(traer(p, 'z' + s, h)); return Promise.all(pide).then(function (x) { g.hojas[h] = x; dibujar(); }); }
    hoja(0).then(function () { return hoja(2); }).then(function () { return Promise.all([hoja(1), hoja(3)]); }).then(function () { g.va = false; }, function () {
      g.va = false; if (!faltan().length) return; if (!hay(0)) dicarga('No pudimos cargar la imagen. Revisa la conexión a internet. Si quieres, puedes seguir y pedirlo así.', true); if (!espera) espera = setTimeout(reintenta, 5000); });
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
    var falda = per(f) && f.zapato === 'botas' && /^(corta|falda)$/.test(f.abajo[f.clase]); // la caña de la bota siempre va por dentro de la falda
    var base = hs[0].map(function (im) { return recorte(im, x, y, LD); }), luz = base[0], L = luz.data, D = base.slice(1).map(function (d) { return d.data; });
    var C = (per(f) ? ['piel', 'arriba', 'abajo', 'zapatos'].concat(lleva(f, 'abrigo') ? ['abrigo'] : []) : ['base'].concat(diseno(f)[4] > 1 ? ['dos'] : [])).map(function (z) { return hilo(HEX[color(f, z === 'zapatos' && f.zapato === 'sandalias' ? 'piel' : z)]); }), n = C.length, i, z;
    for (i = 0; i < L.length; i += 4) {
      if (!L[i + 3]) continue; var t = 0, r = 0, g = 0, b = 0;
      for (z = 0; z < n; z++) { var w = D[z / 3 | 0][i + z % 3]; if (w) { w /= 255; t += w; r += w * C[z][0]; g += w * C[z][1]; b += w * C[z][2]; } }
      if (t < 0.02) continue; if (t > 1) { r /= t; g /= t; b /= t; t = 1; }
      tenir(L, i, t, r, g, b);
    }
    if (n < 4) return luz; var B = D[1], pf = n % 3; // la profundidad va en el canal que sigue a los colores
    hs.slice(1).forEach(function (hc, cual) { var H = hilo(HEX[color(f, ps[cual + 1].c || ps[cual + 1].t || 'pelo')]); // la barba y el cabello van encima donde quedan más adelante; si no, los tapan la ropa o los brazos. El parche de la boca, las gafas y el gorro van siempre: nada les queda por delante
      var P = recorte(hc[0], x, y, LD).data, Q = recorte(hc[1], x, y, LD).data;
      for (i = 0; i < P.length; i += 4) {
        var a = P[i + 3] / 255; if (!a || falda && ps[cual + 1].t === 'zapatos' && D[0][i + 2] > 110 || (!ps[cual + 1].c && B[i + pf] && L[i + 3] > 128 && Q[i + 1] > B[i + pf] + 4)) continue;
        var s = Math.min(1, Q[i] / 255 / a); if (s > 0.02) tenir(P, i, s, H[0] * s, H[1] * s, H[2] * s);
        var o = L[i + 3] / 255 * (1 - a), T = a + o; for (z = 0; z < 3; z++) L[i + z] = (P[i + z] * a + L[i + z] * o) / T; L[i + 3] = T * 255; if (Q[i + 1] && a > 0.5) B[i + pf] = Q[i + 1];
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
  var TAPETE = ['#F28FC0', '#FBE4EF', '#E74E96', '#fff', '#9EA2F9'];
  function tapete(x, cx0, piso, r) { // el tapete tejido donde se para el muñeco
    for (var i = 0; i < 9; i++) { var k = 1 - i / 9; x.beginPath(); x.ellipse(cx0, piso - 9, r * k, r * 0.29 * k, 0, 0, 7); x.fillStyle = TAPETE[i % 5]; x.fill(); if (k < 0.2) continue; x.beginPath(); x.ellipse(cx0, piso - 9, r * k - 3, r * 0.29 * k - 1.6, 0, 0, 7); x.setLineDash([5, 3]); x.lineWidth = 1.6; x.strokeStyle = 'rgba(0,0,0,.13)'; x.stroke(); x.setLineDash([]); }
  }
  function escena(x, vs, l, m, modo) { // modo: 0 solo el muñeco, 1 con tapete, 2 con tapete y regla
    var regla = modo > 1;
    x.clearRect(0, 0, m.w, m.h); var par = vs.length > 1, an = vs.map(function (f) { return f.tam / 20 * (per(f) ? 150 : 175); }), lejos = par ? (an[0] + an[1]) * 1.08 : 0;
    vs.forEach(function (f, i) { var c = cuadro(f, l), cxm = m.w / 2 + (par ? (i ? 1 : -1) * lejos / 2 : 0) + (par ? (an[0] - an[1]) * 0.27 : 0), pie = LISTA.piso[cuadroDe(f)] * c.width; if (modo && !i) vs.forEach(function (q, n) { tapete(x, m.w / 2 + (par ? (n ? 1 : -1) * lejos / 2 + (an[0] - an[1]) * 0.27 : 0), m.piso, Math.min(142, 62 + q.tam * 4.1)); }); x.drawImage(c, cxm - c.width / 2, m.piso - pie);
      if (regla) { var al = f.tam * CM, rx = par ? (i ? m.w - 14 : 14) : Math.max(90, Math.round(m.w / 2 - (per(f) ? 158 : 182) * f.tam / 20 - 8)), s = i && par ? -1 : 1; x.strokeStyle = '#C2185B'; x.fillStyle = '#C2185B'; x.lineWidth = 2; x.beginPath(); x.moveTo(rx, m.piso); x.lineTo(rx, m.piso - al); x.moveTo(rx - 6, m.piso); x.lineTo(rx + 6, m.piso); x.moveTo(rx - 6, m.piso - al); x.lineTo(rx + 6, m.piso - al); x.stroke(); x.font = '700 ' + Math.round((par ? 28 : 17) * m.h / 500) + 'px "Hanken Grotesk",system-ui,sans-serif'; x.textAlign = !par || s > 0 ? 'left' : 'right'; x.fillText(f.tam + ' cm', par ? rx + 10 * s : rx - 6, m.piso - al + (par ? 22 : -9)); } });
  }
  var CM = LISTA.px * 0.0352; // puntos de pantalla por centímetro
  function hay(h) { return [].concat.apply([], visibles().map(capas)).every(function (p) { return giros[p.k] && giros[p.k].hojas[h]; }); }
  function ladoListo(q) { var l = q; for (var d = 0; d < 4 && !hay(l % HOJAS); d++) l = (q + (d % 2 ? -1 : 1) * Math.ceil((d + 1) / 2) + N) % N; return hay(l % HOJAS) ? l : Math.round(q / HOJAS) * HOJAS % N; } // el lado más cercano que ya llegó
  function dibujar() {
    if (!hay(0) || E.pant === 'quien') return; var vs = visibles(), m = medidas(vs), fin = E.pant === 'final', c = fin ? fl : lienzo;
    if (c.width !== m.w || c.height !== m.h) { c.width = m.w; c.height = m.h; } escena(c.getContext('2d'), vs, ladoListo(lado), m, !fin && F().parte === 'tam' ? 2 : 1);
    am.classList.toggle('am-con-par', vs.length > 1); dicarga(''); if (vuelta && E.pant === 'vestir' && hay(1) && hay(2) && hay(3)) { vuelta = false; girar(true, N); } // al entrar da una vuelta completa
  }
  function pedir() { if (!aviso) aviso = requestAnimationFrame(function () { aviso = 0; dibujar(); }); }
  function mover(n) { lado = ((lado + n) % N + N) % N; pedir(); }
  function mostrar() {
    acerca();
    [lienzo, fl].forEach(function (c) { c.setAttribute('aria-label', 'Tu muñeco: ' + visibles().map(function (f) { var d = describe(f); return d.t + '. ' + d.l.map(function (x) { return x.join(': '); }).join('. '); }).join('. Y ') + '. Gíralo con las flechas.'); });
    if (!empezo) return; var listo = [].concat.apply([], visibles().map(capas)).map(giro).every(function (g) { return g.hojas[0]; });
    if (listo) dibujar(); else if (E.pant !== 'quien') dicarga('Preparando tu muñeco…');
  }
  [lienzo, fl].forEach(function (c) { // se gira con el dedo; en la pareja, un toque escoge a cuál vestir
    var toma = null, movio = false;
    c.addEventListener('pointerdown', function (e) { girar(false); toma = e.clientX; movio = false; try { c.setPointerCapture(e.pointerId); } catch (x) {} });
    c.addEventListener('pointermove', function (e) { if (toma === null) return; var n = Math.trunc((e.clientX - toma) / 14); if (n) { movio = true; toma += n * 14; mover(-n); } });
    c.addEventListener('pointercancel', function () { toma = null; });
    c.addEventListener('pointerup', function (e) { toma = null; if (movio || c === fl || E.quien !== 'pareja') return; var r = c.getBoundingClientRect(), x = raiz.querySelector('.am-chip[data-act="' + (e.clientX > r.left + r.width / 2 ? 1 : 0) + '"]'); if (x) x.click(); });
    c.addEventListener('keydown', function (e) { var n = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (n) { e.preventDefault(); girar(false); mover(n); } });
  });
  var bg = $id('am-girar'), reloj = 0;
  function girar(si, pasos) { girando = si; clearInterval(reloj); if (si) reloj = setInterval(function () { mover(1); if (pasos && !--pasos) girar(false); }, pasos ? 70 : 110); else vuelta = false; bg.setAttribute('aria-pressed', !!si); bg.setAttribute('aria-label', si ? 'Parar' : 'Girar el muñeco'); }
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
    f.puntos = []; f.vimos = ''; pintarFoto(true, f); var P = per(f), v = P ? leerPersona(f) : leerMascota(mira(f)), g = f.clase, pon = function (z, q) { if (!q || z === 'abajo' && vestido(f) || f.fijo[claveCol(f, z)]) return; pinta(f, z, hiloParecido(q.c, z)); if (q.x > 0 && q.x < 500 && q.y > 0 && q.y < 500) f.puntos.push(Object.assign({ z: z }, q)); };
    if (!P) { pon('base', v.base); pon('dos', v.dos); return; }
    var prenda = function (p, k) { if (!f.fijo['p-' + p] && !(p === 'abajo' && vestido(f) && !/^(corta|falda)$/.test(k))) f[p][g] = k; };
    pon('piel', v.piel); pon('pelo', v.pelo);
    if (v.melena && !f.fijo.peinado) f.pelo[g] = g === 'h' ? (v.melena === 'corto' ? 'clasico' : 'suelto') : { largo: 'largo', medio: 'lado', corto: 'melena' }[v.melena];
    if (v.arriba) { prenda('arriba', g === 'h' ? (v.manga === 'larga' ? 'camisa' : 'camiseta') : v.manga === 'larga' ? 'larga' : v.manga ? 'sisa' : 'larga'); pon('arriba', v.arriba); }
    if (v.abajo) { prenda('abajo', g === 'h' ? (v.piernas && v.largo < 0.4 ? 'short' : v.piernas && v.largo < 0.85 ? 'pantaloneta' : 'pantalon') : v.falda ? (v.piernas && v.largo < 0.66 ? 'corta' : 'falda') : v.piernas && v.largo < 0.45 ? 'short' : 'pantalon'); pon('abajo', v.abajo); }
    pon('zapatos', v.zapatos);
    var vi = vestido(f) && v.arriba ? [nombre(LARGOS, f.abajo.m).toLowerCase() + ' color ' + color(f, 'arriba')] : []; if (!vestido(f)) ['arriba', 'abajo'].forEach(function (p) { if (v[p] && f[p][g] !== '0') vi.push(nombre(LISTA[p][g], f[p][g]).toLowerCase() + ' color ' + color(f, p)); }); if (v.zapatos) vi.push('zapatos color ' + color(f, 'zapatos'));
    f.vimos = vi.length ? 'En tu foto vimos: ' + vi.join(', ').replace(/, ([^,]*)$/, ' y $1') + '. ' + (v.abajo ? '¿Algo no es así? Toca esa parte y cámbialo.' : 'No alcanzamos a ver bien la parte de abajo: escógela tú.') : 'En esta foto no alcanzamos a ver bien la ropa: escógela tú. Con una foto de cuerpo entero se ve mejor.';
  }
  function punto(f, p) { if (!foto) return; f.puntos = (f.puntos || []).filter(function (q) { return q.z !== f.parte; }).concat(p || []); pintarFoto(); } // el color escogido a mano quita o mueve su punto
  function coloresDeFoto(ev) { if (!foto) return; if (ev) F().puesta = true; leerFoto(F()); pintarFoto(); pintarOpciones(); mostrar(); }
  function textoGuia() { var q = E.quien === 'pareja' ? ' del muñeco ' + (E.act + 1) : ''; guia.innerHTML = (per(F()) ? 'Acerca y mueve la foto hasta que el óvalo rodee la cara' : 'Acerca y mueve la foto hasta que el círculo rodee la cabeza') + q + '. <b>Los puntos</b> muestran de dónde sale cada color.'; document.getElementById('am-oval-t').textContent = per(F()) ? 'Tamaño del óvalo' : 'Tamaño del círculo'; }
  function verFoto(si) { am.classList.toggle('am-con-foto', si); $id('am-lado-foto').hidden = !si; }
  function quitarFoto() { if (!foto) return; foto = null; PERMISO = null; fx.clearRect(0, 0, 500, 500); verFoto(false); E.figs.forEach(function (f) { f.vimos = ''; if (f.parte === 'foto') f.parte = 'piel'; }); } // «Armarlo yo» conserva los colores ya escogidos y suelta la foto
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
    '</div><div class="am-fin"><p class="am-falta" id="am-falta" role="status"></p><button type="button" class="am-boton" id="am-sigue" disabled>Escoger mi foto</button><button type="button" class="am-sec" id="am-ahora-no">Ahora no</button></div>';
  raiz.appendChild(pide);
  var acepta = pide.querySelector('#am-acepta'), sigue = pide.querySelector('#am-sigue'), aceptaIA = pide.querySelector('#am-acepta-ia'), aceptaMenor = pide.querySelector('#am-acepta-menor'), menores = pide.querySelector('#am-menores');
  function menor() { var x = pide.querySelector('[name="am-menor"]:checked'); return x ? x.value : ''; }
  function completo() { return acepta.checked && (menor() === 'no' || (menor() === 'si' && aceptaMenor.checked)); } // con un menor en la foto hace falta además la autorización de su representante
  function queFalta() { var t = !acepta.checked ? 'Para seguir, marca la casilla de autorización.' : !menor() ? 'Para seguir, responde si en la foto sale un niño, niña o adolescente. Está más abajo.' : !completo() ? 'Para seguir, marca la autorización del padre, madre o representante legal.' : '', p = pide.querySelector('#am-falta'); p.textContent = t; p.hidden = !t; } // por qué el botón está gris
  document.getElementById('am-con-foto').addEventListener('click', function (ev) { if (abre || WEB) return; ev.preventDefault(); listo = false; [].forEach.call(pide.querySelectorAll('input'), function (x) { x.checked = false; }); menores.hidden = true; sigue.disabled = true; queFalta(); pide.showModal(); pide.scrollTop = 0; });
  pide.addEventListener('change', function () { menores.hidden = menor() !== 'si'; if (menores.hidden) aceptaMenor.checked = false; sigue.disabled = !completo(); queFalta(); });
  pide.querySelector('#am-ahora-no').addEventListener('click', function () { pide.close(); });
  sigue.addEventListener('click', function () { if (!completo()) return; listo = true; pide.close(); abre = true; entrada.click(); abre = false; });
  entrada.addEventListener('change', function () {
    var a = this.files && this.files[0], yo = this; if (!a) return; if (!listo && !WEB) { yo.value = ''; return; } listo = false; PERMISO = WEB ? null : { cuando: new Date(), menor: menor() === 'si', ia: !!(aceptaIA && aceptaIA.checked) }; var u = URL.createObjectURL(a), im = new Image(), pv = document.getElementById('am-privado');
    im.onload = function () { URL.revokeObjectURL(u); yo.value = '';
      var k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); // copia liviana
      foto = c; E.modo = 'foto'; E.act = 0; lado = 0; E.figs.forEach(function (f, i) { f.x = E.quien === 'pareja' ? 250 + (i ? -0.2 : 0.2) * 500 * c.width / Math.min(c.width, c.height) : 250; f.y = 250; f.z = 1; f.o = 1; f.puntos = null; f.puesta = false; Object.keys(f.fijo).forEach(function (q) { if (q !== 'peinado') delete f.fijo[q]; }); f.vimos = ''; if (per(f) && acomodaCara(f, i)) f.puesta = true; }); visibles().forEach(leerFoto); zoom.value = F().z * 100; oval.value = 100; verFoto(true); E.figs.forEach(function (f) { f.parte = 'foto'; }); PASOS = []; textoGuia(); coloresDeFoto(); ir('vestir'); };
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
    var zt = f.parte; if (zonas(f).indexOf(zt) < 0) return; paso(); suena('pone'); pinta(f, zt, hiloParecido(c, zt)); f.fijo[claveCol(f, zt)] = true; punto(f, { z: zt, c: c, x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k }); pintarOpciones(); mostrar(); });
  fc.addEventListener('keydown', function (e) { var d = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]; if (!d || !foto) return; e.preventDefault(); F().x += d[0]; F().y += d[1]; coloresDeFoto(e); });
  function iniciar() { if (empezo) return; empezo = true; mostrar(); }
  pintarOpciones(); mostrar();
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { if (en.some(function (x) { return x.isIntersecting; })) { io.disconnect(); iniciar(); } }, { rootMargin: '300px' });
    io.observe(raiz);
  } else iniciar();
})();
