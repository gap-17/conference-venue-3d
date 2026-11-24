/* 场景三：登录大厅（800㎡ · 12 标准展位 ＋ 6 非遗展台） */
(function () {
  'use strict';
  var V = window.Venue;
  V.builders = V.builders || {};

  V.builders.expo = function () {
    var root = new THREE.Scene();
    root.background = new THREE.Color('#E9E4D8').convertSRGBToLinear();
    var rig = V.addLightRig(root, { hemi: 0.78, sun: 0.7, sx: 4, sy: 24, sz: 16 });
    rig.sun.shadow.camera.left = -34;
    rig.sun.shadow.camera.right = 34;
    rig.sun.shadow.camera.top = 30;
    rig.sun.shadow.camera.bottom = -30;
    rig.sun.shadow.camera.updateProjectionMatrix();

    var g = new THREE.Group();
    root.add(g);
    var labels = new THREE.Group();
    root.add(labels);
    var hotspots = [];

    var W = 40, D = 20, H = 6.2;

    var hall = V.room({
      w: W, d: D, h: H,
      wall: 'xuan', floor: 'xuan2', carpet: true,
      portal: true
    });
    g.add(hall);

    /* ---------- 玻璃幕墙与入口 ---------- */
    var glassMat = V.mat('glass', { rough: 0.12, transparent: true, opacity: 0.2 });
    var mullMat = V.mat('heqingL', { rough: 0.42, metal: 0.35 });
    [[-19.4, -4.3], [4.3, 19.4]].forEach(function (seg) {
      var len = seg[1] - seg[0], cx = (seg[0] + seg[1]) / 2;
      V.box(g, len, 5.0, 0.04, glassMat, cx, 2.5, 9.86, { cast: false });
      for (var x = seg[0]; x <= seg[1] + 0.01; x += 3.0) {
        V.box(g, 0.045, 5.0, 0.07, mullMat, x, 2.5, 9.86, { cast: false });
      }
      V.box(g, len, 0.05, 0.07, mullMat, cx, 0.06, 9.86, { cast: false });
      V.box(g, len, 0.05, 0.07, mullMat, cx, 4.98, 9.86, { cast: false });
    });
    [-4.3, 4.3].forEach(function (x) {
      V.box(g, 0.1, 5.2, 0.16, mullMat, x, 2.6, 9.86, { cast: false });
    });
    V.box(g, 8.6, 0.09, 0.18, mullMat, 0, 5.1, 9.86, { cast: false });

    /* 入口门头（外侧） */
    var gateOut = V.wallSign({
      w: 1536, h: 288, pw: 7.6, ph: 1.35, lines: ['登 录 大 厅'], size: 118,
      x: 0, y: 4.35, z: 10.12
    });
    g.add(gateOut);

    /* 展区主会标（后墙） */
    var expoSign = V.wallSign({
      w: 2048, h: 320, pw: 13.5, ph: 1.6,
      lines: ['齐鲁农文旅运营成果与非遗活化展'], size: 96,
      x: 0, y: 4.5, z: -9.82
    });
    g.add(expoSign);
    V.box(g, 13.8, 0.05, 0.06, V.mat('mai', { rough: 0.5, metal: 0.2 }), 0, 3.66, -9.8, { cast: false });

    var gateIn = V.wallSign({
      w: 1024, h: 256, pw: 5.2, ph: 1.0, lines: ['展 区 入 口'], size: 96,
      x: 0, y: 3.62, z: 9.74, ry: Math.PI, side: THREE.FrontSide
    });
    g.add(gateIn);

    /* ---------- 12 个标准展位 ---------- */
    var LINES = [
      '县域运营 · 片区开发', '整村运营 · 合同样本', '乡村 CEO · 人才培育', '合作社 · 联农带农',
      '民宿集群 · 运营托管', '农创品牌 · 供应链', '数字乡村 · 数据平台', '非遗活化 · 文创转化',
      '研学基地 · 课程设计', '冷链物流 · 产地仓', '共富工坊 · 家门口就业', '片区开发 · 投融资'
    ];
    var boothNums = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
    var xs = [-12.5, -7.5, -2.5, 2.5, 7.5, 12.5];

    xs.forEach(function (x, i) {
      var b = V.booth(boothNums[i], LINES[i]);
      b.position.set(x, 0, -7.0);
      g.add(b);
      var b2 = V.booth(boothNums[i + 6], LINES[i + 6]);
      b2.position.set(x, 0, 2.0);
      b2.rotation.y = Math.PI;
      g.add(b2);
    });

    /* 展位区标识 */
    var bs1 = V.signStand({ top: '展位 01—06', lines: ['运营成果'], size: 64, sub: '县域 · 整村 · 人才', arrow: false });
    bs1.position.set(-15.8, 0, -5.0);
    bs1.rotation.y = 0.35;
    g.add(bs1);
    var bs2 = V.signStand({ top: '展位 07—12', lines: ['运营成果'], size: 64, sub: '数字 · 非遗 · 共富', arrow: false });
    bs2.position.set(-15.8, 0, 4.4);
    bs2.rotation.y = 0.5;
    g.add(bs2);

    /* ---------- 6 个非遗展台（右墙） ---------- */
    for (var h = 0; h < 6; h++) {
      var hb = V.heritage(String(h + 1));
      hb.position.set(18.6, 0, -7.5 + h * 3.0);
      hb.rotation.y = -Math.PI / 2;
      g.add(hb);
    }

    /* ---------- 签到与咨询 ---------- */
    var counters = [
      { x: -4.2, label: '嘉宾通道' },
      { x: 0, label: '代表通道' },
      { x: 4.2, label: '媒体 · 工作人员' }
    ];
    counters.forEach(function (c) {
      var k = V.counter(c.label);
      k.position.set(c.x, 0, 7.9);
      g.add(k);
    });
    [-5.9, -2.1, 2.1, 5.9].forEach(function (x) {
      V.cyl(g, 0.02, 0.03, 0.95, 10, V.mat('metal', { rough: 0.4, metal: 0.5 }), x, 0.475, 6.75);
      V.cyl(g, 0.12, 0.12, 0.03, 16, V.mat('metal', { rough: 0.5, metal: 0.4 }), x, 0.015, 6.75);
      V.sphere(g, 0.026, V.mat('mai', { rough: 0.5, metal: 0.3 }), x, 0.96, 6.75, { seg: 10 });
    });

    var roll = V.rollup({
      top: '展区导览', lines: ['12 展位', '6 非遗'], sub: '登录大厅 800㎡',
      bg: V.colors.xuan, fg: V.colors.heqingD
    });
    roll.position.set(-7.2, 0, 8.6);
    g.add(roll);

    /* ---------- 茶歇与洽谈（左区） ---------- */
    var tea = V.teaTable(4.2);
    tea.position.set(-17.2, 0, 2.0);
    tea.rotation.y = Math.PI / 2;
    g.add(tea);

    [-16.6, -13.4].forEach(function (x, i) {
      V.cyl(g, 0.42, 0.42, 0.04, 24, V.mat('wood', { rough: 0.7 }), x, 0.73, 6.2 + i * 0.1);
      V.cyl(g, 0.04, 0.04, 0.72, 10, V.mat('metal', { rough: 0.4, metal: 0.4 }), x, 0.36, 6.2);
      V.cyl(g, 0.26, 0.26, 0.03, 18, V.mat('metal', { rough: 0.4, metal: 0.4 }), x, 0.02, 6.2);
      [0.55, 2.6, 4.0].forEach(function (a, k) {
        var ch = V.simpleChair();
        ch.position.set(x + Math.cos(a) * 0.78, 0, 6.2 + Math.sin(a) * 0.78);
        ch.rotation.y = Math.atan2(Math.cos(a), Math.sin(a)) + Math.PI;
        g.add(ch);
      });
    });

    var pl1 = V.plant(1.1);
    pl1.position.set(-18.6, 0, 8.6);
    g.add(pl1);
    var pl2 = V.plant(1.0);
    pl2.position.set(-18.6, 0, -8.6);
    g.add(pl2);

    /* ---------- 地面动线 ---------- */
    var a1 = V.floorArrow('展区', 3.0, 1.5);
    a1.position.set(0, 0, 4.6);
    a1.rotation.y = Math.PI;
    g.add(a1);
    var a2 = V.floorArrow('非遗', 2.6, 1.3);
    a2.position.set(13.4, 0, 4.0);
    a2.rotation.y = -Math.PI / 2 - 0.4;
    g.add(a2);

    /* ---------- 人物 ---------- */
    [
      { x: -9.0, z: -5.0, ry: 0.4, c: 'heqingD' },
      { x: -1.6, z: -4.6, ry: -0.5, c: 'ink2' },
      { x: 6.0, z: -4.8, ry: 0.2, c: 'fabricD' },
      { x: 12.0, z: 0.2, ry: -1.2, c: 'ink2' },
      { x: -3.0, z: 6.0, ry: 2.2, c: 'heqingD' }
    ].forEach(function (p) {
      var per = V.person({ color: p.c, ry: p.ry });
      per.position.set(p.x, 0, p.z);
      g.add(per);
    });

    /* ---------------- 点击说明 ---------------- */
    var INFO_BOOTH = {
      title: '标准展位 × 12',
      tag: '配套展览',
      rows: [
        ['规格', '3m × 3m，桁架门头 ＋ 背板 ＋ 展台'],
        ['数量', '12 个，分两排，中间 5.5m 通道'],
        ['内容', '县域运营、整村运营、乡村 CEO、合作社等'],
        ['配置', '射灯 2 只、洽谈台、宣传册'],
        ['时段', '与会议同期开放，茶歇与午休为观展高峰']
      ],
      note: '“会＋展”双轮格局：会议负责观点，展览负责案例。展位门头只放编号与主题，不做企业大 logo 墙，避免把学术会议做成招商会。'
    };

    var INFO_HERITAGE = {
      title: '非遗展台 × 6',
      tag: '配套展览',
      rows: [
        ['规格', '2m × 1.6m 展台 ＋ 麦金边框背板'],
        ['数量', '6 个，沿右墙一字排开'],
        ['内容', '黑陶、柳编、鲁绣等非遗活化产品'],
        ['形式', '实物陈列 ＋ 传承人现场演示'],
        ['基调', '宣白底、麦金细框，与主视觉同一色系']
      ],
      note: '非遗展台不设叫卖式促销，只做展示与体验；传承人演示时段写进展区日程，与会议茶歇错峰。'
    };

    var INFO_REG = {
      title: '签到与咨询',
      tag: '接待',
      rows: [
        ['通道', '嘉宾 / 代表 / 媒体·工作人员'],
        ['配置', '签到台 3 组、扫码设备 2 台'],
        ['发放', '证件、资料袋、展区导览图'],
        ['咨询', '会场在会议中心三层，分论坛在 M 层']
      ],
      note: '登录大厅是报到与展区的共用空间：先签到、再观展、后入场，动线单向不回头。'
    };

    var INFO_TEA = {
      title: '茶歇与洽谈区',
      tag: '现场服务',
      rows: [
        ['位置', '登录大厅左区，靠墙布置'],
        ['形式', '长条茶歇台 ＋ 2 张洽谈圆桌'],
        ['供应', '饮品、水果、点心'],
        ['用途', '代表交流、媒体约访、合作洽谈']
      ],
      note: '洽谈区与展区分开：谈事有座位，看展有通道，互不干扰。'
    };

    var INFO_GATE = {
      title: '登录大厅 · 主入口',
      tag: '动线起点',
      rows: [
        ['面积', '800㎡，登录大厅兼展区'],
        ['幕墙', '玻璃幕墙，中部 8m 宽入口'],
        ['动线', '入口 → 签到 → 展区 → 扶梯上行'],
        ['提示', '展区 12 月 18 日 08:00 开放']
      ],
      note: '入口正对展区主通道，签到台退后布置，避免人流在门口堆积；展区末端设导视，指向三层济南厅与 M 层分论坛。'
    };

    function zone(x, y, z, w, h, d, info) {
      var m = V.hotspot(g, { x: x, y: y, z: z, w: w, h: h, d: d, info: info });
      hotspots.push(m);
      return m;
    }
    function lab(text, sub, x, y, z, width, info) {
      var sp = V.makeLabel(text, sub, { width: width, info: info });
      sp.position.set(x, y, z);
      labels.add(sp);
      return sp;
    }

    zone(0, 1.25, -7.0, 31.0, 2.5, 4.2, INFO_BOOTH);
    zone(0, 1.25, 2.0, 31.0, 2.5, 4.2, INFO_BOOTH);
    zone(18.2, 1.1, 0, 3.6, 2.2, 18.4, INFO_HERITAGE);
    zone(0, 1.1, 7.9, 12.0, 2.2, 2.4, INFO_REG);
    zone(-16.4, 1.0, 4.2, 4.6, 2.0, 5.4, INFO_TEA);
    zone(0, 2.6, 9.9, 8.2, 5.2, 0.5, INFO_GATE);

    lab('展位 01—06', '3m × 3m · 县域与人才', -13.0, 3.5, -7.0, 3.3, INFO_BOOTH);
    lab('展位 07—12', '3m × 3m · 数字与共富', -13.0, 3.5, 2.0, 3.3, INFO_BOOTH);
    lab('非遗展台 × 6', '黑陶 · 柳编 · 鲁绣', 15.4, 3.3, -1.8, 3.0, INFO_HERITAGE);
    lab('签到与咨询', '三通道', 0, 2.9, 8.9, 2.5, INFO_REG);
    lab('茶歇与洽谈', '靠墙布置', -16.4, 2.2, 4.4, 2.5, INFO_TEA);
    lab('登录大厅 · 主入口', '800㎡ · 会＋展', -9.2, 5.0, 9.2, 3.0, INFO_GATE);

    var summary = {
      title: '登录大厅 · 成果展',
      tag: '布置概览',
      rows: [
        ['面积', '800㎡（40m × 20m 示意）'],
        ['展位', '标准展位 12 个，3m × 3m，两排'],
        ['非遗', '展台 6 个，沿右墙一字排开'],
        ['通道', '中央主通道 5.5m，两侧辅通道 ≥3m'],
        ['入口', '玻璃幕墙，中部 8m 入口，签到后退布置']
      ],
      note: '“齐风鲁韵”的展区基调：宣白底、禾青框架、麦金细线；展位门头只放编号与主题，不做企业 logo 墙。'
    };

    var presets = [
      { name: '鸟瞰全景', pos: [0, 22, 26], target: [0, 0.8, -1.0] },
      { name: '入口正视', pos: [0, 6.2, 17.6], target: [0, 1.3, -4.0] },
      { name: '展位区', pos: [-17.5, 5.2, 10.0], target: [4.0, 1.2, -3.0] },
      { name: '非遗展台', pos: [8.0, 3.0, 6.0], target: [18.4, 1.2, -1.0] },
      { name: '签到与茶歇', pos: [6.5, 4.6, 13.0], target: [-6.0, 1.2, 5.0] }
    ];

    var tour = [
      {
        preset: 0,
        title: '登录大厅：会议与展览的双入口',
        desc: '800㎡ 的登录大厅同时承担签到与成果展：12 个标准展位分两排，6 个非遗展台沿右墙排开，中央留出 5.5m 主通道。'
      },
      {
        preset: 1,
        title: '入口 → 签到 → 展区，单向动线',
        desc: '玻璃幕墙中部开 8m 宽入口，签到台退后布置，代表先领证件资料，再沿展区主通道边看边走向扶梯。'
      },
      {
        preset: 2,
        title: '12 个展位：把案例摆出来',
        desc: '每个展位 3m × 3m，门头只写编号与主题：县域运营、整村运营、乡村 CEO、合作社……与三个分论坛的议题一一对应。'
      },
      {
        preset: 3,
        title: '非遗展台：宣白与麦金的克制',
        desc: '黑陶、柳编、鲁绣六组非遗活化案例沿右墙陈列，展台用麦金细框、宣白背板，不做叫卖式促销，只做展示与体验。'
      },
      {
        preset: 4,
        title: '签到与洽谈：谈事有座位',
        desc: '三组签到台按嘉宾、代表、媒体分流；左区茶歇与两张洽谈圆桌供代表交流、媒体约访，与展区通道互不干扰。'
      }
    ];

    return {
      id: 'expo',
      title: '登录大厅 · 成果展',
      sub: '800㎡ · 12 标准展位 · 6 非遗展台',
      scene: root,
      labels: labels,
      hotspots: hotspots,
      presets: presets,
      tour: tour,
      summary: summary
    };
  };
})();