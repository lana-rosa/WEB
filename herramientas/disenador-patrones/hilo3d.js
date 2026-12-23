/* 3D con aspecto de hilo real (prueba, 20-dic-2026). Usa three.js (vendor/three.min.js, r128, licencia MIT).
   Cada punto bajo se dibuja como dos «patitas» con volumen (la V del punto), con textura de hilo torcido,
   un fondo más oscuro entre punto y punto, luz suave y sombra en el piso.
   window.LRHilo3D.crear(canvas) -> { mostrar(piezas), mostrarVarios(grupos), girar(si), vista(yaw, pitch), zoom(f) }
   Las piezas son las mismas que recibe LRVisor3D (con geo de LRVisor3D.cuadritos). */
(function (raiz) {
  'use strict';
  function texturaHilo(THREE) {
    // hebras torcidas en diagonal: sirve de relieve (bumpMap)
    var c = document.createElement('canvas'); c.width = 64; c.height = 256;
    var x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 64, 256);
    for (var i = -8; i < 24; i++) {
      var g = x.createLinearGradient(0, 0, 64, 0);
      x.save(); x.translate(0, i * 16); x.transform(1, -0.55, 0, 1, 0, 0);
      g.addColorStop(0, '#3a3a3a'); g.addColorStop(0.45, '#d8d8d8'); g.addColorStop(1, '#3a3a3a');
      x.fillStyle = g; x.fillRect(0, 0, 64, 12); x.restore();
    }
    for (var k = 0; k < 900; k++) { x.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.25) + ')'; x.fillRect(Math.random() * 64, Math.random() * 256, 1, 2); }
    var t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1);
    return t;
  }
  function crear(canvas) {
    var THREE = raiz.THREE;
    var r = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(2, raiz.devicePixelRatio || 1));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
    var escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.1, 500), grupo = new THREE.Group();
    escena.add(grupo);
    escena.add(new THREE.HemisphereLight(0xfff6f0, 0xc9a3b5, 0.75));
    var sol = new THREE.DirectionalLight(0xfff1e6, 1.15); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 6; sol.shadow.bias = -0.0008;
    escena.add(sol); escena.add(sol.target);
    var relleno = new THREE.DirectionalLight(0xe6ecff, 0.35); escena.add(relleno);
    var piso = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ opacity: 0.11 }));
    piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; escena.add(piso);
    var tex = texturaHilo(THREE), esfera = new THREE.SphereGeometry(1, 14, 10);
    var yaw = 0.35, pitch = 0.18, zoom = 1, girando = false, ult = 0, centro = new THREE.Vector3(), radio = 10, arrastre = null;
    var V = function (p) { return new THREE.Vector3(p[0], p[1], p[2]); };

    function limpiar() { while (grupo.children.length) { var m = grupo.children.pop(); if (m.geometry && m.geometry !== esfera) m.geometry.dispose(); if (m.material && m.material.dispose) m.material.dispose(); if (m.dispose) m.dispose(); } }
    function construir(caras) {
      limpiar();
      var quads = caras.filter(function (c) { return !c.tipo && c.p.length === 4; });
      // 1) fondo entre puntos: la superficie, más oscura
      var pos = [], col = [], cc = new THREE.Color();
      quads.forEach(function (q) {
        cc.set(q.c).convertSRGBToLinear(); cc.multiplyScalar(0.62);
        [0, 1, 2, 0, 2, 3].forEach(function (k) { pos.push(q.p[k][0], q.p[k][1], q.p[k][2]); col.push(cc.r, cc.g, cc.b); });
      });
      var gf = new THREE.BufferGeometry(); gf.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gf.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); gf.computeVertexNormals();
      var fondo = new THREE.Mesh(gf, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }));
      fondo.receiveShadow = true; fondo.castShadow = true; grupo.add(fondo);
      // 2) las dos patitas de cada punto bajo
      var mat = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, bumpMap: tex, bumpScale: 0.05 });
      var inst = new THREE.InstancedMesh(esfera, mat, quads.length * 2); inst.castShadow = true; inst.receiveShadow = true;
      var m = new THREE.Matrix4(), k = 0, col2 = new THREE.Color();
      quads.forEach(function (q) {
        var p0 = V(q.p[0]), p1 = V(q.p[1]), p2 = V(q.p[2]), p3 = V(q.p[3]);
        var c = p0.clone().add(p1).add(p2).add(p3).multiplyScalar(0.25);
        var U = p1.clone().sub(p0).add(p2.clone().sub(p3)).multiplyScalar(0.5), W = p3.clone().sub(p0).add(p2.clone().sub(p1)).multiplyScalar(0.5);
        var w = U.length(), h = W.length(); if (w < 1e-4 || h < 1e-4) return;
        var N = new THREE.Vector3().crossVectors(U, W).normalize();
        if (q.n && N.dot(V(q.n)) < 0) N.negate();
        U.normalize(); W.normalize();
        var t = Math.min(w, h);
        [-1, 1].forEach(function (s) {
          var ang = 0.42, dir = W.clone().multiplyScalar(Math.cos(ang)).add(U.clone().multiplyScalar(s * Math.sin(ang))).normalize();
          var lado = new THREE.Vector3().crossVectors(N, dir).normalize();
          var cen = c.clone().add(U.clone().multiplyScalar(s * w * 0.17)).add(N.clone().multiplyScalar(t * 0.16));
          m.makeBasis(lado.multiplyScalar(w * 0.27), dir.multiplyScalar(h * 0.62), N.clone().multiplyScalar(t * 0.3));
          m.setPosition(cen); inst.setMatrixAt(k, m);
          col2.set(q.c).convertSRGBToLinear(); var ruido = 0.93 + 0.1 * (((q.v * 73856093) ^ (q.i * 19349663 + s)) % 100) / 100; col2.multiplyScalar(ruido); inst.setColorAt(k, col2); k++;
        });
      });
      inst.count = k; inst.instanceMatrix.needsUpdate = true; if (inst.instanceColor) inst.instanceColor.needsUpdate = true; grupo.add(inst);
      // 3) ojos y nariz de seguridad, bordados
      caras.forEach(function (x) {
        if (x.tipo === 'bola') {
          var b = new THREE.Mesh(esfera, new THREE.MeshStandardMaterial({ color: new THREE.Color(x.c).convertSRGBToLinear(), roughness: 0.12, metalness: 0.15 }));
          b.position.copy(V(x.p[0])); b.scale.set(x.r * (x.ancho || 1), x.r, x.r * (x.prof || 1)); b.castShadow = true; grupo.add(b);
        } else if ((x.tipo === 'curva' && !x.sombra) || x.tipo === 'linea') {
          var pts = x.p.map(V); if (pts.length < 2) return;
          var tubo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length > 40 ? pts.length * 2 : 16, (x.w || 0.07) * 0.5, 6, false);
          grupo.add(new THREE.Mesh(tubo, new THREE.MeshStandardMaterial({ color: new THREE.Color(x.c).convertSRGBToLinear(), roughness: 0.9 })));
        } else if (x.tipo === 'rubor' && x.solido) { // disco tejido o fieltro: plano, mate y pegado a la pieza
          var ds = new THREE.Mesh(esfera, new THREE.MeshStandardMaterial({ color: new THREE.Color(x.c).convertSRGBToLinear(), roughness: 0.95 }));
          ds.position.copy(V(x.p[0])); ds.lookAt(V(x.p[0]).add(V(x.n))); ds.scale.set(x.r, x.r, x.r * 0.3); grupo.add(ds);
        } else if (x.tipo === 'rubor') {
          var d = new THREE.Mesh(new THREE.CircleGeometry(x.r, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(x.c).convertSRGBToLinear(), transparent: true, opacity: 0.45, depthWrite: false }));
          d.position.copy(V(x.p[0])); d.lookAt(V(x.p[0]).add(V(x.n))); grupo.add(d);
        }
      });
      // encuadre: el piso bajo los pies
      grupo.position.set(0, 0, 0); grupo.updateMatrixWorld(true); // medir desde cero: si no, el muñeco siguiente queda corrido
      var caja = new THREE.Box3(); grupo.children.forEach(function (h) { if (!h.isInstancedMesh) caja.expandByObject(h); }); if (caja.isEmpty()) caja.setFromObject(grupo); // las argollas repetidas se miden mal: valen las demás
      caja.getCenter(centro);
      grupo.position.set(-centro.x, -caja.min.y, -centro.z);
      var tam = new THREE.Vector3(); caja.getSize(tam); radio = Math.max(tam.x, tam.y, tam.z) * 0.62 + 0.5;
      centro.set(0, tam.y / 2, 0);
      sol.position.set(radio * 0.7, radio * 3.2, radio * 1.6); sol.target.position.set(0, 0, 0);
      var sc = sol.shadow.camera; sc.left = sc.bottom = -radio * 1.6; sc.right = sc.top = radio * 1.6; sc.near = 0.5; sc.far = radio * 8; sc.updateProjectionMatrix();
      relleno.position.set(-radio * 2, radio, radio);
      dibujar();
    }
    function dibujar() {
      var W = canvas.clientWidth, H = canvas.clientHeight; if (!W || !H) return;
      if (canvas.width !== Math.round(W * r.getPixelRatio())) r.setSize(W, H, false);
      cam.aspect = W / H; var mv = Math.tan(cam.fov * Math.PI / 360), mh = mv * cam.aspect, d = radio / Math.sin(Math.atan(Math.min(mv, mh))) / zoom; // cabe a lo alto y a lo ancho (celular angosto)
      cam.position.set(centro.x + d * Math.sin(yaw) * Math.cos(pitch), centro.y + d * Math.sin(pitch), centro.z + d * Math.cos(yaw) * Math.cos(pitch));
      cam.lookAt(centro); cam.updateProjectionMatrix(); r.render(escena, cam);
    }
    function bucle(t) { if (!girando) return; if (ult) yaw += (t - ult) * 0.0004; ult = t; dibujar(); requestAnimationFrame(bucle); }
    canvas.addEventListener('pointerdown', function (e) { arrastre = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', function (e) {
      if (!arrastre) return; yaw -= (e.clientX - arrastre[0]) * 0.01; pitch = Math.max(-0.2, Math.min(1.2, pitch + (e.clientY - arrastre[1]) * 0.01));
      arrastre = [e.clientX, e.clientY]; dibujar();
    });
    ['pointerup', 'pointercancel'].forEach(function (ev) { canvas.addEventListener(ev, function () { arrastre = null; }); });
    new ResizeObserver(dibujar).observe(canvas);
    var LV = raiz.LRVisor3D;
    return {
      mostrar: function (piezas) { construir(LV.armar(piezas)); },
      mostrarCaras: function (caras) { construir(caras); }, // caras ya armadas (diseños que no son plantilla)
      mostrarVarios: function (grupos) { construir(LV.juntar ? LV.juntar(grupos.map(LV.armar)) : LV.armar(grupos[0])); },
      girar: function (si) { girando = si; ult = 0; if (si) requestAnimationFrame(bucle); return girando; },
      estaGirando: function () { return girando; },
      vista: function (y, p) { yaw = -y; pitch = p; dibujar(); },
      zoom: function (f) { zoom = Math.max(0.5, Math.min(5, zoom * f)); dibujar(); }
    };
  }
  raiz.LRHilo3D = { crear: crear };
})(this);
