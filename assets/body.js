/* The New 90 - interactive 3D body (three.js r128, procedural geometry).
   Every organ is built in code, so you can later swap any group for a licensed glTF model:
   replace the build*() function for that organ and keep reg(id, mesh, partName) calls. */
(function () {
  'use strict';
  var THREE = window.THREE, ORG = window.ORGANS;
  var canvas = document.getElementById('gl'), stage = document.getElementById('stage');
  if (!THREE || !canvas || !ORG) return;
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  } catch (e) { document.body.classList.add('no-webgl'); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.LinearEncoding;
  renderer.toneMapping = THREE.NoToneMapping;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
  var HOME = { pos: new THREE.Vector3(0, 0.4, 21), tgt: new THREE.Vector3(0, 0.2, 0) };
  camera.position.set(0, 7, 42);
  var controls = new THREE.OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.07; controls.enablePan = false;
  controls.minDistance = 2.2; controls.maxDistance = 36; controls.target.copy(HOME.tgt);
  controls.autoRotate = true; controls.autoRotateSpeed = 0.7;

  scene.add(new THREE.HemisphereLight(0x9fb4e8, 0x2a1418, 0.7));
  var key = new THREE.DirectionalLight(0xfff0e2, 0.95); key.position.set(6, 9, 12); scene.add(key);
  var rim = new THREE.PointLight(0x3fe0d0, 1.4, 60); rim.position.set(-9, 3, -7); scene.add(rim);
  var fill = new THREE.PointLight(0xff7a5c, 0.7, 60); fill.position.set(9, -4, 8); scene.add(fill);

  var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
  function rnd(s) { var x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); }
  function smooth(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  function mat(color, o) {
    var m = new THREE.MeshPhysicalMaterial(Object.assign({
      color: color, roughness: 0.42, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.35, transparent: true, opacity: 1
    }, o || {}));
    m.emissive = new THREE.Color(m.color); m.emissiveIntensity = 0;
    return m;
  }
  function varTube(curve, rf, segs, rad) {
    segs = segs || 64; rad = rad || 14;
    var fr = curve.computeFrenetFrames(segs, false), pos = [], nor = [], idx = [], i, j;
    for (i = 0; i <= segs; i++) {
      var u = i / segs, p = curve.getPointAt(u), r = rf(u, i), N = fr.normals[i], B = fr.binormals[i];
      for (j = 0; j <= rad; j++) {
        var a = j / rad * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        var nx = c * N.x + s * B.x, ny = c * N.y + s * B.y, nz = c * N.z + s * B.z;
        pos.push(p.x + r * nx, p.y + r * ny, p.z + r * nz); nor.push(nx, ny, nz);
      }
    }
    for (i = 0; i < segs; i++) for (j = 0; j < rad; j++) {
      var a0 = i * (rad + 1) + j, b0 = (i + 1) * (rad + 1) + j;
      idx.push(a0, a0 + 1, b0, b0, a0 + 1, b0 + 1);
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setIndex(idx); return g;
  }
  function blob(rx, ry, rz, fn, ws, hs) {
    var g = new THREE.SphereGeometry(1, ws || 64, hs || 48), p = g.attributes.position, v = new THREE.Vector3();
    for (var i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); if (fn) fn(v);
      p.setXYZ(i, v.x * rx, v.y * ry, v.z * rz);
    }
    g.computeVertexNormals(); return g;
  }

  /* ---------- registry ---------- */
  var organs = {}, pickables = [], order = [];
  function makeOrgan(id, pos) {
    var g = new THREE.Group(); if (pos) g.position.copy(pos);
    organs[id] = { id: id, group: g, meshes: [], parts: {}, target: 1, op: 1, tick: null, focus: null };
    scene.add(g); order.push(id); return organs[id];
  }
  function reg(id, mesh, part, parent) {
    var o = organs[id]; (parent || o.group).add(mesh);
    mesh.userData.organ = id; o.meshes.push(mesh); pickables.push(mesh);
    if (part) { (o.parts[part] = o.parts[part] || []).push(mesh); }
    return mesh;
  }
  function M(geo, material) { return new THREE.Mesh(geo, material); }

  /* ---------- skin shell (fresnel hologram) ---------- */
  var skinU = { uC: { value: new THREE.Color(0x4de1d1) }, uO: { value: 0.9 } };
  var skinMat = new THREE.ShaderMaterial({
    uniforms: skinU, transparent: true, depthWrite: false, side: THREE.FrontSide,
    vertexShader: 'varying vec3 vN;varying vec3 vV;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader: 'uniform vec3 uC;uniform float uO;varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.-abs(dot(vN,vV)),2.2);gl_FragColor=vec4(uC*(.6+f),(.045+f*.5)*uO);}'
  });
  var skin = new THREE.Group(); scene.add(skin);
  (function () {
    var prof = [[0.30, 3.3], [0.34, 3.0], [0.72, 2.78], [0.98, 2.5], [1.0, 1.6], [0.9, 0.3], [0.78, -0.7], [0.9, -1.7], [0.98, -2.6], [0.9, -3.1], [0.4, -3.3]];
    var pts = prof.map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var torso = M(new THREE.LatheGeometry(pts, 48), skinMat); torso.scale.set(1.4, 1, 0.74); skin.add(torso);
    var head = M(new THREE.SphereGeometry(1, 40, 30), skinMat); head.scale.set(0.82, 0.98, 0.92); head.position.set(0, 4.0, 0.02); skin.add(head);
    [-1, 1].forEach(function (s) {
      var arm = M(new THREE.CylinderGeometry(0.34, 0.24, 4.2, 20), skinMat); arm.position.set(s * 1.78, 0.55, 0); arm.rotation.z = s * 0.06; skin.add(arm);
      var sh = M(new THREE.SphereGeometry(0.42, 20, 16), skinMat); sh.position.set(s * 1.62, 2.5, 0); skin.add(sh);
      var leg = M(new THREE.CylinderGeometry(0.62, 0.36, 5.0, 24), skinMat); leg.position.set(s * 0.58, -5.4 + 2.3, 0); skin.add(leg);
    });
    skin.position.y = 0;
  })();

  /* ---------- skeleton ---------- */
  (function () {
    var o = makeOrgan('skeleton'), bone = mat(0xe9dec4, { roughness: 0.6, clearcoat: 0.15 });
    function cyl(r0, r1, a, b, part) {
      var d = b.clone().sub(a), len = d.length(), m = M(new THREE.CylinderGeometry(r1, r0, len, 12), bone);
      m.position.copy(a.clone().add(b).multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
      return reg('skeleton', m, part || 'bones');
    }
    function knob(r, p) { var m = M(new THREE.SphereGeometry(r, 14, 12), bone); m.position.copy(p); return reg('skeleton', m, 'bones'); }
    // skull
    var sk = M(blob(0.74, 0.84, 0.9, null, 40, 30), bone); sk.position.set(0, 4.0, 0.02); reg('skeleton', sk, 'skull');
    var jaw = M(blob(0.5, 0.26, 0.5, null, 24, 16), bone); jaw.position.set(0, 3.38, 0.42); reg('skeleton', jaw, 'skull');
    var dark = mat(0x151515, { clearcoat: 0 });
    [-1, 1].forEach(function (s) { var e = M(new THREE.SphereGeometry(0.17, 14, 12), dark); e.position.set(s * 0.3, 3.95, 0.78); e.scale.z = 0.5; reg('skeleton', e, 'skull'); });
    var ns = M(new THREE.ConeGeometry(0.1, 0.22, 3), dark); ns.position.set(0, 3.68, 0.9); ns.rotation.x = Math.PI; reg('skeleton', ns, 'skull');
    // spine
    for (var i = 0; i < 24; i++) {
      var t = i / 23, y = 3.0 - t * 5.0, z = -0.42 + 0.14 * Math.sin(t * 6.0) - 0.05;
      var w = 0.13 + t * 0.12, v = M(new THREE.CylinderGeometry(w, w * 1.05, 0.16, 14), bone);
      v.position.set(0, y, z); reg('skeleton', v, 'spine');
      var sp = M(new THREE.BoxGeometry(0.06, 0.12, 0.2), bone); sp.position.set(0, y - 0.02, z - 0.16); sp.rotation.x = 0.35; reg('skeleton', sp, 'spine');
    }
    var sac = M(blob(0.28, 0.4, 0.14, null, 16, 12), bone); sac.position.set(0, -2.25, -0.5); reg('skeleton', sac, 'pelvis');
    // ribs
    for (var r = 0; r < 12; r++) {
      var y0 = 2.35 - r * 0.28, wd = 0.95 + Math.sin(r / 11 * Math.PI) * 0.35 + (r > 8 ? -0.2 * (r - 8) : 0);
      var endY = r < 7 ? y0 - 0.55 : y0 - 0.35, endX = r < 7 ? 0.14 : (r < 10 ? 0.5 + (r - 7) * 0.12 : 0.55 + (r - 7) * 0.18);
      var endZ = r < 7 ? 0.66 : 0.55 - (r - 7) * 0.05;
      [-1, 1].forEach(function (s) {
        var c = new THREE.CatmullRomCurve3([V(s * 0.12, y0, -0.46), V(s * wd * 0.9, y0 - 0.08, -0.32), V(s * wd * 1.0, y0 - 0.22, 0.12), V(s * wd * 0.72, y0 - 0.4, 0.5), V(s * endX, endY, endZ)]);
        reg('skeleton', M(new THREE.TubeGeometry(c, 28, r < 10 ? 0.034 : 0.026, 7, false), bone), 'ribs');
      });
    }
    var st = M(new THREE.BoxGeometry(0.24, 1.2, 0.07), bone); st.position.set(0, 1.62, 0.67); reg('skeleton', st, 'ribs');
    // shoulders and arms
    [-1, 1].forEach(function (s) {
      var cl = new THREE.CatmullRomCurve3([V(s * 0.12, 2.62, 0.6), V(s * 0.8, 2.72, 0.5), V(s * 1.5, 2.6, 0.12)]);
      reg('skeleton', M(new THREE.TubeGeometry(cl, 16, 0.05, 8, false), bone), 'arms');
      var sc = M(blob(0.5, 0.62, 0.06, null, 14, 12), bone); sc.position.set(s * 1.1, 2.0, -0.5); sc.rotation.z = s * 0.2; reg('skeleton', sc, 'arms');
      var sh = V(s * 1.62, 2.45, 0), el = V(s * 1.75, 0.35, 0.02), wr = V(s * 1.8, -1.55, 0.1);
      cyl(0.09, 0.07, sh, el, 'arms'); knob(0.13, sh); knob(0.12, el);
      cyl(0.045, 0.04, el.clone().add(V(-0.03 * s, 0, 0.03)), wr, 'arms'); cyl(0.045, 0.04, el.clone().add(V(0.04 * s, 0, -0.03)), wr, 'arms'); knob(0.1, wr);
      for (var f = 0; f < 4; f++) cyl(0.025, 0.02, wr.clone().add(V((f - 1.5) * 0.06, 0, 0)), wr.clone().add(V((f - 1.5) * 0.07, -0.5, 0.02)), 'arms');
      // legs
      var hip = V(s * 0.62, -2.35, 0), kn = V(s * 0.58, -3.9, 0.05), an = V(s * 0.55, -5.25, -0.02);
      cyl(0.13, 0.1, hip, kn, 'legs'); knob(0.2, hip); knob(0.17, kn);
      cyl(0.09, 0.07, kn, an, 'legs'); cyl(0.04, 0.035, kn.clone().add(V(s * 0.1, 0, 0)), an.clone().add(V(s * 0.1, 0, 0)), 'legs'); knob(0.12, an);
      var ft = M(blob(0.14, 0.08, 0.38, null, 12, 10), bone); ft.position.set(s * 0.55, -5.4, 0.25); reg('skeleton', ft, 'legs');
      var il = M(blob(0.62, 0.55, 0.14, null, 20, 16), bone); il.position.set(s * 0.62, -2.0, -0.18); il.rotation.set(0.1, s * 0.5, s * 0.5); reg('skeleton', il, 'pelvis');
      var pb = M(new THREE.TorusGeometry(0.34, 0.07, 8, 16, Math.PI), bone); pb.position.set(s * 0.18, -2.55, 0.28); pb.rotation.set(Math.PI / 2, 0, s * 0.3); reg('skeleton', pb, 'pelvis');
    });
    o.focus = { pos: V(0, 0.2, 0), dist: 17 };
  })();

  /* ---------- brain & spinal cord ---------- */
  (function () {
    var o = makeOrgan('brain', V(0, 4.05, 0.02));
    var dirs = [], i;
    for (i = 0; i < 9; i++) {
      var th = rnd(i + 1) * 6.283, ph = Math.acos(2 * rnd(i + 11) - 1);
      dirs.push({ d: V(Math.sin(ph) * Math.cos(th), Math.sin(ph) * Math.sin(th), Math.cos(ph)), f: 6 + rnd(i + 21) * 10, ph: rnd(i + 31) * 6.28, a: 0.055 / (1 + i * 0.3) });
    }
    var geo = new THREE.SphereGeometry(1, 190, 130), p = geo.attributes.position, n = p.count, v = new THREE.Vector3();
    var base = new Float32Array(n * 3), lobe = new Float32Array(n * 3);
    var LC = { frontal: [0.95, 0.65, 0.35], parietal: [0.42, 0.78, 0.85], temporal: [0.55, 0.82, 0.55], occipital: [0.78, 0.55, 0.9] };
    var region = new Array(n);
    for (i = 0; i < n; i++) {
      v.fromBufferAttribute(p, i); var u = v.clone().normalize(), g = 0, k;
      for (k = 0; k < dirs.length; k++) g += Math.pow(Math.abs(Math.sin(u.dot(dirs[k].d) * dirs[k].f + dirs[k].ph)), 0.7) * dirs[k].a;
      var r = 0.86 + g;
      if (u.y > 0) r -= 0.16 * Math.exp(-(u.x * u.x) / 0.0016) * smooth(0, 0.3, u.y);
      var yy = u.y; if (yy < -0.3) yy = -0.3 + (yy + 0.3) * 0.28;
      var bulge = (u.y < 0.1 && Math.abs(u.x) > 0.55 && u.z > -0.4 && u.z < 0.5) ? 0.08 : 0;
      p.setXYZ(i, u.x * (r + bulge) * 0.66, yy * r * 0.6, u.z * r * 0.82);
      var tone = 0.78 + g * 1.3;
      base[i * 3] = 0.93 * tone; base[i * 3 + 1] = 0.62 * tone; base[i * 3 + 2] = 0.64 * tone;
      var rg = (u.y < -0.12 && Math.abs(u.z) < 0.62) ? 'temporal' : (u.z > 0.22 ? 'frontal' : (u.z < -0.5 ? 'occipital' : 'parietal'));
      region[i] = rg; var c = LC[rg];
      lobe[i * 3] = c[0] * (0.8 + g); lobe[i * 3 + 1] = c[1] * (0.8 + g); lobe[i * 3 + 2] = c[2] * (0.8 + g);
    }
    geo.computeVertexNormals();
    var cols = new THREE.BufferAttribute(new Float32Array(base), 3); geo.setAttribute('color', cols);
    var bm = mat(0xffffff, { vertexColors: true, roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.35 });
    var brain = M(geo, bm); reg('brain', brain, 'cerebrum');
    ['frontal', 'parietal', 'temporal', 'occipital'].forEach(function (nme) { o.parts[nme] = [brain]; });
    var cbGeo = new THREE.SphereGeometry(1, 60, 44), cp = cbGeo.attributes.position;
    for (i = 0; i < cp.count; i++) { v.fromBufferAttribute(cp, i); var uu = v.normalize(); var rr = 1 - 0.05 * Math.abs(Math.sin(uu.y * 30)); cp.setXYZ(i, uu.x * rr * 0.4, uu.y * rr * 0.24, uu.z * rr * 0.34); }
    cbGeo.computeVertexNormals();
    var cb = M(cbGeo, mat(0xc98b86, { roughness: 0.6 })); cb.position.set(0, -0.36, -0.58); reg('brain', cb, 'cerebellum');
    var bs = M(new THREE.CylinderGeometry(0.1, 0.075, 0.6, 16), mat(0xe6b9b0)); bs.position.set(0, -0.62, -0.22); bs.rotation.x = 0.35; reg('brain', bs, 'stem');
    var cord = new THREE.CatmullRomCurve3([V(0, 3.55, -0.3), V(0, 3.0, -0.4), V(0, 1.5, -0.35), V(0, -0.5, -0.3), V(0, -2.0, -0.42)].map(function (q) { return q.sub(V(0, 4.05, 0.02)); }));
    var cm = M(varTube(cord, function (t) { return 0.045 + 0.02 * Math.sin(t * 3); }, 60, 10), mat(0xf4e2c8, { roughness: 0.5 }));
    reg('brain', cm, 'cord');
    var mode = 'default';
    o.setMode = function (m, hl) {
      var a = cols.array, j, c, rgn;
      for (j = 0; j < n; j++) {
        if (m === 'lobes') {
          c = [lobe[j * 3], lobe[j * 3 + 1], lobe[j * 3 + 2]];
          if (hl && region[j] !== hl) { var gr = (c[0] + c[1] + c[2]) / 3 * 0.55; c = [gr, gr * 0.9, gr * 0.9]; }
          a[j * 3] = c[0]; a[j * 3 + 1] = c[1]; a[j * 3 + 2] = c[2];
        } else { a[j * 3] = base[j * 3]; a[j * 3 + 1] = base[j * 3 + 1]; a[j * 3 + 2] = base[j * 3 + 2]; }
      }
      cols.needsUpdate = true; mode = m;
    };
    o.onStep = function (part) {
      if (part === 'cerebellum') { o.setMode('lobes', '__none'); pulse(o, 'cerebellum'); } else o.setMode('lobes', part);
    };
    o.onOpen = function () { o.setMode('default'); };
    o.onClose = function () { o.setMode('default'); };
    o.focus = { pos: V(0, 4.0, 0), dist: 5.2 };
    o.tick = function (t) { o.group.rotation.y = 0; };
  })();

  /* ---------- lungs ---------- */
  (function () {
    var o = makeOrgan('lungs', V(0, 1.7, -0.02));
    var lm = mat(0xe58a95, { roughness: 0.55, clearcoat: 0.35, opacity: 1 });
    var bm = mat(0xf2d3cc, { roughness: 0.5 });
    function lung(s) {
      var g = blob(0.48, 1.35, 0.7, function (v) {
        var top = smooth(-0.2, 1, v.y); v.x *= 1 - 0.42 * top; v.z *= 1 - 0.3 * top;
        if (v.x * s < 0) v.x *= 0.45;           // flat medial side
        if (v.y < -0.55) v.y = -0.55 + (v.y + 0.55) * 0.55; // diaphragm flat base
        v.x += 0.025 * Math.sin(v.y * 8) * Math.sin(v.z * 6);
        if (s > 0 && v.x < -0.2 && v.z > 0.2 && v.y < 0.1) { v.x += 0.35 * smooth(0.2, 0.9, v.z) * 0.8; } // cardiac notch
      }, 64, 48);
      var m = M(g, lm); m.position.set(s * 0.8, 0, 0); m.userData.base = m.position.clone(); m.userData.lung = true;
      reg('lungs', m, 'lungs');
      var fis = M(new THREE.TorusGeometry(0.45, 0.012, 6, 26, Math.PI), mat(0xb86c78)); fis.position.set(s * 0.8, 0.05, 0.35); fis.rotation.set(0.2, 0, s * 0.6); reg('lungs', fis, 'lungs');
      return m;
    }
    var L = [lung(-1), lung(1)];
    // trachea and bronchial tree
    var tr = M(new THREE.CylinderGeometry(0.09, 0.09, 1.6, 16), bm); tr.position.set(0, 1.95, -0.1); reg('lungs', tr, 'trachea');
    function branch(a, d, len, rad, depth, part) {
      if (depth < 0 || rad < 0.014) return;
      var b = a.clone().add(d.clone().multiplyScalar(len)), m = M(new THREE.CylinderGeometry(rad * 0.85, rad, len, 8), bm);
      m.position.copy(a.clone().add(b).multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
      reg('lungs', m, 'bronchi');
      var ax = V(rnd(depth * 7 + len * 9) - 0.5, 0, rnd(depth * 3 + len * 5) - 0.5).normalize();
      [1, -1].forEach(function (k) {
        var nd = d.clone().applyAxisAngle(ax, k * (0.5 + 0.2 * rnd(depth + k))).normalize();
        nd.y -= 0.12; nd.normalize();
        branch(b, nd, len * 0.78, rad * 0.72, depth - 1);
      });
    }
    [-1, 1].forEach(function (s) { branch(V(0, 1.2, -0.1), V(s * 0.5, -0.85, 0).normalize(), 0.75, 0.065, 5); });
    var dia = M(blob(1.55, 0.5, 0.95, function (v) { if (v.y < 0) v.y = 0; }, 40, 20), mat(0xc2556a, { opacity: 0.9 }));
    dia.position.set(0, -1.0, 0.05); dia.userData.base = dia.position.clone(); reg('lungs', dia, 'diaphragm');
    o.focus = { pos: V(0, 1.7, 0), dist: 6.2 };
    o.breath = 0;
    o.tick = function (t, dt) {
      var ph = (t % 4.6) / 4.6, b = 0.5 - 0.5 * Math.cos(Math.min(ph / 0.45, 1) * Math.PI);
      if (ph > 0.45) b = 0.5 + 0.5 * Math.cos(((ph - 0.45) / 0.55) * Math.PI);
      o.breath = b;
      L.forEach(function (m) { m.scale.set(1 + 0.06 * b, 1 + 0.07 * b, 1 + 0.07 * b); });
      dia.position.y = dia.userData.base.y - 0.28 * b; dia.scale.y = 1 - 0.25 * b;
    };
    o.onOpen = function () { lm.opacity = 1; };
  })();

  /* ---------- heart & vessels ---------- */
  (function () {
    var o = makeOrgan('heart', V(0.36, 1.55, 0.34));
    var inner = new THREE.Group(); inner.rotation.z = -0.35; inner.rotation.y = -0.25; o.group.add(inner);
    var mus = mat(0xb02f33, { roughness: 0.4, clearcoat: 0.8, clearcoatRoughness: 0.2 });
    var mus2 = mat(0xc03b3b, { roughness: 0.4, clearcoat: 0.8 });
    var artM = mat(0xd24a43), venM = mat(0x4b6fd1), paM = mat(0x5d86e8);
    function ell(id, rx, ry, rz, pos, m, part, deform) {
      var mesh = M(blob(rx, ry, rz, deform || null, 40, 30), m); mesh.position.copy(pos); mesh.userData.base = pos.clone();
      reg('heart', mesh, part, inner); return mesh;
    }
    var lv = ell('lv', 0.48, 0.74, 0.42, V(0.14, -0.2, -0.02), mus, 'lv', function (v) { if (v.y < 0) { v.x *= 1 + v.y * 0.5; v.z *= 1 + v.y * 0.5; } });
    var rv = ell('rv', 0.4, 0.62, 0.36, V(-0.28, -0.12, 0.22), mus2, 'rv', function (v) { if (v.y < 0) { v.x *= 1 + v.y * 0.4; } });
    var la = ell('la', 0.27, 0.24, 0.27, V(0.3, 0.52, -0.16), mus2, 'la');
    var ra = ell('ra', 0.3, 0.3, 0.3, V(-0.36, 0.45, 0.1), mus, 'ra');
    var lau = ell('lau', 0.13, 0.15, 0.1, V(0.55, 0.55, 0.12), mus2, 'la');
    var rau = ell('rau', 0.14, 0.16, 0.1, V(-0.12, 0.62, 0.34), mus, 'ra');
    function tube(pts, r, m, part) {
      var c = new THREE.CatmullRomCurve3(pts), g = varTube(c, typeof r === 'function' ? r : function () { return r; }, 40, 12);
      var mesh = M(g, m); mesh.material.side = THREE.DoubleSide; reg('heart', mesh, part, inner); return mesh;
    }
    tube([V(0.1, 0.6, 0.0), V(0.12, 1.0, 0.0), V(0.32, 1.3, -0.05), V(0.6, 1.15, -0.12), V(0.75, 0.6, -0.28), V(0.78, -0.4, -0.45), V(0.8, -1.8, -0.55)], function (t) { return 0.15 - 0.04 * t; }, artM, 'aorta');
    tube([V(-0.05, 0.5, 0.25), V(-0.02, 0.95, 0.2), V(0.05, 1.18, 0.1), V(-0.3, 1.38, -0.12), V(-0.55, 1.35, -0.3)], 0.1, paM, 'pa');
    tube([V(0.05, 1.18, 0.1), V(0.4, 1.3, -0.3), V(0.9, 1.1, -0.5)], 0.08, paM, 'pa');
    tube([V(-0.4, 0.7, 0.1), V(-0.4, 1.1, 0.0), V(-0.42, 1.7, -0.1)], 0.11, venM, 'vc');
    tube([V(-0.4, 0.2, 0.08), V(-0.45, -0.6, 0.0), V(-0.55, -1.8, -0.4)], 0.1, venM, 'vc');
    [[V(0.4, 0.5, -0.3), V(0.95, 0.55, -0.55)], [V(-0.2, 0.5, -0.35), V(-0.7, 0.7, -0.6)]].forEach(function (pp) { tube(pp, 0.06, artM, 'pv'); });
    var cor = new THREE.CatmullRomCurve3([V(-0.1, 0.55, 0.38), V(-0.5, 0.3, 0.52), V(-0.62, -0.2, 0.5), V(-0.45, -0.6, 0.42)]);
    var cm = M(varTube(cor, function () { return 0.03; }, 30, 8), mat(0xf0b55a)); reg('heart', cm, 'coronary', inner);
    var cor2 = new THREE.CatmullRomCurve3([V(0.0, 0.5, 0.4), V(0.2, 0.1, 0.5), V(0.1, -0.5, 0.46), V(-0.1, -0.85, 0.3)]);
    reg('heart', M(varTube(cor2, function () { return 0.03; }, 30, 8), mat(0xf0b55a)), 'coronary', inner);
    // blood particles
    var path = new THREE.CatmullRomCurve3([V(-0.42, 1.6, -0.1), V(-0.38, 0.7, 0.1), V(-0.3, 0.1, 0.2), V(-0.1, 0.9, 0.3), V(-0.5, 1.35, -0.3), V(-0.95, 1.0, -1.2),
      V(-0.5, 0.5, -0.9), V(0.3, 0.5, -0.2), V(0.14, -0.3, 0.0), V(0.35, 0.7, -0.1), V(0.6, 1.1, -0.12), V(0.78, 0.0, -0.4)]);
    var NP = 70, pg = new THREE.BufferGeometry(), pp = new Float32Array(NP * 3), pc = new Float32Array(NP * 3);
    pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('color', new THREE.BufferAttribute(pc, 3));
    var pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.12, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending }));
    pts.visible = false; inner.add(pts);
    var tmp = new THREE.Vector3();
    o.focus = { pos: V(0.36, 1.45, 0.4), dist: 4.2 };
    o.flowOn = false;
    o.tick = function (t) {
      var bpm = 72, ph = ((t * bpm / 60) % 1), s = Math.exp(-Math.pow((ph - 0.18) / 0.055, 2)) + 0.65 * Math.exp(-Math.pow((ph - 0.4) / 0.07, 2));
      var as = Math.exp(-Math.pow((ph - 0.06) / 0.05, 2));
      var sc = 1 + 0.085 * s; inner.scale.setScalar(sc);
      [lv, rv].forEach(function (m) { m.scale.set(1 - 0.05 * s, 1 - 0.06 * s, 1 - 0.05 * s); });
      [la, ra, lau, rau].forEach(function (m) { m.scale.setScalar(1 - 0.08 * as); });
      inner.rotation.y = -0.25 - 0.05 * s;
      o.pulseS = s;
      if (pts.visible) {
        for (var i = 0; i < NP; i++) {
          var u = ((i / NP) + t * 0.085) % 1; path.getPointAt(u, tmp);
          pp[i * 3] = tmp.x; pp[i * 3 + 1] = tmp.y; pp[i * 3 + 2] = tmp.z;
          var red = (u > 0.55 || u < 0.02) ? 1 : 0; // after the lungs
          pc[i * 3] = red ? 1 : 0.3; pc[i * 3 + 1] = red ? 0.3 : 0.5; pc[i * 3 + 2] = red ? 0.3 : 1;
        }
        pg.attributes.position.needsUpdate = true; pg.attributes.color.needsUpdate = true;
      }
    };
    o.onOpen = function () { pts.visible = true; };
    o.onClose = function () { pts.visible = false; };
  })();

  /* ---------- liver + gallbladder ---------- */
  (function () {
    var o = makeOrgan('liver', V(-0.62, 0.62, 0.22));
    var g = blob(0.95, 0.5, 0.66, function (v) {
      v.x *= v.x > 0 ? 1 - 0.55 * smooth(0, 1, v.x) : 1; if (v.y < -0.1) v.y *= 0.5; v.y += 0.12 * v.x;
      if (v.z > 0.5 && Math.abs(v.x - 0.1) < 0.08) v.z -= 0.12;
    }, 64, 44);
    reg('liver', M(g, mat(0x8a2f1f, { roughness: 0.35, clearcoat: 0.9 })), 'liver');
    var gb = M(blob(0.12, 0.2, 0.1, null, 16, 12), mat(0x4a8f3a)); gb.position.set(-0.35, -0.38, 0.2); reg('liver', gb, 'gb');
    o.focus = { pos: V(-0.4, 0.6, 0.3), dist: 5 };
  })();

  /* ---------- stomach ---------- */
  (function () {
    var o = makeOrgan('stomach', V(0.74, 0.42, 0.28));
    var c = new THREE.CatmullRomCurve3([V(-0.2, 0.55, 0), V(0.05, 0.4, 0.02), V(0.3, 0.1, 0.05), V(0.28, -0.3, 0.05), V(0.0, -0.5, 0.05), V(-0.3, -0.38, 0.03)]);
    var m = M(varTube(c, function (t) { return 0.14 + 0.3 * Math.sin(Math.pow(t, 0.8) * Math.PI) * (t < 0.12 ? 0.5 : 1); }, 60, 22), mat(0xd9775a, { roughness: 0.4 }));
    m.material.side = THREE.DoubleSide; reg('stomach', m, 'stomach');
    var eso = M(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 12), mat(0xe8a08a)); eso.position.set(-0.25, 0.85, -0.02); reg('stomach', eso, 'stomach');
    o.focus = { pos: V(0.75, 0.4, 0.3), dist: 4 };
  })();

  /* ---------- pancreas ---------- */
  (function () {
    var o = makeOrgan('pancreas', V(0.1, 0.1, 0.05));
    var c = new THREE.CatmullRomCurve3([V(-0.55, -0.12, 0.05), V(-0.2, 0.0, 0.0), V(0.3, 0.1, -0.05), V(0.75, 0.28, -0.12)]);
    var m = M(varTube(c, function (t) { return 0.2 * (1 - 0.6 * t) + 0.035 * Math.sin(t * 40); }, 50, 16), mat(0xe8c571, { roughness: 0.6 }));
    m.material.side = THREE.DoubleSide; reg('pancreas', m, 'pancreas');
    o.focus = { pos: V(0.1, 0.15, 0.1), dist: 4 };
  })();

  /* ---------- intestines ---------- */
  (function () {
    var o = makeOrgan('intestines', V(0, -0.95, 0.22));
    var pts = [], r, k;
    for (r = 0; r < 6; r++) for (k = 0; k <= 8; k++) {
      var f = (r % 2 ? 1 - k / 8 : k / 8);
      pts.push(V(-0.55 + f * 1.1, 0.4 - r * 0.17 + 0.04 * Math.sin(k * 2.1 + r), 0.07 * Math.sin(k * 1.3 + r * 2)));
    }
    var sc = new THREE.CatmullRomCurve3(pts);
    var sm = M(varTube(sc, function (t) { return 0.062 + 0.01 * Math.sin(t * 90); }, 360, 10), mat(0xeea28f, { roughness: 0.45 }));
    reg('intestines', sm, 'small');
    var lc = new THREE.CatmullRomCurve3([V(-0.62, -0.5, 0.05), V(-0.78, -0.1, 0.06), V(-0.78, 0.5, 0.06), V(-0.4, 0.68, 0.1), V(0.4, 0.68, 0.1), V(0.78, 0.5, 0.06), V(0.8, 0.0, 0.05), V(0.74, -0.5, 0.05), V(0.45, -0.72, 0.08), V(0.1, -0.62, 0.1), V(-0.1, -0.85, 0.08)]);
    var lm = M(varTube(lc, function (t) { return 0.115 + 0.018 * Math.sin(t * 120); }, 240, 14), mat(0xc96f5d, { roughness: 0.5 }));
    reg('intestines', lm, 'large');
    var ap = M(new THREE.CylinderGeometry(0.03, 0.02, 0.28, 8), mat(0xb85c4c)); ap.position.set(-0.7, -0.62, 0.1); ap.rotation.z = 0.8; reg('intestines', ap, 'large');
    o.focus = { pos: V(0, -0.95, 0.3), dist: 5 };
  })();

  /* ---------- kidneys, ureters, bladder ---------- */
  (function () {
    var ok = makeOrgan('kidneys', V(0, 0.0, -0.32));
    [-1, 1].forEach(function (s) {
      var g = blob(0.2, 0.36, 0.17, function (v) { if (v.x * s < -0.4 && Math.abs(v.y) < 0.4) v.x += s * 0.5 * (1 - Math.abs(v.y) / 0.4) * 0.5; }, 36, 28);
      var m = M(g, mat(0x8f2e3b, { roughness: 0.35, clearcoat: 0.9 })); m.position.set(s * 0.95, 0.15 - (s < 0 ? 0.12 : 0), 0); m.rotation.z = s * -0.18; reg('kidneys', m, 'kidneys');
      var ad = M(blob(0.09, 0.05, 0.06, null, 12, 10), mat(0xe8c571)); ad.position.set(s * 0.88, 0.62 - (s < 0 ? 0.1 : 0), 0); reg('kidneys', ad, 'kidneys');
      var uc = new THREE.CatmullRomCurve3([V(s * 0.8, 0.0 - (s < 0 ? 0.12 : 0), 0.02), V(s * 0.6, -0.8, 0.05), V(s * 0.42, -1.6, 0.1), V(s * 0.12, -2.05, 0.32)]);
      reg('kidneys', M(varTube(uc, function () { return 0.028; }, 40, 8), mat(0xf3d98c)), 'ureters');
    });
    ok.focus = { pos: V(0, 0.1, -0.1), dist: 5 };
    var ob = makeOrgan('bladder', V(0, -2.15, 0.3));
    var bm = mat(0xf0b9a3, { roughness: 0.35, opacity: 1 });
    ob.bladderMesh = reg('bladder', M(blob(0.3, 0.28, 0.28, function (v) { v.y *= v.y < 0 ? 1 : 0.85; }, 32, 24), bm), 'bladder');
    ob.focus = { pos: V(0, -2.1, 0.3), dist: 3.2 };
    ob.tick = function (t) { var s = 1 + 0.04 * Math.sin(t * 0.6); ob.bladderMesh.scale.set(s, s, s); };
  })();

  /* ---------- highlight / pulse ---------- */
  var pulses = [];
  function pulse(o, part) {
    pulses.forEach(function (p) { p.mats.forEach(function (m) { m.userData.hl = 0; }); }); pulses = [];
    var ms = (o.parts[part] || []).map(function (m) { return m.material; });
    if (!ms.length && part === 'skeleton') ms = o.meshes.map(function (m) { return m.material; });
    ms.forEach(function (m) { m.userData.hl = 1; });
    pulses.push({ mats: ms, t0: clock.elapsedTime });
  }
  function clearPulse() { pulses.forEach(function (p) { p.mats.forEach(function (m) { m.userData.hl = 0; }); }); pulses = []; }

  /* ---------- selection, camera flight ---------- */
  var layers = { skin: true, skel: true, organs: true };
  var sel = null, hover = null, fly = null, tour = null, clock = new THREE.Clock();
  var panelEl = document.getElementById('panel'), capEl = document.getElementById('cap'), tipEl = document.getElementById('tip');
  function flyTo(pos, tgt, dur) {
    fly = { t: 0, dur: dur || 1.4, p0: camera.position.clone(), t0: controls.target.clone(), p1: pos.clone(), t1: tgt.clone() };
  }
  function overview() {
    var o = sel && organs[sel]; if (o && o.onClose) o.onClose();
    sel = null; clearPulse(); controls.autoRotate = true; flyTo(HOME.pos, HOME.tgt, 1.5); closePanel(); syncButtons();
  }
  function select(id, noFly) {
    if (!organs[id]) return;
    var prev = sel && organs[sel]; if (prev && prev !== organs[id] && prev.onClose) prev.onClose();
    sel = id; var o = organs[id]; clearPulse();
    controls.autoRotate = false;
    if (!noFly) {
      var f = o.focus, dir = camera.position.clone().sub(controls.target).normalize();
      dir.y = Math.max(-0.2, Math.min(0.35, dir.y)); dir.x *= 0.4; dir.z = Math.max(0.55, dir.z); dir.normalize();
      flyTo(f.pos.clone().add(dir.multiplyScalar(f.dist)), f.pos, 1.4);
    }
    if (o.onOpen) o.onOpen();
    openPanel(id); syncButtons();
  }
  function syncButtons() {
    document.querySelectorAll('.org').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.id === sel ? 'true' : 'false'); });
  }

  /* ---------- UI: organ list ---------- */
  var listEl = document.getElementById('organs');
  ORG.forEach(function (d) {
    var b = document.createElement('button'); b.className = 'org'; b.dataset.id = d.id; b.setAttribute('aria-pressed', 'false');
    b.style.setProperty('--c', d.color); b.innerHTML = '<i></i>' + d.name.replace(' & blood vessels', '').replace(' & spinal cord', '');
    b.addEventListener('click', function () { stopTour(); select(d.id); });
    listEl.appendChild(b);
  });

  /* ---------- UI: panel ---------- */
  var curTab = 'overview', curId = null;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  function countUp(el, to) {
    var t0 = performance.now(), dur = 1100;
    (function f(now) { var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(to * e); if (k < 1) requestAnimationFrame(f); })(t0);
  }
  function openPanel(id) { curId = id; curTab = 'overview'; renderPanel(); panelEl.classList.add('open'); if (window.innerWidth <= 900) panelEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
  function closePanel() { panelEl.classList.remove('open'); }
  function renderPanel() {
    var d = ORG.filter(function (x) { return x.id === curId; })[0]; if (!d) return;
    panelEl.style.setProperty('--c', d.color);
    var tabs = [['overview', 'How it works'], ['cancer', 'Cancer facts'], ['protect', 'Protect it'], ['eat', 'Eat for it']];
    panelEl.innerHTML =
      '<div class="ph"><span class="sys">' + esc(d.system) + ' system</span><h2>' + esc(d.name) + '</h2><p>' + esc(d.tag) + '</p>' +
      '<button class="x" aria-label="Close panel" id="px">&times;</button></div>' +
      '<div class="tabs" role="tablist">' + tabs.map(function (t) { return '<button role="tab" data-t="' + t[0] + '" aria-selected="' + (t[0] === curTab) + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      '<div class="pb tabs-body" id="pbody"></div>';
    panelEl.querySelector('#px').onclick = function () { stopTour(); overview(); };
    panelEl.querySelectorAll('.tabs button').forEach(function (b) { b.onclick = function () { curTab = b.dataset.t; renderPanel(); }; });
    var body = panelEl.querySelector('#pbody'), h = '';
    if (curTab === 'overview') {
      h += '<p class="note">' + esc(d.fn) + '</p><h3>Tap a step to see it in 3D</h3>';
      d.steps.forEach(function (s, i) { h += '<button class="step" data-i="' + i + '"><b>' + (i + 1) + '. ' + esc(s.h) + '</b><span>' + esc(s.p) + '</span></button>'; });
      h += '<h3>Quick facts</h3><div class="facts">' + d.facts.map(function (f) { return '<span>' + esc(f) + '</span>'; }).join('') + '</div>';
      if (d.id === 'heart') h += '<div class="warn">Watch it beat at about 72 beats a minute. Blue dots are oxygen-poor blood; red dots are oxygen-rich blood. <button class="step" id="snd" style="margin-top:8px"><b>Toggle heartbeat sound</b></button></div>';
      if (d.id === 'lungs') h += '<div class="warn">The lungs in the model inflate and deflate in a slow breathing cycle. The diaphragm (the dome underneath) moves down as you breathe in.</div>';
    } else if (curTab === 'cancer') {
      if (d.cancer) {
        h += '<h3>' + esc(d.cancer.site) + ' cancer, United States 2026 (estimates)</h3><div class="stats">' +
          '<div class="stat"><div class="big" id="n1">0</div><small>new cases</small></div><div class="stat"><div class="big" id="n2">0</div><small>deaths</small></div></div>' +
          '<div class="stat"><div class="big"><span id="n3">0</span>%</div><small>5-year relative survival</small><div class="bar"><i id="bar"></i></div></div>' +
          '<p class="note" style="margin-top:12px">' + esc(d.cancer.note) + '</p>';
      } else {
        h += '<div class="stat"><div class="big">' + esc(d.alt.big) + '</div><small>' + esc(d.alt.label) + '</small></div><p class="note" style="margin-top:12px">' + esc(d.alt.note) + '</p>';
      }
      h += '<h3>Screening</h3><p class="note">' + esc(d.screen) + '</p><div class="warn">Source: American Cancer Society, Cancer statistics 2026. Numbers are model-based estimates and describe populations, not any one person.</div>';
    } else if (curTab === 'protect') {
      h += '<h3>What helps</h3><ul class="good">' + d.prevent.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<div class="warn">Healthy habits lower risk. They do not guarantee that disease will never happen, and not every cancer is preventable.</div>';
    } else {
      h += '<h3>Foods linked to a healthier ' + esc(d.name.split(' ')[0].toLowerCase()) + '</h3><ul class="good">' + d.foods.map(function (f) { return '<li><b>' + esc(f[0]) + '.</b> ' + esc(f[1]) + '</li>'; }).join('') + '</ul>' +
        '<h3>Go easy on</h3><ul class="bad">' + d.limit.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<div class="links"><a href="foods.html#' + d.id + '">Full food guide</a><a href="supplements.html#' + d.id + '">Do supplements help?</a></div>';
    }
    body.innerHTML = h;
    if (curTab === 'cancer' && d.cancer) {
      countUp(body.querySelector('#n1'), d.cancer.cases); countUp(body.querySelector('#n2'), d.cancer.deaths); countUp(body.querySelector('#n3'), d.cancer.surv);
      setTimeout(function () { var b = body.querySelector('#bar'); if (b) b.style.width = d.cancer.surv + '%'; }, 60);
    }
    body.querySelectorAll('.step[data-i]').forEach(function (b) {
      b.onclick = function () {
        body.querySelectorAll('.step').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on');
        var s = d.steps[+b.dataset.i], o = organs[d.id];
        if (o.onStep) o.onStep(s.part); else pulse(o, s.part);
        if (d.id === 'heart' || d.id === 'lungs') { var f = o.focus; }
      };
    });
    var sb = body.querySelector('#snd'); if (sb) sb.onclick = function () { soundOn = !soundOn; sb.querySelector('b').textContent = soundOn ? 'Heartbeat sound: on' : 'Heartbeat sound: off'; };
  }

  /* ---------- heartbeat sound ---------- */
  var actx = null, soundOn = false, lastBeat = -1;
  function thump(freq, vol, dur) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var o = actx.createOscillator(), g = actx.createGain(), now = actx.currentTime;
      o.type = 'sine'; o.frequency.setValueAtTime(freq, now); o.frequency.exponentialRampToValueAtTime(freq * 0.5, now + dur);
      g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      o.connect(g).connect(actx.destination); o.start(now); o.stop(now + dur);
    } catch (e) {}
  }

  /* ---------- controls ---------- */
  function bindBtn(id, fn) { var b = document.getElementById(id); if (b) b.addEventListener('click', fn); return b; }
  bindBtn('b-reset', function () { stopTour(); overview(); });
  var bSkin = bindBtn('b-skin', function () { layers.skin = !layers.skin; bSkin.setAttribute('aria-pressed', layers.skin); });
  var bSkel = bindBtn('b-skel', function () { layers.skel = !layers.skel; bSkel.setAttribute('aria-pressed', layers.skel); });
  var bOrg = bindBtn('b-org', function () { layers.organs = !layers.organs; bOrg.setAttribute('aria-pressed', layers.organs); });
  var bTour = bindBtn('b-tour', function () { tour ? stopTour() : startTour(); });
  function startTour() {
    var seq = ['heart', 'lungs', 'brain', 'liver', 'stomach', 'pancreas', 'intestines', 'kidneys', 'bladder', 'skeleton'], i = 0;
    bTour.setAttribute('aria-pressed', 'true'); bTour.textContent = 'Stop tour';
    function next() { if (!tour) return; select(seq[i % seq.length]); i++; tour.timer = setTimeout(next, 7500); }
    tour = { timer: null }; next();
  }
  function stopTour() { if (!tour) return; clearTimeout(tour.timer); tour = null; bTour.setAttribute('aria-pressed', 'false'); bTour.textContent = 'Guided tour'; }

  /* ---------- picking ---------- */
  var ray = new THREE.Raycaster(), mouse = new THREE.Vector2(), down = null;
  function pick(ev) {
    var r = canvas.getBoundingClientRect(); mouse.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    var vis = pickables.filter(function (m) { var o = organs[m.userData.organ]; return o.group.visible && o.op > 0.35; });
    var hit = ray.intersectObjects(vis, false)[0]; return hit ? hit.object.userData.organ : null;
  }
  canvas.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY }; stopFlyOnUser(); });
  canvas.addEventListener('pointerup', function (e) {
    if (!down) return; var moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null;
    if (moved > 5) return; var id = pick(e); stopTour(); if (id) select(id);
  });
  canvas.addEventListener('pointermove', function (e) {
    if (down) return; var id = pick(e); hover = id; canvas.classList.toggle('hover', !!id);
    if (id) { var d = ORG.filter(function (x) { return x.id === id; })[0]; tipEl.style.display = 'block'; tipEl.textContent = d.name; var r = stage.getBoundingClientRect(); tipEl.style.left = (e.clientX - r.left) + 'px'; tipEl.style.top = (e.clientY - r.top) + 'px'; }
    else tipEl.style.display = 'none';
  });
  canvas.addEventListener('pointerleave', function () { hover = null; tipEl.style.display = 'none'; });
  function stopFlyOnUser() { fly = null; }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { stopTour(); overview(); } });

  /* ---------- intro ---------- */
  var intro = document.getElementById('intro'), entered = false;
  function enter() {
    if (entered) return; entered = true; if (intro) intro.classList.add('gone');
    flyTo(HOME.pos, HOME.tgt, 3.2);
  }
  bindBtn('enter', enter);
  bindBtn('enter-tour', function () { enter(); setTimeout(startTour, 3300); });

  /* ---------- resize + loop ---------- */
  function resize() {
    var w = canvas.clientWidth || stage.clientWidth, h = canvas.clientHeight || stage.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    var narrow = w < 700; camera.fov = narrow ? 48 : 38; HOME.pos.z = narrow ? 24 : 21;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize); resize();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);

  function ease(k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  var capSet = '';
  function loop() {
    requestAnimationFrame(loop);
    var dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    if (fly) {
      fly.t += dt; var k = Math.min(1, fly.t / fly.dur), e = ease(k);
      camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.t0, fly.t1, e);
      if (k >= 1) fly = null;
    }
    controls.update();
    // layer / selection opacity targets
    var skinT = (layers.skin && !sel) ? 0.9 : (layers.skin ? 0.18 : 0);
    skinU.uO.value += (skinT - skinU.uO.value) * 0.1;
    order.forEach(function (id) {
      var o = organs[id], tgt;
      if (sel) tgt = (id === sel) ? 1 : (id === 'skeleton' ? 0.1 : 0.1);
      else if (id === 'skeleton') tgt = layers.skel ? (layers.organs ? 0.3 : 1) : 0;
      else tgt = layers.organs ? 1 : 0;
      if (sel === 'skeleton' && id !== 'skeleton') tgt = 0.04;
      if (sel && id === 'lungs' && sel === 'heart') tgt = 0.3;
      o.op += (tgt - o.op) * 0.1; o.group.visible = o.op > 0.02;
      var wasLungs = (id === 'lungs' && sel === 'lungs');
      o.meshes.forEach(function (m) {
        var mm = m.material; if (mm.type === 'ShaderMaterial') return;
        mm.opacity = (id === 'lungs' && sel === 'lungs' && m.userData.lung) ? Math.min(o.op, 0.32) : o.op;
        mm.depthWrite = mm.opacity > 0.92;
        var hv = (hover === id && !sel) ? 0.2 : 0, hl = mm.userData.hl ? 0.45 + 0.35 * Math.sin(t * 6) : 0;
        mm.emissiveIntensity = Math.max(hv, hl);
      });
      if (o.tick && o.group.visible) o.tick(t, dt);
    });
    // lungs caption + heart sound
    var lungs = organs.lungs;
    if (sel === 'lungs') {
      var s = ((t % 4.6) / 4.6) < 0.45 ? 'Breathing in' : 'Breathing out'; if (capSet !== s) { capEl.textContent = s; capEl.classList.add('on'); capSet = s; }
    } else if (capSet) { capEl.classList.remove('on'); capSet = ''; }
    if (sel === 'heart' && soundOn) {
      var ph = ((t * 72 / 60) % 1), beat = Math.floor(t * 72 / 60);
      if (beat !== lastBeat && ph > 0.17) { lastBeat = beat; thump(70, 0.5, 0.18); setTimeout(function () { thump(55, 0.35, 0.16); }, 260); }
    }
    renderer.render(scene, camera);
  }
  loop();
  window.__new90 = { select: select, overview: overview, organs: organs, camera: camera };
})();
