/* Vista 3D con dos modos: «Hilo real» (hilo3d.js, WebGL) y «Liviano» (visor3d.js, lienzo 2D).
   window.LRVista3D.crear(canvasLiviano) -> mismo uso que LRVisor3D.crear, más modo('hilo'|'liviano') y hayHilo.
   El pincel (pintar puntos) usa siempre el liviano. La elección se recuerda en este aparato. */
(function (raiz) {
  'use strict';
  function hayWebGL() {
    try { var c = document.createElement('canvas'); return !!(raiz.THREE && raiz.LRHilo3D && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; }
  }
  function crear(lienzo, opciones) { // opciones.aspecto: 'mate' (de fábrica, puntos sin brillo) o 'brillo' (el anterior; ya no lo usa ninguna página)
    var liv = raiz.LRVisor3D.crear(lienzo), hil = null, lienzoH = null, modo = 'liviano', ultimo = null, marca = null, pos = { y: null, p: null };
    var puede = hayWebGL();
    if (puede) {
      lienzoH = lienzo.cloneNode(false); lienzoH.removeAttribute('id'); lienzoH.classList.add('lienzo-hilo'); lienzoH.hidden = true;
      lienzo.parentNode.insertBefore(lienzoH, lienzo.nextSibling);
      try { hil = raiz.LRHilo3D.crear(lienzoH, { aspecto: (opciones && opciones.aspecto) || 'mate' }); } catch (e) { puede = false; lienzoH.remove(); }
    }
    var guardado = null; try { guardado = localStorage.getItem('lrVista3D'); } catch (e) {}
    function activo() { return modo === 'hilo' && hil ? hil : liv; }
    function repetir() { if (!ultimo) return; activo()[ultimo[0]](ultimo[1]); if (pos.y != null) activo().vista(pos.y, pos.p); activo().marcar(marca); }
    var api = {
      hayHilo: !!puede,
      modo: function (m) {
        if (m === undefined) return modo;
        if (m === 'hilo' && !hil) m = 'liviano';
        if (m === modo) return modo;
        var gira = activo().estaGirando(); activo().girar(false);
        modo = m; lienzo.hidden = modo === 'hilo'; if (lienzoH) lienzoH.hidden = modo !== 'hilo';
        try { localStorage.setItem('lrVista3D', modo); } catch (e) {}
        repetir(); activo().girar(gira); return modo;
      },
      mostrar: function (piezas) { ultimo = ['mostrar', piezas]; activo().mostrar(piezas); },
      mostrarVarios: function (grupos) { ultimo = ['mostrarVarios', grupos]; activo().mostrarVarios(grupos); },
      // alTocar(h): el punto que se tocó, { key, v, i, q, puntos }, o null si fue fuera del tejido. marcar(h) lo resalta con su vuelta; marcar(null) lo quita.
      marcar: function (h) { marca = h || null; activo().marcar(marca); },
      marcado: function () { return marca; },
      girar: function (si) { return activo().girar(si); },
      estaGirando: function () { return activo().estaGirando(); },
      zoom: function (f) { liv.zoom(f); if (hil) hil.zoom(f); },
      vista: function (y, p) { pos = { y: y, p: p }; activo().vista(y, p); },
      caras: function () { return activo().caras(); }, pantalla: function () { return activo().pantalla(); }, previa: function (m, k) { activo().previa(m, k); }, deUna: function (f) { activo().deUna(f); }, enfocar: function (h) { activo().enfocar(h); }, hilvan: function (h) { activo().hilvan(h); }, simbolos: function (l) { api.conSimbolos = !!l; activo().simbolos(l); }, // para mover piezas con el dedo (mover.js)
      verTejido: function (si) { liv.verTejido(si); }
    };
    Object.defineProperty(api, 'tejido', { get: function () { return liv.tejido; } });
    Object.defineProperty(api, 'quieto', { get: function () { return liv.quieto; }, set: function (si) { liv.quieto = si; if (hil) hil.quieto = si; } });
    Object.defineProperty(api, 'alTocar', { get: function () { return liv.alTocar; }, set: function (f) { liv.alTocar = f; if (hil) hil.alTocar = f; } });
    Object.defineProperty(api, 'alSoltar', { get: function () { return liv.alSoltar; }, set: function (f) { liv.alSoltar = f; } });
    Object.defineProperty(api, 'pincel', {
      get: function () { return liv.pincel; },
      set: function (f) { liv.pincel = f; if (f && modo === 'hilo') { api.modo('liviano'); api._volver = true; } else if (!f && api._volver) { api._volver = false; api.modo('hilo'); } }
    });
    api.modo(guardado === 'liviano' || !puede ? 'liviano' : 'hilo');
    return api;
  }
  raiz.LRVista3D = { crear: crear };
})(this);
