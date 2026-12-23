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

  // 作者 NPC「谢承1」：大门内、留言墙东北侧迎客（不挡出生点/中轴大道），
  // 欢迎气泡按时间确定性轮播（所有人看到同一句），打招呼由服务端广播回应
  var AUTHOR_NPC = { name:'谢承1', x:px(1032), y:px(2785), radius:175,
    lines:['欢迎来到深州长江中学！👋','我是谢承1，这个校园的作者 ⭐',
           '抖音 Xcheng1312，关注一下呗','去留言墙留个言吧，就在旁边',
           '教学楼、食堂、宿舍都能进去逛逛','操场能打球，电话墙能打电话哦'],
    replies:['你好呀！欢迎回学校 🏫','嘿嘿，被你发现啦 ⭐','玩得开心！记得去留言墙打卡',
             '抖音 Xcheng1312 等你哦','有啥想加的，去留言墙告诉我','长江中学，崇德笃学！'] };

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
    // 栅栏带外的厕所（卫星图红顶小楼，用户要求把栏杆往里推、厕所放出来）：
    // 长楼宿舍楼南边、北道栅栏北边 (实际 x900-1280, y1553-1644)，
    // 男女入口朝南开在厕所与北道栅栏之间的走廊一侧；门位避开长楼门 (x736/1314)
    building({ id:'wc-mid', label:'厕所', cx:752, cy:1107, w:352, h:84, floors:1, roof:'#b84a38', facade:'#eef0ea' }),
    // 食堂南边：洗澡间·水房（卫星图：食堂与西南教学楼之间，西邻厕所）
    building({ id:'bathhouse', label:'洗澡间·水房', cx:415, cy:1955, w:430, h:125, floors:1, roof:'#3d8fa8', facade:'#eef4f2' }),
    // 西墙长条厕所
    building({ id:'wc-west', label:'厕所', cx:97, cy:1730, w:62, h:460, floors:1, roof:'#8b97a5', facade:'#eef0ea' }),
    // 医务室旧址：藏书室西北侧草坪小楼（用户站位，藏书室北端以西、宿舍楼以西）
    building({ id:'clinic', label:'医务室旧址', cx:1245, cy:1300, w:140, h:120, floors:1, roof:'#5b8c5a', facade:'#f3e6cf' }),
    // 东侧两栋学生宿舍：5层，长度仍大于老师宿舍
    building({ id:'dorm-a', label:'宿舍楼', cx:1715, cy:1418, w:630, h:176, floors:5, roof:'#66788f', facade:'#f6ead2' }),
    building({ id:'dorm-b', label:'宿舍楼', cx:1715, cy:1678, w:630, h:176, floors:5, roof:'#66788f', facade:'#f6ead2' }),
    // 两栋宿舍西侧南北向藏书室
    building({ id:'library', label:'藏书室', cx:1344, cy:1551, w:76, h:436, floors:2, roof:'#8a6b4a', facade:'#efe3cb', vertical:true }),
    // 东墙长条厕所
    building({ id:'wc-east', label:'厕所', cx:2103, cy:2080, w:62, h:440, floors:1, roof:'#8b97a5', facade:'#eef0ea' }),
    // 主楼西南 / 东南教学楼 + 东南角书店
    building({ id:'teach-sw', label:'教学楼', cx:380, cy:2385, w:380, h:190, floors:4, roof:'#b85c43', facade:'#f6ead2' }),
    // 西南角西墙长条厕所（用户白框位置）：西电话墙（y3302-3602）南边
    // 贴西墙，实际 x107-174、y3680-4177，与电话墙留78px通道、南端
    // 距南墙一线留空，男女入口朝东开在校园一侧（见 ENTRANCES）
    building({ id:'wc-sw', label:'厕所', cx:97, cy:2709, w:62, h:460, floors:1, roof:'#8b97a5', facade:'#eef0ea' }),
    building({ id:'teach-se', label:'教学楼', cx:1830, cy:2385, w:400, h:190, floors:4, roof:'#b85c43', facade:'#f6ead2' }),
    building({ id:'bookstore', label:'书店', cx:2030, cy:2680, w:180, h:160, floors:1, roof:'#c98a2d', facade:'#f3e6cf' }),
    // 主楼（特殊绘制，见 game.js drawMainBuilding）
    building({ id:'main', label:'主楼', cx:1100, cy:2150, w:900, h:240, floors:4, roof:'#d96a35', facade:'#fdf3dd', special:'main' }),
    // 红字石墙 + 升旗台
    building({ id:'stone', label:'', cx:1100, cy:2355, w:500, h:78, floors:0, special:'stone' }),
    building({ id:'flagstage', label:'', cx:1100, cy:2464, w:180, h:92, floors:0, special:'flagstage' }),
    // 大门两边保安室（左右各一间红瓦顶，均可进入，室内同 guard 型）
    building({ id:'guard-west', label:'保安室', cx:865, cy:2901, w:190, h:110, floors:1, roof:'#a8432f', facade:'#f7ecd8' }),
    building({ id:'guard', label:'保安室', cx:1335, cy:2901, w:190, h:110, floors:1, roof:'#a8432f', facade:'#f7ecd8' }),
    // 留言墙本体（碰撞）
    { id:'wall', label:'留言墙', x:WALL.x, y:WALL.y, w:WALL.w, h:WALL.h, floors:0, special:'wall' }
  ];

  // 陶行知雕像：超市东南草坪，cx 为中心，baseY 为基座底边；基座占地即碰撞（大小不变）
  var STATUE = { cx: px(950), baseY: px(1706), w: 104, h: 44 };
  STATUE.x = STATUE.cx - STATUE.w / 2; STATUE.y = STATUE.baseY - STATUE.h;

  // 高考倒计时牌：长楼教学楼南边、北道栅栏北侧走廊（用户站位：教学楼门
  // 东南一带，厕所西侧空地）；整体约 0.65 倍缩小，底座 x753-867,y1630-1655，
  // 南侧留34px可绕行、北侧走廊宽敞，不挡教学楼/宿舍楼门；红色圆盘雕塑
  // 造型，cx 中心、baseY 底座底边，底座占地即碰撞；radius 内可点开看大图
  var GAOKAO_SIGN = { cx: 810, baseY: 1655, w: 114, h: 25, radius: 210 };
  GAOKAO_SIGN.x = GAOKAO_SIGN.cx - GAOKAO_SIGN.w / 2;
  GAOKAO_SIGN.y = GAOKAO_SIGN.baseY - GAOKAO_SIGN.h;

  /* 水果窗口 x5（用户红框：超市西边空地、食堂东/北、栅栏南道以南）：
     一排 5 个窗口 x612-1056、y1906-1984，超市西缘1069以西，食堂北缘
     2046以北，南侧留走廊站人。平时只开靠近超市的两个（东边2个，
     openByDefault），其余拉卷帘；下雨天开不开由前端按真实天气+日期
     确定性决定（全员一致）。整排占地即碰撞。 */
  var FRUIT_STALLS = { x:612, y:1906, w:444, h:78, radius:190, stalls:[] };
  for (var fi = 0; fi < 5; fi++) {
    var fx = FRUIT_STALLS.x + fi * 90;
    FRUIT_STALLS.stalls.push({ id:'fruit-' + (fi + 1), n:fi + 1,
      x:fx, y:FRUIT_STALLS.y, w:84, h:FRUIT_STALLS.h,
      cx:fx + 42, cy:FRUIT_STALLS.y + FRUIT_STALLS.h / 2,
      openByDefault: fi >= 3 }); // 靠近超市的两个
  }
  FRUIT_STALLS.cx = FRUIT_STALLS.x + FRUIT_STALLS.w / 2;
  FRUIT_STALLS.cy = FRUIT_STALLS.y + FRUIT_STALLS.h / 2;

  // 操场椭圆：中心按 SCALE 拉开，半径放大 1.25 倍（跑道更宽敞）
  var TRACK = { cx: px(1020), cy: px(540), rx: 1000, ry: 413 };
  /* 操场升旗台（用户站位：足球场南边线与南侧跑道之间、中线正南）：
     台座 x1394-1564、y1000-1048，北距足球场南线 27px，南距跑道面
     (草坪南缘 y1066) 18px，整座不占跑道、跑道通行不受影响；
     台座占地即碰撞，cx 中心、baseY 台座底边 */
  var TRACK_FLAG = { cx: TRACK.cx, baseY: TRACK.cy + 265, w: 170, h: 48 };
  TRACK_FLAG.x = TRACK_FLAG.cx - TRACK_FLAG.w / 2;
  TRACK_FLAG.y = TRACK_FLAG.baseY - TRACK_FLAG.h;
  /* 青春纪念墙（专属怀念打卡地）：主楼前广场东侧，老照片墙 + 毕业季布置 +
     怀旧相框，专门站前面拍照发抖音。cx 中心、baseY 墙基底边，墙基占地即碰撞，
     南侧红毯站位拍照；原版寻宝打卡不受影响。 */
  var MEMORIAL_WALL = { cx: 2050, baseY: 3720, w: 430, h: 34 };
  MEMORIAL_WALL.x = MEMORIAL_WALL.cx - MEMORIAL_WALL.w / 2;
  MEMORIAL_WALL.y = MEMORIAL_WALL.baseY - MEMORIAL_WALL.h;
  // 东侧篮球场区：位置按 SCALE，场地宽 x1.2、高 x1.3
  var COURTS = { x: px(1760), y: px(300), w: 456, h: 650 };

  /* ---------- 互动运动区 ----------
     乒乓球桌：中部老师宿舍（teacher-mid）北侧空地，12 张浅灰石质球台
     全部竖着放（长边南北向、球网东西向），一排并列，玩家站南北两端；
     桌区与宿舍之间有一条与宿舍等长的绿化带，留两条小路缺口，
     东西两侧也可进出。篮球场按绘制的 3 块划分；羽毛球两块在操场东侧弯道内侧红区
     （足球场东端、篮球场西边、乒乓球台区北边）上下排布，每场独立。 */
  var TT_TABLES = [];
  (function () {
    // 实际坐标：桌心 x2216 起每 70px 一张（桌宽30、桌间留40px通道），
    // cy=1195，桌体 y1159-1231，南北站位 y1141/1249，不压篮球场与绿化带
    for (var i = 0; i < 12; i++) {
      var cx = 2216 + i * 70, cy = 1195;
      TT_TABLES.push({ id: 'tt-' + (i + 1), kind: 'tt',
        x: cx - 15, y: cy - 36, w: 30, h: 72, cx: cx, cy: cy });
    }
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
  // 羽毛球场 x2：东弯道内侧红区及相邻空地（不压篮球场/乒乓球台，东距篮球场77px）
  var BADMINTON = [610, 880].map(function (cy, i) {
    return { id: 'bd-' + (i + 1), kind: 'bd', cx: 2310, cy: cy,
             x: 2310 - 160, y: cy - 95, w: 320, h: 190 };
  });
  var ZONES = TT_TABLES.concat(BASKETBALL, BADMINTON);
  function zoneById(id) {
    for (var i = 0; i < ZONES.length; i++) if (ZONES[i].id === id) return ZONES[i];
    return null;
  }
  // 玩家是否在某活动区的可加入范围内（服务端校验与前端按钮共用）
  function nearZone(z, x, y) {
    if (!z) return false;
    if (z.kind === 'tt') return Math.hypot(x - z.cx, y - z.cy) <= 200; // 竖桌：南北两端及绿化带南侧都算靠近
    if (z.kind === 'bb') return x >= z.x - 6 && x <= z.x + z.w + 6 &&
                                y >= z.y - 6 && y <= z.y + z.h + 6;
    return x >= z.x - 36 && x <= z.x + z.w + 36 &&
           y >= z.y - 36 && y <= z.y + z.h + 36; // bd 羽毛球场（含场边）
  }
  // 活动站位（加入时服务端落点 / 等待站位）：乒乓球 slot 0 北端、1 南端；羽毛球左/右端
  function zoneSpot(z, slot) {
    if (z.kind === 'tt') return { x: z.cx, y: z.cy + (slot === 0 ? -54 : 54) };
    if (z.kind === 'bd') return { x: z.cx + (slot === 0 ? -115 : 115), y: z.cy };
    return { x: z.cx + ((slot % 5) - 2) * 56, y: z.cy + (slot < 5 ? -34 : 40) };
  }

  /* 铁栅栏（用户附图纠正：没有开口，黑线怎么画就怎么做）：
     两道平行的东西向栅栏形成一个长条封闭带。用户反馈栏杆带太宽、厕所被
     圈在里面，要求把栏杆往里推、厕所放出来：北道南推到厕所南边
     (y=1696，厕所南缘1644以南、门前留45px走廊，厕所位于栅栏带外面)，
     南道北移到超市北侧 (y=1886，超市北缘1892以北)，两道间距收窄为190，
     两道东端在中轴大道西缘 (x=1481) 连起来封口，西端都接到西墙。
     南北通行绕东边中轴大道走。 */
  var FENCE = { x1: 70, x2: px(1100) - 114, yNorth: 1696, ySouth: 1886, segments: [] };
  FENCE.segments.push(
    { x: FENCE.x1, y: FENCE.yNorth - 7, w: FENCE.x2 - FENCE.x1, h: 14 }, // 北道
    { x: FENCE.x1, y: FENCE.ySouth - 7, w: FENCE.x2 - FENCE.x1, h: 14 }, // 南道
    { x: FENCE.x2 - 7, y: FENCE.yNorth - 7, w: 14,
      h: FENCE.ySouth - FENCE.yNorth + 14 });                            // 东端封口



  /* 校园墙式电话 x3（用户站位照片）：西处贴西墙（西南教学楼西侧，
     左缘与围墙内缩线 x=81 齐平）、东处贴东墙（东南教学楼东侧、书店
     北边，右缘与东墙内缩线 x=3109 齐平），不悬空；竖墙上五台黄色
     电话竖着一列全显示（2026-12-23 用户：去掉划墙，改成这样放电话），
     墙面干净，玩家站在墙边打电话，靠近出现打电话按钮。
     第三处在栅栏厕所（wc-mid）西侧靠墙：空间窄、整列会挡路，只显示
     一台电话 + 一层很小的遮雨棚（canopy），小占地不挡走廊，
     靠近面板里可选 5 台（同位置）。 */
  function phoneWall(id, label, x, y, opts) {
    opts = opts || {};
    var w = { id:id, label:label, x:x, y:y,
              w:opts.w || 252, h:opts.h || 148, radius:215, phones:[],
              vertical:!!opts.vertical, canopy:!!opts.canopy, single:!!opts.single };
    w.cx = x + w.w / 2; w.cy = y + w.h / 2;
    for (var i = 0; i < 5; i++)
      w.phones.push({ id:id + '-' + (i + 1), wall:id, n:i + 1,
                      cx: (w.single || w.vertical) ? w.cx : x + 30 + i * 48,
                      // 竖墙五台一列：等距排满墙高，中间一台在墙中心
                      cy: w.vertical ? (w.single ? y + (w.h > 100 ? 52 : 34)
                                                  : y + 46 + i * (w.h - 92) / 4)
                                     : y + 42 });
    return w;
  }
  var PHONE_WALLS = [
    // 东西两处竖着靠墙：窄竖墙（64x300）贴西/东围墙内缩线，
    // 五台电话竖着一列；中心 y 与原横墙一致（3452）
    phoneWall('west', '西南教学楼电话墙', 81, 3302,
              { w:64, h:300, vertical:true }),
    phoneWall('east', '东南教学楼电话墙', 3045, 3302,
              { w:64, h:300, vertical:true }),
    // 厕所西侧单台：x862-900 贴厕所西墙，y1552-1614 小占地，南北走廊都通
    phoneWall('wc', '厕所旁电话', 862, 1552,
              { w:38, h:62, vertical:true, canopy:true, single:true })
  ];
  function phoneWallById(id) {
    for (var i = 0; i < PHONE_WALLS.length; i++)
      if (PHONE_WALLS[i].id === id) return PHONE_WALLS[i];
    return null;
  }
  function phoneById(id) {
    for (var i = 0; i < PHONE_WALLS.length; i++)
      for (var j = 0; j < PHONE_WALLS[i].phones.length; j++)
        if (PHONE_WALLS[i].phones[j].id === id) return PHONE_WALLS[i].phones[j];
    return null;
  }
  // 是否在电话墙边（服务端打电话校验与前端按钮共用）
  function nearPhoneWall(w, x, y) {
    return !!w && x >= w.x - 110 && x <= w.x + w.w + 110 &&
           y >= w.y - 80 && y <= w.y + w.h + 130;
  }

  // 大门石柱 + 雕像基座 + 乒乓球台 + 绿化带 + 铁栅栏碰撞（小矩形，玩家可绕行）
  var EXTRA_COLLIDERS = [
    { x: px(1100) - 185, y: px(2956) - 28, w: 70, h: 40 }, // 大门左柱（cx1445）
    { x: px(1100) + 115, y: px(2956) - 28, w: 70, h: 40 }, // 大门右柱（cx1745）
    { x: 1362, y: px(2956) - 58, w: 44, h: 58 }, // 左侧门内保安岗亭
    { x: STATUE.x, y: STATUE.y, w: STATUE.w, h: STATUE.h } // 陶行知雕像基座
  ].concat(TT_TABLES.map(function (t) { return { x:t.x, y:t.y, w:t.w, h:t.h }; }))
   .concat(GREENBELT.segments)
   .concat(FENCE.segments)
   .concat(PHONE_WALLS.map(function (w) { return { x:w.x, y:w.y, w:w.w, h:w.h }; }))
   .concat([{ x:AUTHOR_NPC.x - 15, y:AUTHOR_NPC.y - 12, w:30, h:24 }]) // 作者NPC小碰撞
   .concat([{ x:GAOKAO_SIGN.x, y:GAOKAO_SIGN.y, w:GAOKAO_SIGN.w, h:GAOKAO_SIGN.h }]) // 高考倒计时牌底座
   .concat([{ x:FRUIT_STALLS.x, y:FRUIT_STALLS.y, w:FRUIT_STALLS.w, h:FRUIT_STALLS.h }]) // 水果窗口整排
   .concat([{ x:TRACK_FLAG.x, y:TRACK_FLAG.y, w:TRACK_FLAG.w, h:TRACK_FLAG.h }]) // 操场升旗台台座
   .concat([{ x:MEMORIAL_WALL.x, y:MEMORIAL_WALL.y, w:MEMORIAL_WALL.w, h:MEMORIAL_WALL.h }]); // 青春纪念墙墙基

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

  /* ---------- 建筑室内（数据驱动：布局配置表，前端绘制 + 服务端校验共用） ----------
     每栋可进入建筑南侧中部设门（连通长楼西段教学楼/东段宿舍楼各一扇门，
     两个独立场景）；室内为独立像素俯视场景，家具矩形即碰撞，
     座位点可坐/躺（一人一座，服务端占用校验），NPC 带轮换讲课/招呼气泡。 */
  var INTERIOR_TYPES = {
    classroom: { label:'教室', w:980, h:660, floor:'#dcc79e', floor2:'#d0b98c', wall:'#f4ecd6', accent:'#2e5d4b' },
    canteen:   { label:'食堂', w:1020, h:680, floor:'#e8ddc8', floor2:'#dccfb2', wall:'#f7efdc', accent:'#c0452f' },
    dorm:      { label:'宿舍', w:900, h:620, floor:'#d8c2a0', floor2:'#cbb28c', wall:'#f2e8d2', accent:'#66788f' },
    dorm8:     { label:'宿舍', w:900, h:620, floor:'#d8c2a0', floor2:'#cbb28c', wall:'#f2e8d2', accent:'#66788f' },
    market:    { label:'超市', w:940, h:640, floor:'#e3e8ea', floor2:'#d2dade', wall:'#eef4f2', accent:'#1f8a80' },
    library:   { label:'藏书室', w:940, h:640, floor:'#d9c096', floor2:'#cbae7e', wall:'#f0e4c8', accent:'#8a6b4a' },
    bookstore: { label:'书店', w:800, h:580, floor:'#e0cda6', floor2:'#d2ba8e', wall:'#f4ead2', accent:'#c98a2d' },
    clinic:    { label:'医务室', w:800, h:580, floor:'#e6efec', floor2:'#d4e2dc', wall:'#f2f7f4', accent:'#5b8c5a' },
    hall:      { label:'主楼大厅', w:1020, h:660, floor:'#e9dfc6', floor2:'#dbcdaa', wall:'#f8f1de', accent:'#e8732a' },
    equipment: { label:'器材室·更衣室', w:900, h:620, floor:'#d5d8d2', floor2:'#c2c7c0', wall:'#ecefe8', accent:'#7a8aa0' },
    bath:      { label:'洗澡间·水房', w:940, h:620, floor:'#d7e6ea', floor2:'#c2d8de', wall:'#eaf3f5', accent:'#3d8fa8' },
    'toilet-m': { label:'男厕所', w:800, h:580, floor:'#e2e8e6', floor2:'#cfdad6', wall:'#eef3f1', accent:'#3a6ea8' },
    'toilet-f': { label:'女厕所', w:800, h:580, floor:'#e8e4e6', floor2:'#d8ced2', wall:'#f3eef0', accent:'#c05a7a' },
    guard:     { label:'保安室', w:680, h:520, floor:'#dcc7a4', floor2:'#cdb48e', wall:'#f2e8d2', accent:'#a8432f' }
  };
  function buildInterior(type) {
    var t = INTERIOR_TYPES[type];
    var L = { type:type, label:t.label, w:t.w, h:t.h, floor:t.floor, floor2:t.floor2,
      wall:t.wall, accent:t.accent, furniture:[], seats:[], npcs:[],
      spawn:{ x:t.w / 2, y:t.h - 78 }, exit:{ x:t.w / 2, y:t.h - 36, r:125 } };
    function F(kind, x, y, w, h, o) {
      var f = { kind:kind, x:x, y:y, w:w, h:h };
      if (o) for (var k in o) f[k] = o[k];
      L.furniture.push(f); return f;
    }
    function Seat(id, x, y, pose, action, label, dir, sx, sy) {
      L.seats.push({ id:id, x:x, y:y, pose:pose, action:action, label:label,
                     dir:dir, standX:sx, standY:sy });
    }
    function NPC(x, y, name, role, lines) { L.npcs.push({ x:x, y:y, name:name, role:role, lines:lines }); }
    var i, j, cx, cy;
    if (type === 'classroom') {
      F('blackboard', 240, 30, 500, 92, { collide:false });
      F('lectern', 430, 140, 120, 52);
      NPC(392, 168, '老师', 'teacher',
        ['同学们，翻开课本第 42 页', '这道题谁来回答一下？', '注意听讲，记好笔记', '下课前我们小测一下']);
      F('flag', 90, 36, 90, 60, { collide:false });
      F('poster', 800, 36, 90, 60, { collide:false, text:'好好学习' });
      var cols = [170, 400, 630, 850], rows = [248, 348, 448, 548];
      rows.forEach(function (ry, r) { cols.forEach(function (ccx, c) {
        F('desk', ccx - 62, ry - 24, 124, 48);
        Seat('desk-' + r + '-' + c, ccx, ry + 44, 'sit', 'listen', '坐下听课', 'up', ccx + (c === 3 ? -86 : 86), ry + 44);
      }); });
    } else if (type === 'canteen') {
      F('counter', 90, 78, 840, 86, { windows:4 });
      NPC(330, 66, '打饭阿姨', 'aunt', ['同学，吃点什么？', '今天的红烧肉不错', '米饭不够可以再加', '小心烫，慢慢吃']);
      NPC(690, 66, '打饭阿姨', 'aunt', ['这边排队打饭啦', '青菜也要吃一点哦', '汤在那边，自己盛']);
      [215, 510, 805].forEach(function (tcx, c) { [312, 492].forEach(function (tcy, r) {
        F('table', tcx - 88, tcy - 40, 176, 80);
        Seat('eat-' + r + '-' + c + 'n', tcx, tcy - 66, 'sit', 'eat', '坐下吃饭', 'down', tcx - 88, tcy - 82);
        Seat('eat-' + r + '-' + c + 's', tcx, tcy + 66, 'sit', 'eat', '坐下吃饭', 'up', tcx + 88, tcy + 82);
      }); });
    } else if (type === 'dorm8') {
      // 学生宿舍：一间4个上下铺，共8个床位（上/下铺都可躺）
      F('wardrobe', 330, 34, 240, 56);
      [140, 330].forEach(function (by, r) {
        F('bunk', 52, by, 176, 92);
        Seat('bed-l' + r + '-upper', 185, by + 24, 'lie', 'rest', '躺下休息（上铺）', 'right', 266, by + 24);
        Seat('bed-l' + r + '-lower', 185, by + 68, 'lie', 'rest', '躺下休息（下铺）', 'right', 266, by + 68);
        F('bunk', 672, by, 176, 92);
        Seat('bed-r' + r + '-upper', 715, by + 24, 'lie', 'rest', '躺下休息（上铺）', 'left', 634, by + 24);
        Seat('bed-r' + r + '-lower', 715, by + 68, 'lie', 'rest', '躺下休息（下铺）', 'left', 634, by + 68);
      });
      F('desk', 370, 470, 160, 56);
      Seat('dorm-desk', 450, 552, 'sit', 'study', '坐下写作业', 'up', 532, 552);
      F('plant', 286, 52, 44, 44); F('plant', 580, 52, 44, 44);
    } else if (type === 'dorm') {
      F('wardrobe', 330, 34, 240, 56);
      [128, 268, 408].forEach(function (by, r) {
        F('bunk', 52, by, 176, 84);
        Seat('bed-l' + r, 185, by + 42, 'lie', 'rest', '躺下休息', 'right', 262, by + 42);
        F('bunk', 672, by, 176, 84);
        Seat('bed-r' + r, 715, by + 42, 'lie', 'rest', '躺下休息', 'left', 638, by + 42);
      });
      F('desk', 370, 470, 160, 56);
      Seat('dorm-desk', 450, 552, 'sit', 'study', '坐下写作业', 'up', 532, 552);
      F('plant', 286, 52, 44, 44); F('plant', 580, 52, 44, 44);
    } else if (type === 'market') {
      [176, 306, 436].forEach(function (sy) {
        F('shelf', 110, sy, 320, 56, { goods:'snack' });
        F('shelf', 510, sy, 320, 56, { goods:'drink' });
      });
      F('counter', 640, 536, 240, 62);
      NPC(760, 524, '收银员', 'cashier', ['欢迎光临', '结账请到这边', '新到的面包在货架上']);
      F('crates', 110, 530, 150, 66);
      F('fridge', 60, 60, 130, 74);
    } else if (type === 'library' || type === 'bookstore') {
      var bw = t.w;
      F('bookshelf', 70, 44, bw - 140, 62);
      F('bookshelf', 52, 170, 58, 300);
      F('bookshelf', bw - 110, 170, 58, 300);
      if (type === 'library') {
        [300, 640].forEach(function (tcx, c) { [300, 462].forEach(function (tcy, r) {
          F('table', tcx - 95, tcy - 42, 190, 84);
          Seat('read-' + r + '-' + c + 'n', tcx - 48, tcy - 68, 'sit', 'read', '坐下看书', 'down', tcx - 130, tcy - 68);
          Seat('read-' + r + '-' + c + 's', tcx + 48, tcy + 68, 'sit', 'read', '坐下看书', 'up', tcx + 130, tcy + 68);
        }); });
      } else {
        F('bookshelf', 250, 250, 300, 58);
        F('counter', 520, 452, 200, 60);
        NPC(620, 440, '店员', 'cashier', ['新到的练习册在这边', '需要什么书？']);
        F('table', 190, 420, 170, 76);
        Seat('read-0', 275, 522, 'sit', 'read', '坐下看书', 'up', 356, 522);
      }
    } else if (type === 'clinic') {
      [130, 268, 406].forEach(function (by, r) {
        F('bed', 60, by, 190, 82);
        Seat('clinic-bed' + r, 200, by + 41, 'lie', 'rest', '躺下休息', 'right', 282, by + 41);
      });
      F('medicine', 520, 44, 220, 70);
      F('desk', 520, 250, 170, 56);
      NPC(452, 278, '医务室阿姨', 'wang', ['哎哟同学，哪儿不舒服呀？', '先坐下，阿姨给你量量', '多喝热水，听阿姨的', '装病的小眼神，阿姨一眼就看穿', '板蓝根备着呢，甜的']);
      Seat('clinic-chair', 605, 332, 'sit', 'wait', '坐下等候', 'up', 688, 332);
      F('plant', 700, 440, 46, 46);
    } else if (type === 'hall') {
      F('slogan', 210, 30, 600, 84, { collide:false, text:'崇德笃学 · 追求卓越' });
      F('notice', 70, 150, 210, 110, { collide:false });
      F('notice', 740, 150, 210, 110, { collide:false });
      F('stairs', 820, 330, 150, 240);
      F('plant', 80, 330, 54, 54); F('plant', 80, 470, 54, 54);
      [330, 510].forEach(function (bx, c) { [360, 480].forEach(function (by, r) {
        F('bench', bx - 95, by - 24, 190, 48);
        Seat('hall-bench-' + r + '-' + c, bx, by + 48, 'sit', 'rest', '坐下休息', 'up', bx + 84, by + 76);
      }); });
    } else if (type === 'equipment') {
      F('locker', 90, 40, 720, 62);
      F('rack', 60, 190, 190, 110, { balls:'basket' });
      F('rack', 60, 350, 190, 110, { balls:'football' });
      F('rack', 650, 190, 190, 110, { balls:'racket' });
      F('mat', 330, 230, 240, 150, { collide:false });
      [300, 450].forEach(function (by, r) {
        F('bench', 620, by, 230, 46);
        Seat('equip-bench-' + r, 735, by + 70, 'sit', 'rest', '坐下换鞋', 'up', 735, by + 104);
      });
      F('crates', 330, 442, 240, 62);
    } else if (type === 'bath') {
      for (i = 0; i < 6; i++) {
        F('shower', 70 + i * 136, 56, 120, 150);
      }
      F('bench', 330, 300, 280, 48);
      Seat('bath-bench', 470, 374, 'sit', 'rest', '坐下休息', 'up', 470, 410);
      for (i = 0; i < 6; i++) F('sink', 78 + i * 136, 492, 104, 58, { faucet:true });
      F('poster', 390, 408, 160, 52, { collide:false, text:'节约用水' });
    } else if (type === 'toilet-m' || type === 'toilet-f') {
      var male = type === 'toilet-m';
      if (male) {
        for (i = 0; i < 4; i++) F('stall', 56 + i * 132, 56, 116, 150);
        for (i = 0; i < 4; i++) F('urinal', 612, 66 + i * 92, 104, 72);
      } else {
        for (i = 0; i < 6; i++) F('stall', 48 + i * 120, 56, 106, 150);
      }
      for (i = 0; i < 4; i++) F('sink', 120 + i * 150, 452, 104, 58);
      F('mirror', 120, 396, 554, 40, { collide:false });
      F('poster', 315, 280, 170, 50, { collide:false, text: male ? '男厕所' : '女厕所' });
    } else if (type === 'guard') {
      F('desk', 240, 190, 200, 60);
      Seat('guard-chair', 340, 276, 'sit', 'rest', '坐下值班', 'up', 424, 276);
      NPC(452, 218, '门卫大爷', 'guard', ['同学，出入要登记', '放学路上注意安全']);
      F('cabinet', 60, 50, 170, 62);
      F('bed', 60, 330, 190, 82);
      Seat('guard-bed', 200, 371, 'lie', 'rest', '躺下休息', 'right', 282, 371);
      F('plant', 560, 60, 48, 48);
    }
    return L;
  }
  var INTERIORS = {};
  Object.keys(INTERIOR_TYPES).forEach(function (k) { INTERIORS[k] = buildInterior(k); });
  // 建筑 -> 室内类型
  function interiorTypeOf(id) {
    if (id.indexOf('teacher') === 0) return 'dorm';
    if (id.indexOf('dorm') === 0) return 'dorm8';
    if (id.indexOf('teach') === 0) return 'classroom';
    if (id.indexOf('wc-') === 0) return null; // 厕所男女双门，见下方 ENTRANCES 特殊处理
    return { canteen:'canteen', market:'market', library:'library', bookstore:'bookstore',
      clinic:'clinic', main:'hall', changing:'equipment', bathhouse:'bath', guard:'guard', 'guard-west':'guard' }[id] || null;
  }
  // 可进入建筑的门（南侧中部；连通长楼两段各一扇，场景独立）
  var ENTRANCES = [];
  BUILDINGS.forEach(function (b) {
    if (b.special === 'stone' || b.special === 'flagstage' || b.special === 'wall') return;
    if (b.id === 'teach-dorm-link') {
      ENTRANCES.push({ id:'teach-link', building:b.id, label:'教学楼', type:'classroom',
        doorX: Math.round(b.x + b.w * 0.24), doorY: b.y + b.h });
      ENTRANCES.push({ id:'dorm-link', building:b.id, label:'宿舍楼', type:'dorm8',
        doorX: Math.round(b.x + b.w * 0.74), doorY: b.y + b.h });
      return;
    }
    if (b.id === 'wc-mid') {
      // 栅栏带外厕所：男女入口朝南（南立面西段男厕、东段女厕），
      // 玩家站在厕所与北道栅栏之间走廊里进门，场景互不相通
      ENTRANCES.push({ id:b.id + '-male', building:b.id, label:'男厕所', type:'toilet-m',
        doorX: Math.round(b.x + b.w * 0.27), doorY: b.y + b.h, side:'south', sign:'男' });
      ENTRANCES.push({ id:b.id + '-female', building:b.id, label:'女厕所', type:'toilet-f',
        doorX: Math.round(b.x + b.w * 0.73), doorY: b.y + b.h, side:'south', sign:'女' });
      return;
    }
    if (b.id.indexOf('wc-') === 0) {
      // 厕所分两个入口：朝校园一侧立面北段男厕、南段女厕，场景互不相通
      var side = (b.id === 'wc-west' || b.id === 'wc-sw') ? 'east' : 'west';
      var dx = side === 'east' ? b.x + b.w : b.x;
      ENTRANCES.push({ id:b.id + '-male', building:b.id, label:'男厕所', type:'toilet-m',
        doorX: dx, doorY: Math.round(b.y + b.h * 0.30), side:side, sign:'男' });
      ENTRANCES.push({ id:b.id + '-female', building:b.id, label:'女厕所', type:'toilet-f',
        doorX: dx, doorY: Math.round(b.y + b.h * 0.70), side:side, sign:'女' });
      return;
    }
    var type = interiorTypeOf(b.id);
    if (!type) return;
    ENTRANCES.push({ id:b.id, building:b.id, label:b.label, type:type,
      doorX: Math.round(b.x + b.w / 2), doorY: b.y + b.h });
  });
  function entranceById(id) {
    for (var i = 0; i < ENTRANCES.length; i++) if (ENTRANCES[i].id === id) return ENTRANCES[i];
    return null;
  }
  // 室内碰撞：墙内缩 + 家具矩形（collide:false 的装饰除外）
  function interiorHits(scene, x, y, r) {
    var ent = entranceById(scene);
    var L = ent ? INTERIORS[ent.type] : INTERIORS[scene];
    if (!L) return true;
    if (x < 36 + r || x > L.w - 36 - r || y < 36 + r || y > L.h - 30 - r) return true;
    for (var i = 0; i < L.furniture.length; i++) {
      var f = L.furniture[i];
      if (f.collide === false) continue;
      var nx = Math.max(f.x, Math.min(x, f.x + f.w));
      var ny = Math.max(f.y, Math.min(y, f.y + f.h));
      var dx = x - nx, dy = y - ny;
      if (dx * dx + dy * dy < r * r) return true;
    }
    return false;
  }

  /* 打卡寻宝：6 个打卡点（集齐解锁称号「校园打卡达人」），radius 内可打卡 */
  var CHECKINS = [
    { id:'gate',    label:'学校大门',       x:SPAWN.x,       y:SPAWN.y,        radius:170 },
    { id:'stone',   label:'主楼红字石墙',   x:px(1100),      y:px(2355) + 75, radius:170 },
    { id:'statue',  label:'陶行知雕像',     x:STATUE.cx,     y:STATUE.baseY + 86, radius:160 },
    { id:'track',   label:'操场',           x:TRACK.cx,      y:TRACK.cy,       radius:240 },
    { id:'canteen', label:'食堂门口',       x:602,           y:2540,           radius:160 },
    { id:'library', label:'藏书室门口',     x:1949,          y:2546,           radius:160 }
  ];
  function checkinById(id) {
    for (var i = 0; i < CHECKINS.length; i++) if (CHECKINS[i].id === id) return CHECKINS[i];
    return null;
  }

  /* 网红拍照打卡点：地面相机标记站位 (x,y) + 自动构图中心 (focusX,focusY)。
     与上面的寻宝打卡分开计数；站在 radius 内出现「📸 打卡拍照」，
     拍照时镜头自动拉到构图中心，成片带边框贴纸，可保存发抖音/朋友圈。
     frameW 为构图希望纳入的画面宽度（世界像素），越大镜头拉得越远。 */
  var PHOTO_SPOTS = [
    { id:'photo-gate', label:'学校大门', slogan:'回学校啦！', color:'#e0342c',
      x:SPAWN.x, y:SPAWN.y, focusX:SPAWN.x, focusY:SPAWN.y + 58, radius:175, frameW:820 },
    { id:'photo-wall', label:'留言墙', slogan:'把青春贴在墙上', color:'#e88ca0',
      x:WALL.cx + 142, y:WALL.cy + 92, focusX:WALL.cx + 72, focusY:WALL.cy - 8, radius:175, frameW:700 },
    { id:'photo-stone', label:'红字石墙', slogan:'青春不散场', color:'#c0392b',
      x:px(1100), y:px(2355) + 75, focusX:px(1100), focusY:px(2355) - 6, radius:175, frameW:760 },
    { id:'photo-main', label:'主楼前', slogan:'那年夏天', color:'#d96a35',
      x:px(1100), y:3688, focusX:px(1100), focusY:3346, radius:185, frameW:1040 },
    { id:'photo-statue', label:'陶行知雕像', slogan:'捧着一颗心来', color:'#7a9a5b',
      x:STATUE.cx, y:STATUE.baseY + 86, focusX:STATUE.cx, focusY:STATUE.baseY - 92, radius:170, frameW:620 },
    { id:'photo-gaokao', label:'高考倒计时牌', slogan:'那年我们一起高考', color:'#e0342c',
      x:GAOKAO_SIGN.cx - 118, y:GAOKAO_SIGN.baseY + 13,
      focusX:GAOKAO_SIGN.cx - 18, focusY:GAOKAO_SIGN.baseY - 76, radius:175, frameW:620 },
    { id:'photo-track-flag', label:'操场升旗台', slogan:'操场上的风', color:'#2e7d4f',
      x:TRACK_FLAG.cx, y:TRACK_FLAG.baseY + 82,
      focusX:TRACK_FLAG.cx, focusY:TRACK_FLAG.baseY - 62, radius:180, frameW:760 },
    { id:'photo-basketball', label:'篮球场', slogan:'青春在球场', color:'#e67e22',
      x:COURTS.x - 72, y:COURTS.y + COURTS.h / 2,
      focusX:COURTS.x + COURTS.w / 2 - 36, focusY:COURTS.y + COURTS.h / 2, radius:185, frameW:820 },
    { id:'photo-memorial', label:'青春纪念墙', slogan:'时光不老 · 青春不散场', color:'#b03a5b',
      x:MEMORIAL_WALL.cx, y:MEMORIAL_WALL.baseY + 108,
      focusX:MEMORIAL_WALL.cx, focusY:MEMORIAL_WALL.baseY - 92, radius:190, frameW:780 }
  ];
  function photoSpotById(id) {
    for (var i = 0; i < PHOTO_SPOTS.length; i++) if (PHOTO_SPOTS[i].id === id) return PHOTO_SPOTS[i];
    return null;
  }

  return { SCALE:SCALE, WORLD:WORLD, SPAWN:SPAWN, WALL:WALL, AUTHOR_NPC:AUTHOR_NPC, BUILDINGS:BUILDINGS,
           CHECKINS:CHECKINS, checkinById:checkinById,
           PHOTO_SPOTS:PHOTO_SPOTS, photoSpotById:photoSpotById,
           STATUE:STATUE, MEMORIAL_WALL:MEMORIAL_WALL, GAOKAO_SIGN:GAOKAO_SIGN, FRUIT_STALLS:FRUIT_STALLS, TRACK:TRACK, TRACK_FLAG:TRACK_FLAG, COURTS:COURTS, TT_TABLES:TT_TABLES,
           GREENBELT:GREENBELT, FENCE:FENCE, PHONE_WALLS:PHONE_WALLS,
           phoneWallById:phoneWallById, phoneById:phoneById, nearPhoneWall:nearPhoneWall, BASKETBALL:BASKETBALL, BADMINTON:BADMINTON,
           ZONES:ZONES, zoneById:zoneById, nearZone:nearZone, zoneSpot:zoneSpot,
           colliders:colliders, hits:hits,
           INTERIORS:INTERIORS, ENTRANCES:ENTRANCES,
           entranceById:entranceById, interiorHits:interiorHits };
});
