/* 深州长江中学像素校园 - 共享地图数据（前端绘制 + Node 服务端碰撞校验共用）
   坐标系：世界像素，北上南下。WORLD.w x WORLD.h */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CampusMap = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var WORLD = { w: 2200, h: 3000 };
  var SPAWN = { x: 1100, y: 2840 };
  // 留言墙（大门西侧），玩家中心距墙中心 <= radius 才可留言（服务端校验）
  var WALL = { x: 820, y: 2800, w: 200, h: 64, radius: 170 };
  WALL.cx = WALL.x + WALL.w / 2; WALL.cy = WALL.y + WALL.h / 2;

  // 建筑：x,y,w,h 为占地；floors 决定立面窗排数；roof/facade 颜色；label 标注
  var BUILDINGS = [
    // 北侧老师宿舍（蓝顶，操场北）
    { id:'teacher-north', label:'老师宿舍', x:520, y:64, w:1060, h:104, floors:3, roof:'#3f5f9e', facade:'#f3e6cf' },
    // 操场西侧器材室（更衣室在器材室里面）
    { id:'changing', label:'器材室·更衣室', x:66, y:430, w:92, h:280, floors:1, roof:'#7a8aa0', facade:'#efe3cb' },
    // 操场南连通长楼：西段教学楼 + 东段宿舍楼（无缝隙，两个标注）
    { id:'teach-dorm-link', label:'', x:180, y:918, w:1070, h:142, floors:4, roof:'#b85c43', facade:'#f6ead2',
      labels:[{text:'教学楼', fx:0.24},{text:'宿舍楼', fx:0.74}] },
    // 中部东段老师宿舍
    { id:'teacher-mid', label:'老师宿舍', x:1450, y:918, w:600, h:122, floors:3, roof:'#3f5f9e', facade:'#f0d9a0' },
    // 南区西北：食堂（红顶）+ 超市
    { id:'canteen', label:'食堂', x:180, y:1360, w:470, h:400, floors:2, roof:'#c0452f', facade:'#f7e8d4' },
    { id:'market', label:'超市', x:700, y:1288, w:290, h:132, floors:1, roof:'#1f8a80', facade:'#f3e6cf' },
    // 西墙长条厕所 + 西南医务室
    { id:'wc-west', label:'厕所', x:66, y:1500, w:62, h:460, floors:1, roof:'#8b97a5', facade:'#eef0ea' },
    { id:'clinic', label:'医务室', x:130, y:2620, w:210, h:150, floors:1, roof:'#5b8c5a', facade:'#f3e6cf' },
    // 东侧两栋学生宿舍：5层，长度630 > 老师宿舍600
    { id:'dorm-a', label:'宿舍楼', x:1400, y:1330, w:630, h:176, floors:5, roof:'#66788f', facade:'#f6ead2' },
    { id:'dorm-b', label:'宿舍楼', x:1400, y:1590, w:630, h:176, floors:5, roof:'#66788f', facade:'#f6ead2' },
    // 两栋宿舍西侧南北向藏书室
    { id:'library', label:'藏书室', x:1306, y:1330, w:76, h:436, floors:2, roof:'#8a6b4a', facade:'#efe3cb', vertical:true },
    // 东墙长条厕所
    { id:'wc-east', label:'厕所', x:2072, y:1860, w:62, h:440, floors:1, roof:'#8b97a5', facade:'#eef0ea' },
    // 主楼西南 / 东南教学楼 + 东南角书店
    { id:'teach-sw', label:'教学楼', x:190, y:2290, w:380, h:190, floors:4, roof:'#b85c43', facade:'#f6ead2' },
    { id:'teach-se', label:'教学楼', x:1630, y:2290, w:400, h:190, floors:4, roof:'#b85c43', facade:'#f6ead2' },
    { id:'bookstore', label:'书店', x:1940, y:2600, w:180, h:160, floors:1, roof:'#c98a2d', facade:'#f3e6cf' },
    // 主楼（特殊绘制，见 game.js drawMainBuilding）
    { id:'main', label:'主楼', x:650, y:2030, w:900, h:240, floors:4, roof:'#d96a35', facade:'#fdf3dd', special:'main' },
    // 红字石墙 + 升旗台
    { id:'stone', label:'', x:850, y:2316, w:500, h:78, floors:0, special:'stone' },
    { id:'flagstage', label:'', x:1010, y:2418, w:180, h:92, floors:0, special:'flagstage' },
    // 门卫房（大门右侧红瓦顶）
    { id:'guard', label:'门卫室', x:1240, y:2846, w:190, h:110, floors:1, roof:'#a8432f', facade:'#f7ecd8' },
    // 留言墙本体（碰撞）
    { id:'wall', label:'留言墙', x:WALL.x, y:WALL.y, w:WALL.w, h:WALL.h, floors:0, special:'wall' }
  ];

  // 陶行知雕像：超市东南草坪，cx 为中心，baseY 为基座底边；基座占地即碰撞
  var STATUE = { cx:950, baseY:1706, w:104, h:44 };
  STATUE.x = STATUE.cx - STATUE.w / 2; STATUE.y = STATUE.baseY - STATUE.h;

  var TRACK = { cx:1020, cy:540, rx:800, ry:330 };       // 操场椭圆
  var COURTS = { x:1760, y:300, w:380, h:500 };           // 东侧篮球场区

  /* ---------- 互动运动区 ----------
     乒乓球桌：中部老师宿舍（teacher-mid）北侧空地，12 张浅灰石质球台两排；
     桌区与宿舍之间有一条与宿舍等长的绿化带（x1450-2050），留两条小路缺口，
     东西两侧也可进出。篮球场按绘制的 3 块划分；羽毛球在操场草坪中央。 */
  var TT_TABLES = [];
  (function () {
    var cols = [1528, 1634, 1740, 1846, 1952, 2058], rows = [824, 858];
    rows.forEach(function (cy, r) {
      cols.forEach(function (cx, c) {
        TT_TABLES.push({ id: 'tt-' + (r * 6 + c + 1), kind: 'tt',
          x: cx - 36, y: cy - 15, w: 72, h: 30, cx: cx, cy: cy });
      });
    });
  })();
  // 绿化带（灌木绿篱）：碰撞分段，缺口 x1680-1724、x1880-1924 为小路
  var GREENBELT = { x: 1450, y: 888, w: 600, h: 28,
    segments: [ { x:1450, y:888, w:230, h:28 },
                { x:1724, y:888, w:156, h:28 },
                { x:1924, y:888, w:126, h:28 } ] };
  var BASKETBALL = [];
  for (var bi = 0; bi < 3; bi++) {
    var by = COURTS.y + bi * (COURTS.h / 3);
    BASKETBALL.push({ id: 'bb-' + (bi + 1), kind: 'bb',
      x: COURTS.x, y: by, w: COURTS.w, h: COURTS.h / 3,
      cx: COURTS.x + COURTS.w / 2, cy: by + COURTS.h / 6 - 4,
      hoops: [ { x: COURTS.x + 44, y: by + COURTS.h / 6 - 4 },
               { x: COURTS.x + COURTS.w - 44, y: by + COURTS.h / 6 - 4 } ] });
  }
  var BADMINTON = { id: 'bd-1', kind: 'bd', cx: TRACK.cx, cy: TRACK.cy,
    x: TRACK.cx - 260, y: TRACK.cy - 150, w: 520, h: 300 };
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
    { x:1078, y:2928, w:44, h:56 }, // 门柱
    { x:STATUE.x, y:STATUE.y, w:STATUE.w, h:STATUE.h } // 陶行知雕像基座
  ].concat(TT_TABLES.map(function (t) { return { x:t.x, y:t.y, w:t.w, h:t.h }; }))
   .concat(GREENBELT.segments);

  function colliders() {
    return BUILDINGS.map(function (b) { return { x:b.x, y:b.y, w:b.w, h:b.h }; })
      .concat(EXTRA_COLLIDERS);
  }
  // 圆（玩家）与矩形碰撞，r 为玩家半径
  function hits(x, y, r) {
    if (x < 56 + r || x > WORLD.w - 56 - r || y < 56 + r) return true;
    if (y > WORLD.h - 24 - r) return true; // 南墙/大门一线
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
  return { WORLD:WORLD, SPAWN:SPAWN, WALL:WALL, BUILDINGS:BUILDINGS, STATUE:STATUE,
           TRACK:TRACK, COURTS:COURTS, TT_TABLES:TT_TABLES, GREENBELT:GREENBELT,
           BASKETBALL:BASKETBALL, BADMINTON:BADMINTON, ZONES:ZONES,
           zoneById:zoneById, nearZone:nearZone, zoneSpot:zoneSpot,
           colliders:colliders, hits:hits };
});
