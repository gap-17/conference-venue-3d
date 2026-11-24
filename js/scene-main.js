/* 场景一：济南厅主会场（600㎡ · 剧院形 · 153 席） */
(function () {
  'use strict';
  var V = window.Venue;
  V.builders = V.builders || {};

  V.builders.main = function () {
    var root = new THREE.Scene();
    root.background = new THREE.Color('#E9E4D8').convertSRGBToLinear();
    V.addLightRig(root, { hemi: 0.62, sun: 0.9, sx: 10, sy: 19, sz: 14 });

    var stageLight = new THREE.SpotLight(0xfff3df, 1.05, 26, 0.72, 0.9, 1.2);
    stageLight.position.set(0, 8.4, -8.6);
    stageLight.target.position.set(0, 1.0, -10.8);
    stageLight.castShadow = true;
    stageLight.shadow.mapSize.width = 1024;
    stageLight.shadow.mapSize.height = 1024;
    root.add(stageLight);
    root.add(stageLight.target);

    var audienceLight = new THREE.PointLight(0xfff8ee, 0.28, 24, 1.4);
    audienceLight.position.set(0, 5.6, 1.5);
    root.add(audienceLight);

    var g = new THREE.Group();
    root.add(g);
    var labels = new THREE.Group();
    root.add(labels);
    var hotspots = [];

    var W = 24, D = 25, H = 6.5;

    /* 房间与门 */
    var room = V.room({
      w: W, d: D, h: H,
      wall: 'xuan', floor: 'xuan2', carpet: true,
      door: { side: 'right', z: -4.2, w: 1.9, h: 2.2 },
      portal: true
    });
    g.add(room);

    /* 入口门头（济南厅） */
    var hallSign = V.wallSign({
      w: 1024, h: 320, pw: 3.2, ph: 1.0, lines: ['济 南 厅'], size: 108,
      x: 0, y: 5.35, z: 12.22, ry: Math.PI
    });
    g.add(hallSign);
    var hallSign2 = V.wallSign({
      w: 1024, h: 320, pw: 3.2, ph: 1.0, lines: ['济 南 厅'], size: 108,
      x: 0, y: 5.35, z: 12.42, ry: 0
    });
    g.add(hallSign2);
    V.box(g, 0.04, 0.7, 0.04, V.mat('mai', { rough: 0.5, metal: 0.2 }), -1.5, 5.95, 12.3, { cast: false });
    V.box(g, 0.04, 0.7, 0.04, V.mat('mai', { rough: 0.5, metal: 0.2 }), 1.5, 5.95, 12.3, { cast: false });

    /* 舞台 */
    var stage = V.stage({ w: 14, d: 4, h: 0.5 });
    stage.position.set(0, 0, -10.4);
    g.add(stage);

    var backdrop = V.backdrop({ w: 8, h: 3.4 });
    backdrop.position.set(0, 0.5, -12.15);
    g.add(backdrop);

    var lectern = V.lectern();
    lectern.position.set(0, 0.5, -9.05);
    g.add(lectern);

    /* 舞台两侧绿植（各 2 组） */
    [[-8.3, -11.4], [-8.3, -9.3], [8.3, -11.4], [8.3, -9.3]].forEach(function (p, i) {
      var pl = V.plant(i % 2 ? 1.06 : 0.96);
      pl.position.set(p[0], 0, p[1]);
      g.add(pl);
    });

    /* 第一排：9 张贵宾单人沙发 + 茶几 */
    var sofaXs = [];
    for (var i = 0; i < 9; i++) sofaXs.push(-5.12 + i * 1.28);
    sofaXs.forEach(function (x, idx) {
      var s = V.sofa('fabric');
      s.position.set(x, 0, -6.4);
      g.add(s);
      if (idx === 3 || idx === 4) {
        V.box(g, 0.3, 0.02, 0.2, V.mat('heqing', { rough: 0.8 }), x + 0.16, 0.455, -6.32, { ry: -0.1 });
      }
    });
    [1, 3, 5, 7].forEach(function (gap, i) {
      var t = V.sideTable(String([2, 4, 6, 8][i]));
      t.position.set(sofaXs[gap] + 0.64, 0, -6.4);
      t.scale.set(0.64, 1, 0.64);
      g.add(t);
    });

    /* 主持席：第一排右端外侧 */
    var hostChair = V.simpleChair();
    hostChair.position.set(6.5, 0, -6.4);
    g.add(hostChair);
    var hostDesk = V.sideTable(null);
    hostDesk.position.set(7.05, 0, -6.4);
    g.add(hostDesk);

    /* 学者席：2 排长条桌 + 9 座 ×2 */
    var scholarZ = [-5.0, -3.85];
    scholarZ.forEach(function (z, row) {
      [-3.2, 3.2].forEach(function (cx) {
        var tb = V.longTable(5.4, { cloth: 'heqing' });
        tb.position.set(cx, 0, z);
        g.add(tb);
        V.tableItems(tb, 5.0, 0, 3, {
          cards: row === 0 ? ['学者', '报告', '点评'] : ['代表', '论文', '召集']
        });
      });
      var seats = [];
      [-5.6, 0.8].forEach(function (start) {
        for (var k = 0; k < 9; k++) seats.push({ x: start + k * 0.6, z: z + 0.66 });
      });
      g.add(V.chairBatch(seats, { color: 'fabric' }));
    });

    /* 听众席：6 排 × 18 座（仅座椅） */
    var listenerSeats = [];
    for (var r = 0; r < 6; r++) {
      var z = -2.2 + r * 1.0;
      [-5.9, 0.94].forEach(function (start) {
        for (var k = 0; k < 9; k++) listenerSeats.push({ x: start + k * 0.62, z: z });
      });
    }
    g.add(V.chairBatch(listenerSeats, { color: 'fabricD' }));

    /* 后区：签到三通道 */
    var counters = [
      { x: -2.5, label: '嘉宾通道' },
      { x: 0, label: '代表通道' },
      { x: 2.5, label: '媒体 · 工作人员' }
    ];
    counters.forEach(function (c) {
      var k = V.counter(c.label);
      k.position.set(c.x, 0, 8.1);
      g.add(k);
    });
    /* 排队隔离带 */
    [-4.0, -1.25, 1.25, 4.0].forEach(function (x) {
      V.cyl(g, 0.02, 0.03, 0.95, 10, V.mat('metal', { rough: 0.4, metal: 0.5 }), x, 0.475, 9.5);
      V.cyl(g, 0.12, 0.12, 0.03, 16, V.mat('metal', { rough: 0.5, metal: 0.4 }), x, 0.015, 9.5);
      V.sphere(g, 0.026, V.mat('mai', { rough: 0.5, metal: 0.3 }), x, 0.96, 9.5, { seg: 10 });
    });
    [0, 1].forEach(function (i) {
      V.box(g, 2.7, 0.05, 0.02, V.mat('heqing', { rough: 0.9 }), -2.625 + i * 5.25, 0.9, 9.5, { cast: false });
    });

    /* 资料发放台 */
    var infoDesk = V.longTable(2.6, { cloth: 'xuan2', runner: false });
    infoDesk.position.set(6.6, 0, 8.6);
    g.add(infoDesk);
    for (var b = 0; b < 5; b++) {
      V.box(g, 0.34, 0.05, 0.26, V.mat('maiL', { rough: 0.9 }), 5.6 + b * 0.45, 0.78, 8.6, { ry: 0.05 * b });
      V.box(g, 0.3, 0.015, 0.22, V.mat('heqing', { rough: 0.8 }), 5.6 + b * 0.45, 0.81, 8.6, { ry: 0.05 * b });
    }

    /* 茶歇区（后区左侧） */
    var tea = V.teaTable(4.2);
    tea.position.set(-8.3, 0, 7.6);
    tea.rotation.y = Math.PI / 2;
    g.add(tea);

    /* 媒体采访区（后区右侧） */
    var mediaChair1 = V.simpleChair();
    mediaChair1.position.set(9.2, 0, 5.4);
    mediaChair1.rotation.y = Math.PI * 0.75;
    g.add(mediaChair1);
    var mediaChair2 = V.simpleChair();
    mediaChair2.position.set(10.3, 0, 4.4);
    mediaChair2.rotation.y = -Math.PI * 0.25;
    g.add(mediaChair2);
    var roll = V.rollup({
      top: '媒体采访', lines: ['采访区'], sub: '济南厅前厅东侧', bg: V.colors.xuan, fg: V.colors.heqingD
    });
    roll.position.set(11.2, 0, 6.4);
    roll.rotation.y = -0.5;
    g.add(roll);

    /* 衣帽架 */
    [-6.2, -9.4].forEach(function (x) {
      V.cyl(g, 0.035, 0.035, 1.75, 8, V.mat('woodD', { rough: 0.7 }), x, 0.88, 11.4);
      V.cyl(g, 0.22, 0.22, 0.04, 16, V.mat('woodD', { rough: 0.7 }), x, 0.02, 11.4);
      V.sphere(g, 0.05, V.mat('metal', { rough: 0.4, metal: 0.4 }), x, 1.76, 11.4, { seg: 10 });
      V.box(g, 0.5, 0.03, 0.05, V.mat('woodD', { rough: 0.7 }), x, 1.6, 11.4);
    });

    /* 地面动线 */
    var a1 = V.floorArrow('入口', 2.4, 1.2);
    a1.position.set(0, 0, 10.9);
    a1.rotation.y = Math.PI;
    g.add(a1);
    var a2 = V.floorArrow('会场', 2.4, 1.2);
    a2.position.set(-6.9, 0, 4.2);
    a2.rotation.y = Math.PI;
    g.add(a2);
    var a3 = V.floorArrow('侧门', 2.0, 1.0);
    a3.position.set(10.9, 0, -4.2);
    a3.rotation.y = -Math.PI / 2;
    g.add(a3);

    /* ---------------- 点击说明 ---------------- */
    var INFO = {
      stage: {
        title: '舞台与背景板',
        tag: '环境布置 · 会标',
        rows: [
          ['舞台', '14m × 4m，台高 0.5m，浅木色'],
          ['背景板', '8m × 3.4m，宣白底，麦金细边框'],
          ['会标', '正题宋体／副题黑体，右下角会徽与主办单位'],
          ['台上', '不设领导座位、不设长条桌，只设发言台'],
          ['灯位', '报告区 500 lux，前台面光柔和不打脸']
        ],
        note: '“把坐和讲分开”：致辞与报告都站在发言台，领导与专家在台下第一排就座。台上不撤桌、不换场，开幕式与学术报告在同一空间连续进行。'
      },
      lectern: {
        title: '发言台',
        tag: '舞台',
        rows: [
          ['规格', '0.75m × 0.55m × 1.15m'],
          ['台面', '一只发言台，配鹅颈麦与议程夹'],
          ['位置', '舞台中线偏前，正对背景板'],
          ['使用', '开幕式致辞、主旨报告、主持报幕']
        ],
        note: '发言台正面留白，便于后期叠加会徽或会议标识；不设 LED 炫屏、不设花饰，保证镜头里只有一个人与一块背景板。'
      },
      guest: {
        title: '贵宾席 · 9 座',
        tag: '主席台与座区',
        rows: [
          ['座位', '9 张单人沙发 + 茶几，间距约 1m'],
          ['排序', '1 号居中，2 号左手、3 号右手，交错向两侧展开'],
          ['配置', '茶几、文件夹板、茶水、藕粉席卡'],
          ['8／9 号', '特邀学术（实践）席，按学术身份书写，不冠行政级别'],
          ['主持席', '第一排右端外侧，不占贵宾席编号']
        ],
        note: '左右以就座者面向舞台为准。因台下朝向与主席台相反，图纸上的左右与主席台式排法恰好对调。领导致辞结束后沿台前通道由右侧门离场，不经过舞台。'
      },
      scholar: {
        title: '学者席 · 2 排',
        tag: '座区划分',
        rows: [
          ['排数', '2 排长条桌，禾青落地桌布'],
          ['座位', '每排 18 座，共 36 座'],
          ['桌面', '桌牌背签、论文资料、饮用水'],
          ['通道', '中央通道 1m，两侧通道 ≥1.2m']
        ],
        note: '长条桌便于放置论文、笔记本与桌牌；禾青桌布落地，在镜头中形成一道连续横线，与宣白墙面、浅色座椅形成层次。'
      },
      audience: {
        title: '听众席 · 6 排',
        tag: '座区划分',
        rows: [
          ['排数', '6 排，仅设座椅'],
          ['座位', '每排 18 座，共 108 座'],
          ['对象', '学生代表、媒体与一般代表'],
          ['应急', '超员时后场加座 30 把，开放二层观察区']
        ],
        note: '后区不设桌，保证疏散宽度与摄影机位；座椅浅色软包，与贵宾席沙发区分但保持同一色系，整体不出现大面积深色。'
      },
      signin: {
        title: '签到区 · 三通道',
        tag: '设备物品与指示标牌',
        rows: [
          ['通道', '嘉宾通道 / 代表通道 / 媒体·工作人员'],
          ['配置', '6 名签到员、2 台扫码设备、1 台备用打印机'],
          ['发放', '证件、资料袋、日程册、餐券'],
          ['数据', '每小时汇总到场人数，调整午餐与资料数量']
        ],
        note: '签到不只是发证件，还是后续所有后勤数字的源头。证件按三色分级：嘉宾麦金带、代表禾青带、工作人员墨灰带。'
      },
      tea: {
        title: '茶歇区',
        tag: '现场服务',
        rows: [
          ['位置', '会场后区与 M 层走廊'],
          ['形式', '长条茶歇台，不设造型台'],
          ['供应', '饮品、水果、点心，撤场时间写入流程'],
          ['桌布', '宣白桌布 + 禾青细桌旗']
        ],
        note: '茶歇不摆花艺造型、不使用高饱和装饰；会后与换场时段由会务组统一撤台，避免影响下一环节。'
      },
      door: {
        title: '侧门 · 领导离场',
        tag: '动线',
        rows: [
          ['位置', '会场右侧、贵宾席后方'],
          ['用途', '领导致辞后离场、茶歇与巡展'],
          ['动线', '沿台前通道向右，不经过舞台'],
          ['陪送', '校长陪送，接待组引导']
        ],
        note: '领导不必从台上走下、全场注视；镜头里舞台始终只有报告人，避免学术会议拍成政务会。'
      },
      entrance: {
        title: '主入口 · 济南厅',
        tag: '动线起点',
        rows: [
          ['前厅', '签到、资料发放、茶歇、媒体采访'],
          ['入口', '双开大门，正对会场中轴'],
          ['分流', '嘉宾 / 代表 / 媒体三通道'],
          ['提示', '18 日 08:00 开始签到，08:50 入场完毕']
        ],
        note: '入场动线从入口经签到区进入座区，避免与贵宾席、舞台通道交叉；散场时按排依次放行。'
      },
      host: {
        title: '主持席',
        tag: '座区',
        rows: [
          ['位置', '第一排右端外侧'],
          ['编号', '不占贵宾席编号'],
          ['人员', '承办学院院长（组委会秘书长）'],
          ['用法', '开场与宣布事项时使用发言台，其余环节在座位侧起身报幕']
        ],
        note: '主持席不往复上下台，减少走动对镜头与流程的干扰。'
      }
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

    zone(0, 1.5, -11.5, 14, 3.0, 2.4, INFO.stage);
    zone(0, 1.1, -9.05, 1.2, 2.2, 0.9, INFO.lectern);
    zone(0, 0.8, -6.4, 11.4, 1.6, 1.4, INFO.guest);
    zone(6.75, 0.8, -6.4, 1.9, 1.6, 1.2, INFO.host);
    zone(0, 0.75, -4.4, 12.0, 1.5, 2.4, INFO.scholar);
    zone(0, 0.6, 0.3, 12.0, 1.2, 5.6, INFO.audience);
    zone(0, 0.8, 8.1, 7.6, 1.6, 2.2, INFO.signin);
    zone(-8.3, 0.8, 7.6, 1.4, 1.6, 4.6, INFO.tea);
    zone(11.4, 1.2, -4.2, 1.2, 2.4, 2.0, INFO.door);
    zone(0, 1.6, 11.9, 8.0, 3.2, 1.4, INFO.entrance);

    lab('舞台 · 背景板', '8m × 3.4m', -8.0, 2.9, -10.9, 2.9, INFO.stage);
    lab('发言台', '台上不设领导座位', 3.6, 1.7, -8.45, 2.1, INFO.lectern);
    lab('贵宾席 · 9 座', '沙发＋茶几，1 号居中', -9.4, 2.45, -6.4, 2.8, INFO.guest);
    lab('主持席', '不编号', 8.6, 1.7, -6.3, 1.7, INFO.host);
    lab('学者席 · 2 排', '长条桌＋禾青桌布', -10.2, 1.6, -4.2, 2.8, INFO.scholar);
    lab('听众席 · 6 排', '仅座椅，108 座', -10.4, 2.0, 0.8, 2.8, INFO.audience);
    lab('签到区 · 三通道', '嘉宾 / 代表 / 媒体', -7.6, 2.1, 8.1, 2.9, INFO.signin);
    lab('茶歇区', '不设造型台', -9.4, 2.1, 5.2, 2.2, INFO.tea);
    lab('侧门 · 领导离场', '沿台前通道', 10.1, 2.25, -4.2, 2.6, INFO.door);

    var summary = {
      title: '主会场 · 济南厅',
      tag: '布置概览',
      rows: [
        ['面积', '600㎡（24m × 25m 示意）'],
        ['格局', '剧院形 / 上下相对式'],
        ['座位', '153 席：贵宾 9 ＋ 学者 36 ＋ 听众 108'],
        ['台口', '背景板 8m × 3.4m，发言台 1 只'],
        ['基调', '简朴典雅：报告区亮、观众区柔、无彩色氛围灯']
      ],
      note: '按《会场布置方案》四层次搭建：座位格局、环境布置、主席台与座区、设备物品与指示标牌。模型为示意比例，实际以场馆最终确认图为准。'
    };

    var presets = [
      { name: '鸟瞰全景', pos: [0, 17.8, 18.8], target: [0, 0.6, -2.6] },
      { name: '舞台正视', pos: [0, 4.3, 4.6], target: [0, 2.0, -9.8] },
      { name: '贵宾席', pos: [7.4, 3.1, -8.3], target: [-1.6, 0.95, -6.2] },
      { name: '观众席', pos: [0, 2.55, 11.2], target: [0, 1.5, -8.0] },
      { name: '后区动线', pos: [0, 9.5, 17.5], target: [0, 0.5, 6.8] }
    ];

    var tour = [
      {
        preset: 0,
        title: '济南厅：600㎡ 的剧院形主会场',
        desc: '主会场采用上下相对式：舞台在前，贵宾席、学者席、听众席依次向后展开，共 153 席。全场只保留会标、导视、展位门头三类标识。'
      },
      {
        preset: 1,
        title: '把“坐”和“讲”分开',
        desc: '台上不设领导座位，只设 8m × 3.4m 背景板与一只发言台。致辞与报告都站着讲，台面从头到尾不撤桌、不换场。'
      },
      {
        preset: 2,
        title: '台下第一排：9 座贵宾沙发席',
        desc: '1 号居中，2 号左手、3 号右手交错展开；沙发配茶几、文件夹板与藕粉席卡。主持席在第一排右端外侧，不占编号。'
      },
      {
        preset: 3,
        title: '学者席与听众席：把座区拉开层次',
        desc: '第二排起为 2 排学者长条桌，铺禾青落地桌布；后区 6 排仅设座椅。中央通道 1m，两侧通道不小于 1.2m，镜头里形成由深到浅的横向层次。'
      },
      {
        preset: 4,
        title: '后区：签到、茶歇与离场动线',
        desc: '入口设三条签到通道，茶歇置于后区左侧，不设造型台；领导致辞后沿台前通道由右侧门离场，不经过舞台。'
      }
    ];

    return {
      id: 'main',
      title: '主会场 · 济南厅',
      sub: '山东国际会展中心 · 600㎡ · 剧院形 · 153 席',
      scene: root,
      labels: labels,
      hotspots: hotspots,
      presets: presets,
      tour: tour,
      summary: summary
    };
  };
})();