/* 通用：配色、材质、Canvas 文字贴图、会徽图形、标注与小工具 */
(function () {
  'use strict';
  var V = window.Venue = window.Venue || {};

  V.colors = {
    xuan: '#F7F5EF',
    xuan2: '#EFEBE0',
    xuan3: '#E6E0D2',
    heqing: '#4A7C6B',
    heqingD: '#33584C',
    heqingL: '#7FA892',
    heqingPale: '#DCE8E2',
    mai: '#C0A062',
    maiL: '#D9C9A3',
    ink: '#22302B',
    ink2: '#5C6A62',
    lotus: '#F0D8DC',
    wood: '#D8C6A4',
    woodD: '#BFA97F',
    fabric: '#D5CBB5',
    fabricD: '#C2B8A2',
    carpet: '#DED7C6',
    metal: '#4B4F4B',
    glass: '#DCE7E4',
    leaf: '#5E7F69',
    leafD: '#44604F',
    white: '#FFFFFF'
  };

  V.FONT_SANS = '"Microsoft YaHei","PingFang SC","Noto Sans SC","Hiragino Sans GB",sans-serif';
  V.FONT_SERIF = '"Source Han Serif SC","Noto Serif SC","Songti SC",SimSun,serif';

  var matCache = {};
  function srgb(color) {
    return new THREE.Color(V.colors[color] || color).convertSRGBToLinear();
  }
  V.srgb = srgb;
  V.mat = function (color, opt) {
    opt = opt || {};
    var rough = opt.rough == null ? 0.86 : opt.rough;
    var metal = opt.metal == null ? 0.02 : opt.metal;
    var key = color + '|' + rough + '|' + metal + '|' + (opt.transparent ? 't' + (opt.opacity == null ? 0.5 : opt.opacity) : '');
    if (matCache[key]) return matCache[key];
    var m = new THREE.MeshStandardMaterial({
      color: srgb(color),
      roughness: rough,
      metalness: metal
    });
    if (opt.transparent) {
      m.transparent = true;
      m.opacity = opt.opacity == null ? 0.5 : opt.opacity;
      m.depthWrite = false;
    }
    if (opt.side) m.side = opt.side;
    if (opt.emissive) {
      m.emissive = new THREE.Color(V.colors[opt.emissive] || opt.emissive);
      m.emissiveIntensity = opt.ei == null ? 0.35 : opt.ei;
    }
    matCache[key] = m;
    return m;
  };

  V.basic = function (color, opacity) {
    var key = 'basic|' + color + '|' + opacity;
    if (matCache[key]) return matCache[key];
    var m = new THREE.MeshBasicMaterial({
      color: srgb(color),
      transparent: opacity != null,
      opacity: opacity == null ? 1 : opacity
    });
    matCache[key] = m;
    return m;
  };

  /* ---------------- Canvas ---------------- */
  V.canvas = function (w, h) {
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  };

  V.texture = function (canvas) {
    var t = new THREE.CanvasTexture(canvas);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = V.anisotropy || 4;
    t.needsUpdate = true;
    return t;
  };

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  V.roundRect = roundRect;

  /* 会徽：双线环 + 田字格 + 三叶负形 + 麦金点染 */
  V.drawEmblem = function (ctx, cx, cy, r, opt) {
    opt = opt || {};
    var ring = opt.ring || V.colors.heqing;
    var accent = opt.accent || V.colors.mai;
    var bg = opt.bg || V.colors.xuan;

    ctx.save();
    ctx.translate(cx, cy);

    ctx.strokeStyle = ring;
    ctx.lineWidth = Math.max(1.5, r * 0.055);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = Math.max(0.8, r * 0.018);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2);
    ctx.stroke();

    var s = r * 0.52;
    ctx.lineWidth = Math.max(1, r * 0.035);
    ctx.strokeRect(-s, -s, s * 2, s * 2);
    ctx.lineWidth = Math.max(0.8, r * 0.022);
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(0, s);
    ctx.moveTo(-s, 0);
    ctx.lineTo(s, 0);
    ctx.stroke();

    var len = s * 0.94;
    var wid = s * 0.44;
    for (var i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate(i * Math.PI * 2 / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-wid, -len * 0.34, -wid * 0.72, -len * 0.8, 0, -len);
      ctx.bezierCurveTo(wid * 0.72, -len * 0.8, wid, -len * 0.34, 0, 0);
      ctx.closePath();
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = ring;
      ctx.lineWidth = Math.max(0.8, r * 0.014);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -len, Math.max(1.4, r * 0.032), 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  };

  /* 主背景板 8m × 3.4m */
  V.backdropTexture = function () {
    var W = 2048, H = 870;
    var c = V.canvas(W, H);
    var x = c.getContext('2d');
    x.fillStyle = V.colors.xuan;
    x.fillRect(0, 0, W, H);

    var g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(74,124,107,0.045)');
    g.addColorStop(0.45, 'rgba(74,124,107,0)');
    g.addColorStop(1, 'rgba(192,160,98,0.07)');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);

    x.strokeStyle = V.colors.mai;
    x.lineWidth = 5;
    x.strokeRect(40, 40, W - 80, H - 80);

    x.textAlign = 'center';
    x.textBaseline = 'middle';

    x.fillStyle = V.colors.heqing;
    x.font = '600 30px ' + V.FONT_SANS;
    x.fillText('2 0 2 6   ·   中 国 济 南', W / 2, 150);

    x.fillStyle = V.colors.ink;
    x.font = '700 166px ' + V.FONT_SERIF;
    x.fillText('运营致远 · 共生兴村', W / 2, 348);

    x.strokeStyle = V.colors.mai;
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(W / 2 - 250, 432);
    x.lineTo(W / 2 - 26, 432);
    x.moveTo(W / 2 + 26, 432);
    x.lineTo(W / 2 + 250, 432);
    x.stroke();
    x.save();
    x.translate(W / 2, 432);
    x.rotate(Math.PI / 4);
    x.fillStyle = V.colors.mai;
    x.fillRect(-7, -7, 14, 14);
    x.restore();

    x.fillStyle = V.colors.heqingD;
    x.font = '500 66px ' + V.FONT_SANS;
    x.fillText('2026 农文旅融合高质量发展学术研讨会', W / 2, 512);

    x.fillStyle = V.colors.ink2;
    x.font = '400 25px ' + V.FONT_SANS;
    x.fillText('2026 Academic Symposium on High-Quality Development of Agro-Cultural-Tourism Integration', W / 2, 574);

    x.textAlign = 'left';
    x.fillStyle = V.colors.heqing;
    x.font = '600 30px ' + V.FONT_SANS;
    x.fillText('2026.12.18—19', 112, 776);
    x.fillStyle = V.colors.ink2;
    x.font = '400 27px ' + V.FONT_SANS;
    x.fillText('山东国际会展中心 · 国际会议中心', 112, 816);

    x.textAlign = 'right';
    x.fillStyle = V.colors.ink2;
    x.font = '400 25px ' + V.FONT_SANS;
    x.fillText('主办：山东农业工程学院', 1690, 760);
    x.fillText('山东省旅游行业协会', 1690, 796);

    V.drawEmblem(x, 1812, 762, 66, { bg: V.colors.xuan });

    return V.texture(c);
  };

  /* 展位门头 */
  V.boothTexture = function (num, line2) {
    var W = 768, H = 512;
    var c = V.canvas(W, H);
    var x = c.getContext('2d');
    x.fillStyle = V.colors.xuan;
    x.fillRect(0, 0, W, H);

    x.fillStyle = V.colors.heqing;
    x.fillRect(0, 0, W, 112);
    x.fillStyle = '#FFFFFF';
    x.font = '700 52px ' + V.FONT_SANS;
    x.textAlign = 'left';
    x.textBaseline = 'middle';
    x.fillText('展位', 40, 58);
    x.font = '700 76px ' + V.FONT_SERIF;
    x.fillText(num, 168, 56);

    x.strokeStyle = V.colors.mai;
    x.lineWidth = 3;
    x.strokeRect(24, 136, W - 48, H - 190);

    x.fillStyle = V.colors.ink;
    x.font = '700 54px ' + V.FONT_SANS;
    x.fillText('齐鲁农文旅', 64, 248);
    x.fillText('运营成果展', 64, 314);

    x.fillStyle = V.colors.heqing;
    x.font = '500 28px ' + V.FONT_SANS;
    x.fillText(line2 || '运营主体 · 县域实践', 64, 384);

    x.globalAlpha = 0.14;
    V.drawEmblem(x, W - 130, H - 96, 66, { bg: V.colors.xuan });
    x.globalAlpha = 1;

    return V.texture(c);
  };

  /* 立牌 / 门头 标识 */
  V.signTexture = function (opt) {
    opt = opt || {};
    var W = opt.w || 512;
    var H = opt.h || 768;
    var c = V.canvas(W, H);
    var x = c.getContext('2d');
    x.fillStyle = opt.bg || V.colors.heqing;
    x.fillRect(0, 0, W, H);

    x.strokeStyle = opt.border || V.colors.maiL;
    x.lineWidth = 6;
    x.strokeRect(22, 22, W - 44, H - 44);

    x.textAlign = 'center';
    x.textBaseline = 'middle';

    var top = opt.top || '';
    if (top) {
      x.fillStyle = opt.topColor || V.colors.maiL;
      x.font = '600 ' + Math.round(W * 0.062) + 'px ' + V.FONT_SANS;
      x.fillText(top, W / 2, H * 0.17);
    }

    var lines = opt.lines || [];
    x.fillStyle = opt.fg || '#FFFFFF';
    var size = opt.size || Math.round(W * 0.14);
    x.font = '700 ' + size + 'px ' + (opt.serif ? V.FONT_SERIF : V.FONT_SANS);
    var startY = H * (lines.length > 1 ? 0.42 : 0.5);
    var gap = size * 1.34;
    for (var i = 0; i < lines.length; i++) {
      x.fillText(lines[i], W / 2, startY + i * gap);
    }

    if (opt.sub) {
      x.fillStyle = opt.subColor || 'rgba(255,255,255,0.8)';
      x.font = '400 ' + Math.round(W * 0.072) + 'px ' + V.FONT_SANS;
      x.fillText(opt.sub, W / 2, startY + lines.length * gap + size * 0.2);
    }

    if (opt.arrow) {
      var ay = H * 0.86;
      x.strokeStyle = opt.fg || '#FFFFFF';
      x.lineWidth = 12;
      x.lineCap = 'round';
      x.lineJoin = 'round';
      x.beginPath();
      x.moveTo(W * 0.36, ay + 20);
      x.lineTo(W / 2, ay - 24);
      x.lineTo(W * 0.64, ay + 20);
      x.stroke();
    }

    return V.texture(c);
  };

  /* 场景标注（悬浮文字） */
  V.labelTexture = function (text, sub) {
    var W = 512, H = sub ? 150 : 112;
    var c = V.canvas(W, H);
    var x = c.getContext('2d');
    x.clearRect(0, 0, W, H);

    x.fillStyle = 'rgba(247,245,239,0.95)';
    roundRect(x, 4, 4, W - 8, H - 8, 14);
    x.fill();
    x.strokeStyle = 'rgba(192,160,98,0.85)';
    x.lineWidth = 2;
    x.stroke();

    x.fillStyle = V.colors.heqing;
    roundRect(x, 4, 4, 12, H - 8, 6);
    x.fill();

    x.textAlign = 'left';
    x.textBaseline = 'middle';
    x.fillStyle = V.colors.ink;
    x.font = '700 40px ' + V.FONT_SANS;
    x.fillText(text, 34, sub ? H * 0.38 : H / 2);

    if (sub) {
      x.fillStyle = V.colors.heqing;
      x.font = '400 24px ' + V.FONT_SANS;
      x.fillText(sub, 34, H * 0.74);
    }
    return V.texture(c);
  };

  V.makeLabel = function (text, sub, opt) {
    opt = opt || {};
    var tex = V.labelTexture(text, sub);
    var mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthTest: true,
      depthWrite: false
    });
    var sp = new THREE.Sprite(mat);
    var w = opt.width || (sub ? 2.7 : 2.4);
    var h = w * (sub ? 150 / 512 : 112 / 512);
    sp.scale.set(w * 1, h, 1);
    sp.userData.baseW = w;
    sp.userData.baseH = h;
    sp.renderOrder = 30;
    if (opt.info) sp.userData.info = opt.info;
    return sp;
  };

  /* 席卡：藕粉底 + 麦金细线 + 禾青字 */
  V.cardTexture = function (text) {
    var W = 256, H = 160;
    var c = V.canvas(W, H);
    var x = c.getContext('2d');
    x.fillStyle = V.colors.lotus;
    x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(192,160,98,0.7)';
    x.lineWidth = 2;
    x.strokeRect(10, 10, W - 20, H - 20);
    x.strokeStyle = V.colors.mai;
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(34, H - 34);
    x.lineTo(W - 34, H - 34);
    x.stroke();
    x.fillStyle = V.colors.heqingD;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.font = '700 46px ' + V.FONT_SANS;
    x.fillText(text, W / 2, H / 2 - 14);
    x.font = '400 18px ' + V.FONT_SANS;
    x.fillStyle = 'rgba(51,88,76,0.7)';
    x.fillText('2026 农文旅融合', W / 2, H / 2 + 30);
    return V.texture(c);
  };

  /* 地面动线箭头 */
  V.arrowTexture = function (text) {
    var W = 512, H = 512;
    var c = V.canvas(W, H);
    var x = c.getContext('2d');
    x.clearRect(0, 0, W, H);
    x.strokeStyle = 'rgba(192,160,98,0.9)';
    x.fillStyle = 'rgba(192,160,98,0.16)';
    x.lineWidth = 20;
    x.lineJoin = 'round';
    x.beginPath();
    x.moveTo(W / 2, H * 0.22);
    x.lineTo(W * 0.76, H * 0.6);
    x.lineTo(W * 0.585, H * 0.6);
    x.lineTo(W * 0.585, H * 0.9);
    x.lineTo(W * 0.415, H * 0.9);
    x.lineTo(W * 0.415, H * 0.6);
    x.lineTo(W * 0.24, H * 0.6);
    x.closePath();
    x.fill();
    x.stroke();
    if (text) {
      x.save();
      x.translate(W * 0.28, H * 0.5);
      x.rotate(-Math.PI / 2);
      x.fillStyle = V.colors.heqingD;
      x.font = '700 40px ' + V.FONT_SANS;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(text, 0, 0);
      x.restore();
    }
    return V.texture(c);
  };

  /* ---------------- 基础几何 ---------------- */
  V.box = function (parent, w, h, d, mat, x, y, z, opt) {
    opt = opt || {};
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    if (opt.ry) m.rotation.y = opt.ry;
    if (opt.rx) m.rotation.x = opt.rx;
    if (opt.rz) m.rotation.z = opt.rz;
    m.castShadow = opt.cast !== false;
    m.receiveShadow = opt.receive !== false;
    if (opt.name) m.name = opt.name;
    if (opt.userData) m.userData = opt.userData;
    parent.add(m);
    return m;
  };

  V.cyl = function (parent, rt, rb, h, seg, mat, x, y, z, opt) {
    opt = opt || {};
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 20), mat);
    m.position.set(x, y, z);
    if (opt.ry) m.rotation.y = opt.ry;
    if (opt.rx) m.rotation.x = opt.rx;
    if (opt.rz) m.rotation.z = opt.rz;
    m.castShadow = opt.cast !== false;
    m.receiveShadow = opt.receive !== false;
    parent.add(m);
    return m;
  };

  V.sphere = function (parent, r, mat, x, y, z, opt) {
    opt = opt || {};
    var m = new THREE.Mesh(new THREE.SphereGeometry(r, opt.seg || 16, opt.seg || 12), mat);
    m.position.set(x, y, z);
    if (opt.sx) m.scale.x = opt.sx;
    if (opt.sy) m.scale.y = opt.sy;
    if (opt.sz) m.scale.z = opt.sz;
    m.castShadow = opt.cast !== false;
    parent.add(m);
    return m;
  };

  V.plane = function (parent, w, h, mat, x, y, z, opt) {
    opt = opt || {};
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z);
    if (opt.rx != null) m.rotation.x = opt.rx;
    if (opt.ry) m.rotation.y = opt.ry;
    if (opt.rz) m.rotation.z = opt.rz;
    m.castShadow = false;
    m.receiveShadow = opt.receive !== false;
    parent.add(m);
    return m;
  };

  V.texturedPlane = function (parent, tex, w, h, x, y, z, opt) {
    opt = opt || {};
    var mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: !!opt.transparent,
      side: opt.side || THREE.FrontSide,
      depthWrite: opt.depthWrite !== false
    });
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z);
    if (opt.rx != null) m.rotation.x = opt.rx;
    if (opt.ry) m.rotation.y = opt.ry;
    if (opt.rz) m.rotation.z = opt.rz;
    m.renderOrder = opt.renderOrder || 1;
    parent.add(m);
    return m;
  };

  /* 不可见点击区域 */
  V.hotspot = function (parent, opt) {
    var geo = new THREE.BoxGeometry(opt.w, opt.h, opt.d);
    var mat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.001,
      depthWrite: false
    });
    var m = new THREE.Mesh(geo, mat);
    m.position.set(opt.x, opt.y, opt.z);
    m.userData.isHotspot = true;
    m.userData.info = opt.info;
    parent.add(m);
    return m;
  };

  V.addLightRig = function (scene, opt) {
    opt = opt || {};
    var hemi = new THREE.HemisphereLight(0xffffff, opt.ground || 0xd8d2c4, opt.hemi == null ? 0.55 : opt.hemi);
    scene.add(hemi);

    var sun = new THREE.DirectionalLight(0xfff8ec, opt.sun == null ? 0.85 : opt.sun);
    sun.position.set(opt.sx || 10, opt.sy || 20, opt.sz || 12);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.left = -26;
    sun.shadow.camera.right = 26;
    sun.shadow.camera.top = 26;
    sun.shadow.camera.bottom = -26;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 80;
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.02;
    scene.add(sun);
    return { hemi: hemi, sun: sun };
  };
})();