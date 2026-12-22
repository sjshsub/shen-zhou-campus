/* 深州长江中学像素校园 - 共享地图数据（前端绘制 + Node 服务端碰撞校验共用）
   坐标系：世界像素，北上南下。WORLD.w x WORLD.h
   地图放大（2026-12-22 用户要求楼间距大些）：建筑/设施的中心位置按
   SCALE=1.45 等比拉开，建筑占地只放大 BUILD_SCALE=1.08，人物、球桌、
   雕像等保持原大小 —— 于是道路、草坪、楼间距明显变宽敞。
   下面建筑表里写的是放大前的设计中心坐标 (cx,cy) 与原占地 (w,h)，
   运行时统一变换成实际坐标 (x,y,w,h)，相对布局与放大前完全一致。 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CampusMap = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var SCALE = 1.45;        // 位置坐标缩放（世界 2200x3000 -> 3190x4350）
  var BUILD_SCALE = 1.08;  // 建筑占地缩放（只略放大，间距靠位置拉开）
  function px(v) { return Math.round(v * SCALE); }
  var WORLD = { w: px(2200), h: px(3000) };          // 3190 x 4350
  var SPAWN = { x: px(1100), y: px(2840) };          // 大门内出生点
  // 留言墙（大门西侧），玩家中心距墙中心 <= radius 才可留言（服务端校验）
  var WALL = { w: 220, h: 70, radius: 210 };
  WALL.cx = px(920); WALL.cy = px(2832);
  WALL.x = WALL.cx - WALL.w / 2; WALL.y = WALL.cy - WALL.h / 2;

  // 建筑：cx,cy 为放大前设计中心，w,h 为原占地；变换后得到实际 x,y,w,h
  function building(o) {
    var w = Math.round(o.w * BUILD_SCALE), h = Math.round(o.h * BUILD_SCALE);
    o.x = Math.round(o.cx * SCALE - w / 2);
    o.y = Math.round(o.cy * SCALE - h / 2);
    o.w = w; o.h = h; delete o.cx; delete o.cy;
    return o;
  }
  var BUILDINGS = [
    // 北侧老师宿舍（蓝顶，操场北）
    building({ id:'teacher-north', label:'老师宿舍', cx:1050, cy:116, w:1060, h:104, floors:3, roof:'#3f5f9e', facade:'#f3e6cf' }),
    // 操场西侧器材室（更衣室在器材室里面）
    building({ id:'changing', label:'器材室·更衣室', cx:112, cy:570, w:92, h:280, floors:1, roof:'#7a8aa0', facade:'#efe3cb' }),
    // 操场南连通长楼：西段教学楼 + 东段宿舍楼（无缝隙，两个标注）
    building({ id:'teach-dorm-link', label:'', cx:715, cy:989, w:1070, h:142, floors:4, roof:'#b85c43', facade:'#f6ead2',
      labels:[{text:'教学楼', fx:0.24},{text:'宿舍楼', fx:0.74}] }),
    // 中部东段老师宿舍
    building({ id:'teacher-mid', label:'老师宿舍', cx:1750, cy:979, w:600, h:122, floors:3, roof:'#3f5f9e', facade:'#f0d9a0' }),
    // 南区西北：食堂（红顶）+ 超市
    building({ id:'canteen', label:'食堂', cx:415, cy:1560, w:470, h:400, floors:2, roof:'#c0452f', facade:'#f7e8d4' }),
    building({ id:'market', label:'超市', cx:845, cy:1354, w:290, h:132, floors:1, roof:'#1f8a80', facade:'#f3e6cf' }),
    // 西墙长条厕所 + 西南医务室
    building({ id:'wc-west', label:'厕所', cx:97, cy:1730, w:62, h:460, floors:1, roof:'#8b97a5', facade:'#eef0ea' }),
    building({ id:'clinic', label:'医务室', cx:235, cy:2695, w:210, h:150, floors:1, roof:'#5b8c5a', facade:'#f3e6cf' }),
    // 东侧两栋学生宿舍：5层，长度仍大于老师宿舍
    building({ id:'dorm-a', label:'宿舍楼', cx:1715, cy:1418, w:630, h:176, floors:5, roof:'#66788f', facade:'#f6ead2' }),
    building({ id:'dorm-b', label:'宿舍楼', cx:1715, cy:1678, w:630, h:176, floors:5, roof:'#66788f', facade:'#f6ead2' }),
    // 两栋宿舍西侧南北向藏书室
    building({ id:'library', label:'藏书室', cx:1344, cy:1551, w:76, h:436, floors:2, roof:'#8a6b4a', facade:'#efe3cb', vertical:true }),
    // 东墙长条厕所
    building({ id:'wc-east', label:'厕所', cx:2103, cy:2080, w:62, h:440, floors:1, roof:'#8b97a5', facade:'#eef0ea' }),
    // 主楼西南 / 东南教学楼 + 东南角书店
    building({ id:'teach-sw', label:'教学楼', cx:380, cy:2385, w:380, h:190, floors:4, roof:'#b85c43', facade:'#f6ead2' }),
    building({ id:'teach-se', label:'教学楼', cx:1830, cy:2385, w:400, h:190, floors:4, roof:'#b85c43', facade:'#f6ead2' }),
    building({ id:'bookstore', label:'书店', cx:2030, cy:2680, w:180, h:160, floors:1, roof:'#c98a2d', facade:'#f3e6cf' }),
    // 主楼（特殊绘制，见 game.js drawMainBuilding）
    building({ id:'main', label:'主楼', cx:1100, cy:2150, w:900, h:240, floors:4, roof:'#d96a35', facade:'#fdf3dd', special:'main' }),
    // 红字石墙 + 升旗台
    building({ id:'stone', label:'', cx:1100, cy:2355, w:500, h:78, floors:0, special:'stone' }),
    building({ id:'flagstage', label:'', cx:1100, cy:2464, w:180, h:92, floors:0, special:'flagstage' }),
    // 门卫房（大门右侧红瓦顶）
    building({ id:'guard', label:'门卫室', cx:1335, cy:2901, w:190, h:110, floors:1, roof:'#a8432f', facade:'#f7ecd8' }),
    // 留言墙本体（碰撞）
    { id:'wall', label:'留言墙', x:WALL.x, y:WALL.y, w:WALL.w, h:WALL.h, floors:0, special:'wall' }
  ];

  // 陶行知雕像：超市东南草坪，cx 为中心，baseY 为基座底边；基座占地即碰撞（大小不变）
  var STATUE = { cx: px(950), baseY: px(1706), w: 104, h: 44 };
  STATUE.x = STATUE.cx - STATUE.w / 2; STATUE.y = STATUE.baseY - STATUE.h;

  // 操场椭圆：中心按 SCALE 拉开，半径放大 1.25 倍（跑道更宽敞）
  var TRACK = { cx: px(1020), cy: px(540), rx: 1000, ry: 413 };
  // 东侧篮球场区：位置按 SCALE，场地宽 x1.2、高 x1.3
  var COURTS = { x: px(1760), y: px(300), w: 456, h: 650 };

  /* ---------- 互动运动区 ----------
     乒乓球桌：中部老师宿舍（teacher-mid）北侧空地，12 张浅灰石质球台两排，
     桌心按 SCALE 拉开（桌体大小不变，桌间距变大）；
     桌区与宿舍之间有一条与宿舍等长的绿化带，留两条小路缺口，
     东西两侧也可进出。篮球场按绘制的 3 块划分；羽毛球在操场草坪中央。 */
  var TT_TABLES = [];
  (function () {
    var cols = [1528, 1634, 1740, 1846, 1952, 2058].map(px),
        rows = [824, 858].map(px);
    rows.forEach(function (cy, r) {
      cols.forEach(function (cx, c) {
        TT_TABLES.push({ id: 'tt-' + (r * 6 + c + 1), kind: 'tt',
          x: cx - 36, y: cy - 15, w: 72, h: 30, cx: cx, cy: cy });
      });
    });
  })();
  // 绿化带（灌木绿篱）：与老师宿舍等长对齐，碰撞分段，缺口为小路
  var teacherMid = BUILDINGS.filter(function (b) { return b.id === 'teacher-mid'; })[0];
  var GREENBELT = { x: teacherMid.x, y: px(886), w: teacherMid.w, h: 28, segments: [] }; // 厚度不变，南侧留41px通道
  (function () {
    var gaps = [[px(1680), px(1724)], [px(1880), px(1924)]]; // 小路缺口（放大前坐标变换）
    var start = GREENBELT.x, end = GREENBELT.x + GREENBELT.w;
    gaps.forEach(function (gp) {
      GREENBELT.segments.push({ x: start, y: GREENBELT.y, w: gp[0] - start, h: GREENBELT.h });
      start = gp[1];
    });
    GREENBELT.segments.push({ x: start, y: GREENBELT.y, w: end - start, h: GREENBELT.h });
  })();
  var BASKETBALL = [];
  for (var bi = 0; bi < 3; bi++) {
    var by = COURTS.y + bi * (COURTS.h / 3);
    BASKETBALL.push({ id: 'bb-' + (bi + 1), kind: 'bb',
      x: COURTS.x, y: by, w: COURTS.w, h: COURTS.h / 3,
      cx: COURTS.x + COURTS.w / 2, cy: by + COURTS.h / 6 - 4,
      hoops: [ { x: COURTS.x + 52, y: by + COURTS.h / 6 - 4 },
               { x: COURTS.x + COURTS.w - 52, y: by + COURTS.h / 6 - 4 } ] });
  }
  var BADMINTON = { id: 'bd-1', kind: 'bd', cx: TRACK.cx, cy: TRACK.cy,
    x: TRACK.cx - 300, y: TRACK.cy - 170, w: 600, h: 340 };
  var ZONES = TT_TABLES.concat(BASKETBALL, [BADMINTON]);
  function zoneById(id) {
    for (var i = 0; i < ZONES.length; i++) if (ZONES[i].id === id) return ZONES[i];
    return null;
  }
  // 玩家是否在某活动区的可加入范围内（服务端校验与前端按钮共用）
  function nearZone(z, x, y) {
    if (!z) return false;
    if (z.kind === 'tt') return Math.hypot(x - z.cx, y - z.cy) <= 135;
    if (z.kind === 'bb') return x >= z.x - 6 && x <= z.x + z.w + 6 &&
                                y >= z.y - 6 && y <= z.y + z.h + 6;
    return x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h; // bd 草坪区
  }
  // 活动站位（加入时服务端落点 / 等待站位）：slot 0 左端、1 右端
  function zoneSpot(z, slot) {
    if (z.kind === 'tt') return { x: z.cx + (slot === 0 ? -54 : 54), y: z.cy + 8 };
    if (z.kind === 'bd') return { x: z.cx + (slot === 0 ? -150 : 150), y: z.cy };
    return { x: z.cx + ((slot % 5) - 2) * 56, y: z.cy + (slot < 5 ? -34 : 40) };
  }

  // 大门石柱 + 雕像基座 + 乒乓球台 + 绿化带碰撞（小矩形，玩家可绕行）
  var EXTRA_COLLIDERS = [
    { x: px(1100) - 22, y: px(2956) - 28, w: 44, h: 56 }, // 门柱
    { x: STATUE.x, y: STATUE.y, w: STATUE.w, h: STATUE.h } // 陶行知雕像基座
  ].concat(TT_TABLES.map(function (t) { return { x:t.x, y:t.y, w:t.w, h:t.h }; }))
   .concat(GREENBELT.segments);

  function colliders() {
    return BUILDINGS.map(function (b) { return { x:b.x, y:b.y, w:b.w, h:b.h }; })
      .concat(EXTRA_COLLIDERS);
  }
  // 圆（玩家）与矩形碰撞，r 为玩家半径；围墙内缩随 SCALE 放大
  var INSET = px(56); // 81
  function hits(x, y, r) {
    if (x < INSET + r || x > WORLD.w - INSET - r || y < INSET + r) return true;
    if (y > WORLD.h - px(24) - r) return true; // 南墙/大门一线
    var cs = colliders();
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i];
      var nx = Math.max(c.x, Math.min(x, c.x + c.w));
      var ny = Math.max(c.y, Math.min(y, c.y + c.h));
      var dx = x - nx, dy = y - ny;
      if (dx * dx + dy * dy < r * r) return true;
    }
    return false;
  }
  return { SCALE:SCALE, WORLD:WORLD, SPAWN:SPAWN, WALL:WALL, BUILDINGS:BUILDINGS,
           STATUE:STATUE, TRACK:TRACK, COURTS:COURTS, TT_TABLES:TT_TABLES,
           GREENBELT:GREENBELT, BASKETBALL:BASKETBALL, BADMINTON:BADMINTON,
           ZONES:ZONES, zoneById:zoneById, nearZone:nearZone, zoneSpot:zoneSpot,
           colliders:colliders, hits:hits };
});
