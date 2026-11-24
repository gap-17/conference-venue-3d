/* 通用构件：房间、舞台、家具、展位、标识、人物 */
(function () {
  'use strict';
  var V = window.Venue;

  /* ---------- 房间 ---------- */
  V.room = function (opt) {
    var g = new THREE.Group();
    var w = opt.w, d = opt.d, h = opt.h;
    var wallMat = V.mat(opt.wall || 'xuan', { rough: 0.95 });
    var floorMat = V.mat(opt.floor || 'xuan2', { rough: 0.92 });

    V.box(g, w, 0.24, d, floorMat, 0, -0.12, 0, { cast: false, receive: true });
    if (opt.carpet !== false) {
      var cp = V.plane(g, w - 1.4, d - 1.4, V.mat(opt.carpetColor || 'carpet', { rough: 1 }), 0, 0.008, 0, { rx: -Math.PI / 2 });
      cp.receiveShadow = true;
    }

    V.box(g, w, h, 0.22, wallMat, 0, h / 2, -d / 2, { cast: false });
    V.box(g, 0.22, h, d, wallMat, -w / 2, h / 2, 0, { cast: false });
    V.box(g, 0.22, h, d, wallMat, w / 2, h / 2, 0, { cast: false });

    /* 踢脚线 */
    var baseMat = V.mat('heqingD', { rough: 0.7 });
    V.box(g, w - 0.6, 0.1, 0.06, baseMat, 0, 0.05, -d / 2 + 0.14, { cast: false });
    V.box(g, 0.06, 0.1, d - 0.6, baseMat, -w / 2 + 0.14, 0.05, 0, { cast: false });
    V.box(g, 0.06, 0.1, d - 0.6, baseMat, w / 2 - 0.14, 0.05, 0, { cast: false });

    if (opt.trim !== false) {
      var trimMat = V.mat('mai', { rough: 0.55, metal: 0.15 });
      V.box(g, w - 0.8, 0.025, 0.02, trimMat, 0, h * 0.66, -d / 2 + 0.13, { cast: false });
      V.box(g, 0.02, 0.025, d - 0.8, trimMat, -w / 2 + 0.13, h * 0.66, 0, { cast: false });
      V.box(g, 0.02, 0.025, d - 0.8, trimMat, w / 2 - 0.13, h * 0.66, 0, { cast: false });
    }

    /* 侧门（右侧墙开洞） */
    if (opt.door) {
      var door = opt.door;
      var side = door.side || 'right';
      var sx = side === 'right' ? w / 2 : -w / 2;
      var gap = door.w || 1.8;
      var dh = door.h || 2.2;
      var z0 = door.z - gap / 2, z1 = door.z + gap / 2;
      var seg1 = (z0 + d / 2), seg2 = (d / 2 - z1);
      if (seg1 > 0.01) V.box(g, 0.22, h, seg1, wallMat, sx, h / 2, -d / 2 + seg1 / 2, { cast: false });
      if (seg2 > 0.01) V.box(g, 0.22, h, seg2, wallMat, sx, h / 2, z1 + seg2 / 2, { cast: false });
      V.box(g, 0.22, h - dh, gap, wallMat, sx, dh + (h - dh) / 2, door.z, { cast: false });

      var frameMat = V.mat('woodD', { rough: 0.7 });
      V.box(g, 0.26, dh, 0.1, frameMat, sx, dh / 2, z0);
      V.box(g, 0.26, dh, 0.1, frameMat, sx, dh / 2, z1);
      V.box(g, 0.26, 0.1, gap, frameMat, sx, dh, door.z);

      var panelMat = V.mat('wood', { rough: 0.75 });
      var panel = V.box(g, 0.05, dh - 0.06, gap - 0.1, panelMat, sx - (side === 'right' ? 0.22 : -0.22), (dh - 0.06) / 2, z1 - (gap - 0.1) / 2, { ry: side === 'right' ? -1.15 : 1.15 });

      var exTex = V.signTexture({ w: 512, h: 160, bg: V.colors.heqing, lines: ['安全出口'], size: 64, border: '#FFFFFF' });
      var exMat = new THREE.MeshBasicMaterial({ map: exTex, transparent: true, side: THREE.DoubleSide });
      var ex = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.31), exMat);
      ex.position.set(sx - (side === 'right' ? 0.15 : -0.15), dh + 0.3, door.z);
      ex.rotation.y = side === 'right' ? -Math.PI / 2 : Math.PI / 2;
      g.add(ex);
    }

    /* 入口门框（前侧开口） */
    if (opt.portal) {
      var pw = opt.portalWidth || 8;
      var px = w / 2 - 0.35;
      V.box(g, 0.45, h, 0.45, wallMat, -px, h / 2, d / 2 - 0.25, { cast: false });
      V.box(g, 0.45, h, 0.45, wallMat, px, h / 2, d / 2 - 0.25, { cast: false });
      V.box(g, w, 0.5, 0.45, wallMat, 0, h - 0.25, d / 2 - 0.25, { cast: false });
      if (opt.portalSign) {
        var t = V.signTexture({ w: 1024, h: 256, bg: V.colors.xuan, fg: V.colors.heqingD, lines: [opt.portalSign], size: 92, border: V.colors.mai });
        V.texturedPlane(g, t, 4.4, 1.1, 0, h - 0.3, d / 2 - 0.48, { ry: Math.PI });
        V.texturedPlane(g, t, 4.4, 1.1, 0, h - 0.3, d / 2 - 0.02, {});
      }
    }

    return g;
  };

  /* ---------- 舞台 ---------- */
  V.stage = function (opt) {
    opt = opt || {};
    var w = opt.w || 14, d = opt.d || 4, h = opt.h || 0.5;
    var g = new THREE.Group();
    V.box(g, w, h, d, V.mat('wood', { rough: 0.78 }), 0, h / 2, 0);
    V.box(g, w, 0.05, 0.06, V.mat('maiL', { rough: 0.6 }), 0, h - 0.02, d / 2 + 0.02);
    V.box(g, w, 0.08, d, V.mat('woodD', { rough: 0.8 }), 0, 0.04, 0, { cast: false });
    /* 台阶 */
    V.box(g, 2.2, 0.17, 0.7, V.mat('wood', { rough: 0.78 }), 0, 0.17, d / 2 + 0.35);
    V.box(g, 2.2, 0.34, 0.35, V.mat('wood', { rough: 0.78 }), 0, 0.34, d / 2 + 0.18);
    return g;
  };

  /* ---------- 背景板 ---------- */
  V.backdrop = function (opt) {
    opt = opt || {};
    var w = opt.w || 8, h = opt.h || 3.4;
    var g = new THREE.Group();
    var side = V.mat('xuan', { rough: 0.9 });
    var tex = V.backdropTexture();
    var front = new THREE.MeshBasicMaterial({ map: tex });
    var mats = [side, side, side, side, front, side];
    var mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.18), mats);
    mesh.position.y = h / 2;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
    V.box(g, w + 0.12, 0.06, 0.24, V.mat('mai', { rough: 0.55 }), 0, 0.03, 0);
    return g;
  };

  /* ---------- 发言台 ---------- */
  V.lectern = function () {
    var g = new THREE.Group();
    var body = V.mat('wood', { rough: 0.75 });
    V.box(g, 0.72, 1.02, 0.5, body, 0, 0.51, 0);
    V.box(g, 0.6, 0.48, 0.02, V.mat('heqing', { rough: 0.7 }), 0, 0.58, 0.26);
    V.box(g, 0.76, 0.06, 0.56, V.mat('woodD', { rough: 0.7 }), 0, 1.05, 0.01, { rx: -0.1 });
    V.box(g, 0.76, 0.015, 0.02, V.mat('mai', { rough: 0.5, metal: 0.2 }), 0, 1.02, 0.28);
    /* 麦克风 */
    V.cyl(g, 0.012, 0.012, 0.3, 8, V.mat('metal', { rough: 0.4, metal: 0.6 }), 0.2, 1.24, 0.06, { rz: 0.28 });
    V.sphere(g, 0.03, V.mat('ink', { rough: 0.6 }), 0.235, 1.39, 0.06, { seg: 10 });
    /* 台面材料：一本议程 */
    V.box(g, 0.28, 0.015, 0.2, V.mat('xuan', { rough: 0.9 }), -0.16, 1.075, 0.03, { rx: -0.1 });
    return g;
  };

  /* ---------- 沙发 ---------- */
  V.sofa = function (color) {
    var g = new THREE.Group();
    var fab = V.mat(color || 'fabric', { rough: 0.96 });
    var frame = V.mat('woodD', { rough: 0.8 });
    var pipe = V.mat('mai', { rough: 0.5, metal: 0.15 });
    V.box(g, 0.95, 0.28, 0.74, frame, 0, 0.16, 0);
    V.box(g, 0.84, 0.14, 0.62, fab, 0, 0.37, 0.02);
    V.box(g, 0.95, 0.52, 0.16, fab, 0, 0.56, 0.29);
    V.box(g, 0.1, 0.34, 0.74, fab, -0.425, 0.37, 0);
    V.box(g, 0.1, 0.34, 0.74, fab, 0.425, 0.37, 0);
    V.box(g, 0.95, 0.018, 0.018, pipe, 0, 0.815, 0.365);
    /* 文件夹板 */
    var board = V.box(g, 0.32, 0.018, 0.23, V.mat('heqingD', { rough: 0.8 }), 0, 0.455, 0.02, { rx: 0.06 });
    V.box(g, 0.26, 0.004, 0.18, V.mat('xuan', { rough: 0.9 }), 0, 0.468, 0.02, { rx: 0.06 });
    return g;
  };

  /* ---------- 茶几 + 茶具 + 席卡 ---------- */
  V.sideTable = function (label) {
    var g = new THREE.Group();
    V.cyl(g, 0.25, 0.25, 0.035, 24, V.mat('wood', { rough: 0.7 }), 0, 0.52, 0);
    V.cyl(g, 0.035, 0.035, 0.5, 12, V.mat('metal', { rough: 0.4, metal: 0.4 }), 0, 0.26, 0);
    V.cyl(g, 0.17, 0.17, 0.025, 20, V.mat('metal', { rough: 0.4, metal: 0.4 }), 0, 0.04, 0);
    /* 白瓷杯 */
    V.cyl(g, 0.042, 0.036, 0.075, 16, V.mat('white', { rough: 0.35 }), -0.11, 0.58, 0.05);
    /* 矿泉水 */
    V.cyl(g, 0.028, 0.028, 0.2, 12, V.mat('glass', { rough: 0.2, metal: 0.05, transparent: true, opacity: 0.65 }), 0.1, 0.64, -0.03);
    V.cyl(g, 0.014, 0.014, 0.03, 10, V.mat('heqing', { rough: 0.6 }), 0.1, 0.755, -0.03);
    if (label) {
      var tex = V.cardTexture(label);
      var mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
      var card = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.15), mat);
      card.position.set(0, 0.62, 0.02);
      card.rotation.y = 0.18;
      g.add(card);
      V.box(g, 0.1, 0.012, 0.06, V.mat('woodD', { rough: 0.8 }), 0, 0.545, 0.02);
    }
    return g;
  };

  /* ---------- 主席台/主持席座椅（带小桌板） ---------- */
  V.simpleChair = function () {
    var g = new THREE.Group();
    var fab = V.mat('fabric', { rough: 0.95 });
    V.box(g, 0.5, 0.1, 0.48, fab, 0, 0.46, 0);
    V.box(g, 0.5, 0.55, 0.09, fab, 0, 0.75, 0.21);
    V.box(g, 0.04, 0.44, 0.04, V.mat('metal', { rough: 0.4, metal: 0.4 }), -0.2, 0.22, -0.18);
    V.box(g, 0.04, 0.44, 0.04, V.mat('metal', { rough: 0.4, metal: 0.4 }), 0.2, 0.22, -0.18);
    V.box(g, 0.04, 0.44, 0.04, V.mat('metal', { rough: 0.4, metal: 0.4 }), -0.2, 0.22, 0.18);
    V.box(g, 0.04, 0.44, 0.04, V.mat('metal', { rough: 0.4, metal: 0.4 }), 0.2, 0.22, 0.18);
    return g;
  };

  /* ---------- 批量座椅（InstancedMesh，一次绘制） ---------- */
  V.chairBatch = function (seats, opt) {
    opt = opt || {};
    var g = new THREE.Group();
    var n = seats.length;
    if (!n) return g;
    var fabric = V.mat(opt.color || 'fabric', { rough: 0.95 });
    var frame = V.mat('metal', { rough: 0.45, metal: 0.4 });
    var ims = [];
    function inst(geo, mat) {
      var im = new THREE.InstancedMesh(geo, mat, n);
      im.castShadow = true;
      im.receiveShadow = false;
      im.frustumCulled = false;
      g.add(im);
      ims.push(im);
      return im;
    }
    var seatIM = inst(new THREE.BoxGeometry(0.47, 0.1, 0.46), fabric);
    var backIM = inst(new THREE.BoxGeometry(0.47, 0.5, 0.09), fabric);
    var legA = inst(new THREE.BoxGeometry(0.04, 0.44, 0.04), frame);
    var legB = inst(new THREE.BoxGeometry(0.04, 0.44, 0.04), frame);
    var legC = inst(new THREE.BoxGeometry(0.04, 0.44, 0.04), frame);
    var legD = inst(new THREE.BoxGeometry(0.04, 0.44, 0.04), frame);

    var mtx = new THREE.Matrix4();
    var quat = new THREE.Quaternion();
    var yAxis = new THREE.Vector3(0, 1, 0);
    var one = new THREE.Vector3(1, 1, 1);
    var pos = new THREE.Vector3();

    function put(im, idx, ox, oy, oz, ry, x, z) {
      var c = Math.cos(ry), s = Math.sin(ry);
      pos.set(x + ox * c + oz * s, oy, z - ox * s + oz * c);
      quat.setFromAxisAngle(yAxis, ry);
      mtx.compose(pos, quat, one);
      im.setMatrixAt(idx, mtx);
    }

    for (var i = 0; i < n; i++) {
      var s = seats[i];
      var ry = s.ry || 0;
      put(seatIM, i, 0, 0.45, 0, ry, s.x, s.z);
      put(backIM, i, 0, 0.725, 0.205, ry, s.x, s.z);
      put(legA, i, -0.2, 0.22, -0.18, ry, s.x, s.z);
      put(legB, i, 0.2, 0.22, -0.18, ry, s.x, s.z);
      put(legC, i, -0.2, 0.22, 0.18, ry, s.x, s.z);
      put(legD, i, 0.2, 0.22, 0.18, ry, s.x, s.z);
    }
    for (var k = 0; k < ims.length; k++) ims[k].instanceMatrix.needsUpdate = true;
    return g;
  };

  /* ---------- 长条桌 ---------- */
  V.longTable = function (w, opt) {
    opt = opt || {};
    var d = opt.d || 0.62;
    var h = opt.h || 0.74;
    var g = new THREE.Group();
    var cloth = V.mat(opt.cloth || 'heqing', { rough: 0.95 });
    V.box(g, w, h, d, cloth, 0, h / 2, 0);
    V.box(g, w + 0.04, 0.028, d + 0.04, V.mat(opt.cloth || 'heqing', { rough: 0.95 }), 0, h + 0.014, 0);
    if (opt.runner !== false) {
      V.box(g, w - 0.4, 0.006, 0.16, V.mat('xuan', { rough: 0.9 }), 0, h + 0.033, 0, { cast: false });
    }
    return g;
  };

  /* 桌面小物：资料 / 水瓶 / 背签 */
  V.tableItems = function (parent, w, z, count, opt) {
    opt = opt || {};
    var paperMat = V.mat('xuan', { rough: 0.9 });
    var bottleMat = V.mat('glass', { rough: 0.25, metal: 0.05, transparent: true, opacity: 0.6 });
    var n = count || 2;
    for (var i = 0; i < n; i++) {
      var x = -w / 2 + (w / (n + 1)) * (i + 1);
      V.box(parent, 0.29, 0.012, 0.2, paperMat, x, 0.755, z);
      V.cyl(parent, 0.028, 0.028, 0.19, 10, bottleMat, x + 0.2, 0.845, z - 0.03);
      if (opt.cards) {
        var tex = V.cardTexture(opt.cards[i % opt.cards.length] || '代表');
        var mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
        var card = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.125), mat);
        card.position.set(x, 0.81, z - 0.02);
        card.rotation.y = 0.06;
        parent.add(card);
      }
    }
  };

  /* ---------- 绿植（散尾葵） ---------- */
  V.plant = function (scale) {
    var g = new THREE.Group();
    var s = scale || 1;
    V.cyl(g, 0.27 * s, 0.21 * s, 0.42 * s, 20, V.mat('xuan3', { rough: 0.9 }), 0, 0.21 * s, 0);
    V.cyl(g, 0.25 * s, 0.25 * s, 0.03 * s, 20, V.mat('ink2', { rough: 0.95 }), 0, 0.42 * s, 0);
    var leafMat = V.mat('leaf', { rough: 0.9 });
    var leafMat2 = V.mat('leafD', { rough: 0.9 });
    for (var i = 0; i < 9; i++) {
      var a = (i / 9) * Math.PI * 2 + 0.3;
      var tilt = 0.55 + (i % 3) * 0.16;
      var leaf = V.sphere(g, 1, i % 2 ? leafMat : leafMat2, Math.cos(a) * 0.16 * s, 0.55 * s, Math.sin(a) * 0.16 * s, {
        sx: 0.1 * s, sy: 0.5 * s, sz: 0.055 * s
      });
      leaf.rotation.y = -a;
      leaf.rotation.z = Math.cos(a) * tilt;
      leaf.rotation.x = -Math.sin(a) * tilt;
      leaf.position.set(Math.cos(a) * 0.26 * s, (0.72 + (i % 3) * 0.12) * s, Math.sin(a) * 0.26 * s);
    }
    for (var j = 0; j < 5; j++) {
      var b = (j / 5) * Math.PI * 2 + 1.1;
      var st = V.cyl(g, 0.012 * s, 0.016 * s, 0.75 * s, 6, leafMat2, Math.cos(b) * 0.04 * s, 0.78 * s, Math.sin(b) * 0.04 * s);
      st.rotation.z = Math.cos(b) * 0.22;
      st.rotation.x = -Math.sin(b) * 0.22;
    }
    return g;
  };

  /* ---------- 签到台 ---------- */
  V.counter = function (label, opt) {
    opt = opt || {};
    var g = new THREE.Group();
    var cloth = V.mat('xuan2', { rough: 0.95 });
    V.box(g, 1.8, 0.76, 0.62, cloth, 0, 0.38, 0);
    V.box(g, 1.84, 0.035, 0.66, V.mat('xuan', { rough: 0.9 }), 0, 0.775, 0);
    V.box(g, 1.6, 0.46, 0.02, V.mat('heqing', { rough: 0.75 }), 0, 0.38, 0.32);
    /* 台签 */
    var tex = V.signTexture({ w: 512, h: 192, bg: V.colors.heqing, lines: [label], size: 62, border: '#D9C9A3' });
    var mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
    var sign = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.375), mat);
    sign.position.set(0, 1.02, 0.06);
    g.add(sign);
    V.box(g, 0.06, 0.24, 0.06, V.mat('woodD', { rough: 0.7 }), -0.36, 0.89, 0.28);
    V.box(g, 0.06, 0.24, 0.06, V.mat('woodD', { rough: 0.7 }), 0.36, 0.89, 0.28);

    /* 笔记本电脑 */
    V.box(g, 0.34, 0.02, 0.24, V.mat('ink2', { rough: 0.5, metal: 0.3 }), -0.42, 0.8, -0.04);
    var scr = V.box(g, 0.34, 0.23, 0.015, V.mat('ink2', { rough: 0.4, metal: 0.3 }), -0.42, 0.91, -0.16, { rx: -0.28 });
    V.plane(g, 0.31, 0.2, V.basic('xuan', 0.9), -0.42, 0.912, -0.149, { rx: -0.28 });
    /* 资料 */
    V.box(g, 0.3, 0.05, 0.22, V.mat('maiL', { rough: 0.9 }), 0.28, 0.83, 0.02, { ry: 0.08 });
    V.box(g, 0.26, 0.09, 0.19, V.mat('xuan', { rough: 0.9 }), 0.28, 0.85, 0.03, { ry: -0.05 });
    V.box(g, 0.02, 0.012, 0.16, V.mat('heqing', { rough: 0.6 }), 0.42, 0.81, 0.06, { ry: 0.5 });
    return g;
  };

  /* ---------- 茶歇台 ---------- */
  V.teaTable = function (len) {
    var L = len || 4;
    var g = new THREE.Group();
    V.box(g, L, 0.74, 0.8, V.mat('xuan', { rough: 0.95 }), 0, 0.37, 0);
    V.box(g, L + 0.04, 0.03, 0.84, V.mat('xuan2', { rough: 0.9 }), 0, 0.755, 0);
    V.box(g, L - 0.4, 0.006, 0.18, V.mat('heqing', { rough: 0.8 }), 0, 0.774, 0, { cast: false });
    /* 托盘与杯具 */
    for (var i = 0; i < 3; i++) {
      var x = -L / 2 + 0.75 + i * (L - 1.5) / 2;
      V.cyl(g, 0.24, 0.24, 0.025, 24, V.mat('white', { rough: 0.4 }), x, 0.785, -0.02);
      for (var k = 0; k < 4; k++) {
        V.cyl(g, 0.036, 0.03, 0.07, 12, V.mat('white', { rough: 0.35 }), x - 0.13 + (k % 2) * 0.26, 0.83, -0.09 + Math.floor(k / 2) * 0.15);
      }
    }
    /* 保温壶 / 饮品 */
    V.cyl(g, 0.09, 0.09, 0.3, 16, V.mat('heqing', { rough: 0.5, metal: 0.2 }), L / 2 - 0.35, 0.92, 0.14);
    V.sphere(g, 0.085, V.mat('heqingD', { rough: 0.5 }), L / 2 - 0.35, 1.07, 0.14, { sy: 0.6 });
    V.box(g, 0.3, 0.06, 0.2, V.mat('maiL', { rough: 0.9 }), -L / 2 + 0.35, 0.8, 0.2);
    return g;
  };

  /* ---------- 展位 ---------- */
  V.booth = function (num, line2) {
    var g = new THREE.Group();
    var frameMat = V.mat('heqing', { rough: 0.7 });
    var panelMat = V.mat('xuan', { rough: 0.95 });
    /* 地毯 */
    V.box(g, 3, 0.02, 3, V.mat('xuan2', { rough: 1 }), 0, 0.012, 0, { cast: false });
    /* 立柱 */
    V.box(g, 0.07, 2.55, 0.07, frameMat, -1.46, 1.275, 1.46);
    V.box(g, 0.07, 2.55, 0.07, frameMat, 1.46, 1.275, 1.46);
    V.box(g, 0.07, 2.55, 0.07, frameMat, -1.46, 1.275, -1.46);
    V.box(g, 0.07, 2.55, 0.07, frameMat, 1.46, 1.275, -1.46);
    /* 门头 */
    var hTex = V.boothTexture(num, line2);
    var hMat = new THREE.MeshBasicMaterial({ map: hTex });
    var header = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.5, 0.14), [
      frameMat, frameMat, frameMat, frameMat, hMat, panelMat
    ]);
    header.position.set(0, 2.36, 1.42);
    header.castShadow = true;
    g.add(header);
    /* 背板 */
    V.box(g, 3.0, 2.1, 0.07, panelMat, 0, 1.13, -1.44);
    V.box(g, 3.0, 0.03, 0.1, V.mat('mai', { rough: 0.6 }), 0, 2.18, -1.44);
    /* 展板图片 */
    var tones = ['heqingPale', 'maiL', 'lotus'];
    for (var i = 0; i < 3; i++) {
      V.box(g, 0.78, 0.54, 0.02, V.mat(tones[i % 3], { rough: 0.9 }), -0.92 + i * 0.92, 1.45, -1.39);
      V.box(g, 0.78, 0.14, 0.021, V.mat('xuan', { rough: 0.9 }), -0.92 + i * 0.92, 1.22, -1.385);
    }
    /* 展台与座椅 */
    V.box(g, 1.6, 0.68, 0.48, V.mat('xuan2', { rough: 0.9 }), 0, 0.34, 0.95);
    V.box(g, 1.64, 0.03, 0.52, V.mat('xuan', { rough: 0.9 }), 0, 0.695, 0.95);
    V.box(g, 1.5, 0.4, 0.02, frameMat, 0, 0.34, 1.2);
    /* 宣传册 */
    V.box(g, 0.24, 0.08, 0.18, V.mat('maiL', { rough: 0.9 }), -0.42, 0.75, 0.95, { ry: 0.1 });
    V.box(g, 0.22, 0.04, 0.16, V.mat('heqing', { rough: 0.8 }), -0.4, 0.81, 0.95, { ry: -0.08 });
    /* 射灯 */
    for (var k = 0; k < 2; k++) {
      V.cyl(g, 0.035, 0.035, 0.1, 10, V.mat('ink2', { rough: 0.4, metal: 0.5 }), -0.7 + k * 1.4, 2.1, 1.25, { rx: 0.7 });
      V.cyl(g, 0.05, 0.05, 0.012, 12, V.basic('xuan', 0.95), -0.7 + k * 1.4, 2.06, 1.3, { rx: 0.7 });
    }
    return g;
  };

  /* ---------- 非遗展台 ---------- */
  V.heritage = function (num) {
    var g = new THREE.Group();
    var frameMat = V.mat('mai', { rough: 0.6, metal: 0.15 });
    V.box(g, 2.0, 0.14, 1.6, V.mat('wood', { rough: 0.8 }), 0, 0.07, 0);
    V.box(g, 2.0, 1.85, 0.06, V.mat('xuan', { rough: 0.95 }), 0, 1.0, -0.78);
    V.box(g, 2.04, 0.04, 0.1, frameMat, 0, 1.94, -0.78);
    V.box(g, 0.04, 1.85, 0.1, frameMat, -1.0, 1.0, -0.78);
    V.box(g, 0.04, 1.85, 0.1, frameMat, 1.0, 1.0, -0.78);
    V.box(g, 1.3, 0.62, 0.7, V.mat('xuan2', { rough: 0.9 }), 0, 0.31 + 0.14, 0.35);
    var t = V.signTexture({ w: 512, h: 160, bg: V.colors.xuan, fg: V.colors.heqingD, lines: ['非遗展台 ' + num], size: 56, border: V.colors.mai });
    var mat = new THREE.MeshBasicMaterial({ map: t });
    var sign = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.34), mat);
    sign.position.set(0, 1.78, -0.74);
    g.add(sign);
    /* 黑陶 / 编织 / 布艺 */
    var vase = V.sphere(g, 0.22, V.mat('ink', { rough: 0.35, metal: 0.15 }), -0.35, 1.035, 0.35, { sy: 1.25 });
    V.cyl(g, 0.07, 0.09, 0.14, 14, V.mat('ink', { rough: 0.35 }), -0.35, 1.37, 0.35);
    V.cyl(g, 0.28, 0.3, 0.035, 20, V.mat('woodD', { rough: 0.85 }), 0.35, 0.78, 0.35);
    V.cyl(g, 0.22, 0.22, 0.05, 18, V.mat('maiL', { rough: 0.95 }), 0.35, 0.81, 0.35);
    V.box(g, 0.34, 0.18, 0.24, V.mat('lotus', { rough: 0.95 }), 0.05, 0.86, 0.3, { ry: 0.2 });
    return g;
  };

  /* ---------- 立式导视 / 易拉宝 ---------- */
  V.signStand = function (opt) {
    opt = opt || {};
    var g = new THREE.Group();
    var tex = V.signTexture({
      w: 512, h: 1024,
      bg: opt.bg || V.colors.heqing,
      top: opt.top || 'M 层',
      lines: opt.lines || ['分论坛'],
      size: opt.size || 84,
      sub: opt.sub || '',
      arrow: opt.arrow !== false
    });
    var mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
    var panel = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 1.56), mat);
    panel.position.set(0, 1.25, 0);
    panel.castShadow = true;
    g.add(panel);
    V.cyl(g, 0.03, 0.03, 0.5, 10, V.mat('metal', { rough: 0.4, metal: 0.4 }), 0, 0.25, 0);
    V.cyl(g, 0.3, 0.34, 0.05, 24, V.mat('metal', { rough: 0.5, metal: 0.3 }), 0, 0.03, 0);
    return g;
  };

  V.rollup = function (opt) {
    opt = opt || {};
    var g = new THREE.Group();
    var tex = V.signTexture({
      w: 512, h: 1280,
      bg: opt.bg || V.colors.xuan,
      fg: opt.fg || V.colors.heqingD,
      border: V.colors.mai,
      top: opt.top || '',
      topColor: V.colors.mai,
      lines: opt.lines || ['成果展'],
      size: 76,
      sub: opt.sub || '',
      arrow: false
    });
    var mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
    var panel = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 2.05), mat);
    panel.position.set(0, 1.12, 0);
    g.add(panel);
    V.box(g, 0.86, 0.05, 0.24, V.mat('metal', { rough: 0.5, metal: 0.3 }), 0, 0.06, 0);
    V.cyl(g, 0.02, 0.02, 2.0, 8, V.mat('metal', { rough: 0.4 }), 0, 1.15, -0.12, { rz: -0.06 });
    return g;
  };

  /* ---------- 地面动线箭头 ---------- */
  V.floorArrow = function (text, len, w) {
    var g = new THREE.Group();
    var tex = V.arrowTexture(text);
    var mat = new THREE.MeshBasicMaterial({
      map: tex, transparent: true, depthWrite: false, opacity: 0.9
    });
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w || 1.5, len || 2.6), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.025;
    m.renderOrder = 3;
    g.add(m);
    return g;
  };

  /* ---------- 简化人物（无面部，避免畸变） ---------- */
  V.person = function (opt) {
    opt = opt || {};
    var g = new THREE.Group();
    var coat = V.mat(opt.color || 'ink2', { rough: 0.95 });
    var dark = V.mat('heqingD', { rough: 0.95 });
    V.cyl(g, 0.17, 0.22, 0.92, 12, coat, 0, 0.46, 0);
    V.sphere(g, 0.115, V.mat('fabricD', { rough: 0.9 }), 0, 1.55, 0, { seg: 12 });
    V.cyl(g, 0.055, 0.07, 0.72, 8, dark, -0.09, 0.36, 0);
    V.cyl(g, 0.055, 0.07, 0.72, 8, dark, 0.09, 0.36, 0);
    V.cyl(g, 0.055, 0.06, 0.64, 8, coat, -0.26, 0.7, 0, { rz: 0.1 });
    V.cyl(g, 0.055, 0.06, 0.64, 8, coat, 0.26, 0.7, 0, { rz: -0.1 });
    if (opt.ry) g.rotation.y = opt.ry;
    return g;
  };

  /* ---------- 墙面门头字 ---------- */
  V.wallSign = function (opt) {
    var t = V.signTexture({
      w: opt.w || 1024,
      h: opt.h || 256,
      bg: opt.bg || V.colors.xuan,
      fg: opt.fg || V.colors.heqingD,
      lines: opt.lines || [],
      size: opt.size || 92,
      border: opt.border === false ? null : V.colors.mai,
      sub: opt.sub || ''
    });
    var mat = new THREE.MeshBasicMaterial({ map: t, side: opt.side || THREE.DoubleSide });
    var m = new THREE.Mesh(new THREE.PlaneGeometry(opt.pw || 4.4, opt.ph || 1.1), mat);
    m.position.set(opt.x || 0, opt.y || 2.4, opt.z || 0);
    if (opt.ry) m.rotation.y = opt.ry;
    return m;
  };
})();