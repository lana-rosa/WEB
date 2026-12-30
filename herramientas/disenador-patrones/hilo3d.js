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
  // Aspecto «mate» (26-dic-2026): hilo sin brillo y cada punto separado del vecino. Se pide con crear(canvas, { aspecto: 'mate' }).
  function texturaHebras(THREE) { // hebras torcidas pintadas en gris claro: multiplica el color del hilo
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d'), im = x.createImageData(128, 128);
    for (var j = 0; j < 128; j++) for (var i = 0; i < 128; i++) {
      var f = (i / 128 * 2 + j / 128 * 3) % 1, g = 205 + 50 * Math.sin(Math.PI * f) - 14 * Math.random(), k = (j * 128 + i) * 4;
      im.data[k] = im.data[k + 1] = im.data[k + 2] = g; im.data[k + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    var t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  function patita(THREE) { // una pata de la V: gordita, más angosta abajo y oscura donde toca al vecino
    var g = new THREE.SphereGeometry(1, 14, 12), P = g.attributes.position, col = [];
    for (var i = 0; i < P.count; i++) {
      var y = P.getY(i), z = P.getZ(i), a = 0.86 + 0.16 * y;
      var luz = 0.42 + 0.58 * Math.min(1, Math.max(0, (z + 0.12) / 0.72)); luz *= 1 - 0.3 * Math.pow(Math.abs(y), 4);
      P.setX(i, P.getX(i) * a); col.push(luz, luz, luz);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  }
  function gajos(THREE, tipo, k) { // bolita con tantos gajos a la vista como hebras lleva el punto; el popcorn tiene un lazo arriba
    var g = new THREE.SphereGeometry(1, 64, 24), P = g.attributes.position, col = [], puff = tipo === 'puff', n = Math.max(3, Math.min(7, k)) * 2;
    for (var i = 0; i < P.count; i++) {
      var x = P.getX(i), y = P.getY(i), z = P.getZ(i), on = Math.pow(Math.abs(Math.cos(Math.atan2(x, z) * n / 2 + (k % 2 ? 0 : Math.PI / 2))), 0.6), r = 1 - (puff ? 0.1 : 0.17) * (1 - on), luz = (puff ? 0.62 : 0.45) + (puff ? 0.4 : 0.57) * on;
      if (tipo === 'popcorn' && y > 0.5) { r *= y < 0.68 ? 0.84 : 1.12; luz = y < 0.68 ? 0.5 : 1.02; }
      luz *= 0.55 + 0.45 * Math.min(1, Math.max(0, z + 0.45)); // donde se mete en el tejido queda oscuro
      P.setX(i, x * r); P.setZ(i, z * r); col.push(luz, luz, luz);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  }
  function crear(canvas, opciones) {
    var THREE = raiz.THREE, mate = !!(opciones && opciones.aspecto === 'mate');
    var r = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(2, raiz.devicePixelRatio || 1));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
    var escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.1, 500), grupo = new THREE.Group();
    escena.add(grupo);
    if (mate) r.toneMapping = THREE.NoToneMapping; // el color del hilo sale como es
    escena.add(mate ? new THREE.HemisphereLight(0xffffff, 0xcfc6ca, 0.8) : new THREE.HemisphereLight(0xfff6f0, 0xc9a3b5, 0.75));
    var sol = new THREE.DirectionalLight(mate ? 0xfffaf5 : 0xfff1e6, mate ? 0.56 : 1.15); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 6; sol.shadow.bias = -0.0008;
    escena.add(sol); escena.add(sol.target);
    var relleno = new THREE.DirectionalLight(0xe6ecff, mate ? 0.14 : 0.35); escena.add(relleno);
    var piso = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ opacity: 0.11 }));
    piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; escena.add(piso);
    var tex = texturaHilo(THREE), hebras = mate ? texturaHebras(THREE) : null, esfera = new THREE.SphereGeometry(1, 14, 10), pata = mate ? patita(THREE) : esfera;
    var yaw = 0.35, pitch = 0.18, zoom = 1, girando = false, ult = 0, centro = new THREE.Vector3(), radio = 10, arrastre = null, actuales = [], lugar = [], fondoV = null, ojosV = [], sel = null, capa = null, barra = new THREE.CylinderGeometry(1, 1, 1, 6), enfocado = false, mov = null;
    var V = function (p) { return new THREE.Vector3(p[0], p[1], p[2]); };

    function limpiar() { while (grupo.children.length) { var m = grupo.children.pop(); if (m.geometry && m.geometry !== esfera && m.geometry !== pata) m.geometry.dispose(); if (m.material && m.material.dispose) m.material.dispose(); if (m.dispose) m.dispose(); } }
    function construir(caras) {
      quitarMarca(); quitarHilvan(); quitarSimbolos(); hil = null; foco = null; limpiar(); actuales = caras; lugar = []; ojosV = []; caras.forEach(function (c, i) { if (!c.tipo && c.p.length === 4) lugar.push(i); }); // lugar: de cuadrito dibujado a su sitio en la lista
      var quads = caras.filter(function (c) { return !c.tipo && c.p.length === 4; });
      // 1) fondo entre puntos: la superficie, más oscura
      var pos = [], col = [], cc = new THREE.Color();
      quads.forEach(function (q) {
        cc.set(q.c).convertSRGBToLinear(); cc.multiplyScalar(q.m && q.m.e === 'hueco' ? 0.13 : mate ? 0.48 : 0.62); // el calado es un hueco: se ve oscuro
        [0, 1, 2, 0, 2, 3].forEach(function (k) { pos.push(q.p[k][0], q.p[k][1], q.p[k][2]); col.push(cc.r, cc.g, cc.b); });
      });
      var gf = new THREE.BufferGeometry(); gf.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gf.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); gf.computeVertexNormals();
      var fondo = new THREE.Mesh(gf, new THREE[mate ? 'MeshLambertMaterial' : 'MeshStandardMaterial'](mate ? { vertexColors: true, side: THREE.DoubleSide } : { vertexColors: true, roughness: 1, side: THREE.DoubleSide }));
      fondo.receiveShadow = true; fondo.castShadow = true; grupo.add(fondo); fondoV = fondo;
      // 2) las dos patitas de cada punto bajo
      var mat = mate ? new THREE.MeshLambertMaterial({ vertexColors: true, map: hebras }) : new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, bumpMap: tex, bumpScale: 0.05 });
      var inst = new THREE.InstancedMesh(pata, mat, quads.length * 2 + quads.filter(function (q) { return q.m; }).length * 5); inst.castShadow = true; inst.receiveShadow = true;
      var bolas = mate ? caras.filter(function (x) { return x.tipo === 'bola'; }).map(function (x) { return { p: V(x.p[0]), r: x.r }; }) : []; // el ojo hunde el tejido: debajo de él no se dibujan puntos, para que no lo tapen
      var motas = {}, m = new THREE.Matrix4(), k = 0, col2 = new THREE.Color();
      var ini = []; quads.forEach(function (q, iq) {
        ini[iq] = k; var ca = q.m && q.m.cabeza, p0 = V(q.p[ca ? 3 : 0]), p1 = V(q.p[ca ? 2 : 1]), p2 = V(q.p[ca ? 1 : 2]), p3 = V(q.p[ca ? 0 : 3]);
        var c = p0.clone().add(p1).add(p2).add(p3).multiplyScalar(0.25);
        var U = p1.clone().sub(p0).add(p2.clone().sub(p3)).multiplyScalar(0.5), W = p3.clone().sub(p0).add(p2.clone().sub(p1)).multiplyScalar(0.5);
        var w = U.length(), h = W.length(); if (w < 1e-4 || h < 1e-4) return;
        var N = new THREE.Vector3().crossVectors(U, W).normalize();
        if (q.n && N.dot(V(q.n)) < 0) N.negate();
        U.normalize(); W.normalize();
        var t = Math.min(w, h), mk = q.m;
        // una hebra suelta: largo L en la dirección D, ancho A y grueso G, mirando hacia F
        function hebra(cen, D, F, L, A, G, color, luz) {
          var l2 = new THREE.Vector3().crossVectors(D, F).normalize(), f2 = new THREE.Vector3().crossVectors(l2, D).normalize();
          m.makeBasis(l2.multiplyScalar(A), D.clone().normalize().multiplyScalar(L), f2.multiplyScalar(G)); m.setPosition(cen); inst.setMatrixAt(k, m);
          col2.set(color).convertSRGBToLinear().multiplyScalar(luz || 1); inst.setColorAt(k, col2); k++;
        }
        var en = function (u, v, n) { return c.clone().addScaledVector(U, u).addScaledVector(W, v).addScaledVector(N, n); };
        if (mk && mk.r && !mk.atras) { // piña, popcorn y puff: una bolita de gajos que sale del tejido
          var R = Math.max(w, h), puff = mk.r === 'puff', cl = mk.r + mk.k, bo = motas[cl] || (motas[cl] = { tipo: mk.r, k: mk.k, l: [] });
          if (new THREE.Vector3().crossVectors(U, W).dot(N) < 0) U.negate(); // en tejido plano el cuadrito viene en espejo: sin esto se vería el interior de la bolita
          m.makeBasis(U.clone().multiplyScalar(R * (puff ? 0.7 : 0.76)), W.clone().multiplyScalar(h * (puff ? 0.88 : 0.78)), N.clone().multiplyScalar(R * (puff ? 0.62 : 0.8)));
          m.setPosition(en(0, 0, R * 0.24)); bo.l.push([m.clone(), q.c, q]);
          return;
        }
        if (mk && mk.f) { // abanico: todos los puntos salen del mismo punto y se abren arriba
          var g = mk.f[0] - (mk.f[1] - 1) / 2, wb = p1.distanceTo(p0), wt = p2.distanceTo(p3), sube = 0.22 * Math.cos(g / mk.f[1] * Math.PI);
          var ab = p0.clone().add(p1).multiplyScalar(0.5).addScaledVector(U, -g * wb * 0.85), ar = p2.clone().add(p3).multiplyScalar(0.5).addScaledVector(W, h * sube);
          [-1, 1].forEach(function (s) {
            var A = ab.clone().addScaledVector(U, s * wb * 0.1).addScaledVector(N, t * 0.1), B = ar.clone().addScaledVector(U, s * wt * 0.2).addScaledVector(N, t * 0.3), D = B.clone().sub(A);
            hebra(A.clone().add(B).multiplyScalar(0.5), D, N, D.length() * 0.56, wt * 0.27, wt * 0.26, q.c, 0.97 + 0.03 * s);
          });
          hebra(ar.clone().addScaledVector(N, t * 0.34), U, N, wt * 0.5, wt * 0.17, wt * 0.17, q.c, 1.03); // el remate de arriba
          return;
        }
        if (mk && mk.e === 'hueco') { // calado: dos cadenas arriba y el hueco debajo
          hebra(en(-w * 0.24, h * 0.4, t * 0.16), U.clone().addScaledVector(W, 0.18), N, w * 0.3, t * 0.17, t * 0.2, q.c, 1); hebra(en(w * 0.24, h * 0.4, t * 0.16), U.clone().addScaledVector(W, -0.18), N, w * 0.3, t * 0.17, t * 0.2, q.c, 0.95); return;
        }
        if (mk && mk.e === 'cruz') { // cruzado: cada pa sube hacia el lugar del otro; el segundo pasa por encima
          var dj = mk.j ? -1 : 1, za = mk.j ? 0.42 : 0.14, A1 = en(-dj * w * 0.12, -h * 0.5, t * za), B1 = en(dj * w * 0.88, h * 0.36, t * za), D1 = B1.clone().sub(A1);
          [-1, 1].forEach(function (s) { hebra(A1.clone().add(B1).multiplyScalar(0.5).addScaledVector(U, s * w * 0.13), D1, N, D1.length() * 0.54, w * 0.17, t * 0.24, q.c, 0.97 + 0.04 * s); });
          hebra(en(0, h * 0.43, t * 0.3), U, N, w * 0.54, t * 0.17, t * 0.2, q.c, 1.02); return;
        }
        if (mk && mk.e === 'cang') { // cangrejo: cordoncito torcido en el borde
          hebra(en(0, h * 0.05, t * 0.3), U.clone().addScaledVector(W, 0.75), N, w * 0.74, t * 0.27, t * 0.34, q.c, 1.02); hebra(en(0, -h * 0.34, t * 0.1), U, N, w * 0.55, t * 0.16, t * 0.2, q.c, 0.8); return;
        }
        if (mk && mk.alza > 0) { // relieve por delante: el palito va por fuera y abraza el de abajo
          [-1, 1].forEach(function (s) { hebra(en(s * w * 0.15, -h * 0.05, t * 0.5), W.clone().addScaledVector(U, s * 0.08), N, h * 0.62, w * 0.2, t * 0.34, q.c, 1.02 + 0.02 * s); }); return;
        }
        if (mk && mk.alza < 0) { // relieve por detrás: el palito queda hundido y arriba asoma la cadenita
          [-1, 1].forEach(function (s) { hebra(en(s * w * 0.17, -h * 0.08, -t * 0.02), W, N, h * 0.44, w * 0.18, t * 0.2, q.c, 0.74); }); hebra(en(0, h * 0.36, t * 0.16), U, N, w * 0.56, t * 0.17, t * 0.22, q.c, 0.98); return;
        }
        if (mk && mk.e === 'picot') { // tres cadenas que hacen una puntica sobre el pb
          [[-0.2, 0.42, 0.5], [0, 0.62, 0], [0.2, 0.42, -0.5]].forEach(function (z) { hebra(en(z[0] * w, z[1] * h, t * 0.42), W.clone().multiplyScalar(z[2] ? 1 : 0.15).addScaledVector(U, z[2] || 1), N, t * 0.26, t * 0.16, t * 0.2, q.c, 1.05); });
        }
        if (mk && mk.fuera) { // la hebra que quedó libre: una rayita acostada con el color de la vuelta de abajo
          var a0 = p0.clone().add(p1).multiplyScalar(0.5).addScaledVector(N, t * 0.36).addScaledVector(W, h * 0.04);
          hebra(a0, U.clone().addScaledVector(W, 0.12), N, w * 0.56, h * 0.15, t * 0.2, mk.raya, 1.04);
        }
        [-1, 1].forEach(function (s) {
          var ang = mate ? 0.5 : 0.42, dir = W.clone().multiplyScalar(Math.cos(ang)).add(U.clone().multiplyScalar(s * Math.sin(ang))).normalize();
          var lado = new THREE.Vector3().crossVectors(N, dir).normalize(); if (mate) lado.negate(); // sin esto las bolitas quedan al revés y se les ve la pared de adentro
          var cen = c.clone().add(U.clone().multiplyScalar(s * w * (mate ? 0.22 : 0.17))).add(N.clone().multiplyScalar(t * (mate ? 0.1 : 0.16)));
          if (bolas.some(function (o) { return cen.distanceTo(o.p) < o.r + 0.12; })) return;
          m.makeBasis(lado.multiplyScalar(w * (mate ? 0.25 : 0.27)), dir.multiplyScalar(h * (mate ? 0.54 : 0.62)), N.clone().multiplyScalar(t * (mate ? 0.34 : 0.3)));
          m.setPosition(cen); inst.setMatrixAt(k, m);
          col2.set(q.c).convertSRGBToLinear(); var ruido = 0.93 + 0.1 * (((q.v * 73856093) ^ (q.i * 19349663 + s)) % 100) / 100; col2.multiplyScalar(ruido); if (mate) { var os = 1 - (0.3 * col2.r + 0.59 * col2.g + 0.11 * col2.b); os = 0.035 * Math.pow(os, 6); col2.r += os; col2.g += os; col2.b += os; } // en hilo negro también se ven los puntos
          inst.setColorAt(k, col2); k++;
        });
      });
      ini.push(k); mov = { quads: quads, ini: ini, inst: inst, fondo: gf, motas: [], sueltas: [], de: null };
      Object.keys(motas).forEach(function (cl) {
        var bo = motas[cl], ib = new THREE.InstancedMesh(gajos(THREE, bo.tipo, bo.k), new THREE.MeshLambertMaterial({ vertexColors: true, map: hebras || null }), bo.l.length); ib.castShadow = true; ib.receiveShadow = true;
        bo.l.forEach(function (x, i) { ib.setMatrixAt(i, x[0]); ib.setColorAt(i, col2.set(x[1]).convertSRGBToLinear()); }); grupo.add(ib); mov.motas.push({ m: ib, q: bo.l.map(function (x) { return x[2]; }) });
      });
      inst.count = k; inst.instanceMatrix.needsUpdate = true; if (inst.instanceColor) inst.instanceColor.needsUpdate = true; grupo.add(inst);
      // en «mate» los puntos tienen bulto: el bordado se apoya encima
      var sup = mate ? quads.map(function (q) {
        var a = V(q.p[0]), b = V(q.p[1]), e = V(q.p[2]), d = V(q.p[3]), N = new THREE.Vector3().crossVectors(b.clone().sub(a).add(e).sub(d), d.clone().sub(a).add(e).sub(b)).normalize();
        if (q.n && N.dot(V(q.n)) < 0) N.negate(); return { c: a.clone().add(b).add(e).add(d).multiplyScalar(0.25), n: N, t: Math.min(a.distanceTo(b), a.distanceTo(d)) };
      }) : [];
      function apoya(P, alto) { // sube P hasta quedar a «alto» puntos sobre el tejido más cercano (si está lejos, no lo toca)
        var mejor = null, md = 1; sup.forEach(function (s) { var d = s.c.distanceToSquared(P); if (d < md) { md = d; mejor = s; } });
        if (mejor) P.addScaledVector(mejor.n, Math.max(0, mejor.t * alto - P.clone().sub(mejor.c).dot(mejor.n))); return P;
      }
      if (mate) caras.forEach(function (x) { // rubor: tiñe los puntos, como polvo sobre el tejido
        if (x.tipo !== 'rubor' || x.solido) return; var R = V(x.p[0]), cr = new THREE.Color(x.c).convertSRGBToLinear(), n = V(x.n).normalize(), pt = new THREE.Vector3(), ci = new THREE.Color();
        for (var i = 0; i < k; i++) { inst.getMatrixAt(i, m); pt.setFromMatrixPosition(m).sub(R); var h = pt.dot(n), d = Math.sqrt(Math.max(0, pt.lengthSq() - h * h)) / x.r; if (d > 1.15 || Math.abs(h) > x.r * 0.6) continue; inst.getColorAt(i, ci); ci.lerp(cr, 0.5 * Math.min(1, (1.15 - d) / 0.6)); inst.setColorAt(i, ci); }
      });
      // 3) ojos y nariz de seguridad, bordados
      caras.forEach(function (x) {
        var antes = grupo.children.length;
        if (x.tipo === 'bola') {
          var b = new THREE.Mesh(esfera, new THREE.MeshStandardMaterial({ color: new THREE.Color(x.c).convertSRGBToLinear(), roughness: x.tejido ? 0.95 : 0.12, metalness: x.tejido ? 0 : 0.15 }));
          b.position.copy(V(x.p[0])); b.scale.set(x.r * (x.ancho || 1), x.r, x.r * (x.prof || 1)); b.castShadow = true; grupo.add(b); ojosV.push(b);
        } else if ((x.tipo === 'curva' && !x.sombra) || x.tipo === 'linea') {
          var pts = x.p.map(V); if (pts.length < 2) return; if (mate && !x.fijo && x.p.length < 60) pts.forEach(function (P) { apoya(P, 0.62); if (x.encima) P.add(V(x.n).normalize().multiplyScalar(x.encima)); }); // «encima»: bordado sobre otro bordado
          var tubo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length > 40 ? pts.length * 2 : 16, (x.w || 0.07) * 0.5, 6, false);
          var ct = new THREE.Color(x.c).convertSRGBToLinear(); if (x.toque) { ct.r *= 0.94; ct.g *= 0.7; ct.b *= 0.68; } // nariz: hilo de la piel con un toque de rubor
          grupo.add(new THREE.Mesh(tubo, new THREE.MeshStandardMaterial({ color: ct, roughness: 0.9 })));
        } else if (x.tipo === 'rubor' && x.solido) { // disco tejido o fieltro: plano, mate y pegado a la pieza
          var ds = new THREE.Mesh(esfera, new THREE.MeshStandardMaterial({ color: new THREE.Color(x.c).convertSRGBToLinear(), roughness: 0.95 }));
          ds.position.copy(V(x.p[0])); ds.lookAt(V(x.p[0]).add(V(x.n))); ds.scale.set(x.r, x.r, x.r * 0.3); grupo.add(ds);
        } else if (x.tipo === 'rubor' && !mate) {
          var d = new THREE.Mesh(new THREE.CircleGeometry(x.r, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(x.c).convertSRGBToLinear(), transparent: true, opacity: 0.45, depthWrite: false }));
          d.position.copy(V(x.p[0])); d.lookAt(V(x.p[0]).add(V(x.n))); grupo.add(d);
        }
        for (var h = antes; h < grupo.children.length; h++) mov.sueltas.push({ m: grupo.children[h], x: x });
      });
      // encuadre: el piso bajo los pies
      if (api.quieto && enfocado) { ponerMarca(); dibujar(); return; } enfocado = true; // quieto: la cámara no se corre mientras se mueven piezas
      grupo.position.set(0, 0, 0); grupo.updateMatrixWorld(true); // medir desde cero: si no, el muñeco siguiente queda corrido
      var caja = new THREE.Box3(); grupo.children.forEach(function (h) { if (!h.isInstancedMesh) caja.expandByObject(h); }); if (caja.isEmpty()) caja.setFromObject(grupo); // las argollas repetidas se miden mal: valen las demás
      caja.getCenter(centro);
      grupo.position.set(-centro.x, -caja.min.y, -centro.z);
      var tam = new THREE.Vector3(); caja.getSize(tam); radio = Math.max(tam.x, tam.y, tam.z) * 0.62 + 0.5;
      centro.set(0, tam.y / 2, 0);
      sol.position.set(radio * 0.7, radio * 3.2, radio * 1.6); sol.target.position.set(0, 0, 0);
      var sc = sol.shadow.camera; sc.left = sc.bottom = -radio * 1.6; sc.right = sc.top = radio * 1.6; sc.near = 0.5; sc.far = radio * 8; sc.updateProjectionMatrix();
      relleno.position.set(-radio * 2, radio, radio); ponerMarca();
      dibujar();
    }
    // Punto tocado: su vuelta queda entre dos rayitas y el punto, en un marco más grueso
    function quitarMarca() { if (!capa) return; capa.parent.remove(capa); capa.children.forEach(function (x) { x.material.dispose(); x.dispose(); }); capa = null; }
    function ponerMarca() {
      quitarMarca(); var d = sel && raiz.LRVisor3D.deVuelta(actuales, sel); if (!d) return;
      var finas = [], gruesas = [], m = new THREE.Matrix4(), eje = new THREE.Vector3(0, 1, 0), px = radio * 2 / (Math.min(canvas.clientWidth, canvas.clientHeight) || 400); // px: lo que mide un pixel, para que en un muñeco grande o en el celular la marca no quede como un pelito
      var fina = Math.max(0.02, Math.min(0.1, px * 0.75)), gruesa = Math.max(0.036, Math.min(0.14, px * 1.3));
      function palo(l, a, b, g) { var D = b.clone().sub(a), L = D.length(); if (L < 1e-4) return; l.push(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(eje, D.normalize()), new THREE.Vector3(g, L + g, g))); }
      var cara = sel.dentro ? -1 : 1; // dentro: la marca va por el lado de adentro (guía punto por punto, al comienzo de la pieza)
      for (var k = d.desde; k <= d.hasta; k++) {
        var q = actuales[k], P = q.p.map(V), N = new THREE.Vector3().crossVectors(P[1].clone().sub(P[0]).add(P[2]).sub(P[3]), P[3].clone().sub(P[0]).add(P[2]).sub(P[1])).normalize(); if (q.n && N.dot(V(q.n)) < 0) N.negate();
        var este = k === sel.q, t = Math.min(P[0].distanceTo(P[1]) + P[3].distanceTo(P[2]), P[0].distanceTo(P[3]) * 2) / 2 || 0.1; P.forEach(function (x) { x.addScaledVector(N, cara * t * (este ? 0.5 : 0.36)); });
        if (este) [0, 1, 2, 3].forEach(function (j) { palo(gruesas, P[j], P[(j + 1) % 4], gruesa); }); else { palo(finas, P[0], P[1], fina); palo(finas, P[3], P[2], fina); }
      }
      capa = new THREE.Group(); [finas, gruesas].forEach(function (l) {
        if (!l.length) return; var x = new THREE.InstancedMesh(barra, new THREE.MeshBasicMaterial({ color: new THREE.Color(raiz.LRVisor3D.colorMarca(actuales[sel.q].c)).convertSRGBToLinear() }), l.length); l.forEach(function (y, i) { x.setMatrixAt(i, y); }); x.frustumCulled = false; capa.add(x);
      }); grupo.add(capa);
    }
    // Costuras (costura.js): puntadas sobre el tejido, hebras de una pieza a la otra y alfileres con número
    var hil = null, capaH = null, foco = null;
    function quitarHilvan() { if (!capaH) return; capaH.parent.remove(capaH); capaH.children.forEach(function (x) { if (x.material.map) x.material.map.dispose(); x.material.dispose(); if (x.dispose) x.dispose(); }); capaH = null; }
    function numero(t, col) {
      var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 96; x.beginPath(); x.arc(48, 48, 46, 0, 7); x.fillStyle = '#fff'; x.fill(); x.beginPath(); x.arc(48, 48, 39, 0, 7); x.fillStyle = col; x.fill();
      x.fillStyle = '#fff'; x.font = '700 56px "Hanken Grotesk",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 48, 52); var T = new THREE.CanvasTexture(c); T.encoding = THREE.sRGBEncoding; return T;
    }
    function ponerHilvan() {
      quitarHilvan(); if (!hil) return; capaH = new THREE.Group(); var eje = new THREE.Vector3(0, 1, 0), px = (foco ? foco.r : radio) * 2 / zoom / (Math.min(canvas.clientWidth, canvas.clientHeight) || 400);
      [[hil.puntadas, 2.6, 5], [hil.hebras, 1.3, 2.6]].forEach(function (g) { [[g[1], hil.color, 0], [g[2], '#ffffff', 1]].forEach(function (e) { // cada puntada lleva un borde blanco para que se vea sobre cualquier color
        if (!g[0].length) return; var w = e[0] * px / 2, k = new THREE.InstancedMesh(barra, new THREE.MeshBasicMaterial({ color: new THREE.Color(e[1]).convertSRGBToLinear(), side: e[2] ? THREE.BackSide : THREE.FrontSide }), g[0].length);
        g[0].forEach(function (x, i) { var a = V(x[0]), b = V(x[1]), D = b.clone().sub(a), L = D.length() || 1e-3; k.setMatrixAt(i, new THREE.Matrix4().compose(a.add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(eje, D.normalize()), new THREE.Vector3(w, L + w, w))); }); k.frustumCulled = false; capaH.add(k);
      }); });
      hil.pines.forEach(function (x) { var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: numero(x.t, hil.color), transparent: true })); s.position.copy(V(x.p)); s.userData.p = V(x.p); s.scale.setScalar(px * 22); capaH.add(s); });
      grupo.add(capaH);
    }
    // Símbolos de los puntos (simbolos.js): siempre derechos hacia quien mira; los del otro lado del tejido no se dibujan
    var capaS = null, hojaS = null, celdas = {}, nS = 0;
    function quitarSimbolos() { if (!capaS) return; capaS.parent.remove(capaS); capaS.geometry.dispose(); capaS.material.dispose(); capaS = null; }
    function celda(s) { // cada símbolo se pinta una sola vez en una hoja de 8 × 8
      if (celdas[s] != null) return celdas[s]; if (!hojaS) { var c = document.createElement('canvas'); c.width = c.height = 1024; hojaS = new THREE.CanvasTexture(c); hojaS.flipY = false; hojaS.anisotropy = 4; } if (nS > 63) return -1;
      var x = hojaS.image.getContext('2d'), k = nS++; x.save(); x.translate(k % 8 * 128 + 14, Math.floor(k / 8) * 128 + 14); raiz.LRSimbolos.traza(x, s, '#ffffff', '#000000'); x.restore(); hojaS.needsUpdate = true; return (celdas[s] = k); // negro: el borde; blanco: donde va la tinta
    }
    function ponerSimbolos(l) {
      quitarSimbolos(); if (!l || !l.length) return; var g = new THREE.BufferGeometry(), a = { position: [], mira: [], dato: [], tinta: [], suave: [] }, co = new THREE.Color();
      l.forEach(function (x) { var k = celda(x.s); if (k < 0) return; a.position.push(x.p[0], x.p[1], x.p[2]); a.mira.push.apply(a.mira, x.n || [0, 0, 0]); a.dato.push(x.t, x.min, k); co.set(x.c); a.tinta.push(co.r, co.g, co.b); a.suave.push(x.suave ? 0.5 : 1); });
      Object.keys(a).forEach(function (k) { g.setAttribute(k, new THREE.Float32BufferAttribute(a[k], k === 'suave' ? 1 : 3)); });
      capaS = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { hoja: { value: hojaS }, esc: { value: 1 }, px: { value: 1 } },
        vertexShader: 'attribute vec3 mira;attribute vec3 dato;attribute vec3 tinta;attribute float suave;uniform float esc;uniform float px;varying vec3 vT;varying vec2 vC;varying float vA;void main(){vec4 m=modelViewMatrix*vec4(position,1.);float f=dot(mira,mira)<.1?1.:dot(normalize(normalMatrix*mira),normalize(-m.xyz));float t=dato.x*1.28*esc/-m.z;t=min(max(t,min(dato.y*1.28*px,t*2.2)),46.*px);vec4 a=projectionMatrix*m,b=projectionMatrix*(m+vec4(0.,0.,.45,0.));a.z=b.z/b.w*a.w;gl_Position=f<.2?vec4(2.,2.,2.,1.):a;gl_PointSize=t;vA=suave*smoothstep(.2,.42,f);vT=tinta;vC=vec2(mod(dato.z,8.),floor(dato.z/8.+.001));}',
        fragmentShader: 'uniform sampler2D hoja;varying vec3 vT;varying vec2 vC;varying float vA;void main(){vec4 c=texture2D(hoja,(floor(vC+.5)+gl_PointCoord)/8.);if(c.a<.04)discard;gl_FragColor=vec4(mix(vec3(1.),vT,c.r),c.a*vA);}' }));
      capaS.frustumCulled = false; capaS.renderOrder = 5; grupo.add(capaS);
    }
    function puntoEn(e) {
      if (!fondoV) return null; var rc = canvas.getBoundingClientRect(), ray = new THREE.Raycaster(); escena.updateMatrixWorld(true); cam.updateMatrixWorld(true);
      ray.setFromCamera(new THREE.Vector2((e.clientX - rc.left) / rc.width * 2 - 1, 1 - (e.clientY - rc.top) / rc.height * 2), cam);
      var x = ray.intersectObjects(ojosV.concat(fondoV))[0]; if (!x || x.object !== fondoV) return null; // un ojo tapa lo que hay detrás
      var i = lugar[Math.floor(x.faceIndex / 2)], c = actuales[i]; return c.key == null ? null : raiz.LRVisor3D.hallado(actuales, { key: c.key, v: c.v, i: c.i, q: i });
    }
    var pausa = false;
    function dibujar() {
      if (pausa) return;
      var W = canvas.clientWidth, H = canvas.clientHeight; if (!W || !H) return;
      if (canvas.width !== Math.floor(W * r.getPixelRatio()) || canvas.height !== Math.floor(H * r.getPixelRatio())) r.setSize(W, H, false); // también si solo cambia el alto: si no, el muñeco se ve estirado
      cam.aspect = W / H; var mv = Math.tan(cam.fov * Math.PI / 360), mh = mv * cam.aspect, ce = foco ? V(foco.c).add(grupo.position) : centro, d = (foco ? foco.r : radio) / Math.sin(Math.atan(Math.min(mv, mh))) / zoom; // cabe a lo alto y a lo ancho (celular angosto)
      cam.position.set(ce.x + d * Math.sin(yaw) * Math.cos(pitch), ce.y + d * Math.sin(pitch), ce.z + d * Math.cos(yaw) * Math.cos(pitch));
      cam.lookAt(ce); cam.updateProjectionMatrix(); if (capaH) capaH.children.forEach(function (s) { if (s.userData.p) s.position.copy(s.userData.p).addScaledVector(cam.position.clone().sub(grupo.position).sub(s.userData.p).normalize(), 0.7); }); // el número se adelanta hacia la cámara: el tejido no lo corta
      if (capaS) { capaS.material.uniforms.px.value = r.getPixelRatio(); capaS.material.uniforms.esc.value = H * r.getPixelRatio() / 2 / mv; }
      r.render(escena, cam);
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
    // Mientras se arrastra una pieza: se mueven sus puntos ya dibujados, sin volver a armar el muñeco
    function previa(mueve, elegida) {
      if (!mov) return; mueve = mueve || {}; var pf = mov.fondo.attributes.position, nf = mov.fondo.attributes.normal, i, M = new THREE.Matrix4(), v = new THREE.Vector3(), n = new THREE.Vector3(), co = new THREE.Color(), rosa = new THREE.Color('#F24A97').convertSRGBToLinear();
      if (!mov.de) mov.de = { pf: pf.array.slice(), nf: nf.array.slice(), im: mov.inst.instanceMatrix.array.slice(), ic: mov.inst.instanceColor && mov.inst.instanceColor.array.slice(), mo: mov.motas.map(function (x) { return x.m.instanceMatrix.array.slice(); }), su: mov.sueltas.map(function (x) { x.m.updateMatrix(); x.m.matrixAutoUpdate = false; return x.m.matrix.clone(); }), T: {}, elegida: null };
      var D = mov.de, ident = new THREE.Matrix4(), mats = {}, mat4 = function (x) { var k = x.de + '|' + x.lado; if (mats[k]) return mats[k]; var T = mueve[x.de] && mueve[x.de][x.lado]; return (mats[k] = T ? new THREE.Matrix4().set(T.R[0][0], T.R[0][1], T.R[0][2], T.t[0], T.R[1][0], T.R[1][1], T.R[1][2], T.t[1], T.R[2][0], T.R[2][1], T.R[2][2], T.t[2], 0, 0, 0, 1) : ident); };
      function toca(x) { return mueve[x.de] || D.T[x.de]; }
      mov.quads.forEach(function (q, iq) {
        if (toca(q)) {
          var A = mat4(q); for (i = iq * 6; i < iq * 6 + 6; i++) { v.fromArray(D.pf, i * 3).applyMatrix4(A).toArray(pf.array, i * 3); n.fromArray(D.nf, i * 3).transformDirection(A).toArray(nf.array, i * 3); }
          for (i = mov.ini[iq]; i < mov.ini[iq + 1]; i++) M.fromArray(D.im, i * 16).premultiply(A).toArray(mov.inst.instanceMatrix.array, i * 16);
        }
        if (D.ic && elegida !== D.elegida && (q.de === elegida || q.de === D.elegida)) for (i = mov.ini[iq]; i < mov.ini[iq + 1]; i++) { co.fromArray(D.ic, i * 3); if (q.de === elegida) co.lerp(rosa, 0.3); co.toArray(mov.inst.instanceColor.array, i * 3); }
      });
      mov.motas.forEach(function (x, j) { x.q.forEach(function (q, k) { if (toca(q)) M.fromArray(D.mo[j], k * 16).premultiply(mat4(q)).toArray(x.m.instanceMatrix.array, k * 16); }); x.m.instanceMatrix.needsUpdate = true; });
      mov.sueltas.forEach(function (x, j) { if (toca(x.x)) x.m.matrix.copy(D.su[j]).premultiply(mat4(x.x)); });
      D.T = mueve; D.elegida = elegida; pf.needsUpdate = nf.needsUpdate = mov.inst.instanceMatrix.needsUpdate = true; if (mov.inst.instanceColor) mov.inst.instanceColor.needsUpdate = true; dibujar();
    }
    LV.toque(canvas, function (e) { if (api.alTocar) api.alTocar(puntoEn(e)); });
    var api = {
      quieto: false, caras: function () { return actuales; }, previa: previa,
      pantalla: function () { // de un punto del muñeco a su lugar en el lienzo: [x, y, qué tan cerca está]
        dibujar(); cam.updateMatrixWorld(true); grupo.updateMatrixWorld(true); var W = canvas.clientWidth, H = canvas.clientHeight, v = new THREE.Vector3(), o = new THREE.Vector3();
        return function (p) { v.set(p[0], p[1], p[2]).applyMatrix4(grupo.matrixWorld); var d = -o.copy(v).applyMatrix4(cam.matrixWorldInverse).z; v.project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, -d]; };
      },
      deUna: function (f) { pausa = true; try { f(); } finally { pausa = false; dibujar(); } }, // varios cambios y un solo dibujo
      alTocar: null, marcar: function (h) { sel = h; ponerMarca(); dibujar(); }, enfocar: function (h) { foco = h || null; ponerHilvan(); dibujar(); }, hilvan: function (h) { hil = h || null; ponerHilvan(); dibujar(); }, simbolos: function (l) { ponerSimbolos(l); dibujar(); },
      mostrar: function (piezas) { construir(LV.armar(piezas)); },
      mostrarCaras: function (caras) { construir(caras); }, // caras ya armadas (diseños que no son plantilla)
      mostrarVarios: function (grupos) { construir(LV.juntar ? LV.juntar(grupos.map(LV.armar)) : LV.armar(grupos[0])); },
      girar: function (si) { girando = si; ult = 0; if (si) requestAnimationFrame(bucle); return girando; },
      estaGirando: function () { return girando; },
      vista: function (y, p) { yaw = -y; pitch = p; dibujar(); },
      zoom: function (f) { zoom = Math.max(0.5, Math.min(5, zoom * f)); dibujar(); }
    };
    return api;
  }
  raiz.LRHilo3D = { crear: crear };
})(this);
