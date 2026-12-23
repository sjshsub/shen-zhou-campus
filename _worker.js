/* 深州长江中学像素校园 - Cloudflare Pages + Durable Objects 镜像版
   部署方式见 README「备选链接：Cloudflare 镜像」。
   与主版本差异：留言存 DO 内置 SQLite storage；服务端碰撞校验简化为
   世界边界 + 留言墙距离（建筑碰撞仍由前端执行）；其余协议与主版本一致，
   前端 public/ 原样复用，config.js 的 wsUrl 留空（同源）。 */
const WALL = { cx: 1334, cy: 4106, radius: 210 };
/* 铁栅栏（与 public/map-data.js FENCE 同步快照）：两道平行东西向栅栏 +
   东端封口的长条封闭带，西端接西墙，无开口（北道y=1696在厕所南边、
   厕所在栅栏带外，南道y=1886，间距190） */
const FENCE_SEGMENTS = [
  { x: 70, y: 1689, w: 1411, h: 14 },
  { x: 70, y: 1879, w: 1411, h: 14 },
  { x: 1474, y: 1689, w: 14, h: 204 },
  { x: 753, y: 1630, w: 114, h: 25 }, // 高考倒计时牌底座（map-data GAOKAO_SIGN 同步，约0.65倍，长楼南侧走廊）
  { x: 612, y: 1906, w: 444, h: 78 }, // 水果窗口整排（map-data FRUIT_STALLS 同步，超市西边）
  { x: 1410, y: 4258, w: 70, h: 40 }, // 大门左柱（map-data EXTRA_COLLIDERS 同步）
  { x: 1710, y: 4258, w: 70, h: 40 }, // 大门右柱
  { x: 1362, y: 4228, w: 44, h: 58 }, // 左侧门内保安岗亭
  { x: 1394, y: 1000, w: 170, h: 48 }, // 操场升旗台台座（map-data TRACK_FLAG 同步，足球场南线与跑道之间）
  { x: 81, y: 3302, w: 64, h: 300 }, // 西电话墙（贴西墙，map-data PHONE_WALLS 同步）
  { x: 107, y: 3680, w: 67, h: 497 }, // 西南角厕所 wc-sw（贴西墙，map-data BUILDINGS 同步）
  { x: 3045, y: 3302, w: 64, h: 300 }, // 东电话墙（贴东墙）
  { x: 862, y: 1552, w: 38, h: 62 }, // 厕所西侧单台电话（贴厕所西墙，小占地不挡路）
  { x: 1835, y: 3686, w: 430, h: 34 } // 青春纪念墙墙基（map-data MEMORIAL_WALL 同步）
];
const fenceHits = (x, y, r) => FENCE_SEGMENTS.some(c => {
  const nx = Math.max(c.x, Math.min(x, c.x + c.w));
  const ny = Math.max(c.y, Math.min(y, c.y + c.h));
  const dx = x - nx, dy = y - ny;
  return dx * dx + dy * dy < r * r;
});
/* 打卡寻宝 6 点（与 public/map-data.js CHECKINS 同步快照） */
const CHECKINS = [
  { id:'gate', label:'学校大门', x:1595, y:4118, radius:170 },
  { id:'stone', label:'主楼红字石墙', x:1595, y:3490, radius:170 },
  { id:'statue', label:'陶行知雕像', x:1378, y:2560, radius:160 },
  { id:'track', label:'操场', x:1479, y:783, radius:240 },
  { id:'canteen', label:'食堂门口', x:602, y:2540, radius:160 },
  { id:'library', label:'藏书室门口', x:1949, y:2546, radius:160 }
];
const CHECKIN_TITLE = '校园打卡达人';
/* 作者 NPC「谢承1」（与 public/map-data.js AUTHOR_NPC 同步快照） */
const AUTHOR_NPC = { x:1496, y:4038, radius:175,
  replies:['你好呀！欢迎回学校 🏫','嘿嘿，被你发现啦 ⭐','玩得开心！记得去留言墙打卡',
           '抖音 Xcheng1312 等你哦','有啥想加的，去留言墙告诉我','长江中学，崇德笃学！'] };
/* 校园墙式电话 x3（与 public/map-data.js PHONE_WALLS 同步快照）：
   西处贴西墙（左缘 x=81）、东处贴东墙（右缘 x=3109），竖墙上五台
   电话竖着一列，墙面干净。第三处栅栏厕所西侧靠墙（东缘
   x=900 贴厕所西墙，只显示一台带小遮雨棚，面板可选 5 台，
   小占地不挡路） */
const PHONE_WALLS = [
  { id:'west', label:'西南教学楼电话墙', x:81, y:3302, w:64, h:300, cx:113, cy:3452, vertical:true,
    phones:[0,1,2,3,4].map(i=>({ id:'west-'+(i+1), wall:'west', n:i+1, cx:113, cy:3348+i*52 })) },
  { id:'east', label:'东南教学楼电话墙', x:3045, y:3302, w:64, h:300, cx:3077, cy:3452, vertical:true,
    phones:[0,1,2,3,4].map(i=>({ id:'east-'+(i+1), wall:'east', n:i+1, cx:3077, cy:3348+i*52 })) },
  { id:'wc', label:'厕所旁电话', x:862, y:1552, w:38, h:62, cx:881, cy:1583, single:true,
    phones:[0,1,2,3,4].map(i=>({ id:'wc-'+(i+1), wall:'wc', n:i+1, cx:881, cy:1586 })) }
];
const phoneWallById = id => PHONE_WALLS.find(w => w.id === id) || null;
const phoneById = id => { for (const w of PHONE_WALLS) {
  const ph = w.phones.find(p => p.id === id); if (ph) return ph; } return null; };
const nearPhoneWall = (w, x, y) => !!w && x >= w.x - 110 && x <= w.x + w.w + 110 &&
  y >= w.y - 80 && y <= w.y + w.h + 130;
/* 作者特权：只有名字「作者测试」输入作者口令才能解锁，口令只存 SHA-256 hash */
const AUTHOR_NAME = '作者测试';
const AUTHOR_CODE_HASH = '5600715f42bf51c40dc330d750cd996f58fead4ddea56466ce7498d17801b3a5';
const AUTHOR_MAX_SPEED = 900; // 作者解锁后服务端速度上限（客户端680，留余量）
async function sha256Hex(t) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
const SPAWN = { x: 1595, y: 4118 };
const WORLD = { w: 3190, h: 4350 }; // 地图放大1.45倍后，与 public/map-data.js 一致
const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
/* 禁用名字：去掉空格/分隔符后包含即拦截，防加空格绕过（前后端一致） */
const BANNED_NAMES = ['张胖胖'];
const isBannedName = n => {
  const s = String(n || '').replace(/[\s\u200b-\u200d\ufeff·.\-_]/g, '');
  return BANNED_NAMES.some(b => s.includes(b));
};
const validImage = u => typeof u === 'string' && u.length <= 300000 &&
  /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(u);
const hex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');


/* 互动运动区（与 public/map-data.js 坐标保持一致） */
const ZONES = [];
for (let i = 0; i < 12; i++) // 乒乓球桌竖着放：一排12张，桌心x2216起每70px一张
  ZONES.push({ id: 'tt-' + (i + 1), kind: 'tt', cx: 2216 + i * 70, cy: 1195 });
for (let i = 0; i < 3; i++) {
  const y = 435 + i * (650 / 3);
  ZONES.push({ id: 'bb-' + (i + 1), kind: 'bb', x: 2552, y, w: 456, h: 650 / 3,
               cx: 2780, cy: y + 650 / 6 - 4,
               hoops: [{ x: 2604, y: y + 650 / 6 - 4 }, { x: 2956, y: y + 650 / 6 - 4 }] });
}
[610, 880].forEach((cy, i) => // 羽毛球场 x2：东弯道内侧红区
  ZONES.push({ id: 'bd-' + (i + 1), kind: 'bd', cx: 2310, cy, x: 2150, y: cy - 95, w: 320, h: 190 }));
const zoneById = id => ZONES.find(z => z.id === id) || null;
const nearZone = (z, x, y) => z.kind === 'tt' ? Math.hypot(x - z.cx, y - z.cy) <= 200
  : z.kind === 'bd' ? x >= z.x - 36 && x <= z.x + z.w + 36 && y >= z.y - 36 && y <= z.y + z.h + 36
  : x >= z.x - 6 && x <= z.x + z.w + 6 && y >= z.y - 6 && y <= z.y + z.h + 6;
const zoneSpot = (z, slot) => z.kind === 'tt' ? { x: z.cx, y: z.cy + (slot === 0 ? -54 : 54) }
  : z.kind === 'bd' ? { x: z.cx + (slot === 0 ? -115 : 115), y: z.cy }
  : { x: z.cx + ((slot % 5) - 2) * 56, y: z.cy + (slot < 5 ? -34 : 40) };
const ACT_CAP = { tt: 2, bd: 2, bb: 10 };
const ACT_WAIT_MSG = { tt: '快叫你的朋友一起来打乒乓球', bd: '快叫你的朋友一起来打羽毛球' };
const ACT_FULL_MSG = { tt: '这张乒乓球桌已经满了，可以在旁边观战',
  bd: '羽毛球场已经有两个人了，可以在旁边观战', bb: '这个篮球场已经满了，可以在旁边观战' };
/* 躺床和舍友说话：预设台词服务端轮换，或自定义文本（≤30字）；只广播给同宿舍（同 scene）的人 */
const DORM_TALK_LINES = ['今天作业写完了吗？','明天几点起床？','食堂的饭好吃吗？','你睡了吗？',
  '周末回家吗？','借我一下充电器呗','明天跑操别迟到','这周谁值日来着？','熄灯了小点声','我有点想家了',
  '明天早饭吃啥？','晚安，明天见'];


/* 建筑室内数据（与 public/map-data.js 的 ENTRANCES/INTERIORS 同步生成的快照，
   改室内布局时需重新生成；协议与主版本一致） */
const INTERIOR_DATA = {"ENTRANCES":[{"id":"teacher-north","building":"teacher-north","label":"老师宿舍","type":"dorm","doorX":1523,"doorY":224},{"id":"changing","building":"changing","label":"器材室·更衣室","type":"equipment","doorX":163,"doorY":978},{"id":"teach-link","building":"teach-dorm-link","label":"教学楼","type":"classroom","doorX":736,"doorY":1511},{"id":"dorm-link","building":"teach-dorm-link","label":"宿舍楼","type":"dorm8","doorX":1314,"doorY":1511},{"id":"teacher-mid","building":"teacher-mid","label":"老师宿舍","type":"dorm","doorX":2538,"doorY":1486},{"id":"canteen","building":"canteen","label":"食堂","type":"canteen","doorX":602,"doorY":2478},{"id":"market","building":"market","label":"超市","type":"market","doorX":1226,"doorY":2035},{"id":"wc-mid-male","building":"wc-mid","label":"男厕所","type":"toilet-m","doorX":1003,"doorY":1651,"side":"south","sign":"男"},{"id":"wc-mid-female","building":"wc-mid","label":"女厕所","type":"toilet-f","doorX":1177,"doorY":1651,"side":"south","sign":"女"},{"id":"bathhouse","building":"bathhouse","label":"洗澡间·水房","type":"bath","doorX":602,"doorY":2902},{"id":"wc-west-male","building":"wc-west","label":"男厕所","type":"toilet-m","doorX":174,"doorY":2409,"side":"east","sign":"男"},{"id":"wc-west-female","building":"wc-west","label":"女厕所","type":"toilet-f","doorX":174,"doorY":2608,"side":"east","sign":"女"},{"id":"clinic","building":"clinic","label":"医务室旧址","type":"clinic","doorX":1806,"doorY":1950},{"id":"dorm-a","building":"dorm-a","label":"宿舍楼","type":"dorm8","doorX":2487,"doorY":2151},{"id":"dorm-b","building":"dorm-b","label":"宿舍楼","type":"dorm8","doorX":2487,"doorY":2528},{"id":"library","building":"library","label":"藏书室","type":"library","doorX":1949,"doorY":2484},{"id":"wc-east-male","building":"wc-east","label":"男厕所","type":"toilet-m","doorX":3016,"doorY":2922,"side":"west","sign":"男"},{"id":"wc-east-female","building":"wc-east","label":"女厕所","type":"toilet-f","doorX":3016,"doorY":3112,"side":"west","sign":"女"},{"id":"teach-sw","building":"teach-sw","label":"教学楼","type":"classroom","doorX":551,"doorY":3561},{"id":"wc-sw-male","building":"wc-sw","label":"男厕所","type":"toilet-m","doorX":174,"doorY":3829,"side":"east","sign":"男"},{"id":"wc-sw-female","building":"wc-sw","label":"女厕所","type":"toilet-f","doorX":174,"doorY":4028,"side":"east","sign":"女"},{"id":"teach-se","building":"teach-se","label":"教学楼","type":"classroom","doorX":2654,"doorY":3561},{"id":"bookstore","building":"bookstore","label":"书店","type":"bookstore","doorX":2944,"doorY":3973},{"id":"main","building":"main","label":"主楼","type":"hall","doorX":1595,"doorY":3247},{"id":"guard-west","building":"guard-west","label":"保安室","type":"guard","doorX":1255,"doorY":4266},{"id":"guard","building":"guard","label":"保安室","type":"guard","doorX":1936,"doorY":4266}],"INTERIORS":{"classroom":{"type":"classroom","label":"教室","w":980,"h":660,"floor":"#dcc79e","floor2":"#d0b98c","wall":"#f4ecd6","accent":"#2e5d4b","furniture":[{"kind":"blackboard","x":240,"y":30,"w":500,"h":92,"collide":false},{"kind":"lectern","x":430,"y":140,"w":120,"h":52},{"kind":"flag","x":90,"y":36,"w":90,"h":60,"collide":false},{"kind":"poster","x":800,"y":36,"w":90,"h":60,"collide":false,"text":"好好学习"},{"kind":"desk","x":108,"y":224,"w":124,"h":48},{"kind":"desk","x":338,"y":224,"w":124,"h":48},{"kind":"desk","x":568,"y":224,"w":124,"h":48},{"kind":"desk","x":788,"y":224,"w":124,"h":48},{"kind":"desk","x":108,"y":324,"w":124,"h":48},{"kind":"desk","x":338,"y":324,"w":124,"h":48},{"kind":"desk","x":568,"y":324,"w":124,"h":48},{"kind":"desk","x":788,"y":324,"w":124,"h":48},{"kind":"desk","x":108,"y":424,"w":124,"h":48},{"kind":"desk","x":338,"y":424,"w":124,"h":48},{"kind":"desk","x":568,"y":424,"w":124,"h":48},{"kind":"desk","x":788,"y":424,"w":124,"h":48},{"kind":"desk","x":108,"y":524,"w":124,"h":48},{"kind":"desk","x":338,"y":524,"w":124,"h":48},{"kind":"desk","x":568,"y":524,"w":124,"h":48},{"kind":"desk","x":788,"y":524,"w":124,"h":48}],"seats":[{"id":"desk-0-0","x":170,"y":292,"pose":"sit","action":"listen","label":"坐下听课","dir":"up","standX":256,"standY":292},{"id":"desk-0-1","x":400,"y":292,"pose":"sit","action":"listen","label":"坐下听课","dir":"up","standX":486,"standY":292},{"id":"desk-0-2","x":630,"y":292,"pose":"sit","action":"listen","label":"坐下听课","dir":"up","standX":716,"standY":292},{"id":"desk-0-3","x":850,"y":292,"pose":"sit","action":"listen","label":"坐下听课","dir":"up","standX":764,"standY":292},{"id":"desk-1-0","x":170,"y":392,"pose":"sit","action":"listen","label":"坐下听课","dir":"up","standX":256,"standY":392},{"id":"desk-1-1","x":400,"y":392,"pose":"sit","action":"listen","label":"坐下听课","dir":"up","standX":486,"standY":392},{"id":"desk-1-2","x":630,"y":392,"pose":"sit","action":"listen","label":"坐下听课","dir":"up","standX":716,"standY":392},{"id":"desk-1-3","x":850,"y":392,"pose":"sit","action":"listen","label":"坐下听课","dir":"up","standX":764,"standY":392},{"id":"desk-2-0","x":170,"y":492,"pose":"sit","action":"listen","label":"坐下听课","dir":"up","standX":256,"standY":492},{"id":"desk-2-1","x":400,"y":492,"pose":"sit","action":"listen","label":"坐下听课","dir":"up","standX":486,"standY":492},{"id":"desk-2-2","x":630,"y":492,"pose":"sit","action":"listen","label":"坐下听课","dir":"up","standX":716,"standY":492},{"id":"desk-2-3","x":850,"y":492,"pose":"sit","action":"listen","label":"坐下听课","dir":"up","standX":764,"standY":492},{"id":"desk-3-0","x":170,"y":592,"pose":"sit","action":"listen","label":"坐下听课","dir":"up","standX":256,"standY":592},{"id":"desk-3-1","x":400,"y":592,"pose":"sit","action":"listen","label":"坐下听课","dir":"up","standX":486,"standY":592},{"id":"desk-3-2","x":630,"y":592,"pose":"sit","action":"listen","label":"坐下听课","dir":"up","standX":716,"standY":592},{"id":"desk-3-3","x":850,"y":592,"pose":"sit","action":"listen","label":"坐下听课","dir":"up","standX":764,"standY":592}],"npcs":[{"x":392,"y":168,"name":"老师","role":"teacher","lines":["同学们，翻开课本第 42 页","这道题谁来回答一下？","注意听讲，记好笔记","下课前我们小测一下"]}],"spawn":{"x":490,"y":582},"exit":{"x":490,"y":624,"r":125}},"canteen":{"type":"canteen","label":"食堂","w":1020,"h":680,"floor":"#e8ddc8","floor2":"#dccfb2","wall":"#f7efdc","accent":"#c0452f","furniture":[{"kind":"counter","x":90,"y":78,"w":840,"h":86,"windows":4},{"kind":"table","x":127,"y":272,"w":176,"h":80},{"kind":"table","x":127,"y":452,"w":176,"h":80},{"kind":"table","x":422,"y":272,"w":176,"h":80},{"kind":"table","x":422,"y":452,"w":176,"h":80},{"kind":"table","x":717,"y":272,"w":176,"h":80},{"kind":"table","x":717,"y":452,"w":176,"h":80}],"seats":[{"id":"eat-0-0n","x":215,"y":246,"pose":"sit","action":"eat","label":"坐下吃饭","dir":"down","standX":127,"standY":230},{"id":"eat-0-0s","x":215,"y":378,"pose":"sit","action":"eat","label":"坐下吃饭","dir":"up","standX":303,"standY":394},{"id":"eat-1-0n","x":215,"y":426,"pose":"sit","action":"eat","label":"坐下吃饭","dir":"down","standX":127,"standY":410},{"id":"eat-1-0s","x":215,"y":558,"pose":"sit","action":"eat","label":"坐下吃饭","dir":"up","standX":303,"standY":574},{"id":"eat-0-1n","x":510,"y":246,"pose":"sit","action":"eat","label":"坐下吃饭","dir":"down","standX":422,"standY":230},{"id":"eat-0-1s","x":510,"y":378,"pose":"sit","action":"eat","label":"坐下吃饭","dir":"up","standX":598,"standY":394},{"id":"eat-1-1n","x":510,"y":426,"pose":"sit","action":"eat","label":"坐下吃饭","dir":"down","standX":422,"standY":410},{"id":"eat-1-1s","x":510,"y":558,"pose":"sit","action":"eat","label":"坐下吃饭","dir":"up","standX":598,"standY":574},{"id":"eat-0-2n","x":805,"y":246,"pose":"sit","action":"eat","label":"坐下吃饭","dir":"down","standX":717,"standY":230},{"id":"eat-0-2s","x":805,"y":378,"pose":"sit","action":"eat","label":"坐下吃饭","dir":"up","standX":893,"standY":394},{"id":"eat-1-2n","x":805,"y":426,"pose":"sit","action":"eat","label":"坐下吃饭","dir":"down","standX":717,"standY":410},{"id":"eat-1-2s","x":805,"y":558,"pose":"sit","action":"eat","label":"坐下吃饭","dir":"up","standX":893,"standY":574}],"npcs":[{"x":330,"y":66,"name":"打饭阿姨","role":"aunt","lines":["同学，吃点什么？","今天的红烧肉不错","米饭不够可以再加","小心烫，慢慢吃"]},{"x":690,"y":66,"name":"打饭阿姨","role":"aunt","lines":["这边排队打饭啦","青菜也要吃一点哦","汤在那边，自己盛"]}],"spawn":{"x":510,"y":602},"exit":{"x":510,"y":644,"r":125}},"dorm":{"type":"dorm","label":"宿舍","w":900,"h":620,"floor":"#d8c2a0","floor2":"#cbb28c","wall":"#f2e8d2","accent":"#66788f","furniture":[{"kind":"wardrobe","x":330,"y":34,"w":240,"h":56},{"kind":"bunk","x":52,"y":128,"w":176,"h":84},{"kind":"bunk","x":672,"y":128,"w":176,"h":84},{"kind":"bunk","x":52,"y":268,"w":176,"h":84},{"kind":"bunk","x":672,"y":268,"w":176,"h":84},{"kind":"bunk","x":52,"y":408,"w":176,"h":84},{"kind":"bunk","x":672,"y":408,"w":176,"h":84},{"kind":"desk","x":370,"y":470,"w":160,"h":56},{"kind":"plant","x":286,"y":52,"w":44,"h":44},{"kind":"plant","x":580,"y":52,"w":44,"h":44}],"seats":[{"id":"bed-l0","x":185,"y":170,"pose":"lie","action":"rest","label":"躺下休息","dir":"right","standX":262,"standY":170},{"id":"bed-r0","x":715,"y":170,"pose":"lie","action":"rest","label":"躺下休息","dir":"left","standX":638,"standY":170},{"id":"bed-l1","x":185,"y":310,"pose":"lie","action":"rest","label":"躺下休息","dir":"right","standX":262,"standY":310},{"id":"bed-r1","x":715,"y":310,"pose":"lie","action":"rest","label":"躺下休息","dir":"left","standX":638,"standY":310},{"id":"bed-l2","x":185,"y":450,"pose":"lie","action":"rest","label":"躺下休息","dir":"right","standX":262,"standY":450},{"id":"bed-r2","x":715,"y":450,"pose":"lie","action":"rest","label":"躺下休息","dir":"left","standX":638,"standY":450},{"id":"dorm-desk","x":450,"y":552,"pose":"sit","action":"study","label":"坐下写作业","dir":"up","standX":532,"standY":552}],"npcs":[],"spawn":{"x":450,"y":542},"exit":{"x":450,"y":584,"r":125}},"dorm8":{"type":"dorm8","label":"宿舍","w":900,"h":620,"floor":"#d8c2a0","floor2":"#cbb28c","wall":"#f2e8d2","accent":"#66788f","furniture":[{"kind":"wardrobe","x":330,"y":34,"w":240,"h":56},{"kind":"bunk","x":52,"y":140,"w":176,"h":92},{"kind":"bunk","x":672,"y":140,"w":176,"h":92},{"kind":"bunk","x":52,"y":330,"w":176,"h":92},{"kind":"bunk","x":672,"y":330,"w":176,"h":92},{"kind":"desk","x":370,"y":470,"w":160,"h":56},{"kind":"plant","x":286,"y":52,"w":44,"h":44},{"kind":"plant","x":580,"y":52,"w":44,"h":44}],"seats":[{"id":"bed-l0-upper","x":185,"y":164,"pose":"lie","action":"rest","label":"躺下休息（上铺）","dir":"right","standX":266,"standY":164},{"id":"bed-l0-lower","x":185,"y":208,"pose":"lie","action":"rest","label":"躺下休息（下铺）","dir":"right","standX":266,"standY":208},{"id":"bed-r0-upper","x":715,"y":164,"pose":"lie","action":"rest","label":"躺下休息（上铺）","dir":"left","standX":634,"standY":164},{"id":"bed-r0-lower","x":715,"y":208,"pose":"lie","action":"rest","label":"躺下休息（下铺）","dir":"left","standX":634,"standY":208},{"id":"bed-l1-upper","x":185,"y":354,"pose":"lie","action":"rest","label":"躺下休息（上铺）","dir":"right","standX":266,"standY":354},{"id":"bed-l1-lower","x":185,"y":398,"pose":"lie","action":"rest","label":"躺下休息（下铺）","dir":"right","standX":266,"standY":398},{"id":"bed-r1-upper","x":715,"y":354,"pose":"lie","action":"rest","label":"躺下休息（上铺）","dir":"left","standX":634,"standY":354},{"id":"bed-r1-lower","x":715,"y":398,"pose":"lie","action":"rest","label":"躺下休息（下铺）","dir":"left","standX":634,"standY":398},{"id":"dorm-desk","x":450,"y":552,"pose":"sit","action":"study","label":"坐下写作业","dir":"up","standX":532,"standY":552}],"npcs":[],"spawn":{"x":450,"y":542},"exit":{"x":450,"y":584,"r":125}},"market":{"type":"market","label":"超市","w":940,"h":640,"floor":"#e3e8ea","floor2":"#d2dade","wall":"#eef4f2","accent":"#1f8a80","furniture":[{"kind":"shelf","x":110,"y":176,"w":320,"h":56,"goods":"snack"},{"kind":"shelf","x":510,"y":176,"w":320,"h":56,"goods":"drink"},{"kind":"shelf","x":110,"y":306,"w":320,"h":56,"goods":"snack"},{"kind":"shelf","x":510,"y":306,"w":320,"h":56,"goods":"drink"},{"kind":"shelf","x":110,"y":436,"w":320,"h":56,"goods":"snack"},{"kind":"shelf","x":510,"y":436,"w":320,"h":56,"goods":"drink"},{"kind":"counter","x":640,"y":536,"w":240,"h":62},{"kind":"crates","x":110,"y":530,"w":150,"h":66},{"kind":"fridge","x":60,"y":60,"w":130,"h":74}],"seats":[],"npcs":[{"x":760,"y":524,"name":"收银员","role":"cashier","lines":["欢迎光临","结账请到这边","新到的面包在货架上"]}],"spawn":{"x":470,"y":562},"exit":{"x":470,"y":604,"r":125}},"library":{"type":"library","label":"藏书室","w":940,"h":640,"floor":"#d9c096","floor2":"#cbae7e","wall":"#f0e4c8","accent":"#8a6b4a","furniture":[{"kind":"bookshelf","x":70,"y":44,"w":800,"h":62},{"kind":"bookshelf","x":52,"y":170,"w":58,"h":300},{"kind":"bookshelf","x":830,"y":170,"w":58,"h":300},{"kind":"table","x":205,"y":258,"w":190,"h":84},{"kind":"table","x":205,"y":420,"w":190,"h":84},{"kind":"table","x":545,"y":258,"w":190,"h":84},{"kind":"table","x":545,"y":420,"w":190,"h":84}],"seats":[{"id":"read-0-0n","x":252,"y":232,"pose":"sit","action":"read","label":"坐下看书","dir":"down","standX":170,"standY":232},{"id":"read-0-0s","x":348,"y":368,"pose":"sit","action":"read","label":"坐下看书","dir":"up","standX":430,"standY":368},{"id":"read-1-0n","x":252,"y":394,"pose":"sit","action":"read","label":"坐下看书","dir":"down","standX":170,"standY":394},{"id":"read-1-0s","x":348,"y":530,"pose":"sit","action":"read","label":"坐下看书","dir":"up","standX":430,"standY":530},{"id":"read-0-1n","x":592,"y":232,"pose":"sit","action":"read","label":"坐下看书","dir":"down","standX":510,"standY":232},{"id":"read-0-1s","x":688,"y":368,"pose":"sit","action":"read","label":"坐下看书","dir":"up","standX":770,"standY":368},{"id":"read-1-1n","x":592,"y":394,"pose":"sit","action":"read","label":"坐下看书","dir":"down","standX":510,"standY":394},{"id":"read-1-1s","x":688,"y":530,"pose":"sit","action":"read","label":"坐下看书","dir":"up","standX":770,"standY":530}],"npcs":[],"spawn":{"x":470,"y":562},"exit":{"x":470,"y":604,"r":125}},"bookstore":{"type":"bookstore","label":"书店","w":800,"h":580,"floor":"#e0cda6","floor2":"#d2ba8e","wall":"#f4ead2","accent":"#c98a2d","furniture":[{"kind":"bookshelf","x":70,"y":44,"w":660,"h":62},{"kind":"bookshelf","x":52,"y":170,"w":58,"h":300},{"kind":"bookshelf","x":690,"y":170,"w":58,"h":300},{"kind":"bookshelf","x":250,"y":250,"w":300,"h":58},{"kind":"counter","x":520,"y":452,"w":200,"h":60},{"kind":"table","x":190,"y":420,"w":170,"h":76}],"seats":[{"id":"read-0","x":275,"y":522,"pose":"sit","action":"read","label":"坐下看书","dir":"up","standX":356,"standY":522}],"npcs":[{"x":620,"y":440,"name":"店员","role":"cashier","lines":["新到的练习册在这边","需要什么书？"]}],"spawn":{"x":400,"y":502},"exit":{"x":400,"y":544,"r":125}},"clinic":{"type":"clinic","label":"医务室","w":800,"h":580,"floor":"#e6efec","floor2":"#d4e2dc","wall":"#f2f7f4","accent":"#5b8c5a","furniture":[{"kind":"bed","x":60,"y":130,"w":190,"h":82},{"kind":"bed","x":60,"y":268,"w":190,"h":82},{"kind":"bed","x":60,"y":406,"w":190,"h":82},{"kind":"medicine","x":520,"y":44,"w":220,"h":70},{"kind":"desk","x":520,"y":250,"w":170,"h":56},{"kind":"plant","x":700,"y":440,"w":46,"h":46}],"seats":[{"id":"clinic-bed0","x":200,"y":171,"pose":"lie","action":"rest","label":"躺下休息","dir":"right","standX":282,"standY":171},{"id":"clinic-bed1","x":200,"y":309,"pose":"lie","action":"rest","label":"躺下休息","dir":"right","standX":282,"standY":309},{"id":"clinic-bed2","x":200,"y":447,"pose":"lie","action":"rest","label":"躺下休息","dir":"right","standX":282,"standY":447},{"id":"clinic-chair","x":605,"y":332,"pose":"sit","action":"wait","label":"坐下等候","dir":"up","standX":688,"standY":332}],"npcs":[{"x":452,"y":278,"name":"医务室阿姨","role":"wang","lines":["哎哟同学，哪儿不舒服呀？","先坐下，阿姨给你量量","多喝热水，听阿姨的","装病的小眼神，阿姨一眼就看穿","板蓝根备着呢，甜的"]}],"spawn":{"x":400,"y":502},"exit":{"x":400,"y":544,"r":125}},"hall":{"type":"hall","label":"主楼大厅","w":1020,"h":660,"floor":"#e9dfc6","floor2":"#dbcdaa","wall":"#f8f1de","accent":"#e8732a","furniture":[{"kind":"slogan","x":210,"y":30,"w":600,"h":84,"collide":false,"text":"崇德笃学 · 追求卓越"},{"kind":"notice","x":70,"y":150,"w":210,"h":110,"collide":false},{"kind":"notice","x":740,"y":150,"w":210,"h":110,"collide":false},{"kind":"stairs","x":820,"y":330,"w":150,"h":240},{"kind":"plant","x":80,"y":330,"w":54,"h":54},{"kind":"plant","x":80,"y":470,"w":54,"h":54},{"kind":"bench","x":235,"y":336,"w":190,"h":48},{"kind":"bench","x":235,"y":456,"w":190,"h":48},{"kind":"bench","x":415,"y":336,"w":190,"h":48},{"kind":"bench","x":415,"y":456,"w":190,"h":48}],"seats":[{"id":"hall-bench-0-0","x":330,"y":408,"pose":"sit","action":"rest","label":"坐下休息","dir":"up","standX":414,"standY":436},{"id":"hall-bench-1-0","x":330,"y":528,"pose":"sit","action":"rest","label":"坐下休息","dir":"up","standX":414,"standY":556},{"id":"hall-bench-0-1","x":510,"y":408,"pose":"sit","action":"rest","label":"坐下休息","dir":"up","standX":594,"standY":436},{"id":"hall-bench-1-1","x":510,"y":528,"pose":"sit","action":"rest","label":"坐下休息","dir":"up","standX":594,"standY":556}],"npcs":[],"spawn":{"x":510,"y":582},"exit":{"x":510,"y":624,"r":125}},"equipment":{"type":"equipment","label":"器材室·更衣室","w":900,"h":620,"floor":"#d5d8d2","floor2":"#c2c7c0","wall":"#ecefe8","accent":"#7a8aa0","furniture":[{"kind":"locker","x":90,"y":40,"w":720,"h":62},{"kind":"rack","x":60,"y":190,"w":190,"h":110,"balls":"basket"},{"kind":"rack","x":60,"y":350,"w":190,"h":110,"balls":"football"},{"kind":"rack","x":650,"y":190,"w":190,"h":110,"balls":"racket"},{"kind":"mat","x":330,"y":230,"w":240,"h":150,"collide":false},{"kind":"bench","x":620,"y":300,"w":230,"h":46},{"kind":"bench","x":620,"y":450,"w":230,"h":46},{"kind":"crates","x":330,"y":442,"w":240,"h":62}],"seats":[{"id":"equip-bench-0","x":735,"y":370,"pose":"sit","action":"rest","label":"坐下换鞋","dir":"up","standX":735,"standY":404},{"id":"equip-bench-1","x":735,"y":520,"pose":"sit","action":"rest","label":"坐下换鞋","dir":"up","standX":735,"standY":554}],"npcs":[],"spawn":{"x":450,"y":542},"exit":{"x":450,"y":584,"r":125}},"bath":{"type":"bath","label":"洗澡间·水房","w":940,"h":620,"floor":"#d7e6ea","floor2":"#c2d8de","wall":"#eaf3f5","accent":"#3d8fa8","furniture":[{"kind":"shower","x":70,"y":56,"w":120,"h":150},{"kind":"shower","x":206,"y":56,"w":120,"h":150},{"kind":"shower","x":342,"y":56,"w":120,"h":150},{"kind":"shower","x":478,"y":56,"w":120,"h":150},{"kind":"shower","x":614,"y":56,"w":120,"h":150},{"kind":"shower","x":750,"y":56,"w":120,"h":150},{"kind":"bench","x":330,"y":300,"w":280,"h":48},{"kind":"sink","x":78,"y":492,"w":104,"h":58,"faucet":true},{"kind":"sink","x":214,"y":492,"w":104,"h":58,"faucet":true},{"kind":"sink","x":350,"y":492,"w":104,"h":58,"faucet":true},{"kind":"sink","x":486,"y":492,"w":104,"h":58,"faucet":true},{"kind":"sink","x":622,"y":492,"w":104,"h":58,"faucet":true},{"kind":"sink","x":758,"y":492,"w":104,"h":58,"faucet":true},{"kind":"poster","x":390,"y":408,"w":160,"h":52,"collide":false,"text":"节约用水"}],"seats":[{"id":"bath-bench","x":470,"y":374,"pose":"sit","action":"rest","label":"坐下休息","dir":"up","standX":470,"standY":410}],"npcs":[],"spawn":{"x":470,"y":542},"exit":{"x":470,"y":584,"r":125}},"toilet-m":{"type":"toilet-m","label":"男厕所","w":800,"h":580,"floor":"#e2e8e6","floor2":"#cfdad6","wall":"#eef3f1","accent":"#3a6ea8","furniture":[{"kind":"stall","x":56,"y":56,"w":116,"h":150},{"kind":"stall","x":188,"y":56,"w":116,"h":150},{"kind":"stall","x":320,"y":56,"w":116,"h":150},{"kind":"stall","x":452,"y":56,"w":116,"h":150},{"kind":"urinal","x":612,"y":66,"w":104,"h":72},{"kind":"urinal","x":612,"y":158,"w":104,"h":72},{"kind":"urinal","x":612,"y":250,"w":104,"h":72},{"kind":"urinal","x":612,"y":342,"w":104,"h":72},{"kind":"sink","x":120,"y":452,"w":104,"h":58},{"kind":"sink","x":270,"y":452,"w":104,"h":58},{"kind":"sink","x":420,"y":452,"w":104,"h":58},{"kind":"sink","x":570,"y":452,"w":104,"h":58},{"kind":"mirror","x":120,"y":396,"w":554,"h":40,"collide":false},{"kind":"poster","x":315,"y":280,"w":170,"h":50,"collide":false,"text":"男厕所"}],"seats":[],"npcs":[],"spawn":{"x":400,"y":502},"exit":{"x":400,"y":544,"r":125}},"toilet-f":{"type":"toilet-f","label":"女厕所","w":800,"h":580,"floor":"#e8e4e6","floor2":"#d8ced2","wall":"#f3eef0","accent":"#c05a7a","furniture":[{"kind":"stall","x":48,"y":56,"w":106,"h":150},{"kind":"stall","x":168,"y":56,"w":106,"h":150},{"kind":"stall","x":288,"y":56,"w":106,"h":150},{"kind":"stall","x":408,"y":56,"w":106,"h":150},{"kind":"stall","x":528,"y":56,"w":106,"h":150},{"kind":"stall","x":648,"y":56,"w":106,"h":150},{"kind":"sink","x":120,"y":452,"w":104,"h":58},{"kind":"sink","x":270,"y":452,"w":104,"h":58},{"kind":"sink","x":420,"y":452,"w":104,"h":58},{"kind":"sink","x":570,"y":452,"w":104,"h":58},{"kind":"mirror","x":120,"y":396,"w":554,"h":40,"collide":false},{"kind":"poster","x":315,"y":280,"w":170,"h":50,"collide":false,"text":"女厕所"}],"seats":[],"npcs":[],"spawn":{"x":400,"y":502},"exit":{"x":400,"y":544,"r":125}},"guard":{"type":"guard","label":"保安室","w":680,"h":520,"floor":"#dcc7a4","floor2":"#cdb48e","wall":"#f2e8d2","accent":"#a8432f","furniture":[{"kind":"desk","x":240,"y":190,"w":200,"h":60},{"kind":"cabinet","x":60,"y":50,"w":170,"h":62},{"kind":"bed","x":60,"y":330,"w":190,"h":82},{"kind":"plant","x":560,"y":60,"w":48,"h":48}],"seats":[{"id":"guard-chair","x":340,"y":276,"pose":"sit","action":"rest","label":"坐下值班","dir":"up","standX":424,"standY":276},{"id":"guard-bed","x":200,"y":371,"pose":"lie","action":"rest","label":"躺下休息","dir":"right","standX":282,"standY":371}],"npcs":[{"x":452,"y":218,"name":"门卫大爷","role":"guard","lines":["同学，出入要登记","放学路上注意安全"]}],"spawn":{"x":340,"y":442},"exit":{"x":340,"y":484,"r":125}}}};
const ENTRANCES = INTERIOR_DATA.ENTRANCES, INTERIORS = INTERIOR_DATA.INTERIORS;
const entranceById = id => ENTRANCES.find(e => e.id === id) || null;
function interiorHits(scene, x, y, r) {
  const ent = entranceById(scene);
  const L = ent ? INTERIORS[ent.type] : INTERIORS[scene];
  if (!L) return true;
  if (x < 36 + r || x > L.w - 36 - r || y < 36 + r || y > L.h - 30 - r) return true;
  for (const f of L.furniture) {
    if (f.collide === false) continue;
    const nx = Math.max(f.x, Math.min(x, f.x + f.w));
    const ny = Math.max(f.y, Math.min(y, f.y + f.h));
    const dx = x - nx, dy = y - ny;
    if (dx * dx + dy * dy < r * r) return true;
  }
  return false;
}

export class CampusRoom {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env;
    this.players = new Map();   // ws -> player
    this.bySecret = new Map();  // secret -> id
    this.chat = [];
    this.notes = null;   // [{id,name,cohort,text,at,image,replies:[{id,noteId,name,cohort,text,at}]}]
    this.noteSeq = null; // {note, reply} 自增 id 计数（持久化，防重启后 id 重用）
    this.activities = new Map(); // zoneId -> 活动状态（同主版本协议）
    this.seatTaken = new Map();  // `${scene}/${seatId}` -> playerId（室内座位占用）
    this.weather = null; this.weatherAt = 0; // 深州真实天气缓存（Open-Meteo）
    this.checkins = null;  // { '名字|届别': [spotId] }
    this.announce = undefined; // 公告 {title,body,at} | null
    this.phoneTaken = new Map(); // phoneId -> playerId（墙式电话占用）
    this.peak = undefined;      // 历史最高同时在线 {count, at}（DO storage 'peak'）
    this.memoirCreators = undefined; // 已创建回忆录的人（名字|届别 Set，DO storage 'memoirCreators'）
    this.hideGame = null; // 躲猫猫一局状态（仅内存，见 hidePub）
  }
  async loadNotes() {
    if (this.notes) return this.notes;
    this.notes = (await this.ctx.storage.get('notes')) || [];
    this.noteSeq = (await this.ctx.storage.get('noteSeq')) || { note: 0, reply: 0 };
    let changed = false;
    // 兼容旧留言：补 id 与 replies，并把计数抬到已有最大值之上
    this.notes.forEach(n => {
      if (!Number(n.id)) { n.id = ++this.noteSeq.note; changed = true; }
      else if (n.id > this.noteSeq.note) this.noteSeq.note = n.id;
      if (!Array.isArray(n.replies)) { n.replies = []; changed = true; }
      if (!Array.isArray(n.likeBy)) { n.likeBy = []; changed = true; }
      n.likes = n.likeBy.length;
      n.replies.forEach(r => {
        if (!Number(r.id)) { r.id = ++this.noteSeq.reply; changed = true; }
        else if (r.id > this.noteSeq.reply) this.noteSeq.reply = r.id;
        if (r.noteId !== n.id) r.noteId = n.id;
        if (!Array.isArray(r.likeBy)) { r.likeBy = []; changed = true; }
        r.likes = r.likeBy.length;
      });
    });
    if (changed) await this.saveNotes();
    return this.notes;
  }
  async saveNotes() {
    await this.ctx.storage.put('notes', this.notes);
    await this.ctx.storage.put('noteSeq', this.noteSeq);
  }
  async loadCheckins() {
    if (!this.checkins) this.checkins = (await this.ctx.storage.get('checkins')) || {};
    return this.checkins;
  }
  phoneBusyObj() {
    const o = {}; this.phoneTaken.forEach((pid, phone) => { o[phone] = pid; }); return o;
  }
  releasePhone(p, silent) {
    if (!p.phone) return;
    if (this.phoneTaken.get(p.phone) === p.id) this.phoneTaken.delete(p.phone);
    p.phone = null;
    if (!silent) {
      this.broadcast({ type: 'player_phone', id: p.id, phone: null });
      this.broadcast({ type: 'phone_state', phones: this.phoneBusyObj() });
    }
  }
  async loadPeak() {
    if (this.peak === undefined) {
      const p = await this.ctx.storage.get('peak');
      this.peak = p && Number(p.count) > 0
        ? { count: Math.floor(Number(p.count)), at: Number(p.at) || null }
        : { count: 0, at: null };
    }
    return this.peak;
  }
  async noteOnlinePeak() { // 在线人数变化（有人加入）时调用，破纪录才落盘
    await this.loadPeak();
    if (this.players.size > this.peak.count) {
      this.peak = { count: this.players.size, at: Date.now() };
      try { await this.ctx.storage.put('peak', this.peak); } catch (e) {}
    }
    return this.peak;
  }
  peakFields() { const p = this.peak || { count: 0, at: null };
    return { peak: p.count, peakAt: p.at }; }
  async loadMemoirCreators() {
    if (this.memoirCreators === undefined) {
      const a = await this.ctx.storage.get('memoirCreators');
      this.memoirCreators = new Set(Array.isArray(a)
        ? a.filter(x => typeof x === 'string') : []);
    }
    return this.memoirCreators;
  }
  async noteMemoirCreated(key) { // 按名字+届别去重，重复生成只算一次
    await this.loadMemoirCreators();
    if (this.memoirCreators.has(key)) return false;
    this.memoirCreators.add(key);
    try { await this.ctx.storage.put('memoirCreators', [...this.memoirCreators]); } catch (e) {}
    return true;
  }
  async loadAnnounce() {
    if (this.announce === undefined)
      this.announce = (await this.ctx.storage.get('announce')) || null;
    return this.announce;
  }
  async authorCodeOk(code) {
    if (typeof code !== 'string' || !code) return false;
    const want = this.env && this.env.AUTHOR_CODE
      ? await sha256Hex(this.env.AUTHOR_CODE) : AUTHOR_CODE_HASH;
    return (await sha256Hex(code)) === want;
  }
  broadcast(obj, exceptWs) {
    const s = JSON.stringify(obj);
    for (const [ws] of this.players) if (ws !== exceptWs) { try { ws.send(s); } catch (e) {} }
  }
  pub(p) {
    return { id: p.id, name: p.name, cohort: p.cohort, gender: p.gender, hair: p.hair,
             x: Math.round(p.x), y: Math.round(p.y), dir: p.dir, moving: p.moving,
             activity: p.activity || null, scene: p.scene || 'outdoor',
             pose: p.pose || null, seat: p.seat || null, title: p.title || null,
             phone: p.phone || null, author: !!p.author };
  }
  actList() {
    return [...this.activities.values()].map(a => ({
      zone: a.zone, kind: a.kind, state: a.state, startedAt: a.startedAt, seed: a.seed,
      players: [...a.members.entries()].map(([id, slot]) => ({ id, slot }))
        .sort((x, y) => x.slot - y.slot),
      ball: a.kind === 'bb' && a.ball ? this.bbBallPub(a.ball) : undefined }));
  }
  /* 篮球手动操作球权（同主版本协议）：held/flight/free */
  bbBallPub(b) {
    return { holder: b.holder, state: b.state, lastShot: b.lastShot || null,
      x: Math.round(b.x), y: Math.round(b.y),
      flight: b.flight ? { ...b.flight,
        fromX: Math.round(b.flight.fromX), fromY: Math.round(b.flight.fromY),
        landX: Math.round(b.flight.landX || 0), landY: Math.round(b.flight.landY || 0) } : null };
  }
  bbDropBall(a, x, y) {
    if (!a.ball) return;
    a.ball.holder = null; a.ball.state = 'free'; a.ball.flight = null;
    a.ball.x = x; a.ball.y = y;
  }
  bbFinishFlight(a, seq) {
    const b = a.ball;
    if (!b || !b.flight || b.flight.seq !== seq) return;
    const f = b.flight;
    if (f.kind === 'pass') {
      const to = [...this.players.values()].find(p => p.id === f.toId);
      if (to && a.members.has(to.id)) {
        b.holder = to.id; b.state = 'held'; b.flight = null; b.x = to.x; b.y = to.y;
      } else this.bbDropBall(a, f.landX, f.landY);
    } else { b.lastShot = { seq, shooter: f.shooter, score: !!f.score };
             this.bbDropBall(a, f.landX, f.landY); }
    this.broadcastActs();
  }
  broadcastActs() { this.broadcast({ type: 'activities', serverNow: Date.now(), list: this.actList() }); }
  actRefresh(a) {
    const n = a.members.size;
    if (n === 0) { this.activities.delete(a.zone); return; }
    if (n >= (a.kind === 'bb' ? 1 : 2)) {
      if (a.state !== 'playing') {
        a.state = 'playing'; a.startedAt = Date.now();
        a.seed = new DataView(crypto.getRandomValues(new Uint8Array(4)).buffer).getUint32(0, true);
      }
    } else { a.state = 'waiting'; a.startedAt = null; }
  }
  actLeave(p, silent) {
    if (!p.activity) return;
    const a = this.activities.get(p.activity);
    p.activity = null;
    if (a) {
      if (a.kind === 'bb' && a.ball && a.ball.holder === p.id) {
        const z = zoneById(a.zone);
        this.bbDropBall(a, Math.max(z.x + 16, Math.min(z.x + z.w - 16, p.x)),
                           Math.max(z.y + 16, Math.min(z.y + z.h - 16, p.y)));
      }
      a.members.delete(p.id); this.actRefresh(a);
    }
    if (!silent) this.broadcastActs();
  }
  freeSeat(p) {
    if (p.seat && this.seatTaken.get(p.scene + '/' + p.seat) === p.id)
      this.seatTaken.delete(p.scene + '/' + p.seat);
    p.seat = null; p.pose = null;
  }
  broadcastScene(p) {
    const s = JSON.stringify({ type: 'player_scene', id: p.id, scene: p.scene,
      x: Math.round(p.x), y: Math.round(p.y), dir: p.dir, moving: false,
      pose: p.pose || null, seat: p.seat || null });
    for (const [ws, o] of this.players)
      if (this.canSeePos(o, p)) { try { ws.send(s); } catch (e) {} }
  }
  broadcastDormTalk(p, line, text) {
    const s = JSON.stringify({ type: 'dorm_talk', id: p.id, scene: p.scene,
      line, text, at: Date.now() });
    for (const [ws, o] of this.players)
      if (o.scene === p.scene) { try { ws.send(s); } catch (e) {} }
  }

  /* ---------- 躲猫猫小游戏（服务端权威，同主版本协议） ----------
     一人发起当找的人，靠近发起人加入当躲的人；躲藏30秒找的人冻结，
     寻找时间 90+45×躲的人数（上限300秒）；进行中双方位置互不下发，
     同场景靠近340px才下发；碰到（≤75px）抓到，被抓变帮手一起找。
     小雷达：寻找阶段每10秒只给找人方发一次躲的人大概位置
     （240px网格取整、室内按门口位置、不带名字），小地图闪一下消失。 */
  hidePub() {
    const g = this.hideGame; if (!g) return null;
    return { phase: g.phase, hostId: g.hostId, seekerId: g.seekerId,
      endsAt: g.endsAt, seekMs: g.seekMs, result: g.result || null,
      players: [...g.players.values()].map(r => ({ id: r.id, name: r.name,
        cohort: r.cohort, role: r.role, caughtBy: r.caughtBy || null })) };
  }
  hideBroadcast(event) {
    this.broadcast({ type: 'hide_state', hide: this.hidePub(),
      event: event || null, serverNow: Date.now() });
  }
  maxSpeedFor(p) {
    if (p.author) return AUTHOR_MAX_SPEED;
    const g = this.hideGame;
    const r = g && g.phase === 'hiding' ? g.players.get(p.id) : null;
    return r && r.role === 'hider' ? 390 : 325; // 躲藏阶段躲的人客户端295
  }
  hideClearTimers() {
    if (this.hideGame) { this.hideGame.timers.forEach(t => clearTimeout(t));
      this.hideGame.timers = []; }
  }
  playerById(id) { return [...this.players.values()].find(p => p.id === id) || null; }
  canSeePos(viewer, target) {
    const g = this.hideGame;
    if (!g || (g.phase !== 'hiding' && g.phase !== 'seeking')) return true;
    const v = g.players.get(viewer.id), t = g.players.get(target.id);
    if (!v || !t) return true;
    const seekSide = r => r === 'seeker' || r === 'helper';
    if (seekSide(v.role) && seekSide(t.role)) return true;
    if (viewer.scene !== target.scene) return false;
    return Math.hypot(viewer.x - target.x, viewer.y - target.y) <= 340;
  }
  hideEnd(winner, reason) {
    const g = this.hideGame;
    if (!g || g.phase === 'finished') return;
    this.hideClearTimers();
    g.phase = 'finished'; g.endsAt = null;
    const survivors = [...g.players.values()].filter(r => r.role === 'hider').map(r => r.name);
    const caught = [...g.players.values()].filter(r => r.role === 'helper')
      .map(r => ({ name: r.name, by: r.caughtBy || '' }));
    const seeker = g.players.get(g.seekerId);
    g.result = { winner, reason: reason || '', survivors, caught,
      seekerName: seeker ? seeker.name : '' };
    this.hideBroadcast(winner === 'seekers'
      ? '🏆 躲猫猫结束：躲的人全被抓到了，找的人赢！'
      : '🏆 躲猫猫结束：还有 ' + survivors.length + ' 人没被找到，躲的人赢！');
    g.timers.push(setTimeout(() => {
      if (this.hideGame === g) { this.hideGame = null; this.hideBroadcast(); } }, 5000)); // 结算5秒后清局，可再发起
  }
  hideCatchCheck() {
    const g = this.hideGame;
    if (!g || g.phase !== 'seeking') return;
    const seekSide = r => r === 'seeker' || r === 'helper';
    const events = [];
    const seekers = [...g.players.values()].filter(r => seekSide(r.role));
    for (const h of [...g.players.values()].filter(r => r.role === 'hider')) {
      const hp = this.playerById(h.id); if (!hp) continue;
      for (const sr of seekers) {
        const sp = this.playerById(sr.id); if (!sp) continue;
        if (sp.scene === hp.scene && Math.hypot(sp.x - hp.x, sp.y - hp.y) <= 75) {
          h.role = 'helper'; h.caughtBy = sp.name;
          events.push('🎉 ' + sp.name + ' 抓到了 ' + hp.name + '！' + hp.name + ' 加入寻找队');
          break;
        }
      }
    }
    if (!events.length) return;
    if (![...g.players.values()].some(r => r.role === 'hider')) this.hideEnd('seekers');
    else this.hideBroadcast(events.join('；'));
  }
  hideLeave(p) {
    const g = this.hideGame;
    if (!g || !g.players.has(p.id)) return;
    const r = g.players.get(p.id);
    g.players.delete(p.id);
    if (g.phase === 'lobby') {
      if (p.id === g.hostId) { this.hideClearTimers(); this.hideGame = null;
        this.hideBroadcast('🫣 躲猫猫取消了（发起人退出了）'); }
      else this.hideBroadcast(p.name + ' 退出了躲猫猫');
      return;
    }
    if (g.phase === 'finished') {
      if (!g.players.size) { this.hideClearTimers(); this.hideGame = null; this.hideBroadcast(); }
      else this.hideBroadcast();
      return;
    }
    if (r.role === 'seeker') {
      const helper = [...g.players.values()].find(x => x.role === 'helper');
      if (helper) { helper.role = 'seeker'; g.seekerId = helper.id; g.hostId = helper.id;
        this.hideBroadcast('👀 找的人退出了，' + helper.name + ' 接替继续找！'); }
      else this.hideEnd('hiders', '找的人退出了');
    } else if (r.role === 'hider') {
      if (![...g.players.values()].some(x => x.role === 'hider')) this.hideEnd('seekers');
      else this.hideBroadcast(p.name + ' 退出了躲猫猫');
    } else this.hideBroadcast(p.name + ' 退出了躲猫猫');
  }
  hideRevealTo(p, ws) { // 移动后把靠近的对方位置补发给自己
    const g = this.hideGame;
    if (!g || (g.phase !== 'hiding' && g.phase !== 'seeking')) return;
    if (!g.players.has(p.id)) return;
    const list = [...this.players.values()]
      .filter(o => o.id !== p.id && g.players.has(o.id) && this.canSeePos(p, o))
      .map(o => ({ id: o.id, x: Math.round(o.x), y: Math.round(o.y), dir: o.dir,
        moving: o.moving, scene: o.scene || 'outdoor', pose: o.pose || null, seat: o.seat || null }));
    if (list.length) { try { ws.send(JSON.stringify({ type: 'positions', players: list })); } catch (e) {} }
  }
  hideRadarPing(g) { // 雷达扫描：只发给找人方，坐标粗略取整
    if (this.hideGame !== g || g.phase !== 'seeking') return;
    const GRID = 240;
    const blips = [...g.players.values()].filter(r => r.role === 'hider')
      .map(r => this.playerById(r.id)).filter(Boolean).map(p => {
        // 室内按所在建筑门口扫（returnX 可能为0/过期，不能只靠它，否则室内扫不到）
        const ent = p.scene !== 'outdoor' ? entranceById(p.scene) : null;
        const x = ent ? ent.doorX : (p.scene === 'outdoor' ? p.x : (p.returnX || p.x));
        const y = ent ? ent.doorY : (p.scene === 'outdoor' ? p.y : (p.returnY || p.y));
        return { x: Math.floor(x / GRID) * GRID + GRID / 2,
                 y: Math.floor(y / GRID) * GRID + GRID / 2,
                 indoor: p.scene !== 'outdoor' };
      });
    const msg = JSON.stringify({ type: 'hide_radar', at: Date.now(), blips });
    const seekSide = r => r === 'seeker' || r === 'helper';
    for (const [ws, p] of this.players) {
      const r = g.players.get(p.id);
      if (r && seekSide(r.role)) { try { ws.send(msg); } catch (e) {} }
    }
  }
  hideRadarLoop(g) { // 寻找开始先扫一次，之后每10秒扫一次（清局时随 timers 一起清）
    this.hideRadarPing(g);
    g.timers.push(setTimeout(() => {
      if (this.hideGame === g && g.phase === 'seeking') this.hideRadarLoop(g);
    }, 10000));
  }
  broadcastPositions(mover, exceptWs) { // 位置广播按躲猫猫可见性逐人过滤
    const s = JSON.stringify({ type: 'positions', players: [{ id: mover.id,
      x: Math.round(mover.x), y: Math.round(mover.y), dir: mover.dir, moving: mover.moving,
      scene: mover.scene || 'outdoor', pose: mover.pose || null, seat: mover.seat || null }] });
    for (const [ws, o] of this.players)
      if (ws !== exceptWs && this.canSeePos(o, mover)) { try { ws.send(s); } catch (e) {} }
  }
  async ensureWeather() { // 20分钟缓存，失败保留旧缓存，广播给所有人保证一致
    if (Date.now() - this.weatherAt < 20 * 60 * 1000) return this.weather;
    this.weatherAt = Date.now();
    try {
      const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=37.99&longitude=115.56' +
        '&current=temperature_2m,weather_code,is_day,wind_speed_10m' +
        '&daily=sunrise,sunset,weather_code,temperature_2m_max,temperature_2m_min' +
        '&timezone=Asia%2FShanghai&forecast_days=1');
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json(), cur = j.current || {}, day = j.daily || {};
      const hm = s => { const m = /T(\d{2}):(\d{2})/.exec(s || ''); return m ? (+m[1]) * 60 + (+m[2]) : null; };
      const sunrise = (day.sunrise || [])[0] || '', sunset = (day.sunset || [])[0] || '';
      this.weather = {
        temp: cur.temperature_2m != null ? Math.round(cur.temperature_2m * 10) / 10 : null,
        code: cur.weather_code != null ? cur.weather_code : 1,
        isDay: cur.is_day != null ? cur.is_day : 1,
        wind: cur.wind_speed_10m != null ? Math.round(cur.wind_speed_10m * 10) / 10 : 0,
        sunrise: sunrise.slice(11, 16), sunset: sunset.slice(11, 16),
        sunriseMin: hm(sunrise), sunsetMin: hm(sunset),
        tmax: (day.temperature_2m_max || [])[0] != null ? Math.round(day.temperature_2m_max[0]) : null,
        tmin: (day.temperature_2m_min || [])[0] != null ? Math.round(day.temperature_2m_min[0]) : null,
        date: (day.time || [])[0] || '', at: Date.now() };
      this.broadcast({ type: 'weather', weather: this.weather, serverNow: Date.now() });
    } catch (e) { /* 保留缓存，客户端兜底 */ }
    return this.weather;
  }
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/health') {
      await this.loadPeak();
      return Response.json({ ok: true, online: this.players.size, ...this.peakFields(),
        notes: (await this.loadNotes()).length,
        memoirCount: (await this.loadMemoirCreators()).size });
    }
    if (url.pathname === '/api/notes') return Response.json((await this.loadNotes()).slice(-200));
    if (url.pathname === '/api/weather') return Response.json(await this.ensureWeather());
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('expected websocket', { status: 426 });
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.accept();
    let me = null;
    const send = o => { try { server.send(JSON.stringify(o)); } catch (e) {} };
    server.addEventListener('message', async ev => {
      let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (m.type === 'join' && !me) {
        const name = clean(m.name, 12);
        const cohort = name === AUTHOR_NAME ? '' : clean(m.cohort, 6); // 作者测试不用届别
        if (!name || (name !== AUTHOR_NAME && !/^\d{4}$/.test(cohort))) return send({ type: 'join_rejected', reason: '姓名或届别不正确' });
        if (isBannedName(name)) return send({ type: 'join_rejected', reason: '这个名字不能用，换个名字吧' });
        // 作者测试在入口输口令：对了直接进并获权益，错了不进游戏（退回入口重输）
        const isAuthor = name === AUTHOR_NAME && (await this.authorCodeOk(m.authorCode));
        if (name === AUTHOR_NAME && !isAuthor) return send({ type: 'join_rejected', reason: '作者口令不正确' });
        let id = m.secret && this.bySecret.get(m.secret);
        const secret = id ? m.secret : hex(24);
        if (!id) id = hex(8);
        const myCheckins = (((await this.loadCheckins())[name + '|' + cohort]) || []).slice();
        me = { id, secret, name, cohort, checkins: myCheckins,
          title: myCheckins.length >= CHECKINS.length ? CHECKIN_TITLE : null,
          gender: m.gender === 'female' ? 'female' : 'male',
          hair: /^[mf][1-4]$/.test(m.hair || '') ? m.hair : 'm1',
          x: SPAWN.x + (Math.random() * 60 - 30), y: SPAWN.y,
          dir: 'up', moving: false, activity: null,
          scene: 'outdoor', pose: null, seat: null, returnX: 0, returnY: 0,
          author: isAuthor, lastPosAt: Date.now(), lastChatAt: 0, lastNoteAt: 0, lastReplyAt: 0, lastLikeAt: 0, lastEmoteAt: 0, lastPmAt: 0, lastDormTalkAt: 0, dormTalkIdx: 0, lastDeleteAt: 0, lastAdminAt: 0, phone: null, lastGreetAt: 0, lastMemoirAt: 0 };
        this.players.set(server, me); this.bySecret.set(secret, id);
        await this.noteOnlinePeak(); // 破纪录则更新历史最高并落盘
        send({ type: 'welcome', id, secret, online: this.players.size, ...this.peakFields(),
          serverNow: Date.now(),
          players: [...this.players.values()].map(p => this.pub(p)),
          notes: (await this.loadNotes()).slice(-200), chat: this.chat,
          activities: this.actList(), weather: this.weather,
          announce: await this.loadAnnounce(), checkins: me.checkins, title: me.title, author: me.author,
          phoneBusy: this.phoneBusyObj(),
          memoirCount: (await this.loadMemoirCreators()).size, hide: this.hidePub() });
        this.broadcast({ type: 'player_joined', player: this.pub(me), online: this.players.size,
          ...this.peakFields() }, server);
        this.ensureWeather(); // 过期则刷新并广播 weather
        return;
      }
      if (!me) return;
      if (m.type === 'scene_enter') {
        const ent = entranceById(String(m.building || ''));
        const reject = reason => send({ type: 'scene_rejected', reason });
        if (!ent) return reject('这栋建筑进不去');
        if (me.scene !== 'outdoor') return reject('你已经在室内了，先出去再进');
        if (me.activity) return reject('先退出活动再进建筑');
        if (this.hideGame && this.hideGame.phase === 'hiding' && this.hideGame.seekerId === me.id)
          return reject('闭眼数数中，先别动 🫣');
        if (Math.hypot(me.x - ent.doorX, me.y - ent.doorY) > 120)
          return reject('要走到' + ent.label + '门口才能进去');
        this.releasePhone(me);
        const L = INTERIORS[ent.type];
        me.returnX = me.x; me.returnY = me.y;
        me.scene = ent.id; me.x = L.spawn.x; me.y = L.spawn.y;
        me.dir = 'up'; me.moving = false; me.pose = null; me.seat = null;
        me.lastPosAt = Date.now();
        send({ type: 'scene_changed', scene: me.scene, label: ent.label,
          x: Math.round(me.x), y: Math.round(me.y) });
        this.broadcastScene(me);
        return;
      }
      if (m.type === 'scene_exit') {
        if (me.scene === 'outdoor') return;
        const ent = entranceById(me.scene);
        const L = ent && INTERIORS[ent.type];
        if (!L) return;
        if (Math.hypot(me.x - L.exit.x, me.y - L.exit.y) > L.exit.r + 30)
          return send({ type: 'scene_rejected', reason: '走到门口（下方）才能出去' });
        this.freeSeat(me);
        me.scene = 'outdoor'; me.x = me.returnX; me.y = me.returnY;
        me.dir = 'down'; me.moving = false; me.lastPosAt = Date.now();
        send({ type: 'scene_changed', scene: 'outdoor', label: null,
          x: Math.round(me.x), y: Math.round(me.y) });
        this.broadcastScene(me);
        return;
      }
      if (m.type === 'seat_use') {
        const ent = entranceById(me.scene);
        const L = ent && INTERIORS[ent.type];
        const reject = reason => send({ type: 'scene_rejected', reason });
        if (!L) return reject('先进入建筑再坐下');
        const seat = L.seats.find(st => st.id === String(m.seat || ''));
        if (!seat) return reject('没有这个座位');
        if (me.seat === seat.id) return reject('你已经坐在这里了');
        const taker = this.seatTaken.get(me.scene + '/' + seat.id);
        if (taker && taker !== me.id) return reject('这个座位有人了，换一个吧');
        if (Math.hypot(me.x - seat.x, me.y - seat.y) > 95) return reject('走近一点再坐下');
        this.freeSeat(me);
        this.seatTaken.set(me.scene + '/' + seat.id, me.id);
        me.seat = seat.id; me.pose = seat.pose;
        me.x = seat.x; me.y = seat.y; me.dir = seat.dir; me.moving = false;
        me.lastPosAt = Date.now();
        send({ type: 'seat_changed', seat: seat.id, pose: seat.pose, action: seat.action,
          x: Math.round(me.x), y: Math.round(me.y), dir: me.dir });
        this.broadcastScene(me);
        return;
      }
      if (m.type === 'seat_leave') {
        if (!me.seat) return;
        const ent = entranceById(me.scene);
        const L = ent && INTERIORS[ent.type];
        const seat = L && L.seats.find(st => st.id === me.seat);
        this.freeSeat(me);
        if (seat) { me.x = seat.standX; me.y = seat.standY; }
        me.moving = false; me.lastPosAt = Date.now();
        send({ type: 'seat_left', x: Math.round(me.x), y: Math.round(me.y) });
        this.broadcastScene(me);
        return;
      }
      if (m.type === 'dorm_talk') {
        const reject = reason => send({ type: 'dorm_talk_rejected', reason });
        const ent = entranceById(me.scene);
        if (!ent || (ent.type !== 'dorm' && ent.type !== 'dorm8'))
          return reject('回宿舍躺下再和舍友说话吧');
        if (me.pose !== 'lie' || !me.seat) return reject('先躺到床上再和舍友说话');
        let custom = null; // 带 text = 自己想说的话；不带 = 预设台词轮换
        if (m.text != null) {
          if (typeof m.text !== 'string') return reject('先写点想说的话吧');
          custom = clean(m.text, 200);
          if (!custom) return reject('先写点想说的话吧');
          if ([...custom].length > 30) return reject('太长啦，30字以内慢慢说');
        }
        const now = Date.now();
        if (now - (me.lastDormTalkAt || 0) < 1000) return reject('说慢一点，舍友还没听清');
        me.lastDormTalkAt = now;
        if (custom) { this.broadcastDormTalk(me, -1, custom); return; }
        const line = (me.dormTalkIdx || 0) % DORM_TALK_LINES.length;
        me.dormTalkIdx = line + 1;
        this.broadcastDormTalk(me, line, DORM_TALK_LINES[line]);
        return;
      }
      if (m.type === 'activity_join') {
        const z = zoneById(String(m.zone || ''));
        const reject = reason => send({ type: 'activity_rejected', zone: m.zone, reason });
        if (!z) return reject('没有这个活动区');
        if (me.scene !== 'outdoor') return reject('活动在室外，先出去再来');
        if (this.hideGame && this.hideGame.players.has(me.id)) return reject('先退出躲猫猫再参加活动');
        if (me.activity === z.id) return reject('你已经在这里了');
        if (me.activity) return reject('你已经在参加一个活动了，先退出再来');
        // 点击时坐标：位置同步约5Hz，服务端记录可能滞后一步；坐标合理（速度范围内）就先采纳再判定
        const jx = Number(m.x), jy = Number(m.y);
        if (isFinite(jx) && isFinite(jy) && !fenceHits(jx, jy, 14) &&
            jx > 70 && jx < WORLD.w - 70 && jy > 70 && jy < WORLD.h - 38) {
          const dtJ = Math.max((Date.now() - me.lastPosAt) / 1000, .05);
          if (Math.hypot(jx - me.x, jy - me.y) <= this.maxSpeedFor(me) * dtJ + 120) {
            me.x = jx; me.y = jy; me.lastPosAt = Date.now();
          }
        }
        if (!nearZone(z, me.x, me.y)) return reject('要走近一点才能加入');
        let a = this.activities.get(z.id);
        if (!a) { a = { zone: z.id, kind: z.kind, state: 'waiting', startedAt: null, seed: 0, members: new Map(),
                        ball: z.kind === 'bb' ? { holder: null, state: 'free', x: z.cx, y: z.cy, flight: null } : null };
                  this.activities.set(z.id, a); }
        if (a.members.size >= ACT_CAP[z.kind]) return reject(ACT_FULL_MSG[z.kind]);
        this.releasePhone(me);
        let slot = 0; while ([...a.members.values()].includes(slot)) slot++;
        a.members.set(me.id, slot);
        me.activity = z.id;
        let joinMsg = null;
        if (z.kind === 'bb') { // 手动操作不传送；首位加入者得球
          if (a.ball.state === 'free' && a.members.size === 1) {
            a.ball.holder = me.id; a.ball.state = 'held'; a.ball.x = me.x; a.ball.y = me.y;
            joinMsg = '🏀 球在你手里：摇杆运球跑，点「投篮」！';
          } else joinMsg = '🏀 加入成功：跑位等传球，球落地就去捡！';
          me.lastPosAt = Date.now();
        } else {
          const spot = zoneSpot(z, slot);
          me.x = spot.x; me.y = spot.y; me.moving = false; me.lastPosAt = Date.now();
        }
        this.actRefresh(a);
        send({ type: 'activity_joined', zone: z.id, kind: z.kind, state: a.state, slot,
          message: a.state === 'waiting' ? ACT_WAIT_MSG[z.kind] : joinMsg });
        this.broadcastActs();
        return;
      }
      if (m.type === 'bb_shoot' || m.type === 'bb_pass') {
        const a = me.activity ? this.activities.get(me.activity) : null;
        const z = me.activity ? zoneById(me.activity) : null;
        const reject = reason => send({ type: 'activity_rejected', zone: me.activity, reason });
        if (!a || !z || z.kind !== 'bb' || !a.ball) return reject('先加入篮球场再打球');
        if (a.ball.holder !== me.id || a.ball.state !== 'held') return reject('球不在你手里');
        const now = Date.now();
        if (now - (me.lastBbAt || 0) < 1100) return reject('出手太快了，稍等一下');
        this.bbFlightSeq = (this.bbFlightSeq || 0) + 1;
        const seq = this.bbFlightSeq;
        if (m.type === 'bb_pass') {
          const mates = [...a.members.keys()].filter(id => id !== me.id)
            .map(id => [...this.players.values()].find(p => p.id === id)).filter(Boolean)
            .sort((p1, p2) => Math.hypot(p1.x - me.x, p1.y - me.y) - Math.hypot(p2.x - me.x, p2.y - me.y));
          if (!mates.length) return reject('场上就你一个人，没法传球');
          const to = mates[0];
          me.lastBbAt = now;
          a.ball.holder = null; a.ball.state = 'flight';
          a.ball.flight = { seq, kind: 'pass', shooter: me.id, toId: to.id,
            fromX: me.x, fromY: me.y, landX: to.x, landY: to.y, startedAt: now, dur: 450 };
          setTimeout(() => this.bbFinishFlight(a, seq), 450);
          this.broadcastActs();
          return;
        }
        const hoop = z.hoops.slice().sort((h1, h2) =>
          Math.hypot(h1.x - me.x, h1.y - me.y) - Math.hypot(h2.x - me.x, h2.y - me.y))[0];
        const dist = Math.hypot(hoop.x - me.x, hoop.y - me.y);
        const prob = Math.max(.35, Math.min(.85, .85 - (dist - 70) * .5 / 310));
        const score = Math.random() < prob;
        const dirIn = hoop.x < z.cx ? 1 : -1;
        const landX = score ? hoop.x + dirIn * 8 : hoop.x + dirIn * (52 + Math.random() * 46);
        const landY = hoop.y + (score ? 10 : (Math.random() - .5) * 84);
        me.lastBbAt = now; me.moving = false;
        const dur = Math.round(Math.max(650, Math.min(980, 560 + dist * 1.1)));
        a.ball.holder = null; a.ball.state = 'flight';
        a.ball.flight = { seq, kind: 'shot', shooter: me.id,
          fromX: me.x, fromY: me.y, hoopX: hoop.x, hoopY: hoop.y, score,
          landX: Math.max(z.x + 18, Math.min(z.x + z.w - 18, landX)),
          landY: Math.max(z.y + 18, Math.min(z.y + z.h - 18, landY)),
          startedAt: now, dur };
        a.ball.x = me.x; a.ball.y = me.y;
        setTimeout(() => this.bbFinishFlight(a, seq), dur);
        this.broadcastActs();
        return;
      }
      if (m.type === 'activity_leave') {
        if (me.activity) {
          const z = zoneById(me.activity);
          const x = Number(m.x), y = Number(m.y);
          this.actLeave(me, true);
          if (z && isFinite(x) && isFinite(y) && !fenceHits(x, y, 14) &&
              x > 70 && x < WORLD.w - 70 && y > 70 && y < WORLD.h - 38 &&
              Math.hypot(x - z.cx, y - z.cy) < 520) { me.x = x; me.y = y; }
          me.moving = false; me.lastPosAt = Date.now();
          send({ type: 'activity_left', x: Math.round(me.x), y: Math.round(me.y) });
          this.broadcastActs();
        }
        return;
      }
      if (m.type === 'pos') {
        const x = Number(m.x), y = Number(m.y);
        if (!isFinite(x) || !isFinite(y)) return;
        if (this.hideGame && this.hideGame.phase === 'hiding' && this.hideGame.seekerId === me.id)
          return; // 躲藏阶段找的人原地闭眼，位置冻结
        if (me.scene !== 'outdoor') {
          if (me.seat) return send({ type: 'correction', x: Math.round(me.x), y: Math.round(me.y) });
          const nowI = Date.now(), dtI = Math.max((nowI - me.lastPosAt) / 1000, .05);
          if (Math.hypot(x - me.x, y - me.y) > this.maxSpeedFor(me) * dtI + 40 ||
              interiorHits(me.scene, x, y, 14)) {
            return send({ type: 'correction', x: Math.round(me.x), y: Math.round(me.y) });
          }
          me.x = x; me.y = y; me.lastPosAt = nowI;
          me.dir = ['up','down','left','right'].includes(m.dir) ? m.dir : me.dir;
          me.moving = !!m.moving;
          this.broadcastPositions(me, server);
          this.hideRevealTo(me, server); this.hideCatchCheck();
          return;
        }
        if (me.activity) {
          const a = this.activities.get(me.activity);
          const z = zoneById(me.activity);
          if (z && z.kind === 'bb') { // 手动操作自由跑动，跑远自动退出
            if (x < z.x - 110 || x > z.x + z.w + 110 || y < z.y - 110 || y > z.y + z.h + 110) {
              this.actLeave(me);
              send({ type: 'activity_left', x: Math.round(me.x), y: Math.round(me.y) });
            }
          } else {
            if (a && a.state === 'playing') return; // 动画接管，忽略上报
            if (z && !nearZone(z, x, y)) this.actLeave(me);
            else if (a) return;
          }
        }
        const now = Date.now(), dt = Math.max((now - me.lastPosAt) / 1000, .05);
        if (Math.hypot(x - me.x, y - me.y) > this.maxSpeedFor(me) * dt + 40 || fenceHits(x, y, 14) ||
            x < 70 || x > WORLD.w - 70 || y < 70 || y > WORLD.h - 38) {
          return send({ type: 'correction', x: Math.round(me.x), y: Math.round(me.y) });
        }
        me.x = x; me.y = y; me.lastPosAt = now;
        me.dir = ['up','down','left','right'].includes(m.dir) ? m.dir : me.dir;
        me.moving = !!m.moving;
        if (me.phone) { // 打着电话走远自动挂断释放
          const ph = phoneById(me.phone);
          if (!ph || Math.hypot(me.x - ph.cx, me.y - ph.cy) > 340) this.releasePhone(me);
        }
        if (me.activity) { // 碰到自由球即得球
          const a = this.activities.get(me.activity);
          if (a && a.kind === 'bb' && a.ball && a.ball.state === 'free' &&
              Math.hypot(me.x - a.ball.x, me.y - a.ball.y) <= 40) {
            a.ball.holder = me.id; a.ball.state = 'held';
            a.ball.x = me.x; a.ball.y = me.y;
            this.broadcastActs();
          }
        }
        // 客户端已节流到5Hz，这里直接增量广播单人位置（躲猫猫进行中按可见性过滤）
        this.broadcastPositions(me, server);
        this.hideRevealTo(me, server); this.hideCatchCheck();
      } else if (m.type === 'profile') {
        const newName = clean(m.name, 12);
        if (newName && isBannedName(newName)) return send({ type: 'profile_rejected', reason: '这个名字不能用，换个名字吧',
          profile: { name: me.name, cohort: me.cohort, gender: me.gender, hair: me.hair } });
        // 改形象改成作者测试同样要在入口输对口令（已解锁的保持权益，不用重输）
        if (newName === AUTHOR_NAME && !me.author && !(await this.authorCodeOk(m.authorCode)))
          return send({ type: 'profile_rejected', reason: '作者口令不正确',
            profile: { name: me.name, cohort: me.cohort, gender: me.gender, hair: me.hair } });
        me.name = newName || me.name;
        if (me.name === AUTHOR_NAME && !me.author) { // 入口口令对了，直接获权益
          me.author = true;
          send({ type: 'author_unlocked' });
          this.broadcast({ type: 'player_author', id: me.id, author: true });
        }
        if (me.author && me.name !== AUTHOR_NAME) { // 改名离开作者身份，特权立即失效
          me.author = false;
          this.broadcast({ type: 'player_author', id: me.id, author: false });
        }
        if (me.name === AUTHOR_NAME) me.cohort = ''; // 作者测试无届别
        else if (/^\d{4}$/.test(m.cohort || '')) me.cohort = m.cohort;
        me.gender = m.gender === 'female' ? 'female' : 'male';
        if (/^[mf][1-4]$/.test(m.hair || '')) me.hair = m.hair;
        this.broadcast({ type: 'player_joined', player: this.pub(me), online: this.players.size,
          ...this.peakFields() }, server);
        this.ensureWeather(); // 过期则刷新并广播 weather
      } else if (m.type === 'chat') {
        const text = clean(m.text, 120);
        if (!text || Date.now() - me.lastChatAt < 600) return;
        me.lastChatAt = Date.now();
        const msg = { type: 'chat', id: me.id, name: me.name, cohort: me.cohort, text, at: Date.now(), author: !!me.author };
        this.chat.push(msg); if (this.chat.length > 50) this.chat.shift();
        this.broadcast(msg);
      } else if (m.type === 'note') {
        const text = clean(m.text, 80);
        let image = null;
        if (m.image != null) {
          if (!validImage(m.image)) return send({ type: 'note_rejected', reason: '图片格式不正确或太大了' });
          image = m.image;
        }
        if (!text && !image) return send({ type: 'note_rejected', reason: '留言不能为空' });
        if (Date.now() - me.lastNoteAt < 5000) return send({ type: 'note_rejected', reason: '留言太频繁，稍等几秒' });
        if (me.scene !== 'outdoor')
          return send({ type: 'note_rejected', reason: '留言墙在大门旁，先出去再留言' });
        if (Math.hypot(me.x - WALL.cx, me.y - WALL.cy) > WALL.radius)
          return send({ type: 'note_rejected', reason: '要走到大门旁的留言墙边才能留言' });
        me.lastNoteAt = Date.now();
        const notes = await this.loadNotes();
        const note = { id: ++this.noteSeq.note, name: me.name, cohort: me.cohort,
          text, at: Date.now(), image, likeBy: [], likes: 0, replies: [] };
        notes.push(note); this.notes = notes.slice(-500);
        await this.saveNotes();
        this.broadcast({ type: 'note_added', note });
      } else if (m.type === 'note_reply') {
        // 回复留言：身份以连接为准，须站在留言墙边（同主版本协议）
        const reject = reason => send({ type: 'note_reply_rejected', noteId: Number(m.noteId) || null, reason });
        const noteId = Number(m.noteId);
        if (!Number.isInteger(noteId) || noteId <= 0) return reject('这条留言不存在了');
        if (typeof m.text !== 'string') return reject('回复不能为空');
        const text = clean(m.text, 300);
        if (!text) return reject('回复不能为空');
        if ([...text].length > 100) return reject('回复太长啦，100字以内');
        if (Date.now() - me.lastReplyAt < 3000) return reject('回复太频繁，稍等几秒');
        if (me.scene !== 'outdoor') return reject('留言墙在大门旁，先出去再回复');
        if (Math.hypot(me.x - WALL.cx, me.y - WALL.cy) > WALL.radius)
          return reject('要走到大门旁的留言墙边才能回复');
        const notes = await this.loadNotes();
        const target = notes.find(n => n.id === noteId);
        if (!target) return reject('这条留言不存在了');
        me.lastReplyAt = Date.now();
        const reply = { id: ++this.noteSeq.reply, noteId, name: me.name,
          cohort: me.cohort, text, at: Date.now(), likeBy: [], likes: 0 };
        target.replies = target.replies || [];
        target.replies.push(reply);
        if (target.replies.length > 200) target.replies = target.replies.slice(-200);
        await this.saveNotes();
        this.broadcast({ type: 'note_reply_added', noteId, reply });
      } else if (m.type === 'note_like') {
        const reject = reason => send({ type: 'note_like_rejected', noteId: Number(m.noteId) || null, replyId: m.replyId != null ? Number(m.replyId) : null, reason });
        const noteId = Number(m.noteId);
        const replyId = m.replyId != null ? Number(m.replyId) : null;
        if (!Number.isInteger(noteId) || noteId <= 0) return reject('这条留言不存在了');
        if (replyId != null && (!Number.isInteger(replyId) || replyId <= 0)) return reject('这条回复不存在了');
        if (Date.now() - me.lastLikeAt < 300) return reject('点太快啦');
        const notes = await this.loadNotes();
        const note = notes.find(n => n.id === noteId);
        if (!note) return reject('这条留言不存在了');
        const target = replyId ? (note.replies || []).find(r => r.id === replyId) : note;
        if (!target) return reject('这条回复不存在了');
        me.lastLikeAt = Date.now();
        const key = me.name + '|' + me.cohort;
        target.likeBy = Array.isArray(target.likeBy) ? target.likeBy : [];
        const idx = target.likeBy.indexOf(key);
        const liked = idx < 0;
        if (liked) target.likeBy.push(key); else target.likeBy.splice(idx, 1);
        target.likes = target.likeBy.length;
        await this.saveNotes();
        this.broadcast({ type: 'note_liked', noteId, replyId, likes: target.likes,
          likeBy: target.likeBy, by: key, liked });
      } else if (m.type === 'author_unlock' || m.type === 'admin_unlock') {
        // 作者特权解锁：名字必须是「作者测试」且口令正确（服务端校验，同主版本协议），
        // 解锁状态只挂在本次连接上，断线/改名即失效
        const rejectType = m.type === 'admin_unlock' ? 'admin_rejected' : 'author_rejected';
        if (Date.now() - me.lastAdminAt < 1000)
          return send({ type: rejectType, reason: '试太快啦，稍等一下' });
        me.lastAdminAt = Date.now();
        if (me.name !== AUTHOR_NAME)
          return send({ type: rejectType, reason: '只有作者本人能解锁' });
        if (!(await this.authorCodeOk(m.code)))
          return send({ type: rejectType, reason: '口令不正确' });
        me.author = true;
        send({ type: 'author_unlocked' });
        if (m.type === 'admin_unlock') send({ type: 'admin_unlocked' });
        this.broadcast({ type: 'player_author', id: me.id, author: true });
      } else if (m.type === 'note_delete') {
        // 删除留言/回复：作者本人（名字+届别）或管理员口令，不限位置；
        // 删留言连带回复一起删（回复内嵌在留言对象里），落盘后广播
        const reject = reason => send({ type: 'note_delete_rejected', noteId: Number(m.noteId) || null, replyId: m.replyId != null ? Number(m.replyId) : null, reason });
        const noteId = Number(m.noteId);
        const replyId = m.replyId != null ? Number(m.replyId) : null;
        if (!Number.isInteger(noteId) || noteId <= 0) return reject('这条留言不存在了');
        if (replyId != null && (!Number.isInteger(replyId) || replyId <= 0)) return reject('这条回复不存在了');
        if (Date.now() - me.lastDeleteAt < 400) return reject('删太快啦，稍等一下');
        const notes = await this.loadNotes();
        const note = notes.find(n => n.id === noteId);
        if (!note) return reject('这条留言不存在了');
        const target = replyId ? (note.replies || []).find(r => r.id === replyId) : note;
        if (!target) return reject('这条回复不存在了');
        const isOwn = target.name === me.name && String(target.cohort) === String(me.cohort);
        const isAdmin = !!me.author || (me.name === AUTHOR_NAME && m.code != null && await this.authorCodeOk(m.code));
        if (!isOwn && !isAdmin)
          return reject(m.code != null ? '口令不正确' : '只能删除自己的留言');
        me.lastDeleteAt = Date.now();
        if (replyId) note.replies = (note.replies || []).filter(r => r.id !== replyId);
        else this.notes = notes.filter(n => n.id !== noteId);
        await this.saveNotes();
        this.broadcast({ type: 'note_deleted', noteId, replyId });
      } else if (m.type === 'emote') {
        if (!['wave', 'jump', 'heart', 'clap'].includes(m.kind)) return;
        if (Date.now() - me.lastEmoteAt < 1200)
          return send({ type: 'emote_rejected', reason: '动作太频繁，稍等一下' });
        me.lastEmoteAt = Date.now();
        const s2 = JSON.stringify({ type: 'emote', id: me.id, kind: m.kind,
          scene: me.scene, at: Date.now() });
        for (const [ws, o] of this.players)
          if (o.scene === me.scene) { try { ws.send(s2); } catch (e) {} }
      } else if (m.type === 'npc_greet') {
        if (me.scene !== 'outdoor' ||
            Math.hypot(me.x - AUTHOR_NPC.x, me.y - AUTHOR_NPC.y) > AUTHOR_NPC.radius + 40)
          return send({ type: 'npc_greet_rejected', reason: '走近大门口的谢承1再打招呼' });
        if (Date.now() - me.lastGreetAt < 2500)
          return send({ type: 'npc_greet_rejected', reason: '刚打过招呼啦，稍等一下' });
        me.lastGreetAt = Date.now();
        this.broadcast({ type: 'npc_greet', id: me.id,
          text: AUTHOR_NPC.replies[Math.floor(Math.random() * AUTHOR_NPC.replies.length)],
          kind: Math.random() < .5 ? 'wave' : 'heart', at: Date.now() });
      } else if (m.type === 'checkin') {
        const reject = reason => send({ type: 'checkin_rejected', reason });
        const spot = CHECKINS.find(c => c.id === String(m.spot || ''));
        if (!spot) return reject('没有这个打卡点');
        if (me.scene !== 'outdoor') return reject('打卡点在室外，先出去');
        if (me.checkins.includes(spot.id)) return reject('这里已经打过卡啦');
        if (Math.hypot(me.x - spot.x, me.y - spot.y) > spot.radius)
          return reject('走近「' + spot.label + '」再打卡');
        me.checkins.push(spot.id);
        const all = await this.loadCheckins();
        all[me.name + '|' + me.cohort] = me.checkins;
        await this.ctx.storage.put('checkins', all);
        const done = me.checkins.length >= CHECKINS.length;
        const newTitle = done && !me.title;
        if (done) me.title = CHECKIN_TITLE;
        send({ type: 'checkin_done', spot: spot.id, label: spot.label,
          checkins: me.checkins, total: CHECKINS.length, title: me.title });
        if (newTitle) this.broadcast({ type: 'player_title', id: me.id, title: me.title });
      } else if (m.type === 'pm') {
        const reject = reason => send({ type: 'pm_rejected', reason });
        const toEntry = [...this.players.entries()].find(([, o]) => o.id === String(m.toId || ''));
        if (!toEntry || toEntry[1].id === me.id) return reject('对方不在线了');
        if (typeof m.text !== 'string') return reject('消息不能为空');
        const text = clean(m.text, 300);
        if (!text) return reject('消息不能为空');
        if ([...text].length > 120) return reject('太长啦，120字以内');
        if (Date.now() - me.lastPmAt < 600) return reject('发太快啦，稍等一下');
        me.lastPmAt = Date.now();
        const at = Date.now();
        try { toEntry[0].send(JSON.stringify({ type: 'pm', fromId: me.id,
          fromName: me.name, fromCohort: me.cohort, text, at })); } catch (e) {}
        send({ type: 'pm_sent', toId: toEntry[1].id, text, at });
      } else if (m.type === 'announce_publish' || m.type === 'announce_clear') {
        const reject = reason => send({ type: 'announce_rejected', reason });
        // 发公告权利只在作者特权（已解锁，或作者测试+口令）
        if (!me.author && !(me.name === AUTHOR_NAME && await this.authorCodeOk(m.code)))
          return reject('口令不正确');
        if (m.type === 'announce_clear') {
          this.announce = null;
          await this.ctx.storage.put('announce', null);
          this.broadcast({ type: 'announce', announce: null });
          return;
        }
        const title = clean(m.title, 60), body = clean(m.body, 500);
        if (!title) return reject('公告标题不能为空');
        if ([...title].length > 30) return reject('标题太长啦，30字以内');
        if ([...body].length > 200) return reject('正文太长啦，200字以内');
        this.announce = { title, body, at: Date.now() };
        await this.ctx.storage.put('announce', this.announce);
        this.broadcast({ type: 'announce', announce: this.announce });
      } else if (m.type === 'phone_use') {
        // 拿起墙式电话：须站在电话墙边，每台一台一人（同主版本协议）
        const reject = reason => send({ type: 'phone_rejected', reason });
        const ph = phoneById(String(m.phone || ''));
        if (!ph) return reject('没有这台电话');
        if (me.scene !== 'outdoor') return reject('电话墙在室外，先出去再打');
        if (me.activity) return reject('先退出活动再打电话');
        if (this.hideGame && this.hideGame.players.has(me.id)) return reject('先退出躲猫猫再打电话');
        if (!nearPhoneWall(phoneWallById(ph.wall), me.x, me.y))
          return reject('要走到电话墙边才能打电话');
        const taker = this.phoneTaken.get(ph.id);
        if (taker && taker !== me.id) return reject('这台电话有人在打，换一台吧');
        if (me.phone && me.phone !== ph.id) this.releasePhone(me, true);
        me.phone = ph.id; me.moving = false;
        this.phoneTaken.set(ph.id, me.id);
        this.broadcast({ type: 'player_phone', id: me.id, phone: ph.id });
        this.broadcast({ type: 'phone_state', phones: this.phoneBusyObj() });
      } else if (m.type === 'phone_leave') {
        this.releasePhone(me);
      } else if (m.type === 'hide_create' || m.type === 'hide_join' ||
                 m.type === 'hide_leave' || m.type === 'hide_start' || m.type === 'hide_cancel') {
        const reject = reason => send({ type: 'hide_rejected', reason });
        if (m.type === 'hide_create') {
          if (this.hideGame && this.hideGame.phase !== 'finished') return reject('已经有一局躲猫猫了，等这局结束再发起');
          if (this.hideGame) { this.hideClearTimers(); this.hideGame = null; } // 结算期可直接开新局
          if (me.scene !== 'outdoor') return reject('在室外发起躲猫猫吧');
          if (me.activity) return reject('先退出活动再发起躲猫猫');
          this.hideGame = { phase: 'lobby', hostId: me.id, seekerId: me.id, endsAt: null,
            seekMs: 0, result: null, timers: [],
            players: new Map([[me.id, { id: me.id, name: me.name, cohort: me.cohort, role: 'seeker' }]]) };
          const g = this.hideGame;
          g.timers.push(setTimeout(() => {
            if (this.hideGame === g && g.phase === 'lobby') { this.hideGame = null;
              this.hideBroadcast('🫣 躲猫猫等太久没开始，自动取消了'); } }, 180000));
          this.hideBroadcast('🫣 ' + me.name + ' 发起了躲猫猫！走到他身边点「加入躲猫猫」');
        } else if (m.type === 'hide_join') {
          const g = this.hideGame;
          if (!g || g.phase !== 'lobby') return reject('现在没有能加入的躲猫猫');
          if (g.players.has(me.id)) return reject('你已经在躲猫猫里了');
          if (g.players.size >= 12) return reject('这局躲猫猫人满了');
          if (me.scene !== 'outdoor') return reject('先出去，走到发起人身边再加入');
          if (me.activity) return reject('先退出活动再加入躲猫猫');
          const host = this.playerById(g.hostId);
          if (!host || host.scene !== 'outdoor' ||
              Math.hypot(me.x - host.x, me.y - host.y) > 300)
            return reject('要走到发起人身边才能加入');
          g.players.set(me.id, { id: me.id, name: me.name, cohort: me.cohort, role: 'hider' });
          this.hideBroadcast('🙋 ' + me.name + ' 加入了躲猫猫（共 ' + g.players.size + ' 人）');
        } else if (m.type === 'hide_leave') {
          this.hideLeave(me);
        } else if (m.type === 'hide_cancel') {
          if (!this.hideGame || this.hideGame.hostId !== me.id) return reject('只有发起人能取消');
          this.hideClearTimers(); this.hideGame = null;
          this.hideBroadcast('🫣 躲猫猫被发起人取消了');
        } else if (m.type === 'hide_start') {
          const g = this.hideGame;
          if (!g || g.phase !== 'lobby') return reject('现在不能开始');
          if (g.hostId !== me.id) return reject('只有发起人能开始');
          const hiders = [...g.players.values()].filter(r => r.role === 'hider').length;
          if (hiders < 1) return reject('至少要有一个人加入才能开始');
          this.hideClearTimers();
          g.phase = 'hiding'; g.endsAt = Date.now() + 30000;
          g.seekMs = Math.min(300, 90 + 45 * hiders) * 1000;
          g.timers.push(setTimeout(() => {
            if (this.hideGame !== g || g.phase !== 'hiding') return;
            g.phase = 'seeking'; g.endsAt = Date.now() + g.seekMs;
            this.hideBroadcast('👀 躲好了吗？开始找啦！寻找时间 ' + Math.round(g.seekMs / 1000) +
              ' 秒（小地图雷达每10秒扫一次躲的人大概位置）');
            this.hideRadarLoop(g);
            g.timers.push(setTimeout(() => {
              if (this.hideGame === g && g.phase === 'seeking') this.hideEnd('hiders');
            }, g.seekMs));
          }, 30000));
          this.hideBroadcast('🫣 躲猫猫开始！躲的人有 30 秒藏好（可以进建筑躲），找的人闭眼数数');
        }
      } else if (m.type === 'memoir_created') {
        // 创建回忆录计数：身份以连接为准（名字+届别去重），限速防刷
        const now = Date.now();
        if (now - me.lastMemoirAt < 2000)
          return send({ type: 'memoir_count',
            memoirCount: (await this.loadMemoirCreators()).size });
        me.lastMemoirAt = now;
        await this.noteMemoirCreated(me.name + '|' + me.cohort);
        this.broadcast({ type: 'memoir_count', memoirCount: this.memoirCreators.size });
      }
    });
    const leave = () => {
      if (me && this.players.get(server) === me) {
        this.actLeave(me, true); this.freeSeat(me); this.releasePhone(me); this.hideLeave(me);
        this.players.delete(server);
        this.broadcast({ type: 'player_left', id: me.id, online: this.players.size,
          ...this.peakFields() });
        this.broadcastActs();
      }
    };
    server.addEventListener('close', leave);
    server.addEventListener('error', leave);
    return new Response(null, { status: 101, webSocket: client });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/config.js') // 镜像版同源连接（仓库里的 config.js 指向 Render，仅 Netlify 用）
      return new Response('window.CAMPUS_CONFIG={wsUrl:""};', { headers: { 'content-type': 'text/javascript' } });
    if (url.pathname === '/ws' || url.pathname === '/health' || url.pathname === '/api/notes' || url.pathname === '/api/weather') {
      const id = env.CAMPUS_ROOM.idFromName('main-campus');
      return env.CAMPUS_ROOM.get(id).fetch(request);
    }
    return env.ASSETS.fetch(request); // 静态前端（public/）
  }
};
