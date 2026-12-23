'use strict';
/* 深州长江中学像素校园 - 前端（Netlify / Render 同源 / Cloudflare 镜像共用） */
const M = window.CampusMap;
const $ = id => document.getElementById(id);
const canvas = $('game'), ctx = canvas.getContext('2d');
let VW = 0, VH = 0, DPR = 1;
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  VW = window.innerWidth; VH = window.innerHeight;
  canvas.width = VW * DPR; canvas.height = VH * DPR;
}
window.addEventListener('resize', resize); resize();
/* 左上角信息卡可收起/展开，状态记在本机 */
(function () {
  const info = $('info'), btn = $('info-toggle');
  const apply = collapsed => {
    info.classList.toggle('collapsed', collapsed);
    btn.textContent = collapsed ? '▾' : '▴';
    btn.title = collapsed ? '展开信息' : '收起信息';
    btn.setAttribute('aria-expanded', String(!collapsed));
  };
  apply(localStorage.getItem('campus_info_collapsed') === '1');
  btn.onclick = () => {
    const collapsed = !info.classList.contains('collapsed');
    apply(collapsed);
    localStorage.setItem('campus_info_collapsed', collapsed ? '1' : '0');
  };
})();

/* ---------- 发型 ---------- */
const HAIRS = {
  male:   [ {id:'m1',name:'短发'}, {id:'m2',name:'寸头'}, {id:'m3',name:'偏分'}, {id:'m4',name:'碎发'} ],
  female: [ {id:'f1',name:'双辫'}, {id:'f2',name:'单辫'}, {id:'f3',name:'麻花辫'}, {id:'f4',name:'长辫'} ]
};
let gender = 'male', hair = 'm1';
function buildHairs() {
  const box = $('hairs'); box.innerHTML = '';
  HAIRS[gender].forEach(h => {
    const d = document.createElement('div');
    d.className = 'hair' + (h.id === hair ? ' on' : '');
    const c = document.createElement('canvas'); c.width = 56; c.height = 72;
    drawAvatar(c.getContext('2d'), 28, 66, { gender, hair: h.id, dir: 'down', walk: 0, scale: 1.55 });
    const s = document.createElement('span'); s.textContent = h.name;
    d.appendChild(c); d.appendChild(s);
    d.onclick = () => { hair = h.id; buildHairs(); };
    box.appendChild(d);
  });
}
$('g-male').onclick = () => { gender = 'male'; hair = 'm1'; $('g-male').classList.add('on'); $('g-female').classList.remove('on'); buildHairs(); };
$('g-female').onclick = () => { gender = 'female'; hair = 'f1'; $('g-female').classList.add('on'); $('g-male').classList.remove('on'); buildHairs(); };

/* ---------- 像素小人：白藏青校服 + 青蓝横条 Polo ---------- */

function drawAvatar(g, x, y, o) {
  const s = o.scale || 1, bob = o.walk ? Math.abs(Math.sin(o.walk)) * 2.2 * s : 0;
  const flip = o.dir === 'left' ? -1 : 1;
  g.save(); g.translate(x, y - bob); g.scale(flip * s, s);
  const R = (rx, ry, w, h, c) => { g.fillStyle = c; g.fillRect(rx, ry, w, h); };
  const sw = o.walk ? Math.sin(o.walk) * 3 : 0;
  const armSw = o.walk ? Math.sin(o.walk) * 2.2 : 0;   // 手臂与腿反向摆动
  if (o.pose === 'sit') {
    R(-7, -15, 6, 6, '#232c4a'); R(1, -15, 6, 6, '#1b233c');
    R(-7, -10, 5, 9, '#232c4a'); R(2, -10, 5, 9, '#1b233c');
    R(-8, -2.5, 8, 2.5, '#ffffff'); R(1, -2.5, 8, 2.5, '#ffffff');
    R(-8, -.8, 8, .8, '#c8ccd4'); R(1, -.8, 8, .8, '#c8ccd4');        // 鞋底
  } else {
    R(-7 + sw * .4, -14, 6, 12, '#232c4a'); R(1 - sw * .4, -14, 6, 12, '#1b233c');
    R(-7 + sw * .4, -14, 1.6, 12, '#f4f4f4'); R(5.4 - sw * .4, -14, 1.6, 12, '#dfe3ea');
    R(-8 + sw * .4, -2.5, 8, 2.5, '#ffffff'); R(0 - sw * .4, -2.5, 8, 2.5, '#ffffff');
    R(-8 + sw * .4, -.8, 8, .8, '#c8ccd4'); R(0 - sw * .4, -.8, 8, .8, '#c8ccd4');
    R(-8 + sw * .4, -2.5, 2.2, 1.2, '#1aa6b8'); R(5.8 - sw * .4, -2.5, 2.2, 1.2, '#1aa6b8'); // 鞋头点缀
  }
  // 躯干：白 Polo + 青蓝横条，外套白藏青拼色；加领口/拉链/下摆阴影出层次
  R(-8, -30, 16, 17, '#ffffff');
  R(-8, -25, 16, 4.5, '#1aa6b8');
  R(-8, -25, 16, 1.2, '#35c2d4');                                     // 横条高光
  R(-8, -30, 4.5, 17, '#f7f7f7'); R(3.5, -30, 4.5, 17, '#232c4a');
  R(3.5, -30, 1.4, 17, '#39466e');                                    // 藏青面受光边
  R(-.7, -30, 1.4, 17, '#d5dbe2');                                    // 拉链
  R(-3.4, -30.5, 6.8, 2.6, '#eef2f5');                                // Polo 领
  R(-3.4, -30.5, 6.8, 1, '#1aa6b8');
  R(-8, -14.6, 16, 1.6, 'rgba(35,44,74,.16)');                        // 下摆影
  R(-11.5, -29 + armSw * .5, 3.5, 13, '#232c4a'); R(8, -29 - armSw * .5, 3.5, 13, '#f7f7f7');
  R(-11.5, -29 + armSw * .5, 3.5, 2.4, '#39466e'); R(8, -29 - armSw * .5, 3.5, 2.4, '#ffffff');
  R(-11.5, -17 + armSw * .5, 3.5, 3, '#f2c79b'); R(8, -17 - armSw * .5, 3.5, 3, '#eebd8d');
  // 头：脸侧阴影 + 腮红 + 眼睛高光 + 嘴
  R(-6.5, -43, 13, 13, '#f6cf9f');
  R(4.2, -43, 2.3, 13, '#eebd8d');
  if (o.dir !== 'up') {
    R(-3.6, -36.5, 2, 2.6, '#26303a'); R(1.8, -36.5, 2, 2.6, '#26303a');
    R(-3.2, -36.3, .8, .8, '#fff'); R(2.2, -36.3, .8, .8, '#fff');
    g.fillStyle = 'rgba(240,140,130,.5)';
    g.beginPath(); g.arc(-4.4, -33.2, 1.7, 0, 7); g.arc(4.2, -33.2, 1.7, 0, 7); g.fill();
    g.strokeStyle = '#b06a4a'; g.lineWidth = .9; g.lineCap = 'round';
    g.beginPath(); g.arc(0, -33.4, 1.7, Math.PI * .2, Math.PI * .8); g.stroke(); g.lineCap = 'butt';
  }
  const hc = '#26221f', hb = '#4a3220', hl = 'rgba(255,235,200,.28)'; // 发丝高光
  switch (o.hair) {
    case 'm1': R(-7, -45, 14, 6, hc); R(-7, -40, 2.4, 5, hc); R(4.6, -40, 2.4, 5, hc); R(-5.5, -44.4, 7, 1.5, hl); break;
    case 'm2': R(-6.8, -44.4, 13.6, 4, hc); R(-5, -44, 6, 1.2, hl); break;
    case 'm3': R(-7, -45, 14, 6.5, hb); R(-7, -45, 9, 3, '#5d4028'); R(4.6, -40, 2.4, 5, hb); R(-5.5, -44.4, 6, 1.4, hl); break;
    case 'm4': R(-7, -44, 14, 5, hc); [-7,-3,1,5].forEach(px => R(px, -47, 2.6, 3.4, hc)); R(-5.5, -43.6, 6, 1.3, hl); break;
    case 'f1': R(-7, -45, 14, 7, hc); R(-10.5, -40, 3.4, 15, hc); R(7.1, -40, 3.4, 15, hc);
               R(-10.5, -27, 3.4, 2.4, '#c0392b'); R(7.1, -27, 3.4, 2.4, '#c0392b'); R(-5.5, -44.4, 7, 1.5, hl); break;
    case 'f2': R(-7, -45, 14, 7, hc); R(5.5, -40, 4, 19, hc); R(5.5, -23, 4, 2.4, '#1aa6b8'); R(-5.5, -44.4, 7, 1.5, hl); break;
    case 'f3': R(-7, -45, 14, 7, hb); for (let i = 0; i < 4; i++) R(-10.6 + (i % 2) * 1.4, -39 + i * 4.4, 3.6, 4.4, hb);
               for (let i = 0; i < 4; i++) R(7 + (i % 2) * 1.4, -39 + i * 4.4, 3.6, 4.4, hb); R(-5.5, -44.4, 7, 1.5, hl); break;
    case 'f4': R(-7, -45, 14, 8, hc); R(-9.8, -40, 3.2, 24, hc); R(6.6, -40, 3.2, 24, hc); R(-5.5, -44.4, 7, 1.5, hl); break;
    default: R(-7, -45, 14, 6, hc);
  }
  g.restore();
}
buildHairs();

/* ---------- 玩家与世界状态 ---------- */
const me = { id: null, secret: sessionStorage.getItem('campus_secret') || '',
  name: '', cohort: '', gender: 'male', hair: 'm1',
  x: M.SPAWN.x, y: M.SPAWN.y, dir: 'down', walk: 0, moving: false,
  scene: 'outdoor', pose: null, seat: null, phone: null };
const others = new Map(); // id -> {.., tx, ty 目标位置用于插值}
let notes = [], onlineCount = 0, entered = false;
let phoneBusy = {};                          // phoneId -> playerId（电话占用，全员同步）
const SPEED = 246;
const AUTHOR_SPEED = 680;      // 作者特权解锁后移动速度（约普通2.8倍）
const HIDE_HIDER_SPEED = 295;  // 躲猫猫躲藏30秒：躲的人稍快一点（约+20%），寻找阶段恢复246
let authorUnlocked = false;    // 作者特权（名字「作者测试」+口令，服务端校验后开启）
const AUTHOR_TEST_NAME = '作者测试'; // 该名字进游戏不用填届别，改填作者口令（前后端一致）
let entryAuthorCode = ''; // 入口填的作者口令（仅内存，join/重连时随名字一起发服务端校验）
const cohortPart = c => c ? ' · ' + c + '届' : ''; // 无届别时不显示「届」
function mySpeed() {
  if (authorUnlocked) return AUTHOR_SPEED;
  return hideState && hideState.phase === 'hiding' && myHideRole() === 'hider'
    ? HIDE_HIDER_SPEED : SPEED;
}
/* 分步移动：高速时拆成小步做碰撞，防穿墙/穿栅栏 */
function moveMe(v, dt, hit) {
  const speed = mySpeed();
  const dist = Math.hypot(v.x, v.y) * speed * dt;
  const steps = Math.max(1, Math.ceil(dist / 8)), sdt = dt / steps;
  for (let i = 0; i < steps; i++) {
    const nx = me.x + v.x * speed * sdt, ny = me.y + v.y * speed * sdt;
    if (!hit(nx, me.y)) me.x = nx;
    if (!hit(me.x, ny)) me.y = ny;
  }
  me.walk += dt * (authorUnlocked ? 24 : speed > SPEED ? 13 : 11);
}
let photoCompose = null; // 拍照打卡自动构图：{spot, captureAt}，期间冻结移动、镜头对准地标 // px/s，地图放大1.45倍后略调快（原205 x1.2），免得走太慢

/* ---------- 输入：键盘 + 摇杆 ---------- */
const keys = {};
window.addEventListener('keydown', e => { if (!typing()) keys[e.key.toLowerCase()] = true; });
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
function typing() { const a = document.activeElement; return a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA'); }
let joy = { x: 0, y: 0, active: false };
(function () {
  const pad = $('joystick'), stick = $('stick'); let pid = null;
  const set = (dx, dy) => { stick.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`; };
  pad.addEventListener('pointerdown', e => { pid = e.pointerId; pad.setPointerCapture(pid); move(e); });
  pad.addEventListener('pointermove', e => { if (e.pointerId === pid) move(e); });
  const end = e => { if (e.pointerId === pid) { pid = null; joy = { x: 0, y: 0, active: false }; set(0, 0); } };
  pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
  function move(e) {
    const r = pad.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy), max = 42;
    if (d > max) { dx = dx / d * max; dy = dy / d * max; }
    set(dx, dy);
    const dead = 7;
    joy = d < dead ? { x: 0, y: 0, active: false } : { x: dx / max, y: dy / max, active: true };
  }
})();
function inputVec() {
  if (photoCompose) return { x: 0, y: 0 }; // 构图瞬间站好别动
  if (hideState && hideState.phase === 'hiding' && myHideRole() === 'seeker')
    return { x: 0, y: 0 }; // 躲猫猫：找的人闭眼数数，原地不动
  let x = 0, y = 0;
  if (keys['a'] || keys['arrowleft']) x -= 1;
  if (keys['d'] || keys['arrowright']) x += 1;
  if (keys['w'] || keys['arrowup']) y -= 1;
  if (keys['s'] || keys['arrowdown']) y += 1;
  if (joy.active) { x = joy.x; y = joy.y; }
  const d = Math.hypot(x, y);
  if (d > 1) { x /= d; y /= d; }
  return { x, y };
}

/* ---------- 场景绘制 ---------- */
const trees = [];
(function () { // 确定性伪随机树木，避开建筑/跑道/主路
  let seed = 42; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let i = 0; i < 700 && trees.length < 150; i++) { // 地图变大，树也多些
    const x = 130 + rnd() * (M.WORLD.w - 260), y = 130 + rnd() * (M.WORLD.h - 260);
    const inTrack = ((x - M.TRACK.cx) / (M.TRACK.rx + 40)) ** 2 + ((y - M.TRACK.cy) / (M.TRACK.ry + 40)) ** 2 < 1;
    const onRoad = Math.abs(x - 1100 * M.SCALE) < 160 || Math.abs(y - 1115 * M.SCALE) < 80;
    const st = M.STATUE;
    const nearStatue = Math.abs(x - st.cx) < 120 && y > st.baseY - 210 && y < st.baseY + 50;
    const gs = M.GAOKAO_SIGN;
    const nearGaokao = Math.abs(x - gs.cx) < 98 && y > gs.baseY - 182 && y < gs.baseY + 39;
    const mw = M.MEMORIAL_WALL;
    const nearMemorial = Math.abs(x - mw.cx) < 300 && y > mw.baseY - 280 && y < mw.baseY + 170;
    const inSports = (x > 1440 * M.SCALE && x < M.WORLD.w - 40 && y > 280 * M.SCALE && y < 930 * M.SCALE); // 羽毛球场+篮球场+乒乓球桌区+绿化带
    if (inTrack || onRoad || nearStatue || nearGaokao || nearMemorial || inSports || M.hits(x, y, 26)) continue;
    trees.push({ x, y, s: .8 + rnd() * .7 });
  }
  // 电话墙与教学楼之间的通道不种树（2026-12-23 用户反馈西侧通道卡人）：
  // 西通道 x145(电话墙东缘)-346(西南教学楼西缘) 原有两棵树 (180,3468)、
  // (260,3476)，贴墙一侧只剩约 2px 缝，树干藏在树冠下像空气墙；
  // 东通道 x2870(东南教学楼东缘)-3045(电话墙西缘) 同样有树丛堵口。
  // 生成后剔除通道内（y3150-3660 覆盖电话墙 y3302-3602 及北口）的树，
  // 不扰动其余树木的确定性布局；通道净宽西 201px、东 175px 全线畅通。
  for (let i = trees.length - 1; i >= 0; i--) {
    const t = trees[i];
    const inWestCorridor = t.x > 60 && t.x < 370 && t.y > 3150 && t.y < 3660;
    const inEastCorridor = t.x > 2840 && t.x < 3130 && t.y > 3150 && t.y < 3660;
    if (inWestCorridor || inEastCorridor) trees.splice(i, 1);
    // 陶行知雕像草坪整片不留绿色植物（2026-12-23 用户截图反馈树还在，
    // 要求截图屏幕内所有绿植清掉）：范围扩到西墙至中轴大道、超市/食堂
    // 一线往南到西南教学楼/主楼一线，含食堂南东西路以南草坪，树影与
    // 树干碰撞一并消失；其余区域树木布局不受影响
    else if (t.x > 120 && t.x < 1750 && t.y > 1800 && t.y < 3650) trees.splice(i, 1);
    // 西南角厕所（wc-sw，x107-174、y3680-4177）东侧男女门前通道不种树：
    // 原有一棵树 (217,4010) 正挡女厕门 (174,4028)，剔除门前 x<320 一带，
    // 门口净宽约146px；厕所以东其余树木保留
    else if (t.x > 60 && t.x < 320 && t.y > 3620 && t.y < 4250) trees.splice(i, 1);
    // 主楼前广场整片不留绿色植物（2026-12-23 用户截图：主楼南侧至
    // 红字石墙/升旗台/青春纪念墙一带树木全去掉）：主楼实际
    // x1109-2081、y2988-3247，广场向东到纪念墙 x2265、向南到
    // 纪念墙红毯南端，树影与树干碰撞一并消失；东南教学楼一带保留
    else if (t.x > 1000 && t.x < 2400 && t.y > 2900 && t.y < 3920) trees.splice(i, 1);
  }
})();
/* 树干碰撞（仅客户端）：树干宽 9*s，取半径 6*s 与人物半径 14 相称，
   只挡树干本身、树冠下可走。生成时已避开建筑/跑道/主路/运动区
   （见上），不会堵路。服务端不校验树干（Cloudflare 版建筑碰撞本就
   由前端执行，Node 版 map-data 校验也比前端宽松），客户端更严不会
   被 correction 拉回；旧版玩家仍可站在树干处，但深度排序后不再穿模。
   若出生/回位等原因已身处树干内，允许朝远离树干方向移动脱困。 */
function treeHits(x, y, r, fromX, fromY) {
  for (const t of trees) {
    const rr = r + 6 * t.s, dx = x - t.x, dy = y - t.y;
    if (dx * dx + dy * dy >= rr * rr) continue;
    if (fromX != null) {
      const fx = fromX - t.x, fy = fromY - t.y;
      if (fx * fx + fy * fy < rr * rr &&
          dx * dx + dy * dy >= fx * fx + fy * fy) continue; // 脱困方向放行
    }
    return true;
  }
  return false;
}
function outdoorHits(x, y, r, fromX, fromY) {
  return M.hits(x, y, r) || treeHits(x, y, r, fromX, fromY);
}

function label(g, text, x, y, vertical) {
  g.save(); g.font = 'bold 25px "PingFang SC","Microsoft YaHei",sans-serif';
  const w = g.measureText(text).width + 26;
  if (vertical) { g.translate(x, y); g.rotate(Math.PI / 2); x = 0; y = 0; }
  g.fillStyle = 'rgba(10,18,30,.35)';
  roundRect(g, x - w / 2 + 2, y - 17, w, 38, 11); g.fill();           // 牌影
  const gr = g.createLinearGradient(0, y - 19, 0, y + 19);
  gr.addColorStop(0, 'rgba(28,46,72,.92)'); gr.addColorStop(1, 'rgba(12,24,42,.92)');
  g.fillStyle = gr; roundRect(g, x - w / 2, y - 19, w, 38, 11); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 1.6;
  roundRect(g, x - w / 2 + 1, y - 18, w - 2, 36, 10); g.stroke();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, x, y + 1); g.restore();
}
function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r); g.closePath();
}
/* ---------- 视觉精修工具：颜色明暗 / 渐变 / 柔和阴影 / 玻璃窗 ---------- */
/* 冬至活动：食堂免费吃饺子（仅冬至当天，按上海日期）
   冬至日在 12月21/22日之间浮动，下表为 2024-2032 年上海日期的冬至日；
   表外年份近似按 12月22日判断。 */
const DONGZHI_DAY = { 2024:21, 2025:21, 2026:22, 2027:22, 2028:21, 2029:21, 2030:22, 2031:22, 2032:21 };
function isDongzhi() {
  const d = shanghaiDate();
  return d.m === 12 && d.day === (DONGZHI_DAY[d.y] || 22);
}
const DONGZHI_AUNT_LINES = ['冬至快乐，饺子免费！🥟', '同学来吃饺子，不要钱！',
  '冬至不吃饺子，冻掉耳朵没人管！', '热乎饺子管够，慢慢吃！'];
function drawDongzhiCanteenBanner(g, now) {
  if (!isDongzhi()) return;
  const b = M.BUILDINGS.find(x => x.id === 'canteen');
  if (!b) return;
  const bx = b.x + b.w / 2, by = b.y + b.h - 86 + Math.sin(now / 900) * 1.5; // 门楣上方横幅，轻晃
  const bw = Math.min(460, b.w - 24), bh = 46;
  g.strokeStyle = 'rgba(60,40,20,.75)'; g.lineWidth = 2.4; // 吊绳
  g.beginPath();
  g.moveTo(bx - bw / 2 + 14, by - bh / 2); g.lineTo(bx - bw / 2 + 14, by - bh / 2 - 16);
  g.moveTo(bx + bw / 2 - 14, by - bh / 2); g.lineTo(bx + bw / 2 - 14, by - bh / 2 - 16);
  g.stroke();
  g.fillStyle = 'rgba(0,0,0,.22)'; roundRect(g, bx - bw / 2 + 3, by - bh / 2 + 5, bw, bh, 10); g.fill();
  gradRect(g, bx - bw / 2, by - bh / 2, bw, bh, '#d93a2b', '#a81f14');
  g.strokeStyle = '#f1c40f'; g.lineWidth = 3.4; roundRect(g, bx - bw / 2, by - bh / 2, bw, bh, 10); g.stroke();
  g.fillStyle = '#fff8e1'; g.font = 'bold 30px "PingFang SC","Microsoft YaHei",sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('🥟 冬至免费吃饺子 🥟', bx, by + 2);
  // 两端小红灯笼
  [-1, 1].forEach(side => {
    const lx = bx + side * (bw / 2 + 4), ly = by + 8 + Math.sin(now / 700 + side) * 2;
    g.strokeStyle = 'rgba(60,40,20,.8)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(lx, by - bh / 2 - 14); g.lineTo(lx, ly - 14); g.stroke();
    g.fillStyle = '#e0342c'; g.beginPath(); g.ellipse(lx, ly, 13, 15, 0, 0, 7); g.fill();
    g.fillStyle = '#f1c40f'; g.fillRect(lx - 6, ly - 17, 12, 4); g.fillRect(lx - 6, ly + 13, 12, 4);
    g.strokeStyle = '#f1c40f'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(lx, ly + 17); g.lineTo(lx, ly + 27); g.stroke();
  });
}
function shade(hex, f) { // f>0 变亮 <0 变暗，hex 须为 #rrggbb
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
  if (f >= 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  else { r *= 1 + f; g *= 1 + f; b *= 1 + f; }
  return `rgb(${r|0},${g|0},${b|0})`;
}
function gradRect(g, x, y, w, h, c0, c1) {
  const gr = g.createLinearGradient(0, y, 0, y + h);
  gr.addColorStop(0, c0); gr.addColorStop(1, c1);
  g.fillStyle = gr; g.fillRect(x, y, w, h);
}
function softShadow(g, x, y, w, h, a) { // 建筑落地柔影：两层错位半透明
  g.fillStyle = `rgba(24,36,24,${(a || .16) * .55})`;
  roundRect(g, x + 12, y + 14, w, h, 10); g.fill();
  g.fillStyle = `rgba(24,36,24,${a || .16})`;
  roundRect(g, x + 6, y + 8, w, h, 8); g.fill();
}
function dormWindowLit(b, r, c, teacher) {
  if (!curSunsetPassed) return false;
  // 每扇窗有自己的开关周期与相位：确定性伪随机保证各客户端基本一致，
  // 又不会整栋楼同时亮灭；约每 20-45 分钟才可能切换一次。
  let h = 2166136261;
  const key = b.id + ':' + r + ':' + c;
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
  h >>>= 0;
  const cycle = 1200 + (h % 1501);                  // 20-45 分钟
  const bucket = Math.floor((serverNow() / 1000 + (h % 997)) / cycle);
  let x = (h ^ Math.imul(bucket + 1, 2654435761)) >>> 0;
  x ^= x >>> 16; x = Math.imul(x, 2246822519); x ^= x >>> 13;
  return (x >>> 0) % 100 < (teacher ? 62 : 72);     // 老师宿舍稍稀疏，学生宿舍更热闹
}
// 夜里亮着的窗户先记下来，等夜色罩层画完再在罩层之上重画一遍高亮灯光，
// 不然 rgba(10,18,55,.44) 的夜色罩 + 暗角 + 阴天灰调会把亮窗压成灰蓝，看着像没开灯。
let litGlowQueue = [];
let litBaseY = 0;          // 当前绘制建筑的南缘（基底）y，亮窗入队时记录
let glowOccluders = [];    // 前景人物/设施实际矩形：亮窗重画只挖掉与它们重叠的那一小块
function glowHoles(q, pad) { // 与窗（外扩 pad）相交、且基底在楼南侧（楼前）的前景盒
  return glowOccluders.filter(o => o.frontY > q.baseY &&
    q.x - pad < o.x + o.w && q.x + q.w + pad > o.x &&
    q.y - pad < o.y + o.h && q.y + q.h + pad > o.y);
}
// 矩形减法：rect 挖掉 holes 后拆成互不重叠的子矩形。旧版只要人物靠近就整窗
// 跳过重画，窗户留在夜色罩下整片变黑；现在只挡身体/名字牌实际盖住的部分，
// 窗户其余部分照常发亮。
function subtractRects(rect, holes) {
  let rects = [rect];
  for (const h of holes) {
    const out = [];
    for (const r of rects) {
      const ix = Math.max(r.x, h.x), iy = Math.max(r.y, h.y);
      const ix2 = Math.min(r.x + r.w, h.x + h.w), iy2 = Math.min(r.y + r.h, h.y + h.h);
      if (ix >= ix2 || iy >= iy2) { out.push(r); continue; }
      if (ix > r.x) out.push({ x: r.x, y: r.y, w: ix - r.x, h: r.h });
      if (ix2 < r.x + r.w) out.push({ x: ix2, y: r.y, w: r.x + r.w - ix2, h: r.h });
      if (iy > r.y) out.push({ x: ix, y: r.y, w: ix2 - ix, h: iy - r.y });
      if (iy2 < r.y + r.h) out.push({ x: ix, y: iy2, w: ix2 - ix, h: r.y + r.h - iy2 });
    }
    rects = out;
    if (!rects.length) break;
  }
  return rects;
}
function clipMinusHoles(g, rect, holes) { // 裁剪到 rect 挖掉 holes 后的区域，返回是否还有可画处
  const parts = subtractRects(rect, holes);
  if (!parts.length) return false;
  g.beginPath();
  for (const r of parts) g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  return true;
}
// 人物前景盒按实际绘制尺寸拆：身体、名字牌、称号牌、气泡、头顶图标各一块，
// 不再用 184×188 的大盒子（那会把整片窗户一起挡黑）。
function playerGlowOccluders(g, p) {
  const oldFont = g.font;
  const out = [{ x: p.x - 15, y: p.y - 55, w: 30, h: 60, frontY: p.y }]; // 身体（头像约 26×53）
  g.font = 'bold 19px "PingFang SC","Microsoft YaHei",sans-serif';
  const tw = g.measureText(p.name + cohortPart(p.cohort)).width + 18;
  out.push({ x: p.x - tw / 2 - 2, y: p.y - 88, w: tw + 4, h: 35, frontY: p.y }); // 名字牌
  if (p.title) {
    g.font = 'bold 15px "PingFang SC","Microsoft YaHei",sans-serif';
    const w = g.measureText('🏆 ' + p.title).width + 16;
    out.push({ x: p.x - w / 2 - 2, y: p.y - 118, w: w + 4, h: 27, frontY: p.y }); // 称号牌
  }
  if (p.actWait) out.push({ x: p.x - 58, y: p.y - 124, w: 116, h: 29, frontY: p.y }); // 等待牌
  if (p.bubble && Date.now() - p.bubbleAt < (p.bubbleDur || 4200)) { // 聊天气泡（与 drawPlayer 同算法）
    g.font = '17px "PingFang SC","Microsoft YaHei",sans-serif';
    const lines = []; let cur = '';
    for (const ch of p.bubble) {
      if (cur && g.measureText(cur + ch).width > 252) { lines.push(cur); cur = ch; }
      else cur += ch;
    }
    if (cur) lines.push(cur);
    const shown = lines.slice(0, 3);
    const bw = Math.max(...shown.map(t => g.measureText(t).width)) + 24;
    const bh = shown.length * 22 + 14;
    let bubBottom = p.y - 94; // 与 drawSpeechBubble 同算法（室外站姿）
    if (p.title) bubBottom = Math.min(bubBottom, p.y - 126);
    if (p.actWait) bubBottom = Math.min(bubBottom, p.y - 132);
    out.push({ x: p.x - bw / 2 - 2, y: bubBottom - bh - 2, w: bw + 4, h: bh + 13, frontY: p.y });
  }
  if (p.phone || (p.fruitIcon && Date.now() - (p.fruitAt || 0) < 4200) ||
      (p.emoteAt && Date.now() - p.emoteAt < 1800))
    out.push({ x: p.x + 14, y: p.y - 116, w: 44, h: 44, frontY: p.y }); // 头顶图标
  g.font = oldFont;
  return out;
}
function drawLitGlow(g) { // 世界坐标，在 drawWeatherOverlay 之后调用
  if (!litGlowQueue.length) return;
  g.save();
  g.globalCompositeOperation = 'lighter';           // 灯光是加亮，不是盖色
  for (const q of litGlowQueue) {
    const white = q.lit === 'white';
    const cx = q.x + q.w / 2, cy = q.y + q.h / 2, R = Math.max(q.w, q.h) * 1.15;
    g.save();
    // 光晕只挖掉前景人物/设施实际盖住的部分，其余照常发亮
    if (clipMinusHoles(g, { x: cx - R, y: cy - R, w: R * 2, h: R * 2 }, glowHoles(q, R))) {
      const grad = g.createRadialGradient(cx, cy, 2, cx, cy, R);   // 光晕
      grad.addColorStop(0, white ? 'rgba(220,225,210,.16)' : 'rgba(255,190,100,.18)');
      grad.addColorStop(.45, white ? 'rgba(220,225,210,.06)' : 'rgba(255,180,90,.07)');
      grad.addColorStop(1, 'rgba(255,180,80,0)');
      g.fillStyle = grad; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
    }
    g.restore();
  }
  g.globalCompositeOperation = 'source-over';
  for (const q of litGlowQueue) {                   // 窗格本体：罩层之上满亮度
    const white = q.lit === 'white';
    g.save();
    // 只挡人物身体/名字牌等实际矩形内的窗格部分，窗户其余部分保持亮
    if (clipMinusHoles(g, { x: q.x - 3, y: q.y - 3, w: q.w + 6, h: q.h + 6 }, glowHoles(q, 3))) {
      g.fillStyle = white ? '#e9e4d2' : '#e6c384'; g.fillRect(q.x, q.y, q.w, q.h);
      g.fillStyle = white ? '#f4eedb' : '#f0d5a0'; g.fillRect(q.x, q.y, q.w, q.h * .45);
      g.fillStyle = 'rgba(255,252,240,.18)'; g.fillRect(q.x + 2, q.y + 2, q.w * .3, q.h - 4);
      g.strokeStyle = white ? 'rgba(150,145,125,.75)' : 'rgba(165,130,80,.75)'; g.lineWidth = 2;
      g.strokeRect(q.x - 1, q.y - 1, q.w + 2, q.h + 2); // 窗框轮廓保持清晰
      g.beginPath(); g.moveTo(q.x + q.w / 2, q.y); g.lineTo(q.x + q.w / 2, q.y + q.h);
      g.moveTo(q.x, q.y + q.h / 2); g.lineTo(q.x + q.w, q.y + q.h / 2); g.stroke();
    }
    g.restore();
  }
  g.restore();
}
function drawWindow(g, x, y, w, h, lit, seed) { // 白框+玻璃渐变+反光斜纹+十字窗棂+窗台
  if (lit) {
    litGlowQueue.push({ x, y, w, h, lit, baseY: litBaseY });          // 罩层后重画（见 drawLitGlow）
    g.fillStyle = lit === 'white' ? 'rgba(225,222,200,.14)' : 'rgba(255,195,105,.16)';
    g.fillRect(x - 6, y - 6, w + 12, h + 12);
  }
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x - 1, y + h, w + 2, 3);      // 窗台影
  g.fillStyle = '#f4f1e6'; g.fillRect(x - 2, y - 2, w + 4, h + 4);          // 白窗框
  if (lit) {
    const white = lit === 'white';
    g.fillStyle = white ? '#e9e4d2' : '#e6c384'; g.fillRect(x, y, w, h);   // 柔和暖白/暖黄，平色保性能
    g.fillStyle = white ? '#f4eedb' : '#f0d5a0'; g.fillRect(x, y, w, h * .42);
    g.fillStyle = 'rgba(255,252,240,.16)'; g.fillRect(x + 2, y + 2, w * .34, h - 4);
  } else {
    g.fillStyle = '#40688c'; g.fillRect(x, y, w, h);   // 玻璃蓝（平色+反光，保性能）
    g.fillStyle = '#5d87a8'; g.fillRect(x, y, w, h * .4);
    if (seed % 3 === 0) { g.fillStyle = 'rgba(150,195,160,.55)'; g.fillRect(x + 1, y + 1, w * .42, h - 2); } // 绿窗帘
    g.fillStyle = 'rgba(255,255,255,.28)';                                   // 玻璃反光
    g.beginPath(); g.moveTo(x + w * .18, y + h); g.lineTo(x + w * .52, y);
    g.lineTo(x + w * .72, y); g.lineTo(x + w * .38, y + h); g.closePath(); g.fill();
  }
  g.strokeStyle = 'rgba(244,241,230,.9)'; g.lineWidth = 2;                   // 十字窗棂
  g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h);
  g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); g.stroke();
  g.fillStyle = '#e6e0cc'; g.fillRect(x - 3, y + h + 2, w + 6, 3.5);         // 窗台
}
function drawAC(g, x, y) { // 外墙空调外机：机身+风扇圆+格栅+支架影
  g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x + 2, y + 15, 24, 3);
  g.fillStyle = '#eef0ec'; roundRect(g, x, y, 24, 16, 2.5); g.fill();
  g.strokeStyle = '#b9beb6'; g.lineWidth = 1.4; roundRect(g, x, y, 24, 16, 2.5); g.stroke();
  g.strokeStyle = '#9aa39c'; g.lineWidth = 1.3;
  g.beginPath(); g.arc(x + 8, y + 8, 5.2, 0, 7); g.stroke();
  g.beginPath(); g.arc(x + 8, y + 8, 2.2, 0, 7); g.stroke();
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + 16, y + 4 + i * 4); g.lineTo(x + 22, y + 4 + i * 4); g.stroke(); }
}

function drawBuilding(g, b) {
  litBaseY = b.y + b.h;
  if (b.special === 'main') return drawMain(g, b);
  if (b.special === 'stone') return drawStone(g, b);
  if (b.special === 'flagstage') return drawFlagStage(g, b);
  if (b.special === 'wall') return drawWall(g, b);
  const fh = Math.min(b.h * .52, 26 + b.floors * 17);
  const roofH = b.h - fh + 8, fy = b.y + b.h - fh;
  softShadow(g, b.x, b.y, b.w, b.h, .17);
  // 屋顶：渐变 + 瓦垄竖线 + 屋脊高光 + 檐口深影
  gradRect(g, b.x, b.y, b.w, roofH, shade(b.roof, .16), shade(b.roof, -.14));
  g.fillStyle = 'rgba(255,255,255,.20)'; g.fillRect(b.x, b.y, b.w, 4);
  g.strokeStyle = 'rgba(0,0,0,.13)'; g.lineWidth = 2.4;
  g.beginPath();
  for (let x = b.x + 24; x < b.x + b.w - 6; x += 46) { g.moveTo(x, b.y + 5); g.lineTo(x, b.y + roofH - 4); }
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1.6;
  g.beginPath();
  for (let y = b.y + 22; y < b.y + roofH - 8; y += 30) { g.moveTo(b.x + 4, y); g.lineTo(b.x + b.w - 4, y); }
  g.stroke();
  g.fillStyle = shade(b.roof, -.34); g.fillRect(b.x - 3, fy - 7, b.w + 6, 9);   // 出檐
  g.fillStyle = 'rgba(0,0,0,.20)'; g.fillRect(b.x, fy + 2, b.w, 7);             // 檐下影
  // 立面：渐变 + 楼层腰线 + 两侧壁柱 + 勒脚
  gradRect(g, b.x, fy, b.w, fh, shade(b.facade, .05), shade(b.facade, -.09));
  const rowH = (fh - 12) / Math.max(1, b.floors);
  g.fillStyle = 'rgba(120,90,60,.20)';
  for (let r = 1; r < b.floors; r++) g.fillRect(b.x, fy + 4 + r * rowH, b.w, 2.6);
  g.fillStyle = 'rgba(255,255,255,.35)';
  g.fillRect(b.x, fy, 7, fh); g.fillRect(b.x + b.w - 7, fy, 7, fh);
  g.fillStyle = 'rgba(90,70,50,.28)'; g.fillRect(b.x, b.y + b.h - 9, b.w, 9);   // 勒脚
  // 窗户（白框玻璃窗）+ 部分窗下空调外机
  const cols = Math.max(2, Math.floor(b.w / 62));
  const winW = Math.min(26, b.w / cols - 22), winH = Math.min(17, rowH - 9);
  const isTeacherDorm = b.id === 'teacher-north' || b.id === 'teacher-mid';
  const isStudentDorm = b.id === 'dorm-a' || b.id === 'dorm-b';
  const isClassroom = b.id === 'teach-sw' || b.id === 'teach-se';
  const isLinked = b.id === 'teach-dorm-link';       // 西半教学楼 / 东半宿舍楼
  const spillByCol = new Array(cols).fill(0);        // 宿舍灯光溢到楼前地面的强度
  for (let r = 0; r < b.floors; r++)
    for (let c = 0; c < cols; c++) {
      const wx = b.x + (c + .5) * b.w / cols - winW / 2;
      const wy = fy + 8 + r * rowH;
      const seed = r * 7 + c * 3 + Math.round(b.x);
      let lit = false;
      if (curSunsetPassed) {                         // 真实日落后才开灯（黎明前保持）
        if (isClassroom || (isLinked && c < cols / 2)) lit = 'white';        // 教室全亮白光
        else if (isTeacherDorm || isStudentDorm || isLinked)
          lit = dormWindowLit(b, r, c, isTeacherDorm) ? 'warm' : false;     // 宿舍随机亮灭
        else lit = curDark > .3 && seed % 3 !== 0 ? 'warm' : false;
      }
      if (lit === 'warm' && (isTeacherDorm || isStudentDorm || isLinked))
        spillByCol[c] = Math.max(spillByCol[c], r === b.floors - 1 ? 1 : .55);
      drawWindow(g, wx, wy, winW, Math.max(9, winH), lit, seed);
      if (b.floors > 1 && seed % 4 === 1 && winW > 16) drawAC(g, wx + winW - 4, wy + winH + 5);
    }
  if (curSunsetPassed && (isTeacherDorm || isStudentDorm || isLinked)) {
    // 按列合并成一摊摊暖光，落在楼南侧地面；底层亮时最明显。
    spillByCol.forEach((strength, c) => {
      if (!strength) return;
      const cx = b.x + (c + .5) * b.w / cols, cy = b.y + b.h + 17;
      g.fillStyle = `rgba(255,178,84,${.10 * strength})`;
      g.beginPath(); g.ellipse(cx, cy, 42, 15, 0, 0, 7); g.fill();
      g.fillStyle = `rgba(255,205,118,${.26 * strength})`;
      g.beginPath(); g.ellipse(cx, cy - 2, 27, 9, 0, 0, 7); g.fill();
    });
  }
  // 门：门框 + 双开门扇 + 门楣雨棚 + 台阶（厕所走男女双门）
  if (b.id.indexOf('wc-') !== 0) {
    const dx = b.x + b.w / 2;
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(dx - 34, b.y + b.h - 3, 68, 6);
    g.fillStyle = '#d8d2c2'; g.fillRect(dx - 30, b.y + b.h - 8, 60, 8);         // 台阶
    g.fillStyle = '#c4bca6'; g.fillRect(dx - 24, b.y + b.h - 14, 48, 7);
    gradRect(g, dx - 19, b.y + b.h - 48, 38, 36, '#7a5230', '#54371f');
    g.strokeStyle = '#e8e0c8'; g.lineWidth = 3; g.strokeRect(dx - 19, b.y + b.h - 48, 38, 36);
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(dx, b.y + b.h - 48); g.lineTo(dx, b.y + b.h - 12); g.stroke();
    g.fillStyle = 'rgba(170,215,230,.8)';                                        // 门上玻璃
    g.fillRect(dx - 14, b.y + b.h - 44, 11, 13); g.fillRect(dx + 3, b.y + b.h - 44, 11, 13);
    g.fillStyle = '#e8b93c';
    g.beginPath(); g.arc(dx - 4, b.y + b.h - 26, 2.8, 0, 7); g.arc(dx + 4, b.y + b.h - 26, 2.8, 0, 7); g.fill();
    gradRect(g, dx - 30, b.y + b.h - 58, 60, 9, shade(b.roof, .1), shade(b.roof, -.2)); // 雨棚
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(dx - 30, b.y + b.h - 49, 60, 4);
  }
  if (b.labels) b.labels.forEach(L => label(g, L.text, b.x + b.w * L.fx, b.y + 34));
  else if (b.label) label(g, b.label, b.x + b.w / 2, b.y + b.h / 2, b.vertical);
}

function drawMain(g, b) {
  softShadow(g, b.x, b.y, b.w, b.h, .18);
  // 橙红屋檐：渐变 + 瓦垄 + 檐口影
  gradRect(g, b.x - 4, b.y, b.w + 8, 36, '#d96a35', '#a84a22');
  g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 2.4; g.beginPath();
  for (let x = b.x + 22; x < b.x + b.w - 6; x += 42) { g.moveTo(x, b.y + 3); g.lineTo(x, b.y + 33); }
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(b.x - 4, b.y, b.w + 8, 4);
  g.fillStyle = 'rgba(0,0,0,.20)'; g.fillRect(b.x, b.y + 36, b.w, 8);
  // 米白两翼 + 橙色塔楼（渐变分色）
  gradRect(g, b.x, b.y + 36, b.w, b.h - 36, '#fdf6e2', '#f0dfbc');
  const tower = (tx, tw) => {
    gradRect(g, tx, b.y + 20, tw, b.h - 20, '#f07f3a', '#d95f22');
    g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(tx, b.y + 20, 6, b.h - 20);
    g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(tx + tw - 8, b.y + 20, 8, b.h - 20);
    g.fillStyle = '#b84a1e'; g.fillRect(tx - 3, b.y + 14, tw + 6, 9);           // 塔顶压檐
  };
  tower(b.x, 74); tower(b.x + b.w - 74, 74); tower(b.x + b.w / 2 - 85, 170);
  g.fillStyle = 'rgba(150,100,60,.22)';                                          // 楼层腰线
  for (let r = 1; r < 4; r++) g.fillRect(b.x, b.y + 44 + r * 46, b.w, 2.6);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 13; c++) {                    // 4层窗+空调
    const wx = b.x + 26 + c * (b.w - 52) / 12 - 13, wy = b.y + 52 + r * 46;
    const seed = r * 5 + c * 2;
    drawWindow(g, wx, wy, 26, 30, curSunsetPassed ? 'white' : false, seed); // 主楼教室夜里全亮白光
    if (seed % 4 === 2) drawAC(g, wx + 22, wy + 34);
  }
  // 红字标语（描边浮雕感）
  g.font = 'bold 37px "PingFang SC","Microsoft YaHei",sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(255,255,255,.55)';
  g.fillText('学会做人 学会求知', b.x + b.w * .245, b.y + 130);
  g.fillText('学会做事 学会共处', b.x + b.w * .755, b.y + 130);
  g.fillStyle = '#c0271b';
  g.fillText('学会做人 学会求知', b.x + b.w * .245, b.y + 128);
  g.fillText('学会做事 学会共处', b.x + b.w * .755, b.y + 128);
  label(g, '主楼', b.x + b.w / 2, b.y + 30);
  // 中央门廊：柱子 + 雨棚 + 台阶
  const dx = b.x + b.w / 2;
  gradRect(g, dx - 26, b.y + b.h - 62, 52, 52, '#6b4526', '#4a2e18');
  g.strokeStyle = '#f0dfbc'; g.lineWidth = 3.4; g.strokeRect(dx - 26, b.y + b.h - 62, 52, 52);
  g.fillStyle = 'rgba(170,215,230,.85)';
  g.fillRect(dx - 19, b.y + b.h - 56, 15, 20); g.fillRect(dx + 4, b.y + b.h - 56, 15, 20);
  gradRect(g, dx - 58, b.y + b.h - 78, 116, 13, '#e8732a', '#b84a1e');
  g.fillStyle = '#fdf3dd';
  g.fillRect(dx - 52, b.y + b.h - 65, 9, 55); g.fillRect(dx + 43, b.y + b.h - 65, 9, 55);
  g.fillStyle = '#d8d2c2'; g.fillRect(dx - 64, b.y + b.h - 10, 128, 10);
  g.fillStyle = '#c4bca6'; g.fillRect(dx - 52, b.y + b.h - 18, 104, 9);
  // 楼前宣传栏（栏内纸面+标题条）；楼前绿篱已按用户要求去掉
  for (let i = 0; i < 6; i++) {
    const px = b.x + 40 + i * (b.w - 80) / 5;
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(px - 50, b.y + b.h + 13, 104, 34);
    gradRect(g, px - 52, b.y + b.h + 8, 104, 34, '#f4ecd4', '#e2d6b4');
    g.strokeStyle = '#7a7a72'; g.lineWidth = 3; g.strokeRect(px - 52, b.y + b.h + 8, 104, 34);
    g.fillStyle = '#c0392b'; g.fillRect(px - 52, b.y + b.h + 8, 104, 9);
    g.fillStyle = 'rgba(90,100,110,.55)';
    for (let ln = 0; ln < 3; ln++) g.fillRect(px - 42, b.y + b.h + 22 + ln * 7, 84 - ln * 16, 3);
    g.fillStyle = '#5a6570'; g.fillRect(px - 46, b.y + b.h + 42, 6, 8); g.fillRect(px + 40, b.y + b.h + 42, 6, 8);
  }
}

function drawStone(g, b) {
  softShadow(g, b.x, b.y, b.w, b.h, .2);
  gradRect(g, b.x, b.y, b.w, b.h, '#f2efe2', '#ddd8c6');                 // 大理石渐变
  g.strokeStyle = 'rgba(150,148,134,.5)'; g.lineWidth = 2;               // 大理石纹
  for (let i = 0; i < 9; i++) {
    g.beginPath(); g.moveTo(b.x + (i * 67) % b.w, b.y + 4);
    g.bezierCurveTo(b.x + (i * 97) % b.w, b.y + b.h * .4, b.x + (i * 53) % b.w, b.y + b.h * .6,
                    b.x + (i * 83) % b.w, b.y + b.h - 4); g.stroke();
  }
  g.strokeStyle = 'rgba(120,114,96,.65)'; g.lineWidth = 3; g.strokeRect(b.x + 2, b.y + 2, b.w - 4, b.h - 4);
  g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(b.x, b.y, b.w, 4);    // 顶面受光
  g.fillStyle = '#b8b09a'; g.fillRect(b.x - 8, b.y + b.h - 4, b.w + 16, 10); // 石基座
  g.fillStyle = '#9a927a'; g.fillRect(b.x - 8, b.y + b.h + 3, b.w + 16, 4);
  g.font = 'bold 40px "KaiTi","STKaiti",serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(90,30,20,.35)';                                     // 刻字投影
  g.fillText('崇 德 笃 学', b.x + b.w * .42 + 2, b.y + 26);
  g.fillText('追 求 卓 越', b.x + b.w * .60 + 2, b.y + 60);
  g.fillStyle = '#c0271b';
  g.fillText('崇 德 笃 学', b.x + b.w * .42, b.y + 24);
  g.fillText('追 求 卓 越', b.x + b.w * .60, b.y + 58);
}

function drawFlagStage(g, b) {
  softShadow(g, b.x - 26, b.y, b.w + 52, b.h, .2);
  gradRect(g, b.x, b.y, b.w, b.h, '#5d5042', '#40362c');                 // 深色台基
  g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(b.x, b.y, b.w, 5);
  g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 2;                     // 台面砖缝
  g.beginPath();
  for (let x = b.x + 34; x < b.x + b.w; x += 34) { g.moveTo(x, b.y + 4); g.lineTo(x, b.y + b.h - 4); }
  g.stroke();
  // 浅蓝灰栏杆：横杆 + 立柱
  g.fillStyle = '#aebfc6';
  g.fillRect(b.x - 26, b.y + 16, 26, 5); g.fillRect(b.x + b.w, b.y + 16, 26, 5);
  g.fillRect(b.x - 26, b.y + b.h - 12, 26, 5); g.fillRect(b.x + b.w, b.y + b.h - 12, 26, 5);
  for (let i = 0; i < 3; i++) {
    g.fillRect(b.x - 24 + i * 10, b.y + 16, 4, b.h - 26);
    g.fillRect(b.x + b.w + 2 + i * 10, b.y + 16, 4, b.h - 26);
  }
  for (let i = 0; i < 3; i++) {                                          // 台阶（受光面+立面）
    gradRect(g, b.x + b.w / 2 - 34, b.y + b.h - 12 - i * 11, 68, 9, '#8a7a64', '#6b5d4c');
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(b.x + b.w / 2 - 34, b.y + b.h - 12 - i * 11, 68, 2.6);
  }
  const px = b.x + b.w / 2;
  g.fillStyle = '#8a7a64'; g.beginPath(); g.ellipse(px, b.y + 16, 26, 9, 0, 0, 7); g.fill(); // 旗杆基座
  const pg = g.createLinearGradient(px - 3, 0, px + 3, 0);               // 银色旗杆渐变
  pg.addColorStop(0, '#f2f5f7'); pg.addColorStop(.5, '#c3ccd2'); pg.addColorStop(1, '#8f9aa2');
  g.fillStyle = pg; g.fillRect(px - 3, b.y - 218, 6, 240);
  g.fillStyle = '#e8b93c'; g.beginPath(); g.arc(px, b.y - 224, 6, 0, 7); g.fill(); // 金顶球
  const wv = Math.sin(Date.now() / 420) * 5;                              // 红旗飘动
  const fg = g.createLinearGradient(px, 0, px + 68, 0);
  fg.addColorStop(0, '#e0342c'); fg.addColorStop(1, '#b81f1a');
  g.fillStyle = fg;
  g.beginPath(); g.moveTo(px + 3, b.y - 218);
  g.quadraticCurveTo(px + 38, b.y - 212 + wv, px + 68, b.y - 218 + wv * 1.6);
  g.quadraticCurveTo(px + 38, b.y - 198 + wv, px + 3, b.y - 190); g.closePath(); g.fill();
  g.fillStyle = '#ffd23f';                                               // 五星（大星+小星点）
  g.beginPath(); g.arc(px + 16, b.y - 208 + wv * .3, 4.6, 0, 7); g.fill();
  [[26,-214],[29,-207],[29,-200],[26,-194]].forEach(p => {
    g.beginPath(); g.arc(px + p[0], b.y + p[1] + wv * .4, 1.9, 0, 7); g.fill(); });
}

/* 操场升旗台：足球场南边线与南侧跑道之间、中线正南（用户站位）。
   石质台座 + 台阶 + 银色旗杆 + 飘动红旗，画法与主楼前升旗台一致、略小一号 */
function drawTrackFlag(g, now) {
  const f = M.TRACK_FLAG, cx = f.cx, baseY = f.baseY;
  softShadow(g, f.x - 14, f.y, f.w + 28, f.h, .2);
  gradRect(g, f.x, f.y, f.w, f.h, '#6b5d4c', '#4a3f33');                 // 石质台基
  g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(f.x, f.y, f.w, 5);   // 台面受光
  g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 2;                     // 台面砖缝
  g.beginPath();
  for (let x = f.x + 34; x < f.x + f.w; x += 34) { g.moveTo(x, f.y + 4); g.lineTo(x, baseY - 4); }
  g.stroke();
  g.fillStyle = '#8a7a64'; g.fillRect(f.x - 6, baseY - 6, f.w + 12, 6);  // 台座底边压条
  for (let i = 0; i < 3; i++) {                                          // 南侧台阶
    gradRect(g, cx - 30, baseY - 10 - i * 10, 60, 8, '#9a8870', '#77664f');
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(cx - 30, baseY - 10 - i * 10, 60, 2.4);
  }
  g.fillStyle = '#8a7a64';                                               // 旗杆基座
  g.beginPath(); g.ellipse(cx, f.y + 14, 24, 8, 0, 0, 7); g.fill();
  g.fillStyle = '#a08a6c';
  g.beginPath(); g.ellipse(cx, f.y + 12, 17, 6, 0, 0, 7); g.fill();
  const pg = g.createLinearGradient(cx - 3, 0, cx + 3, 0);               // 银色旗杆渐变
  pg.addColorStop(0, '#f2f5f7'); pg.addColorStop(.5, '#c3ccd2'); pg.addColorStop(1, '#8f9aa2');
  g.fillStyle = pg; g.fillRect(cx - 3, f.y - 196, 6, 212);
  g.fillStyle = '#e8b93c'; g.beginPath(); g.arc(cx, f.y - 202, 6, 0, 7); g.fill(); // 金顶球
  const wv = Math.sin((now || Date.now()) / 420 + 1.3) * 5;              // 红旗飘动（与主楼前错相位）
  const fg = g.createLinearGradient(cx, 0, cx + 66, 0);
  fg.addColorStop(0, '#e0342c'); fg.addColorStop(1, '#b81f1a');
  g.fillStyle = fg;
  g.beginPath(); g.moveTo(cx + 3, f.y - 196);
  g.quadraticCurveTo(cx + 37, f.y - 190 + wv, cx + 66, f.y - 196 + wv * 1.6);
  g.quadraticCurveTo(cx + 37, f.y - 176 + wv, cx + 3, f.y - 168); g.closePath(); g.fill();
  g.fillStyle = '#ffd23f';                                               // 五星（大星+小星点）
  g.beginPath(); g.arc(cx + 16, f.y - 186 + wv * .3, 4.6, 0, 7); g.fill();
  [[26,-192],[29,-185],[29,-178],[26,-172]].forEach(p => {
    g.beginPath(); g.arc(cx + p[0], f.y + p[1] + wv * .4, 1.9, 0, 7); g.fill(); });
}

function drawWall(g, b) {
  softShadow(g, b.x, b.y, b.w, b.h, .2);
  gradRect(g, b.x, b.y, b.w, b.h, '#9a6a44', '#7c5233');                 // 木质墙身
  g.strokeStyle = 'rgba(70,45,25,.45)'; g.lineWidth = 2;                 // 木板缝
  g.beginPath();
  for (let x = b.x + 26; x < b.x + b.w - 4; x += 26) { g.moveTo(x, b.y + 12); g.lineTo(x, b.y + b.h - 3); }
  g.stroke();
  gradRect(g, b.x - 5, b.y - 4, b.w + 10, 15, '#b57f52', '#8a5a3b');     // 墙帽
  g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(b.x - 5, b.y - 4, b.w + 10, 3.5);
  const cols = ['#fff7d6', '#ffe3ec', '#dff3ff', '#e6ffd9'];
  notes.slice(-14).forEach((n, i) => {                                   // 便签：微旋转+图钉+字迹线
    const nx = b.x + 12 + (i % 7) * 27, ny = b.y + 18 + Math.floor(i / 7) * 24;
    g.save(); g.translate(nx + 11, ny + 9.5); g.rotate(((i * 37) % 9 - 4) * .022);
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(-9.5, -7.5, 22, 19);
    g.fillStyle = cols[i % 4]; g.fillRect(-11, -9.5, 22, 19);
    g.fillStyle = 'rgba(90,100,110,.6)';
    g.fillRect(-7, -4, 14, 2); g.fillRect(-7, 1, 10, 2);
    g.fillStyle = '#c0392b'; g.beginPath(); g.arc(0, -7.5, 2.4, 0, 7); g.fill();
    g.restore();
  });
  label(g, '留言墙', b.x + b.w / 2, b.y - 16);
}
/* 校园电话墙：干净白墙 + 黄色墙式电话机（实物照片：黄机身、黑听筒、
   按键、小屏幕、线绳）；东西竖墙五台竖着一列全显示，厕所旁只显示
   一台（「电话×5」牌，靠近面板选 5 台） */
function drawPhoneWall(g, w) {
  g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(w.x + 6, w.y + 8, w.w, w.h);
  if (!w.vertical) { g.fillStyle = '#ddd3b8'; g.fillRect(w.x - 8, w.y + w.h, w.w + 16, 14); } // 墙前地面
  g.fillStyle = '#f2efe6'; g.fillRect(w.x, w.y, w.w, w.h);               // 白墙面
  g.fillStyle = '#e3ded0'; g.fillRect(w.x, w.y + w.h - 10, w.w, 10);     // 墙脚
  g.fillStyle = '#c9c2ae'; g.fillRect(w.x - 4, w.y - 8, w.w + 8, 12);    // 墙顶压边
  g.strokeStyle = 'rgba(150,145,130,.7)'; g.lineWidth = 2;
  g.strokeRect(w.x + 2, w.y + 2, w.w - 4, w.h - 4);
  // 顶部小牌（竖排小电话亭牌子小一号，贴在亭顶）
  const signW = w.vertical ? 64 : 104;
  g.fillStyle = '#b03a2a'; roundRect(g, w.cx - signW / 2, w.y - 26, signW, 24, 6); g.fill();
  g.fillStyle = '#fff';
  g.font = 'bold ' + (w.vertical ? 12 : 15) + 'px "PingFang SC","Microsoft YaHei",sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(w.single ? '☎ 电话×5' : '☎ 校园电话', w.cx, w.y - 13);
  // 遮雨棚（厕所旁竖排）：头顶一层很小的斜棚，向西探出罩住电话列
  if (w.canopy) {
    g.fillStyle = 'rgba(0,0,0,.18)';
    g.beginPath(); g.moveTo(w.x - 20, w.y + 6); g.lineTo(w.x + w.w + 4, w.y - 4);
    g.lineTo(w.x + w.w + 4, w.y + 4); g.lineTo(w.x - 20, w.y + 14); g.closePath(); g.fill();
    g.fillStyle = '#2e7d6b';
    g.beginPath(); g.moveTo(w.x - 22, w.y + 2); g.lineTo(w.x + w.w + 4, w.y - 8);
    g.lineTo(w.x + w.w + 4, w.y); g.lineTo(w.x - 22, w.y + 10); g.closePath(); g.fill();
    g.fillStyle = '#256857'; g.fillRect(w.x - 22, w.y + 8, w.w + 26, 4); // 棚沿
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.4;
    for (let i = 1; i < 5; i++) { // 棚面分缝
      const t = i / 5;
      g.beginPath();
      g.moveTo(w.x - 22 + (w.w + 26) * t, w.y + 2 - 10 * t);
      g.lineTo(w.x - 22 + (w.w + 26) * t, w.y + 10 - 10 * t);
      g.stroke();
    }
    // 西侧小檐：沿电话列向西探出一窄条，雨天罩住打电话的人
    g.fillStyle = 'rgba(46,125,107,.85)'; g.fillRect(w.x - 14, w.y + 10, 14, w.h - 10);
    g.fillStyle = 'rgba(37,104,87,.9)'; g.fillRect(w.x - 14, w.y + 10, 3, w.h - 10);
  }
  // 黄色墙式电话机（东西竖墙五台一列全画；厕所旁 single 只画一台，
  // 面板里可选 5 台，任一台占用时这台显示占用灯）
  (w.single ? [w.phones.find(ph => phoneBusy[ph.id]) || w.phones[0]] : w.phones).forEach(ph => {
    const busy = !!phoneBusy[ph.id];
    if (w.vertical) { const ps = w.w >= 60 ? .95 : .68; g.save(); g.translate(ph.cx, ph.cy); g.scale(ps, ps); g.translate(-ph.cx, -ph.cy); }
    const bx = ph.cx - 17, by = ph.cy - 24;
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(bx + 3, by + 4, 34, 46);
    g.fillStyle = '#f5a623'; roundRect(g, bx, by, 34, 46, 7); g.fill();       // 黄机身
    g.fillStyle = '#d98e0a'; roundRect(g, bx + 24, by + 3, 7, 40, 4); g.fill(); // 侧面阴影
    g.fillStyle = '#222'; g.fillRect(ph.cx - 2, by - 6, 4, 7);                  // 顶部小天线
    g.fillStyle = '#20351f'; g.fillRect(bx + 13, by + 6, 15, 9);                // 小屏幕
    g.fillStyle = busy ? '#7dff8a' : '#3f6b4a'; g.fillRect(bx + 15, by + 8, 11, 3);
    g.fillStyle = '#4a3200';                                                    // 按键 3x4
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++)
      g.beginPath(), g.arc(bx + 16 + c * 6, by + 21 + r * 6, 1.9, 0, 7), g.fill();
    // 黑听筒（占用时抬起偏移）+ 线绳
    const hx = bx - 3 - (busy ? 4 : 0), hy = by + 5 - (busy ? 3 : 0);
    g.fillStyle = '#1c1c1e'; roundRect(g, hx, hy, 9, 30, 4); g.fill();
    g.fillRect(hx - 1, hy - 2, 11, 7); g.fillRect(hx - 1, hy + 25, 11, 7);
    g.strokeStyle = 'rgba(30,30,30,.75)'; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(hx + 4, hy + 32);
    g.quadraticCurveTo(hx - 2, by + 58, bx + 12, by + 44); g.stroke();
    if (busy) { // 占用指示灯闪烁
      g.fillStyle = Math.floor(Date.now() / 500) % 2 ? '#2ecc71' : '#27ae60';
      g.beginPath(); g.arc(bx + 30, by + 4, 3.4, 0, 7); g.fill();
    }
    if (w.vertical) g.restore();
  });
}
function drawStatue(g) {
  const st = M.STATUE, cx = st.cx, baseY = st.baseY;
  // 地面石板 + 阴影
  g.fillStyle = 'rgba(0,0,0,.2)';
  g.beginPath(); g.ellipse(cx + 6, baseY + 8, 74, 13, 0, 0, 7); g.fill();
  g.fillStyle = '#cfc8b4'; g.fillRect(cx - 74, baseY - 8, 148, 18);
  g.fillStyle = '#bdb49c'; g.fillRect(cx - 74, baseY + 6, 148, 4);
  // 红棕色石质基座 + 白色顶板
  g.fillStyle = '#7a4636'; g.fillRect(st.x, st.y, st.w, st.h);
  g.fillStyle = '#65382b'; g.fillRect(cx + 30, st.y, st.w / 2 - 30, st.h); // 右侧暗面
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2;
  g.strokeRect(st.x + 5, st.y + 5, st.w - 10, st.h - 10);
  g.fillStyle = '#e8e2d4'; g.fillRect(cx - 60, st.y - 11, 120, 12);
  g.fillStyle = '#cfc8b8'; g.fillRect(cx - 60, st.y - 2, 120, 3);
  // 白色大理石立像：长袍垂到脚面、双手背在身后（正面不见手）
  const fy = st.y - 11; // 脚底（顶板上表面）
  g.fillStyle = '#ddd8ca'; // 两侧衣袖（手在背后）
  g.beginPath(); g.moveTo(cx - 24, fy - 66); g.lineTo(cx - 33, fy - 8); g.lineTo(cx - 24, fy - 4); g.lineTo(cx - 19, fy - 60); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(cx + 24, fy - 66); g.lineTo(cx + 33, fy - 8); g.lineTo(cx + 24, fy - 4); g.lineTo(cx + 19, fy - 60); g.closePath(); g.fill();
  g.fillStyle = '#f2efe6'; // 长袍主体（梯形下摆）
  g.beginPath(); g.moveTo(cx - 21, fy - 74); g.lineTo(cx + 21, fy - 74);
  g.lineTo(cx + 29, fy); g.lineTo(cx - 29, fy); g.closePath(); g.fill();
  g.fillStyle = '#e0dacb'; // 右侧阴影面
  g.beginPath(); g.moveTo(cx + 8, fy - 74); g.lineTo(cx + 21, fy - 74);
  g.lineTo(cx + 29, fy); g.lineTo(cx + 12, fy); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(150,145,130,.8)'; g.lineWidth = 2; // 衣褶
  [[-14,-70,-20,-4],[0,-68,-2,-4],[14,-70,20,-4]].forEach(p => {
    g.beginPath(); g.moveTo(cx + p[0], fy + p[1]); g.lineTo(cx + p[2], fy + p[3]); g.stroke();
  });
  g.strokeStyle = '#b9b2a0'; // 立领 + 门襟
  g.beginPath(); g.moveTo(cx - 7, fy - 76); g.lineTo(cx, fy - 66); g.lineTo(cx + 7, fy - 76); g.stroke();
  g.beginPath(); g.moveTo(cx, fy - 66); g.lineTo(cx, fy - 30); g.stroke();
  g.fillStyle = '#e6e1d2'; g.fillRect(cx - 24, fy - 5, 13, 5); g.fillRect(cx + 11, fy - 5, 13, 5); // 鞋尖
  // 头：圆眼镜、背头
  g.fillStyle = '#efe9dc'; g.fillRect(cx - 12, fy - 100, 24, 27);
  g.fillStyle = '#d8d2c2'; g.fillRect(cx - 12, fy - 102, 24, 8); // 头发
  g.fillRect(cx - 14, fy - 92, 3, 8); g.fillRect(cx + 11, fy - 92, 3, 8); // 耳朵
  g.strokeStyle = '#5a564c'; g.lineWidth = 2; // 圆眼镜
  g.beginPath(); g.arc(cx - 6.5, fy - 87, 5.5, 0, 7); g.stroke();
  g.beginPath(); g.arc(cx + 6.5, fy - 87, 5.5, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(cx - 1, fy - 88); g.lineTo(cx + 1, fy - 88); g.stroke();
  g.fillStyle = '#5a564c';
  g.fillRect(cx - 7.5, fy - 88, 2, 2); g.fillRect(cx + 5.5, fy - 88, 2, 2); // 眼
  g.fillRect(cx - 4, fy - 78, 8, 2); // 嘴
}

/* 高考倒计时牌（照实物：红圆盘雕塑 + 白圆盘校名 + 灰圆盘红字 + LED 天数
   + 红底座「崇德笃学 追求卓越」）。天数按真实日期（上海时区、服务端校时）
   算到下一次高考（每年 6 月 7 日，过了自动算下一年）；高考当天显示 0 天。 */
const emblemImg = new Image(); // 真实校徽（emblem.jpg），加载失败回退手绘「长」字
let emblemReady = false;
emblemImg.onload = () => { emblemReady = true; };
emblemImg.onerror = () => { emblemReady = false; };
emblemImg.src = 'emblem.jpg';
function gaokaoInfo() {
  const { y, m, day } = shanghaiDate();
  let gy = y;
  if (Date.UTC(y, m - 1, day) > Date.UTC(y, 5, 7)) gy = y + 1; // 6月7日已过 -> 明年
  const days = Math.round((Date.UTC(gy, 5, 7) - Date.UTC(y, m - 1, day)) / 86400000);
  return { days, year: gy };
}
function drawGaokaoSign(g, now) {
  const s = M.GAOKAO_SIGN, cx = s.cx, baseY = s.baseY;
  const info = gaokaoInfo();
  g.save(); // 整体约 0.65 倍缩小（绕底座中心底边，位置不变）
  g.translate(cx, baseY); g.scale(.65, .65); g.translate(-cx, -baseY);
  // 地面砖台 + 阴影
  g.fillStyle = 'rgba(0,0,0,.2)';
  g.beginPath(); g.ellipse(cx + 6, baseY + 8, 108, 15, 0, 0, 7); g.fill();
  g.fillStyle = '#cbb99a'; g.fillRect(cx - 104, baseY - 6, 208, 16);
  g.fillStyle = '#b3a07e'; g.fillRect(cx - 104, baseY + 6, 208, 4);
  // 红色椭圆底座 + 白字校训
  g.fillStyle = '#c2241e';
  g.beginPath(); g.ellipse(cx, baseY - 16, 96, 24, 0, 0, 7); g.fill();
  g.fillStyle = '#a81a16';
  g.beginPath(); g.ellipse(cx, baseY - 8, 96, 20, 0, Math.PI * .08, Math.PI * .92); g.fill();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'bold 19px "PingFang SC","Microsoft YaHei",sans-serif';
  g.fillText('崇德笃学 追求卓越', cx, baseY - 13);
  // 支柱（灰色梯形座）
  g.fillStyle = '#7d838a';
  g.beginPath(); g.moveTo(cx - 34, baseY - 30); g.lineTo(cx + 34, baseY - 30);
  g.lineTo(cx + 16, baseY - 66); g.lineTo(cx - 16, baseY - 66); g.closePath(); g.fill();
  // 红色大圆盘（主体，右上探出）
  g.fillStyle = '#d92b24';
  g.beginPath(); g.arc(cx + 14, baseY - 168, 92, 0, 7); g.fill();
  g.fillStyle = 'rgba(0,0,0,.14)';
  g.beginPath(); g.arc(cx + 14, baseY - 168, 92, Math.PI * .15, Math.PI * .75);
  g.arc(cx + 14, baseY - 168, 76, Math.PI * .75, Math.PI * .15, true); g.closePath(); g.fill();
  // 白色圆盘（左上，校徽+校名）
  g.fillStyle = '#f4f6f5';
  g.beginPath(); g.arc(cx - 44, baseY - 224, 58, 0, 7); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 2;
  g.beginPath(); g.arc(cx - 44, baseY - 224, 58, 0, 7); g.stroke();
  if (emblemReady) { // 真实校徽：圆形裁剪
    g.save();
    g.beginPath(); g.arc(cx - 44, baseY - 246, 25, 0, 7); g.clip();
    g.drawImage(emblemImg, cx - 69, baseY - 271, 50, 50);
    g.restore();
    g.strokeStyle = 'rgba(46,109,180,.55)'; g.lineWidth = 1.6;
    g.beginPath(); g.arc(cx - 44, baseY - 246, 25, 0, 7); g.stroke();
  } else { // 图片未加载/失败：回退手绘「长」字校徽
    g.strokeStyle = '#2e7d5b'; g.lineWidth = 2.4;
    g.beginPath(); g.arc(cx - 44, baseY - 248, 14, 0, 7); g.stroke();
    g.fillStyle = '#c0392b'; g.font = 'bold 16px "KaiTi","STKaiti",serif';
    g.fillText('长', cx - 44, baseY - 247);
  }
  g.fillStyle = '#1d4d3a'; g.font = 'bold 17px "KaiTi","STKaiti",serif';
  g.fillText('深州长江中学', cx - 44, baseY - 212);
  g.fillStyle = '#5a6a62'; g.font = '6.5px sans-serif';
  g.fillText('SHENZHOU CHANGJIANG MIDDLE SCHOOL', cx - 44, baseY - 198);
  // 灰色圆盘（正面主体）
  const gy2 = baseY - 150;
  g.fillStyle = '#848b91';
  g.beginPath(); g.arc(cx, gy2, 82, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.16)';
  g.beginPath(); g.arc(cx - 22, gy2 - 30, 46, 0, 7); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 2;
  g.beginPath(); g.arc(cx, gy2, 82, 0, 7); g.stroke();
  // 红字「距离高考还有」
  g.fillStyle = '#e0342c'; g.font = '900 27px "PingFang SC","Microsoft YaHei",sans-serif';
  g.fillText('距离高考还有', cx, gy2 - 42);
  // LED 屏：黑底红字大数字 + 天（轻微呼吸发光）
  const ledW = 118, ledH = 52, ledX = cx - ledW / 2 - 8, ledY = gy2 - 20;
  g.fillStyle = '#14100e'; roundRect(g, ledX, ledY, ledW, ledH, 5); g.fill();
  g.strokeStyle = '#3a3430'; g.lineWidth = 3; roundRect(g, ledX, ledY, ledW, ledH, 5); g.stroke();
  const glow = .75 + .25 * Math.sin(now / 600);
  g.save();
  g.shadowColor = 'rgba(255,59,47,' + glow + ')'; g.shadowBlur = 13;
  g.fillStyle = '#ff3b2f';
  g.font = '900 48px "Courier New",monospace'; // 缩放后约31px，天数仍清晰
  g.fillText(String(info.days), ledX + ledW / 2, ledY + ledH / 2 + 2);
  g.restore();
  g.fillStyle = '#e0342c'; g.font = '900 27px "PingFang SC","Microsoft YaHei",sans-serif';
  g.fillText('天', ledX + ledW + 20, ledY + ledH / 2 + 2);
  g.font = 'italic bold 13px sans-serif'; g.fillStyle = '#c2241e';
  g.fillText('Days', ledX + ledW + 22, ledY + 6);
  // 屏下小字：高考日期
  g.fillStyle = '#f2f2f2'; g.font = 'bold 14px "PingFang SC","Microsoft YaHei",sans-serif';
  g.fillText(info.days === 0 ? '今天高考 · 高考必胜！' : info.year + '年6月7日 · 高考必胜', cx, gy2 + 52);
  g.restore();
}

/* 水果窗口 x5（超市西边）：平时只开靠近超市的两个（东边2个），其余拉
   卷帘；下雨天（真实天气毛毛雨/雨/雷阵雨）有时候不开——按上海日期
   确定性抽签（全员同一天看到的一样）：约四成全关、约三成只开最东边
   一个、约三成照常开两个，关着的挂「雨天休息」牌。 */
function fruitRainKind() {
  const k = wxKind(weather && weather.code != null ? weather.code : 1);
  return k === 'drizzle' || k === 'rain' || k === 'thunder';
}
function fruitStallOpen(i) { // i=0..4，西到东
  if (i < 3) return false;                       // 平时只开靠超市的两个
  if (!fruitRainKind()) return true;
  const { y, m, day } = shanghaiDate();          // 雨天抽签：日期种子，全员一致
  let seed = (y * 372 + m * 31 + day) * 2654435761 >>> 0;
  seed ^= seed >> 13; seed = seed * 1274126177 >>> 0; seed ^= seed >> 16;
  const r = seed % 10;
  if (r < 4) return false;                       // 全关，雨天休息
  if (r < 7) return i === 4;                     // 只开最靠超市的一个
  return true;                                   // 照常开两个
}
let fruitVendorSay = null; // {i,text,at} 买完水果摊主回话气泡
const FRUIT_PILES = [ // 每窗水果堆配色（苹果/香蕉/西瓜/橘子/葡萄轮换）
  ['#e0342c', '#f28c28', '#3f9e4d'], ['#f6c945', '#e0342c', '#7b4ba8'],
  ['#3f9e4d', '#f6c945', '#e0342c'], ['#f28c28', '#a8c256', '#e0342c'],
  ['#7b4ba8', '#3f9e4d', '#f6c945']];
function drawFruitStalls(g, now) {
  const F = M.FRUIT_STALLS, raining = fruitRainKind();
  g.save();
  g.fillStyle = 'rgba(20,30,20,.2)'; // 地面阴影
  g.beginPath(); g.ellipse(F.cx + 6, F.y + F.h + 8, F.w / 2, 14, 0, 0, 7); g.fill();
  // 整排底座 + 顶部招牌
  g.fillStyle = '#e8dcc4'; g.fillRect(F.x - 6, F.y + F.h - 10, F.w + 12, 12);
  g.fillStyle = '#c9b48c'; g.fillRect(F.x - 6, F.y + F.h + 2, F.w + 12, 4);
  const signW = 196, signX = F.cx - signW / 2, signY = F.y - 44;
  g.fillStyle = '#8a5a33'; g.fillRect(F.x + 26, F.y - 14, 7, 16);
  g.fillRect(F.x + F.w - 33, F.y - 14, 7, 16); // 招牌支柱
  const sg = g.createLinearGradient(0, signY, 0, signY + 36);
  sg.addColorStop(0, '#e4572e'); sg.addColorStop(1, '#c23b1d');
  g.fillStyle = sg; roundRect(g, signX, signY, signW, 36, 10); g.fill();
  g.strokeStyle = '#fff3df'; g.lineWidth = 2.4;
  roundRect(g, signX + 3, signY + 3, signW - 6, 30, 8); g.stroke();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 23px "PingFang SC","Microsoft YaHei",sans-serif';
  g.fillText('🍎 水果窗口', F.cx, signY + 19);
  F.stalls.forEach((st, i) => {
    const open = fruitStallOpen(i), x = st.x, y = st.y, w = st.w, h = st.h;
    // 窗框立柱 + 遮阳棚（红白条纹，开窗的更亮）
    g.fillStyle = open ? '#a9713f' : '#8d7a5f';
    g.fillRect(x, y + 8, 6, h - 8); g.fillRect(x + w - 6, y + 8, 6, h - 8);
    for (let sIdx = 0; sIdx < 6; sIdx++) {
      g.fillStyle = sIdx % 2 ? (open ? '#fff3df' : '#d8d2c4') : (open ? '#e4572e' : '#b09a86');
      g.beginPath();
      g.moveTo(x - 3 + sIdx * (w + 6) / 6, y + 12);
      g.lineTo(x - 3 + (sIdx + 1) * (w + 6) / 6, y + 12);
      g.lineTo(x + 2 + (sIdx + 1) * (w - 4) / 6, y - 4);
      g.lineTo(x + 2 + sIdx * (w - 4) / 6, y - 4);
      g.closePath(); g.fill();
    }
    if (open) {
      // 开窗：暖光内堂 + 摊主 + 水果堆 + 柜台
      const ig = g.createLinearGradient(0, y + 12, 0, y + h);
      ig.addColorStop(0, '#ffe9bd'); ig.addColorStop(1, '#f7cf8e');
      g.fillStyle = ig; g.fillRect(x + 6, y + 12, w - 12, h - 22);
      const glow = .16 + .05 * Math.sin(now / 700 + i);
      g.fillStyle = `rgba(255,190,90,${glow})`;
      g.beginPath(); g.ellipse(st.cx, y + h + 4, 52, 15, 0, 0, 7); g.fill(); // 灯光洒到柜台前
      g.fillStyle = '#ffd678'; g.beginPath(); g.arc(st.cx, y + 20, 5, 0, 7); g.fill(); // 吊灯
      // 摊主（围裙，站在水果堆后，轻轻晃）
      const sway = Math.sin(now / 900 + i * 2) * 1.6, vx = st.cx + sway, vy = y + 44;
      g.fillStyle = '#3f7d5a'; roundRect(g, vx - 13, vy - 2, 26, 26, 7); g.fill(); // 衣
      g.fillStyle = '#fff7e8'; roundRect(g, vx - 9, vy + 2, 18, 22, 5); g.fill();  // 围裙
      g.fillStyle = '#f2c79b'; g.beginPath(); g.arc(vx, vy - 12, 11, 0, 7); g.fill(); // 脸
      g.fillStyle = '#4a3220'; g.beginPath(); g.arc(vx, vy - 16, 11, Math.PI, 0); g.fill(); // 头发
      g.fillStyle = '#e4572e'; g.fillRect(vx - 11, vy - 19, 22, 5); // 帽檐
      g.fillStyle = '#333'; g.fillRect(vx - 5, vy - 13, 2.4, 2.4); g.fillRect(vx + 3, vy - 13, 2.4, 2.4);
      g.strokeStyle = '#b06a3b'; g.lineWidth = 1.8;
      g.beginPath(); g.arc(vx, vy - 8, 4.5, .15 * Math.PI, .85 * Math.PI); g.stroke(); // 笑
      // 柜台 + 三堆水果
      g.fillStyle = '#a9713f'; g.fillRect(x + 3, y + h - 24, w - 6, 15);
      g.fillStyle = '#c98d54'; g.fillRect(x + 3, y + h - 24, w - 6, 5);
      FRUIT_PILES[i].forEach((col, pi) => {
        const px0 = x + 18 + pi * 24, py0 = y + h - 27;
        g.fillStyle = '#7a4a26'; g.fillRect(px0 - 11, py0 + 2, 22, 6); // 果筐
        [[-6, 0], [0, -3], [6, 0], [-3, -7], [3, -7], [0, -11]].forEach(([dx, dy]) => {
          g.fillStyle = col; g.beginPath(); g.arc(px0 + dx, py0 + dy, 5.2, 0, 7); g.fill();
          g.fillStyle = 'rgba(255,255,255,.45)';
          g.beginPath(); g.arc(px0 + dx - 1.8, py0 + dy - 1.8, 1.6, 0, 7); g.fill();
        });
      });
      g.fillStyle = '#fff'; roundRect(g, st.cx - 17, y + 24, 34, 15, 4); g.fill(); // 价签
      g.fillStyle = '#c23b1d'; g.font = 'bold 11px sans-serif';
      g.fillText(['苹果', '香蕉', '西瓜', '橘子', '葡萄'][i], st.cx, y + 32);
      if (fruitVendorSay && fruitVendorSay.i === i && now - fruitVendorSay.at < 3600) {
        g.font = '15px "PingFang SC","Microsoft YaHei",sans-serif';
        const tw = g.measureText(fruitVendorSay.text).width + 20;
        g.fillStyle = 'rgba(255,255,255,.97)';
        roundRect(g, st.cx - tw / 2, y - 66, tw, 30, 10); g.fill();
        g.beginPath(); g.moveTo(st.cx - 6, y - 37); g.lineTo(st.cx + 6, y - 37);
        g.lineTo(st.cx, y - 28); g.closePath(); g.fill();
        g.fillStyle = '#26303a'; g.fillText(fruitVendorSay.text, st.cx, y - 50);
      }
    } else {
      // 关窗：卷帘门 + 牌子
      g.fillStyle = '#9aa3ab'; g.fillRect(x + 6, y + 12, w - 12, h - 22);
      g.strokeStyle = 'rgba(60,70,80,.45)'; g.lineWidth = 2;
      for (let ly = y + 20; ly < y + h - 12; ly += 8) {
        g.beginPath(); g.moveTo(x + 6, ly); g.lineTo(x + w - 6, ly); g.stroke();
      }
      g.fillStyle = '#6e777f'; g.fillRect(x + 6, y + h - 16, w - 12, 6); // 卷帘底边
      g.fillStyle = '#fff7e8'; roundRect(g, st.cx - 30, y + 34, 60, 24, 5); g.fill();
      g.strokeStyle = '#c9b48c'; g.lineWidth = 1.6;
      roundRect(g, st.cx - 30, y + 34, 60, 24, 5); g.stroke();
      g.fillStyle = '#7a5a33'; g.font = 'bold 14px "PingFang SC","Microsoft YaHei",sans-serif';
      g.fillText(raining && i >= 3 ? '雨天休息' : '暂未开放', st.cx, y + 47);
    }
  });
  g.restore();
}
function nearFruitStall() { // 走近开着的窗口才可买（返回该窗口，否则 null）
  if (!entered || me.scene !== 'outdoor') return null;
  let best = null, bestD = 1e9;
  M.FRUIT_STALLS.stalls.forEach((st, i) => {
    if (!fruitStallOpen(i)) return;
    const d = Math.hypot(me.x - st.cx, me.y - (st.y + st.h + 26));
    if (d < bestD) { bestD = d; best = st; }
  });
  return bestD <= M.FRUIT_STALLS.radius ? best : null;
}

function nearGaokaoSign() {
  return entered && me.scene === 'outdoor' &&
    Math.hypot(me.x - M.GAOKAO_SIGN.cx, me.y - (M.GAOKAO_SIGN.baseY - 39)) <= M.GAOKAO_SIGN.radius;
}
/* 学校大门（照真实照片细化）：左右两根很高的棕色大理石柱，柱顶
   上下两层宽大弧形顶棚板（浅色板面+深色板底，边缘一圈小灯），
   上层棚板之上柱子还冒出一截带凹口的柱头；右柱竖排金字
   「深州长江中学」，左柱嵌校徽；中间黑色伸缩门，右侧红白道闸杆，
   左侧门内保安岗亭；大门两边各一间红瓦顶白墙保安室（建筑表
   guard-west / guard，均可进入）。不画禁止鸣笛牌。
   左柱 x1409-1481、右柱 x1709-1781，柱头顶 y3988；下层棚板前沿
   y4168、板底 y4182，在留言墙（底边 y4141）与保安室名牌
   （y≈4206）之间；上层棚板只罩柱头一带，尽量少遮留言墙。
   不挡出生点（1595,4118）/作者 NPC（1496,4038，人物后画）。 */
function drawGate(g) {
  const gx = Math.round(1100 * M.SCALE), gy = Math.round(2956 * M.SCALE); // gx=1595, gy=4286
  const base = gy + 12;                       // 门柱底座底边 y=4298
  const P = [{ cx: gx - 150 }, { cx: gx + 150 }]; // 左柱 cx1445 / 右柱 cx1745
  const pw = 72, pTop = 4048;                 // 柱宽72，柱身顶 y4048（高250）
  const capTop = 3988;                        // 凹口柱头顶 y3988（总高310）
  // 南围墙线（保安室外侧的低墙，门洞段留给伸缩门与保安室）
  g.fillStyle = '#7c7668';
  g.fillRect(Math.round(56 * M.SCALE), base - 20, 1151 - Math.round(56 * M.SCALE), 20);
  g.fillRect(2038, base - 20, M.WORLD.w - Math.round(56 * M.SCALE) - 2038, 20);
  g.fillStyle = '#9a937f';
  g.fillRect(Math.round(56 * M.SCALE), base - 26, 1151 - Math.round(56 * M.SCALE), 7);
  g.fillRect(2038, base - 26, M.WORLD.w - Math.round(56 * M.SCALE) - 2038, 7);
  // 地面阴影：双层棚板投影 + 门柱投影
  g.fillStyle = 'rgba(20,30,20,.18)';
  g.beginPath(); g.ellipse(gx - 300, base + 4, 225, 23, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(gx + 300, base + 4, 225, 23, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(gx, base + 5, 190, 18, 0, 0, 7); g.fill();
  // 黑色伸缩门（两柱之间）+ 柱与保安室之间的小段栅栏
  const fence = (x0, x1) => {
    const top = base - 56, bot = base - 8;
    g.strokeStyle = '#22262b'; g.lineWidth = 4.4;
    g.beginPath(); g.moveTo(x0, top); g.lineTo(x1, top);
    g.moveTo(x0, bot); g.lineTo(x1, bot); g.stroke();
    g.lineWidth = 2.2; g.strokeStyle = '#3a4046';
    for (let x = x0 + 5; x < x1 - 2; x += 15) {
      g.beginPath(); g.moveTo(x, top); g.lineTo(x, bot); g.stroke();
    }
    g.lineWidth = 2.6; g.strokeStyle = '#191d21';
    for (let x = x0 + 3; x + 30 <= x1; x += 30) {   // 伸缩门交叉斜杆
      g.beginPath(); g.moveTo(x, bot); g.lineTo(x + 30, top);
      g.moveTo(x, top); g.lineTo(x + 30, bot); g.stroke();
    }
    g.fillStyle = '#14171a'; // 门端立柱 + 滚轮
    g.fillRect(x0 - 4, top - 6, 8, bot - top + 8);
    g.fillRect(x1 - 4, top - 6, 8, bot - top + 8);
    g.beginPath(); g.arc(x0, base - 3, 5, 0, 7); g.arc(x1, base - 3, 5, 0, 7); g.fill();
  };
  fence(1358, P[0].cx - pw / 2 - 2);          // 左保安室东墙 -> 左柱
  fence(P[0].cx + pw / 2 + 2, P[1].cx - pw / 2 - 2); // 两柱之间伸缩门
  fence(P[1].cx + pw / 2 + 2, 1831);          // 右柱 -> 右保安室西墙
  // 红白道闸杆（右侧，右柱与右保安室之间）：机箱 + 红白横杆 + A字支架
  (() => {
    const ax0 = P[1].cx + 44, ax1 = 1928, ay = base - 34;
    g.strokeStyle = 'rgba(20,30,20,.25)'; g.lineWidth = 5;   // 杆影
    g.beginPath(); g.moveTo(ax0 + 4, ay + 30); g.lineTo(ax1, ay + 30); g.stroke();
    gradRect(g, ax0 - 13, ay - 8, 26, 42, '#e8e4da', '#b9b2a2'); // 道闸机箱
    g.fillStyle = '#c0392b'; g.fillRect(ax0 - 13, ay - 8, 26, 8);
    g.fillStyle = '#39424a'; g.fillRect(ax0 - 7, ay + 8, 14, 12);
    for (let x = ax0; x < ax1; x += 26) {                    // 红白相间横杆
      g.fillStyle = ((x - ax0) / 26) % 2 ? '#f4f1e8' : '#d63a2e';
      g.fillRect(x, ay - 5, Math.min(26, ax1 - x), 10);
    }
    g.strokeStyle = 'rgba(60,40,30,.55)'; g.lineWidth = 1.6;
    g.strokeRect(ax0, ay - 5, ax1 - ax0, 10);
    const sx = ax1 - 34;                                     // A字支架（红白腿）
    g.lineWidth = 6; g.lineCap = 'round';
    g.strokeStyle = '#d63a2e';
    g.beginPath(); g.moveTo(sx, ay + 6); g.lineTo(sx - 17, base - 2); g.stroke();
    g.strokeStyle = '#f4f1e8';
    g.beginPath(); g.moveTo(sx, ay + 6); g.lineTo(sx + 17, base - 2); g.stroke();
    g.lineCap = 'butt';
  })();
  // 左侧门内保安岗亭（玻璃岗亭，贴左保安室东侧）
  (() => {
    const bx = 1362, by = base - 98, bw = 44, bh = 90;
    g.fillStyle = 'rgba(20,30,20,.18)';
    g.beginPath(); g.ellipse(bx + bw / 2 + 4, base - 4, 32, 8, 0, 0, 7); g.fill();
    gradRect(g, bx, by + 14, bw, bh - 14, '#9fb6bd', '#6f8a93'); // 玻璃亭身
    g.fillStyle = 'rgba(220,240,248,.75)'; g.fillRect(bx + 5, by + 20, bw - 10, 34);
    g.fillStyle = '#3d4a52'; g.fillRect(bx + 5, by + 52, bw - 10, 5); // 窗台
    gradRect(g, bx - 4, by, bw + 8, 14, '#5a646c', '#39424a');        // 亭顶
    g.fillStyle = '#2e363d'; g.fillRect(bx - 4, by + 11, bw + 8, 4);
    g.strokeStyle = '#46525b'; g.lineWidth = 2.4;
    g.strokeRect(bx + 2, by + 16, bw - 4, bh - 18);
    g.beginPath(); g.moveTo(bx + bw / 2, by + 16); g.lineTo(bx + bw / 2, by + bh - 2); g.stroke();
  })();
  // 两根棕色大理石柱：渐变柱身 + 大理石斑纹 + 亮/暗面 + 柱础，
  // 柱顶冒出带凹口的柱头（两叉，中间凹槽）
  const marble = (x, y, w, h, idx) => {
    gradRect(g, x, y, w, h, '#9c6c42', '#74492a');
    g.fillStyle = 'rgba(255,225,190,.28)'; g.fillRect(x, y, Math.min(11, w * .22), h);        // 左亮面
    g.fillStyle = 'rgba(40,20,8,.30)'; g.fillRect(x + w - Math.min(14, w * .28), y, Math.min(14, w * .28), h); // 右暗面
    g.strokeStyle = 'rgba(60,35,18,.45)'; g.lineWidth = 1.6;                                   // 石材横缝
    for (let yy = y + 34; yy < y + h - 10; yy += 34) {
      g.beginPath(); g.moveTo(x + 3, yy); g.lineTo(x + w - 3, yy); g.stroke();
    }
    for (let i = 0; i < 30; i++) {                                                             // 大理石斑点（确定性）
      const hh = (idx * 7919 + i * 104729 + Math.round(y)) >>> 0;
      g.fillStyle = i % 3 ? 'rgba(255,230,200,.20)' : 'rgba(45,25,12,.28)';
      g.fillRect(x + 4 + hh % Math.max(4, w - 10), y + 5 + (hh >> 6) % Math.max(4, h - 14), 3.4, 2.2);
    }
  };
  P.forEach((p, idx) => {
    const x = p.cx - pw / 2;
    marble(x, pTop, pw, base - pTop, idx);
    // 凹口柱头：窄于柱身，两叉夹中间凹槽，叉顶略斜
    const cw = 56, cx0 = p.cx - cw / 2, notchW = 15, notchD = 20;
    marble(cx0, capTop + notchD, cw, pTop - capTop - notchD + 6, idx + 2);
    marble(cx0, capTop, (cw - notchW) / 2, notchD + 4, idx + 4);
    marble(p.cx + notchW / 2, capTop, (cw - notchW) / 2, notchD + 4, idx + 6);
    g.fillStyle = 'rgba(35,20,10,.55)';                       // 凹槽内影
    g.fillRect(p.cx - notchW / 2, capTop + notchD - 4, notchW, 5);
    g.fillStyle = 'rgba(255,240,210,.5)';                     // 叉顶高光
    g.fillRect(cx0, capTop, (cw - notchW) / 2, 3);
    g.fillRect(p.cx + notchW / 2, capTop, (cw - notchW) / 2, 3);
    g.fillStyle = '#5d3a20'; g.fillRect(x - 8, base - 18, pw + 16, 18);                 // 柱础
    g.fillStyle = '#7d5230'; g.fillRect(x - 8, base - 18, pw + 16, 5);
  });
  // 弧形顶棚板：浅色弧面（外端下垂）+ 深色板底 + 分缝 + 边缘一圈小灯
  const canopy = (p, idx, innerD, outerD, yBack, yFront, thick) => {
    const s = idx === 0 ? -1 : 1;                       // 向外方向
    const xIn = p.cx - s * innerD, xOut = p.cx + s * outerD;
    const yOutBack = yBack + 12, yOutFront = yFront + 12; // 外端弧线下垂
    const path = dy => {
      g.beginPath();
      g.moveTo(xIn, yBack + dy);
      g.quadraticCurveTo(p.cx + s * outerD * .45, yBack - 7 + dy, xOut, yOutBack + dy);
      g.lineTo(xOut + s * 10, yOutFront + dy);
      g.quadraticCurveTo(p.cx + s * outerD * .4, yFront + 13 + dy, xIn - s * 8, yFront + dy);
      g.closePath();
    };
    g.fillStyle = '#3f4247'; path(thick); g.fill();     // 深色板底（厚度边）
    const grad = g.createLinearGradient(0, yBack, 0, yFront + 12);
    grad.addColorStop(0, '#f4f0e2'); grad.addColorStop(1, '#cdc4ae');
    g.fillStyle = grad; path(0); g.fill();              // 浅色板面
    g.strokeStyle = 'rgba(95,92,82,.75)'; g.lineWidth = 2.2; g.stroke();
    g.strokeStyle = 'rgba(130,126,112,.5)'; g.lineWidth = 1.8; // 板面分缝
    for (let i = 1; i <= 4; i++) {
      const t = i / 5, fx = xIn + (xOut - xIn) * t;
      g.beginPath();
      g.moveTo(fx, yBack + (yOutBack - yBack) * t - 4 * Math.sin(t * Math.PI));
      g.lineTo(fx + s * 5, yFront + (yOutFront - yFront) * t + 8 * Math.sin(t * Math.PI));
      g.stroke();
    }
    // 边缘一圈小灯：沿前沿弧线 + 外端边，夜里更亮
    const lit = typeof curDark !== 'undefined' && curDark > .3;
    const bulb = (bx, by) => {
      if (lit) { g.fillStyle = 'rgba(255,214,120,.35)'; g.beginPath(); g.arc(bx, by, 7, 0, 7); g.fill(); }
      g.fillStyle = lit ? '#ffe6a3' : '#fff3cf';
      g.beginPath(); g.arc(bx, by, 2.7, 0, 7); g.fill();
      g.strokeStyle = 'rgba(120,95,55,.65)'; g.lineWidth = 1; g.stroke();
    };
    const n = Math.max(5, Math.round(Math.abs(xOut - xIn) / 34));
    for (let i = 0; i <= n; i++) {                      // 前沿弧线（二次贝塞尔取点）
      const t = i / n, mt = 1 - t;
      const bx = mt * mt * (xOut + s * 10) + 2 * mt * t * (p.cx + s * outerD * .4) + t * t * (xIn - s * 8);
      const by = mt * mt * yOutFront + 2 * mt * t * (yFront + 13) + t * t * yFront;
      bulb(bx, by + thick - 2);
    }
    for (let i = 1; i <= 2; i++)                        // 外端边
      bulb(xOut + s * (4 + i * 3), yOutBack + (yOutFront - yOutBack) * i / 3 + thick - 2);
  };
  // 下层棚板：宽大，向外伸展压在保安室上方；上层棚板：罩柱头一带
  P.forEach((p, idx) => canopy(p, idx, 46, 322, 4124, 4168, 14));
  P.forEach((p, idx) => canopy(p, idx, 78, 70, 4048, 4090, 13));
  // 右柱校名竖排金字（下层棚板之下，刻字投影 + 金色字面）
  g.font = 'bold 16px "KaiTi","STKaiti",serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  '深州长江中学'.split('').forEach((ch, i) => {
    const y = 4194 + i * 16.8;
    g.fillStyle = 'rgba(35,18,6,.75)'; g.fillText(ch, P[1].cx + 1.3, y + 1.5);
    g.fillStyle = '#f2c94c'; g.fillText(ch, P[1].cx, y);
  });
  // 左柱校徽（下层棚板之下，真实校徽圆形裁剪，未加载则不画）
  if (emblemReady) {
    g.save();
    g.beginPath(); g.arc(P[0].cx, 4236, 24, 0, 7); g.clip();
    g.drawImage(emblemImg, P[0].cx - 24, 4212, 48, 48);
    g.restore();
    g.strokeStyle = '#e8dcc0'; g.lineWidth = 2.4;
    g.beginPath(); g.arc(P[0].cx, 4236, 24, 0, 7); g.stroke();
  }
}
function drawGround(g, cam) {
  const x0 = Math.max(0, cam.x - 60), y0 = Math.max(0, cam.y - 60);
  const x1 = Math.min(M.WORLD.w, cam.x + VW / cam.zoom + 60);
  const y1 = Math.min(M.WORLD.h, cam.y + VH / cam.zoom + 60);
  gradRect(g, 0, 0, M.WORLD.w, M.WORLD.h, '#71b25a', '#5f9c4a');        // 草坪底色渐变
  const T = 92;
  for (let tx = Math.floor(x0 / T); tx * T < x1; tx++)
    for (let ty = Math.floor(y0 / T); ty * T < y1; ty++) {
      if ((tx + ty) % 2 === 0) { g.fillStyle = 'rgba(255,255,220,.055)'; g.fillRect(tx * T, ty * T, T, T); }
      // 草叶斑点 + 小花（确定性，按格子散布，只画视口内）
      const h1 = (tx * 73856093 ^ ty * 19349663) >>> 0;
      g.fillStyle = 'rgba(38,92,40,.35)';
      for (let k = 0; k < 4; k++)
        g.fillRect(tx * T + (h1 >> (k * 5)) % 84 + 4, ty * T + (h1 >> (k * 5 + 3)) % 84 + 4, 5, 2.4);
      if (h1 % 7 === 0) {
        g.fillStyle = ['#f7d774', '#f2a7bb', '#ffffff'][h1 % 3];
        g.beginPath(); g.arc(tx * T + h1 % 76 + 8, ty * T + (h1 >> 7) % 76 + 8, 2.8, 0, 7); g.fill();
      }
    }
  // 道路与广场
  const P = v => Math.round(v * M.SCALE); // 放大前设计坐标 -> 实际坐标
  const road = (rx, ry, rw, rh, vert) => {               // 铺装路：路缘石+地砖缝+中线虚线
    g.fillStyle = '#b7ab8e'; g.fillRect(rx - 5, ry - 5, rw + 10, rh + 10);
    gradRect(g, rx, ry, rw, rh, '#e6dcbf', '#d8cbab');
    g.strokeStyle = 'rgba(160,145,110,.4)'; g.lineWidth = 2; g.beginPath();
    if (vert) { for (let y = Math.max(ry, Math.floor(y0 / 64) * 64); y < Math.min(ry + rh, y1); y += 64) { g.moveTo(rx + 3, y); g.lineTo(rx + rw - 3, y); } }
    else { for (let x = Math.max(rx, Math.floor(x0 / 64) * 64); x < Math.min(rx + rw, x1); x += 64) { g.moveTo(x, ry + 3); g.lineTo(x, ry + rh - 3); } }
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,.75)';               // 中线虚线
    if (vert) for (let y = Math.max(ry + 16, Math.floor(y0 / 92) * 92); y < Math.min(ry + rh - 30, y1); y += 92) g.fillRect(rx + rw / 2 - 3, y, 6, 42);
    else for (let x = Math.max(rx + 16, Math.floor(x0 / 92) * 92); x < Math.min(rx + rw - 30, x1); x += 92) g.fillRect(x, ry + rh / 2 - 3, 42, 6);
  };
  road(P(1100) - 114, P(1060), 228, P(1900), true);        // 中轴大道
  road(P(56), P(1078), M.WORLD.w - P(112), 96, false);    // 东西向分隔带道路
  road(P(56), P(1820), P(1250), 86, false);                // 食堂南东西路
  // 主楼前广场：沥青渐变 + 方砖缝 + 白标线 + 中央圆纹
  gradRect(g, P(560), P(2270), P(1080), P(660), '#979da4', '#7f858d');
  g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = 2; g.beginPath();
  for (let x = P(560); x <= P(1640); x += 72) { g.moveTo(x, P(2270)); g.lineTo(x, P(2930)); }
  for (let y = P(2270); y <= P(2930); y += 72) { g.moveTo(P(560), y); g.lineTo(P(1640), y); }
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 4;
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(P(600), P(2380) + i * P(120)); g.lineTo(P(1600), P(2380) + i * P(120)); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 5;
  g.beginPath(); g.arc(P(1100), P(2600), 118, 0, 7); g.stroke();
  g.beginPath(); g.arc(P(1100), P(2600), 84, 0, 7); g.stroke();
  // 大门口斑马线
  g.fillStyle = 'rgba(255,255,255,.8)';
  for (let i = 0; i < 6; i++) g.fillRect(P(1100) - 96 + i * 34, P(2886), 20, 62);
  // 操场：红跑道 + 绿条纹足球场
  const tr = M.TRACK;
  const trg = g.createRadialGradient(tr.cx, tr.cy, tr.ry * .3, tr.cx, tr.cy, tr.rx);
  trg.addColorStop(0, '#c14430'); trg.addColorStop(1, '#9c2f20');
  g.fillStyle = trg; g.beginPath(); g.ellipse(tr.cx, tr.cy, tr.rx, tr.ry, 0, 0, 7); g.fill();
  g.save(); g.beginPath(); g.ellipse(tr.cx, tr.cy, tr.rx, tr.ry, 0, 0, 7); g.clip();
  g.fillStyle = 'rgba(255,220,200,.16)';                   // 跑道颗粒质感（确定性散布）
  for (let i = 0; i < 260; i++) {
    const a = i * 2.39996, rr = .72 + ((i * 37) % 27) / 100;
    g.fillRect(tr.cx + Math.cos(a) * tr.rx * rr, tr.cy + Math.sin(a) * tr.ry * rr, 4, 2.4);
  }
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3;
  for (let i = 1; i <= 4; i++) { g.beginPath(); g.ellipse(tr.cx, tr.cy, tr.rx - i * 26, tr.ry - i * 26, 0, 0, 7); g.stroke(); }
  g.save(); g.beginPath(); g.ellipse(tr.cx, tr.cy, tr.rx - 130, tr.ry - 130, 0, 0, 7); g.clip();
  const stripeW = tr.rx * 2 / 12;
  for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#5da24c' : '#67b054'; g.fillRect(tr.cx - tr.rx + i * stripeW, tr.cy - tr.ry, stripeW, tr.ry * 2); }
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 4;
  g.strokeRect(tr.cx - 680, tr.cy - 190, 1360, 380);
  g.beginPath(); g.moveTo(tr.cx, tr.cy - 190); g.lineTo(tr.cx, tr.cy + 190); g.stroke();
  g.beginPath(); g.arc(tr.cx, tr.cy, 78, 0, 7); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(tr.cx, tr.cy, 5, 0, 7); g.fill();
  g.strokeRect(tr.cx - 680, tr.cy - 118, 168, 236);        // 禁区
  g.strokeRect(tr.cx + 512, tr.cy - 118, 168, 236);
  g.strokeRect(tr.cx - 680, tr.cy - 58, 62, 116);          // 小禁区
  g.strokeRect(tr.cx + 618, tr.cy - 58, 62, 116);
  g.beginPath(); g.arc(tr.cx - 512, tr.cy, 56, -1.05, 1.05); g.stroke();   // 禁区弧
  g.beginPath(); g.arc(tr.cx + 512, tr.cy, 56, Math.PI - 1.05, Math.PI + 1.05); g.stroke();
  [[-680,-190,0],[680,-190,Math.PI/2],[680,190,Math.PI],[-680,190,-Math.PI/2]].forEach(c => {
    g.beginPath(); g.arc(tr.cx + c[0], tr.cy + c[1], 24, c[2], c[2] + Math.PI / 2); g.stroke(); }); // 角球弧
  g.restore();
  [-1, 1].forEach(sd => {                                  // 球门：门柱横梁+球网
    const gx2 = tr.cx + sd * 690;
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.6;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(gx2 + sd * i * 6, tr.cy - 40); g.lineTo(gx2 + sd * i * 6, tr.cy + 40); g.stroke(); }
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(gx2, tr.cy - 40 + i * 20); g.lineTo(gx2 + sd * 24, tr.cy - 40 + i * 20); g.stroke(); }
    g.fillStyle = '#fff'; g.fillRect(gx2 - 5, tr.cy - 44, 10, 88);
    g.fillRect(sd < 0 ? gx2 - 5 : gx2 - 19, tr.cy - 44, 24, 8);
  });
  [[-680,-190],[680,-190],[680,190],[-680,190]].forEach(c => { // 角旗
    g.fillStyle = '#e8b93c'; g.fillRect(tr.cx + c[0] - 2, tr.cy + c[1] - 26, 4, 26);
    g.fillStyle = '#e0342c';
    g.beginPath(); g.moveTo(tr.cx + c[0] + 2, tr.cy + c[1] - 26);
    g.lineTo(tr.cx + c[0] + 20, tr.cy + c[1] - 20); g.lineTo(tr.cx + c[0] + 2, tr.cy + c[1] - 14);
    g.closePath(); g.fill();
  });
  // 篮球场：绿地红边多块
  const ct = M.COURTS;
  for (let r = 0; r < 3; r++) {
    const cy = ct.y + r * (ct.h / 3);
    g.fillStyle = '#b85c43'; g.fillRect(ct.x, cy, ct.w, ct.h / 3 - 8);
    g.fillStyle = '#3f9e63'; g.fillRect(ct.x + 14, cy + 14, ct.w - 28, ct.h / 3 - 36);
    g.strokeStyle = '#fff'; g.lineWidth = 3;
    g.strokeRect(ct.x + 14, cy + 14, ct.w - 28, ct.h / 3 - 36);
    g.beginPath(); g.arc(ct.x + ct.w / 2, cy + ct.h / 6 - 4, 30, 0, 7); g.stroke();
    // 篮筐：立柱+白色篮板(红框)+橙色篮圈+白篮网，篮圈中心对齐 hoops 坐标（投篮落点）
    for (const [hi, hoop] of M.BASKETBALL[r].hoops.entries()) {
      const out = hi === 0 ? -1 : 1; // 立柱朝场外
      const poleX = hoop.x + out * 34, rimY = hoop.y - 62;
      g.fillStyle = 'rgba(0,0,0,.25)';
      g.beginPath(); g.ellipse(poleX, hoop.y + 8, 16, 5, 0, 0, 7); g.fill(); // 柱底阴影
      g.fillStyle = '#2e4a3a'; g.fillRect(poleX - 5, hoop.y - 4, 10, 14); // 柱基座
      g.fillStyle = '#3c5a4a'; g.fillRect(poleX - 4, rimY - 26, 8, hoop.y - rimY + 22); // 立柱
      g.fillStyle = '#2e4a3a'; g.fillRect(Math.min(poleX, hoop.x + out * 10), rimY - 24, Math.abs(poleX - (hoop.x + out * 10)), 6); // 横臂
      const bx = hoop.x + out * 16; // 篮板中心（篮圈内侧）
      g.fillStyle = '#f7f9fb'; g.fillRect(bx - 28, rimY - 40, 56, 38); // 白篮板
      g.strokeStyle = '#c0392b'; g.lineWidth = 4; g.strokeRect(bx - 28, rimY - 40, 56, 38); // 红边框
      g.lineWidth = 3; g.strokeRect(bx - 13, rimY - 22, 26, 18); // 红色小方框
      g.strokeStyle = 'rgba(240,248,255,.95)'; g.lineWidth = 2; // 白篮网
      for (let i = -2; i <= 2; i++) {
        g.beginPath(); g.moveTo(hoop.x + i * 6, rimY + 2); g.lineTo(hoop.x + i * 3, rimY + 24); g.stroke();
      }
      g.beginPath(); g.moveTo(hoop.x - 11, rimY + 13); g.lineTo(hoop.x + 11, rimY + 13); g.stroke();
      g.beginPath(); g.moveTo(hoop.x - 7, rimY + 24); g.lineTo(hoop.x + 7, rimY + 24); g.stroke();
      g.strokeStyle = '#e07a2a'; g.lineWidth = 4.5; // 橙色篮圈
      g.beginPath(); g.ellipse(hoop.x, rimY, 14, 5.5, 0, 0, 7); g.stroke();
    }
  }
  label(g, '操场', tr.cx, tr.cy - tr.ry + 40);
  label(g, '篮球场', ct.x + ct.w / 2, ct.y - 26);
  // 羽毛球场 x2：东弯道内侧红区，绿色场地+白线+球网（草坪已恢复纯足球场）
  M.BADMINTON.forEach(bd => {
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(bd.x + 5, bd.y + 7, bd.w, bd.h);
    g.fillStyle = '#3f9e63'; g.fillRect(bd.x, bd.y, bd.w, bd.h);
    g.fillStyle = '#37925a'; g.fillRect(bd.x, bd.cy, bd.w, bd.h / 2);
    g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 3;
    g.strokeRect(bd.x + 8, bd.y + 8, bd.w - 16, bd.h - 16);          // 边线
    g.strokeRect(bd.x + 34, bd.y + 8, bd.w - 68, bd.h - 16);         // 单打边线
    g.beginPath(); // 发球线（网两侧）+ 中线
    g.moveTo(bd.cx - 58, bd.y + 8); g.lineTo(bd.cx - 58, bd.y + bd.h - 8);
    g.moveTo(bd.cx + 58, bd.y + 8); g.lineTo(bd.cx + 58, bd.y + bd.h - 8);
    g.moveTo(bd.x + 8, bd.cy); g.lineTo(bd.cx - 58, bd.cy);
    g.moveTo(bd.cx + 58, bd.cy); g.lineTo(bd.x + bd.w - 8, bd.cy); g.stroke();
    g.strokeStyle = 'rgba(240,248,255,.85)'; g.lineWidth = 2;        // 球网网眼
    for (let ny = bd.y + 6; ny <= bd.y + bd.h - 6; ny += 11) {
      g.beginPath(); g.moveTo(bd.cx - 3, ny); g.lineTo(bd.cx + 3, ny); g.stroke();
    }
    g.fillStyle = '#f4f8ff'; g.fillRect(bd.cx - 4, bd.y + 2, 8, bd.h - 4); // 网上沿白带
    g.fillStyle = '#5a4632';                                          // 网柱
    g.fillRect(bd.cx - 5, bd.y - 8, 10, 16); g.fillRect(bd.cx - 5, bd.y + bd.h - 8, 10, 16);
    label(g, '羽毛球', bd.cx, bd.y - 26);
  });
  // 乒乓球桌区：浅色硬化地面 + 12 张竖着放的浅灰石质球台（长边南北向）
  const ttX0 = Math.min(...M.TT_TABLES.map(t => t.cx)) - 48, ttX1 = Math.max(...M.TT_TABLES.map(t => t.cx)) + 48;
  const ttY0 = Math.min(...M.TT_TABLES.map(t => t.cy)) - 58, ttY1 = Math.max(...M.TT_TABLES.map(t => t.cy)) + 58;
  g.fillStyle = '#d8d2c2'; g.fillRect(ttX0, ttY0, ttX1 - ttX0, ttY1 - ttY0);
  g.strokeStyle = 'rgba(150,142,120,.5)'; g.lineWidth = 2;
  for (let gx = ttX0; gx <= ttX1; gx += 125) { g.beginPath(); g.moveTo(gx, ttY0); g.lineTo(gx, ttY1); g.stroke(); }
  M.TT_TABLES.forEach(t => {
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(t.x + 4, t.y + 6, t.w, t.h);
    g.fillStyle = '#9a9a94'; // 石质桌腿（南北两端）
    g.fillRect(t.x + 3, t.y + 8, 7, 10); g.fillRect(t.x + t.w - 10, t.y + 8, 7, 10);
    g.fillRect(t.x + 3, t.y + t.h - 18, 7, 10); g.fillRect(t.x + t.w - 10, t.y + t.h - 18, 7, 10);
    g.fillStyle = '#dcdcd8'; g.fillRect(t.x, t.y, t.w, t.h); // 浅灰石质台面
    g.fillStyle = '#c9c9c4'; g.fillRect(t.x + t.w - 6, t.y, 6, t.h);
    g.strokeStyle = '#ffffff'; g.lineWidth = 2.4;
    g.strokeRect(t.x + 3, t.y + 3, t.w - 6, t.h - 6);
    g.beginPath(); g.moveTo(t.cx, t.y + 3); g.lineTo(t.cx, t.y + t.h - 3); g.stroke(); // 中线南北向
    g.fillStyle = 'rgba(120,120,114,.35)'; // 石纹斑点
    [[8,14],[20,30],[9,52],[21,62],[13,22]].forEach(p => g.fillRect(t.x + p[0], t.y + p[1], 3, 2));
    g.fillStyle = '#3c4a42'; g.fillRect(t.x - 4, t.cy - 2, t.w + 8, 4); // 中网东西向
    g.fillStyle = '#222'; g.fillRect(t.x - 6, t.cy - 3, 5, 6); g.fillRect(t.x + t.w + 1, t.cy - 3, 5, 6);
  });
  label(g, '乒乓球桌', ttX0 + 110, ttY0 - 26);
  // 长绿化带：与老师宿舍等长，灌木绿篱 + 两条小路缺口
  const gb = M.GREENBELT;
  g.fillStyle = '#4e8f3f'; g.fillRect(gb.x, gb.y, gb.w, gb.h);
  gb.segments.forEach(seg => {
    for (let bx = seg.x + 12; bx < seg.x + seg.w - 6; bx += 24) {
      const off = ((bx * 37) % 11) - 5;
      g.fillStyle = '#2f6b33';
      g.beginPath(); g.arc(bx, gb.y + 15 + off, 13, 0, 7); g.fill();
      g.fillStyle = '#3d8543';
      g.beginPath(); g.arc(bx - 4, gb.y + 10 + off, 8, 0, 7); g.fill();
      g.fillStyle = '#57a04e';
      g.beginPath(); g.arc(bx + 3, gb.y + 8 + off, 4.5, 0, 7); g.fill();
    }
  });
  g.fillStyle = '#ddd3b8'; // 小路缺口（segments 之间的空档）
  for (let i = 0; i + 1 < gb.segments.length; i++) {
    const gx0 = gb.segments[i].x + gb.segments[i].w, gx1 = gb.segments[i + 1].x;
    g.fillRect(gx0, gb.y - 2, gx1 - gx0, gb.h + 4);
  }
  // 铁栅栏：两道平行东西向栅栏 + 东端封口的长条封闭带（西端接西墙，无开口）
  const fc = M.FENCE;
  g.fillStyle = 'rgba(90,120,70,.35)'; // 封闭带内草地略深，与外面区分
  g.fillRect(fc.x1, fc.yNorth, fc.x2 - fc.x1, fc.ySouth - fc.yNorth);
  const fenceRun = (x1, y1, x2, y2) => { // 一道栅栏：竖杆尖头 + 两道横杆 + 立柱
    const horiz = y1 === y2, len = horiz ? x2 - x1 : y2 - y1;
    g.fillStyle = 'rgba(0,0,0,.22)'; // 地面阴影
    if (horiz) g.fillRect(x1, y1 + 8, len, 7); else g.fillRect(x1 + 8, y1, 7, len);
    g.fillStyle = '#2b3138'; // 竖杆（带尖头）
    for (let d = 8; d < len - 4; d += 22) {
      const bx = horiz ? x1 + d : x1, by = horiz ? y1 : y1 + d;
      g.fillRect(bx - 2, by - 34, 4, 42);
      g.beginPath(); g.moveTo(bx - 3, by - 34); g.lineTo(bx, by - 42);
      g.lineTo(bx + 3, by - 34); g.closePath(); g.fill();
    }
    g.fillStyle = '#39424c'; // 两道横杆
    if (horiz) { g.fillRect(x1, y1 - 30, len, 5); g.fillRect(x1, y1 - 8, len, 5); }
    else { g.fillRect(x1 - 2, y1, 5, len); g.fillRect(x1 - 2, y1 - 22, 5, 5); }
    if (!horiz) { // 竖向封口的横杆沿杆身走
      g.fillRect(x1 - 2, y1 - 30, 5, len + 30);
    }
    g.fillStyle = '#22282f'; // 立柱（粗柱+柱帽+基座）
    for (let d = 0; d <= len; d += 162) {
      const cxp = horiz ? Math.min(x1 + d, x2 - 5) : x1;
      const cyp = horiz ? y1 : Math.min(y1 + d, y2);
      g.fillRect(cxp - 5, cyp - 46, 10, 54);
      g.fillRect(cxp - 8, cyp - 52, 16, 7);
      g.fillStyle = '#8a8f94'; g.fillRect(cxp - 9, cyp + 4, 18, 7);
      g.fillStyle = '#22282f';
    }
  };
  fenceRun(fc.x1, fc.yNorth, fc.x2, fc.yNorth); // 北道
  fenceRun(fc.x1, fc.ySouth, fc.x2, fc.ySouth); // 南道
  fenceRun(fc.x2, fc.yNorth, fc.x2, fc.ySouth); // 东端封口
  // 围墙
  const inset = Math.round(50 * M.SCALE);
  g.strokeStyle = 'rgba(24,36,24,.25)'; g.lineWidth = 15;  // 围墙影
  g.strokeRect(inset + 5, inset + 7, M.WORLD.w - inset * 2, M.WORLD.h - inset * 2);
  g.strokeStyle = '#a89a7c'; g.lineWidth = 12;
  g.strokeRect(inset, inset, M.WORLD.w - inset * 2, M.WORLD.h - inset * 2);
  g.strokeStyle = '#c9bc9c'; g.lineWidth = 4;              // 墙顶压顶受光
  g.strokeRect(inset, inset, M.WORLD.w - inset * 2, M.WORLD.h - inset * 2);
  g.fillStyle = '#8f8168';                                 // 墙垛（视口内）
  for (let x = Math.max(inset, Math.floor(x0 / 290) * 290); x < Math.min(M.WORLD.w - inset, x1); x += 290) {
    g.fillRect(x - 10, inset - 10, 20, 20); g.fillRect(x - 10, M.WORLD.h - inset - 10, 20, 20);
  }
  for (let y = Math.max(inset, Math.floor(y0 / 290) * 290); y < Math.min(M.WORLD.h - inset, y1); y += 290) {
    g.fillRect(inset - 10, y - 10, 20, 20); g.fillRect(M.WORLD.w - inset - 10, y - 10, 20, 20);
  }
  // 树影留在地面层；树干+树冠在深度排序层绘制（drawTree），
  // 人物在树北侧被树冠挡住、南侧在树前，不再整个人盖在树冠上
  trees.forEach(t => {
    if (t.x < x0 - 70 || t.x > x1 + 70 || t.y < y0 - 90 || t.y > y1 + 70) return;
    g.fillStyle = 'rgba(24,40,24,.26)';                    // 树影
    g.beginPath(); g.ellipse(t.x + 12 * t.s, t.y + 7 * t.s, 30 * t.s, 10 * t.s, 0, 0, 7); g.fill();
  });
}
function drawTree(g, t) {
  const v = ((t.x * 31 + t.y * 17) % 100) / 100;         // 每棵树色相微差（确定性）
  gradRect(g, t.x - 4.5 * t.s, t.y - 12 * t.s, 9 * t.s, 20 * t.s, '#7d5836', '#54371f'); // 树干
  g.strokeStyle = '#5d4028'; g.lineWidth = 3.4 * t.s; g.lineCap = 'round';  // 枝杈
  g.beginPath(); g.moveTo(t.x, t.y - 10 * t.s); g.lineTo(t.x - 13 * t.s, t.y - 24 * t.s);
  g.moveTo(t.x, t.y - 12 * t.s); g.lineTo(t.x + 13 * t.s, t.y - 26 * t.s); g.stroke(); g.lineCap = 'butt';
  const blobs = [[0,-38,31],[-21,-23,22],[21,-23,22],[-11,-14,20],[12,-13,19],[0,-20,25]];
  g.fillStyle = v > .5 ? '#27632f' : '#2a6b34';          // 暗层
  blobs.forEach(p => { g.beginPath(); g.arc(t.x + p[0] * t.s, t.y + (p[1] + 3) * t.s, p[2] * t.s, 0, 7); g.fill(); });
  g.fillStyle = v > .5 ? '#358544' : '#2f7a38';          // 中层
  blobs.forEach(p => { g.beginPath(); g.arc(t.x + p[0] * t.s, t.y + p[1] * t.s, p[2] * .92 * t.s, 0, 7); g.fill(); });
  g.fillStyle = 'rgba(120,200,110,.5)';                  // 受光高光（左上）
  [[-9,-46,13],[-24,-30,9],[6,-34,10]].forEach(p => {
    g.beginPath(); g.arc(t.x + p[0] * t.s, t.y + p[1] * t.s, p[2] * t.s, 0, 7); g.fill(); });
  if (v > .82) {                                         // 少数开花树点缀
    g.fillStyle = 'rgba(242,167,187,.85)';
    [[-16,-38],[8,-48],[20,-26],[-4,-24]].forEach(p => {
      g.beginPath(); g.arc(t.x + p[0] * t.s, t.y + p[1] * t.s, 3.4 * t.s, 0, 7); g.fill(); });
  }
}

function layoutOf(p) {
  if (!p.scene || p.scene === 'outdoor') return null;
  const ent = M.entranceById(p.scene);
  return ent ? M.INTERIORS[ent.type] : null;
}
/* 躺姿：按床位几何绘制（上铺画在上层床面、下铺画在下层），返回名字牌 y */
function drawLying(g, p, seat) {
  const L = layoutOf(p);
  const f = L && seat && L.furniture.find(fr =>
    (fr.kind === 'bunk' || fr.kind === 'bed') &&
    seat.x >= fr.x - 6 && seat.x <= fr.x + fr.w + 6 &&
    seat.y >= fr.y - 6 && seat.y <= fr.y + fr.h + 6);
  const bx = f ? f.x : p.x - 92, bw = f ? f.w : 176;
  const bunk = f && f.kind === 'bunk';
  const upper = bunk && seat.y < f.y + f.h / 2;
  const layerH = bunk ? f.h / 2 : (f ? f.h : 84);
  const cy = f ? f.y + (bunk ? (upper ? f.h / 4 : f.h * 3 / 4) : f.h / 2) : p.y;
  const headX = bx + 30;                       // 枕头在床头（左侧）
  const talkAge = p.talkAt ? Date.now() - p.talkAt : 1e9;
  const talking = talkAge < 2600;              // 和舍友说话：头微抬、手挥动
  const lift = talking ? Math.sin(Math.min(1, talkAge / 2600) * Math.PI) : 0;
  const bodyH = Math.min(34, layerH - 8);
  // 被子：盖住下半身，颜色与床品区分，带身体轮廓起伏
  const quiltX = bx + 74, quiltW = bw - 84;
  g.fillStyle = '#2e8a7a';
  roundRect(g, quiltX, cy - bodyH / 2, quiltW, bodyH, 12); g.fill();
  g.fillStyle = '#3aa892';
  g.beginPath(); g.ellipse(quiltX + quiltW * .38, cy - bodyH / 2 + 4, quiltW * .34, 10, 0, Math.PI, 0); g.fill();
  g.strokeStyle = 'rgba(20,90,78,.55)'; g.lineWidth = 2.4;
  roundRect(g, quiltX, cy - bodyH / 2, quiltW, bodyH, 12); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2;   // 被子褶皱
  [0.3, 0.55, 0.8].forEach(k => {
    g.beginPath(); g.moveTo(quiltX + quiltW * k, cy - bodyH / 2 + 5);
    g.lineTo(quiltX + quiltW * k - 4, cy + bodyH / 2 - 5); g.stroke();
  });
  // 校服上身：白藏青拼色 + 青蓝横条，露在被子外
  g.fillStyle = '#ffffff';
  roundRect(g, headX + 10, cy - bodyH / 2 + 2, 52, bodyH - 4, 10); g.fill();
  g.fillStyle = '#232c4a'; g.fillRect(headX + 10, cy - bodyH / 2 + 2, 16, bodyH - 4);
  g.fillStyle = '#1aa6b8'; g.fillRect(headX + 38, cy - bodyH / 2 + 2, 7, bodyH - 4);
  g.strokeStyle = 'rgba(35,44,74,.45)'; g.lineWidth = 2;
  roundRect(g, headX + 10, cy - bodyH / 2 + 2, 52, bodyH - 4, 10); g.stroke();
  g.fillStyle = '#f2c79b';                                    // 手搭在被子上（说话时抬起挥一挥）
  const handX = quiltX + 12 + lift * 16, handY = cy + 6 - lift * (16 + Math.sin(talkAge / 130) * 7);
  if (talking) { g.strokeStyle = '#f2c79b'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(headX + 46, cy + 8); g.lineTo(handX, handY); g.stroke(); }
  g.beginPath(); g.arc(handX, handY, 6, 0, 7); g.fill();
  // 头：枕在枕头上，头发按发型，闭眼（说话时微抬头、睁眼）
  const hy = cy - lift * 7;
  g.fillStyle = '#f6cf9f';
  g.beginPath(); g.arc(headX, hy, 15, 0, 7); g.fill();
  const hc = (p.hair === 'm3' || p.hair === 'f3') ? '#4a3220' : '#26221f';
  g.fillStyle = hc;
  g.beginPath(); g.arc(headX - 2, hy - 3, 14.5, Math.PI * .75, Math.PI * 1.95); g.fill();
  g.fillRect(headX - 16, hy - 12, 9, 20);                     // 脑后头发
  if (p.gender === 'female') {                                // 辫子垂在枕边
    roundRect(g, headX - 18, hy + 4, 8, 24, 4); g.fill();
    g.fillStyle = '#c0392b'; g.fillRect(headX - 18, hy + 24, 8, 4);
  }
  g.strokeStyle = '#26303a'; g.lineWidth = 2.2;               // 眼 + 嘴（说话时睁眼张嘴）
  if (talking) {
    g.fillStyle = '#26303a';
    g.beginPath(); g.arc(headX + 6, hy - 2, 2.1, 0, 7); g.fill();
    g.beginPath(); g.ellipse(headX + 10, hy + 6, 3, 2.2 + Math.abs(Math.sin(talkAge / 150)) * 2, 0, 0, 7); g.fill();
  } else {
    g.beginPath(); g.arc(headX + 6, hy - 2, 4, Math.PI * .15, Math.PI * .85); g.stroke();
    g.beginPath(); g.arc(headX + 9, hy + 6, 3, Math.PI * .2, Math.PI * .8); g.stroke();
  }
  if (!talking) {                                             // 说话时不冒 Zz
    g.font = 'bold 16px "PingFang SC","Microsoft YaHei",sans-serif';
    g.fillStyle = 'rgba(70,100,170,.95)'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('Z z', headX + 20, cy - 30 - Math.sin(Date.now() / 600) * 3);
  }
  return { y: cy - 66, x: bx + bw / 2 };                     // 名字牌在床上方居中
}
function drawPlayer(g, p, isMe) {
  const emoteAge = p.emoteAt ? Date.now() - p.emoteAt : 1e9;
  const emoting = emoteAge < 1800 && p.pose !== 'lie';
  const jumpY = emoting && p.emote === 'jump'
    ? -Math.abs(Math.sin(emoteAge / 1800 * Math.PI * 2)) * 34 : 0;
  if (jumpY) { g.save(); g.translate(0, jumpY); }
  if (p.pose !== 'lie') { // 躺床上不画地面影子；影子双层柔和，自己脚下加定位光圈
    g.fillStyle = 'rgba(20,32,20,.18)';
    g.beginPath(); g.ellipse(p.x + 3, p.y + 4, 18, 7.5, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(20,32,20,.28)';
    g.beginPath(); g.ellipse(p.x, p.y + 3, 14, 5.6, 0, 0, 7); g.fill();
    if (isMe) {
      const pu = 1 + Math.sin(Date.now() / 380) * .08;
      g.strokeStyle = 'rgba(255,210,63,.9)'; g.lineWidth = 3;
      g.beginPath(); g.ellipse(p.x, p.y + 3, 21 * pu, 8.6 * pu, 0, 0, 7); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.6;
      g.beginPath(); g.ellipse(p.x, p.y + 3, 25 * pu, 10.4 * pu, 0, 0, 7); g.stroke();
    }
  }
  const seat = seatOf(p);
  let lieTagY = null;
  if (p.pose === 'lie') { // 躺姿：对准床位绘制，头枕枕头、校服上身露出、被子盖腿
    lieTagY = drawLying(g, p, seat);
  } else {
    const eating = seat && seat.action === 'eat';
    const bobY = eating ? Math.abs(Math.sin(Date.now() / 260)) * 2.4 : 0; // 吃饭头微动
    drawAvatar(g, p.x, p.y + bobY, { gender: p.gender, hair: p.hair, dir: p.dir,
      walk: p.moving ? p.walk : 0, scale: 1.12, pose: p.pose });
  }
  if (p.actKind === 'tt' || p.actKind === 'bd') { // 手持球拍，挥拍时前伸
    const side = p.dir === 'left' ? -1 : 1;
    const ext = 13 + (p.swing || 0) * 15;
    let px = p.x + side * ext, py = p.y - 26 - (p.swing || 0) * 9;
    if (p.actKind === 'tt') { // 竖桌：北端朝南、南端朝北，球拍伸向桌子
      px = p.x + 14 + (p.swing || 0) * 4;
      py = p.dir === 'up' ? p.y - 36 - (p.swing || 0) * 10 : p.y - 16 + (p.swing || 0) * 10;
    }
    g.strokeStyle = '#8a5a3b'; g.lineWidth = 3.4;
    g.beginPath(); g.moveTo(p.x + (p.actKind === 'tt' ? 10 : side * 10), p.y - 18); g.lineTo(px, py); g.stroke();
    if (p.actKind === 'tt') {
      g.fillStyle = '#b03030'; g.beginPath(); g.ellipse(px + 3, py - 3, 8, 9.5, 0, 0, 7); g.fill();
      g.fillStyle = '#7a1f1f'; g.beginPath(); g.ellipse(px + 3, py - 3, 5, 6.5, 0, 0, 7); g.fill();
    } else {
      g.strokeStyle = '#d7dde2'; g.lineWidth = 2.6;
      g.beginPath(); g.ellipse(px + side * 9, py - 8, 9, 12, side * .5, 0, 7); g.stroke();
      g.lineWidth = 1; g.strokeStyle = 'rgba(230,240,250,.8)';
      for (let i = -2; i <= 2; i++) {
        g.beginPath(); g.moveTo(px + side * 9 + i * 3.4, py - 18); g.lineTo(px + side * 9 + i * 3.4, py + 2); g.stroke();
      }
    }
  }
  if (p.actWait) {
    g.font = 'bold 16px "PingFang SC","Microsoft YaHei",sans-serif';
    const wt = '等待朋友…', ww = g.measureText(wt).width + 16;
    g.fillStyle = 'rgba(30,122,70,.92)';
    roundRect(g, p.x - ww / 2, p.y - 122, ww, 27, 8); g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(wt, p.x, p.y - 108);
  }
  const tag = p.name + cohortPart(p.cohort);
  g.font = 'bold 19px "PingFang SC","Microsoft YaHei",sans-serif';
  const w = g.measureText(tag).width + 18;
  const tagY = lieTagY !== null ? lieTagY.y : p.y - 86;
  const tagX = lieTagY !== null ? lieTagY.x : p.x;
  g.fillStyle = 'rgba(10,18,30,.32)';
  roundRect(g, tagX - w / 2 + 2, tagY + 3, w, 30, 9); g.fill();
  const tg = g.createLinearGradient(0, tagY, 0, tagY + 30);
  if (p.author || (isMe && authorUnlocked)) { tg.addColorStop(0, 'rgba(190,30,30,.96)'); tg.addColorStop(1, 'rgba(130,12,12,.96)'); }
  else if (isMe) { tg.addColorStop(0, 'rgba(52,96,146,.95)'); tg.addColorStop(1, 'rgba(32,62,98,.95)'); }
  else { tg.addColorStop(0, 'rgba(26,42,66,.88)'); tg.addColorStop(1, 'rgba(12,24,42,.88)'); }
  g.fillStyle = tg; roundRect(g, tagX - w / 2, tagY, w, 30, 9); g.fill();
  g.strokeStyle = isMe ? 'rgba(255,210,63,.65)' : 'rgba(255,255,255,.22)'; g.lineWidth = 1.5;
  roundRect(g, tagX - w / 2 + .8, tagY + .8, w - 1.6, 28.4, 8); g.stroke();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(tag, tagX, tagY + 16);
  if (p.fruitIcon && Date.now() - (p.fruitAt || 0) < 4200) { // 刚买的水果头顶冒
    const fa = (Date.now() - p.fruitAt) / 4200;
    g.font = '34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.globalAlpha = fa > .8 ? (1 - fa) / .2 : 1;
    g.fillText(p.fruitIcon, p.x + 36, p.y - 96 - Math.sin(fa * Math.PI) * 12);
    g.globalAlpha = 1;
  }
  if (p.phone) { // 正在打电话：头顶 📞 上下浮动，别人能看见
    g.font = '30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('📞', p.x + 36, p.y - 92 - Math.abs(Math.sin(Date.now() / 320)) * 7);
  }
  if (p.title) { // 打卡称号：名字牌上方金色小牌
    g.font = 'bold 15px "PingFang SC","Microsoft YaHei",sans-serif';
    const tw = g.measureText('🏆 ' + p.title).width + 16;
    g.fillStyle = 'rgba(184,134,11,.94)';
    roundRect(g, tagX - tw / 2, tagY - 30, tw, 25, 8); g.fill();
    g.fillStyle = '#fff8e1'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('🏆 ' + p.title, tagX, tagY - 17);
  }
  if (emoting) { // 动作表情：头顶大表情 + 挥手手臂 / 比心爱心飘
    const k = emoteAge / 1800;
    const bob = Math.sin(k * Math.PI) * 10;
    g.font = (34 + Math.sin(k * Math.PI) * 10) + 'px sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(EMOTE_ICON[p.emote] || '👋', p.x + 34, p.y - 96 - bob);
    if (p.emote === 'wave') {
      const wa = Math.sin(emoteAge / 90) * .7;
      g.strokeStyle = '#f2c79b'; g.lineWidth = 6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(p.x + 12, p.y - 30);
      g.lineTo(p.x + 12 + Math.sin(wa) * 22, p.y - 58 - Math.cos(wa) * 8); g.stroke();
    }
    if (p.emote === 'heart') {
      g.font = '20px sans-serif';
      for (let i = 0; i < 3; i++) {
        const hx = p.x - 24 + i * 24, hy = p.y - 78 - ((emoteAge / 14 + i * 22) % 44);
        g.globalAlpha = Math.max(0, 1 - ((emoteAge / 14 + i * 22) % 44) / 44);
        g.fillText('❤️', hx, hy);
      }
      g.globalAlpha = 1;
    }
    if (p.emote === 'clap') {
      g.strokeStyle = '#f2c79b'; g.lineWidth = 6; g.lineCap = 'round';
      const gap = 8 + Math.abs(Math.sin(emoteAge / 70)) * 14;
      g.beginPath(); g.moveTo(p.x - gap, p.y - 34); g.lineTo(p.x - gap + 4, p.y - 52); g.stroke();
      g.beginPath(); g.moveTo(p.x + gap, p.y - 34); g.lineTo(p.x + gap - 4, p.y - 52); g.stroke();
    }
  }
  p._tagX = tagX; p._tagY = tagY; p._jumpY = jumpY; // 供气泡最上层重画定位
  if (jumpY) g.restore();
}
/* 说话气泡：独立最上层绘制（所有玩家/家具/建筑画完后统一画），
   底边上移到称号牌/等待牌之上，站姿躺姿都不被牌子挡 */
function drawSpeechBubble(g, p) {
  if (!p.bubble || Date.now() - p.bubbleAt >= (p.bubbleDur || 4200)) return;
  const tagX = p._tagX !== undefined ? p._tagX : p.x;
  const tagY = p._tagY !== undefined ? p._tagY : p.y - 86;
  g.save();
  if (p._jumpY) g.translate(0, p._jumpY);
  g.font = '17px "PingFang SC","Microsoft YaHei",sans-serif';
  // 长句自动换行（自定义夜聊最多30字），最多3行，向上长高
  const lines = []; let cur = '';
  for (const ch of p.bubble) {
    if (cur && g.measureText(cur + ch).width > 252) { lines.push(cur); cur = ch; }
    else cur += ch;
  }
  if (cur) lines.push(cur);
  const shown = lines.slice(0, 3);
  if (lines.length > 3) shown[2] = shown[2].slice(0, -1) + '…';
  const bw = Math.max(...shown.map(t => g.measureText(t).width)) + 24;
  const bh = shown.length * 22 + 14;
  let bubBottom = p.pose === 'lie' ? tagY - 10 : p.y - 94; // 无牌时贴名字牌上方
  if (p.title) bubBottom = Math.min(bubBottom, tagY - 40);  // 避开称号牌（tagY-30~tagY-5）
  if (p.actWait) bubBottom = Math.min(bubBottom, p.y - 132); // 避开等待牌（p.y-122~p.y-95）
  const bubX = tagX, bubY = bubBottom - bh;
  g.fillStyle = 'rgba(10,18,30,.25)';
  roundRect(g, bubX - bw / 2 + 2, bubY + 3, bw, bh, 11); g.fill();
  g.fillStyle = 'rgba(255,255,255,.97)';
  roundRect(g, bubX - bw / 2, bubY, bw, bh, 11); g.fill();
  g.strokeStyle = p.bubbleRed ? 'rgba(212,0,0,.75)' : 'rgba(120,140,165,.4)'; g.lineWidth = p.bubbleRed ? 2.2 : 1.5;
  roundRect(g, bubX - bw / 2 + .8, bubY + .8, bw - 1.6, bh - 1.6, 10); g.stroke();
  g.beginPath();                                            // 气泡小尾巴指向人物
  g.moveTo(bubX - 7, bubY + bh - 1); g.lineTo(bubX + 7, bubY + bh - 1); g.lineTo(bubX, bubY + bh + 9);
  g.closePath(); g.fill();
  g.fillStyle = p.bubbleRed ? '#d40000' : '#26303a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (p.bubbleRed) g.font = 'bold 17px "PingFang SC","Microsoft YaHei",sans-serif';
  shown.forEach((t, i) => g.fillText(t, bubX, bubY + 18 + i * 22));
  g.restore();
}


/* ---------- 建筑室内：场景绘制与互动 ----------
   室内布局来自 map-data 的 INTERIORS 配置表（家具/座位/NPC 数据驱动）；
   场景与座位状态由服务端权威同步，同场景玩家互相可见。 */
function myLayout() {
  const ent = M.entranceById(me.scene);
  return ent ? M.INTERIORS[ent.type] : null;
}
function seatOf(p) {
  if (!p.seat || !p.scene || p.scene === 'outdoor') return null;
  const ent = M.entranceById(p.scene);
  const L = ent && M.INTERIORS[ent.type];
  return L ? L.seats.find(s => s.id === p.seat) || null : null;
}
/* 作者 NPC「谢承1」：大门口迎客，校服小人+金色名字牌，定时挥手，
   欢迎气泡按 Date.now() 确定性轮播（所有人同一句）；打招呼回应由服务端广播 */
let authorNpcReply = null; // {text, kind, at}
function drawAuthorNpc(g, now) {
  const n = M.AUTHOR_NPC;
  g.fillStyle = 'rgba(0,0,0,.25)';
  g.beginPath(); g.ellipse(n.x, n.y + 3, 15, 6, 0, 0, 7); g.fill();
  drawAvatar(g, n.x, n.y, { gender:'male', hair:'m1', dir:'down', walk:0, scale:1.12 });
  const replyAge = authorNpcReply ? now - authorNpcReply.at : 1e9;
  const replying = replyAge < 4200;
  const waving = replying ? authorNpcReply.kind === 'wave' : (now % 6000) < 1900;
  if (waving) { // 挥手臂 + 👋
    const wa = Math.sin(now / 90) * .7;
    g.strokeStyle = '#f2c79b'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(n.x + 12, n.y - 30);
    g.lineTo(n.x + 12 + Math.sin(wa) * 22, n.y - 58 - Math.cos(wa) * 8); g.stroke();
    g.font = '30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('👋', n.x + 36, n.y - 92 - Math.abs(Math.sin(now / 320)) * 6);
  }
  if (replying && authorNpcReply.kind === 'heart') { // 比心爱心飘
    g.font = '20px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 3; i++) {
      const hx = n.x - 24 + i * 24, hy = n.y - 78 - ((replyAge / 14 + i * 22) % 44);
      g.globalAlpha = Math.max(0, 1 - ((replyAge / 14 + i * 22) % 44) / 44);
      g.fillText('❤️', hx, hy);
    }
    g.globalAlpha = 1;
  }
  // 金色名字牌
  const tag = '⭐ 谢承1 · 作者';
  g.font = 'bold 18px "PingFang SC","Microsoft YaHei",sans-serif';
  const tw = g.measureText(tag).width + 20;
  g.fillStyle = 'rgba(184,134,11,.95)';
  roundRect(g, n.x - tw / 2, n.y - 88, tw, 30, 8); g.fill();
  g.strokeStyle = '#ffe9a8'; g.lineWidth = 2;
  roundRect(g, n.x - tw / 2, n.y - 88, tw, 30, 8); g.stroke();
  g.fillStyle = '#fff8e1'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(tag, n.x, n.y - 72);
  // 欢迎/回应气泡
  const line = replying ? authorNpcReply.text
    : n.lines[Math.floor(now / 4200) % n.lines.length];
  g.font = '16px "PingFang SC","Microsoft YaHei",sans-serif';
  const bw = g.measureText(line).width + 24, bh = 34;
  const bubY = n.y - 96 - bh;
  g.fillStyle = 'rgba(255,255,255,.96)';
  roundRect(g, n.x - bw / 2, bubY, bw, bh, 10); g.fill();
  g.beginPath();
  g.moveTo(n.x - 7, bubY + bh - 1); g.lineTo(n.x + 7, bubY + bh - 1); g.lineTo(n.x, bubY + bh + 9);
  g.closePath(); g.fill();
  g.fillStyle = '#26303a'; g.fillText(line, n.x, bubY + bh / 2 + 1);
}
function nearAuthorNpc() {
  return entered && me.scene === 'outdoor' &&
    Math.hypot(me.x - M.AUTHOR_NPC.x, me.y - M.AUTHOR_NPC.y) <= M.AUTHOR_NPC.radius;
}
function drawNPC(g, n, now) {
  const wang = n.role === 'wang'; // 医务室阿姨：40来岁、微胖、圆脸盘发、白大褂
  g.fillStyle = 'rgba(0,0,0,.25)';
  g.beginPath(); g.ellipse(n.x, n.y + 3, wang ? 19 : 15, 6, 0, 0, 7); g.fill();
  const coat = { teacher:'#3a4a6b', aunt:'#f4f4f4', doctor:'#ffffff',
                 cashier:'#1f8a80', guard:'#4a5a3a' }[n.role] || '#555';
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  if (wang) {
    const bob = Math.sin(now / 620) * 1.1; // 轻轻晃，像在哼小曲儿
    R(n.x - 11, n.y - 13, 8, 11, '#5a4a52'); R(n.x + 3, n.y - 13, 8, 11, '#5a4a52'); // 腿
    R(n.x - 13, n.y - 3, 11, 4, '#333'); R(n.x + 2, n.y - 3, 11, 4, '#333');         // 鞋
    // 微胖身形：宽宽的白大褂（梯形，下摆外扩）
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(n.x - 13, n.y - 40 + bob); g.lineTo(n.x + 13, n.y - 40 + bob);
    g.lineTo(n.x + 17, n.y - 10); g.lineTo(n.x - 17, n.y - 10);
    g.closePath(); g.fill();
    g.strokeStyle = '#d8dde2'; g.lineWidth = 1.6; g.stroke();
    // 胳膊：白袖子+手，一手叉腰一手垂着
    g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.lineCap = 'round';
    g.beginPath(); g.moveTo(n.x - 12, n.y - 36 + bob); g.lineTo(n.x - 19, n.y - 22); g.stroke();
    g.beginPath(); g.moveTo(n.x + 12, n.y - 36 + bob); g.lineTo(n.x + 18, n.y - 24); g.stroke();
    g.fillStyle = '#f6cf9f';
    g.beginPath(); g.arc(n.x - 19, n.y - 20, 4, 0, 7); g.fill();
    g.beginPath(); g.arc(n.x + 18, n.y - 22, 4, 0, 7); g.fill();
    // 粉色内搭 V 领 + 大褂扣子 + 口袋
    g.fillStyle = '#f2a7bb';
    g.beginPath(); g.moveTo(n.x - 6, n.y - 40 + bob); g.lineTo(n.x + 6, n.y - 40 + bob);
    g.lineTo(n.x, n.y - 28 + bob); g.closePath(); g.fill();
    R(n.x - 1, n.y - 26 + bob, 2, 2, '#b9c2ca'); R(n.x - 1, n.y - 20 + bob, 2, 2, '#b9c2ca');
    R(n.x + 6, n.y - 20, 8, 7, '#eef1f4'); // 口袋
    R(n.x + 8, n.y - 23, 2, 5, '#c0392b'); R(n.x + 11, n.y - 23, 2, 5, '#2e6fb0'); // 口袋里的笔
    // 胸前红十字胸牌
    R(n.x - 11, n.y - 35 + bob, 3, 9, '#e0342c'); R(n.x - 14, n.y - 32 + bob, 9, 3, '#e0342c');
    // 圆脸
    g.fillStyle = '#f8d7ae';
    g.beginPath(); g.arc(n.x, n.y - 50 + bob, 11.5, 0, 7); g.fill();
    // 盘发：发髻+发帽，带一缕白发
    g.fillStyle = '#4a3628';
    g.beginPath(); g.arc(n.x, n.y - 63 + bob, 6, 0, 7); g.fill();                    // 发髻
    g.beginPath(); g.arc(n.x, n.y - 54 + bob, 11.5, Math.PI * 1.02, Math.PI * 1.98); // 头发盖
    g.lineTo(n.x + 11, n.y - 50 + bob); g.lineTo(n.x - 11, n.y - 50 + bob);
    g.closePath(); g.fill();
    g.strokeStyle = '#cfc8c0'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(n.x + 3, n.y - 64 + bob); g.lineTo(n.x + 7, n.y - 56 + bob); g.stroke();
    // 和蔼五官：弯弯笑眼、腮红、笑嘴
    g.strokeStyle = '#26303a'; g.lineWidth = 1.8; g.lineCap = 'round';
    g.beginPath(); g.arc(n.x - 4.5, n.y - 50 + bob, 2.2, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.beginPath(); g.arc(n.x + 4.5, n.y - 50 + bob, 2.2, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.fillStyle = 'rgba(240,140,160,.55)';
    g.beginPath(); g.arc(n.x - 8, n.y - 45 + bob, 3, 0, 7); g.fill();
    g.beginPath(); g.arc(n.x + 8, n.y - 45 + bob, 3, 0, 7); g.fill();
    g.strokeStyle = '#b85a4a'; g.lineWidth = 2;
    g.beginPath(); g.arc(n.x, n.y - 45 + bob, 4.5, Math.PI * .15, Math.PI * .85); g.stroke();
    g.fillStyle = '#e8b93c'; // 金耳环
    g.beginPath(); g.arc(n.x - 11.5, n.y - 46 + bob, 1.8, 0, 7); g.fill();
    g.beginPath(); g.arc(n.x + 11.5, n.y - 46 + bob, 1.8, 0, 7); g.fill();
  } else {
  R(n.x - 8, n.y - 16, 7, 14, '#333a4a'); R(n.x + 1, n.y - 16, 7, 14, '#333a4a'); // 腿
  R(n.x - 10, n.y - 38, 20, 24, coat);                                            // 上衣
  if (n.role === 'aunt') { R(n.x - 10, n.y - 30, 20, 16, '#7fb3c8'); }            // 围裙
  if (n.role === 'doctor') { R(n.x - 2, n.y - 34, 4, 12, '#c0392b'); R(n.x - 6, n.y - 30, 12, 4, '#c0392b'); }
  if (n.role === 'teacher') { // 教鞭
    g.strokeStyle = '#8a5a3b'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(n.x + 10, n.y - 24); g.lineTo(n.x + 30, n.y - 44); g.stroke();
  }
  R(n.x - 7, n.y - 52, 14, 14, '#f6cf9f');                                        // 头
  R(n.x - 7.5, n.y - 54, 15, 6, n.role === 'aunt' ? '#ffffff' : '#3a332a');       // 头发/厨师帽
  if (n.role === 'aunt') R(n.x - 6, n.y - 60, 12, 7, '#ffffff');
  R(n.x - 4, n.y - 44, 2, 2.6, '#26303a'); R(n.x + 2, n.y - 44, 2, 2.6, '#26303a');
  }
  // 名字 + 轮换气泡
  g.font = 'bold 16px "PingFang SC","Microsoft YaHei",sans-serif';
  const tw = g.measureText(n.name).width + 16;
  const tagY = wang ? n.y - 96 : n.y - 84;
  g.fillStyle = wang ? 'rgba(184,74,99,.92)' : 'rgba(90,58,28,.88)';
  roundRect(g, n.x - tw / 2, tagY, tw, 26, 8); g.fill();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(n.name, n.x, tagY + 14);
  const lines = (n.role === 'aunt' && isDongzhi()) ? DONGZHI_AUNT_LINES : (n.lines || []);
  if (lines.length) {
    const line = lines[Math.floor(now / (n.role === 'teacher' && window.__inClass ? 2300 : 4200) + n.x) % lines.length];
    g.font = '16px "PingFang SC","Microsoft YaHei",sans-serif';
    const bw = g.measureText(line).width + 22;
    g.fillStyle = 'rgba(255,255,255,.96)';
    const bubY = wang ? n.y - 136 : n.y - 124;
    roundRect(g, n.x - bw / 2, bubY, bw, 32, 10); g.fill();
    g.fillStyle = '#26303a'; g.fillText(line, n.x, bubY + 17);
  }
}
function drawFurniture(g, f) {
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const cx = f.x + f.w / 2, cy = f.y + f.h / 2;
  if (f.collide !== false) { g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(f.x + 4, f.y + 6, f.w, f.h); }
  switch (f.kind) {
    case 'blackboard':
      R(f.x, f.y, f.w, f.h, '#2e5d4b'); g.strokeStyle = '#8a6b4a'; g.lineWidth = 6; g.strokeRect(f.x, f.y, f.w, f.h);
      g.fillStyle = 'rgba(255,255,255,.92)'; g.font = 'bold 30px "KaiTi","STKaiti",serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('崇德笃学 · 追求卓越', cx, cy - 16);
      g.font = '20px "KaiTi","STKaiti",serif'; g.fillStyle = 'rgba(255,255,255,.75)';
      g.fillText('认真听讲，积极思考', cx, cy + 22); break;
    case 'slogan':
      R(f.x, f.y, f.w, f.h, '#fdf3dd'); g.strokeStyle = '#c65a2e'; g.lineWidth = 5; g.strokeRect(f.x, f.y, f.w, f.h);
      g.fillStyle = '#c0271b'; g.font = 'bold 42px "KaiTi","STKaiti",serif';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(f.text, cx, cy); break;
    case 'poster':
      R(f.x, f.y, f.w, f.h, '#fff7d6'); g.strokeStyle = '#c9a86a'; g.lineWidth = 3; g.strokeRect(f.x, f.y, f.w, f.h);
      g.fillStyle = '#b03a2a'; g.font = 'bold 22px "PingFang SC","Microsoft YaHei",sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(f.text || '', cx, cy); break;
    case 'flag':
      R(f.x, f.y, f.w, f.h, '#d9261c');
      g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(f.x + 20, f.y + 18, 7, 0, 7); g.fill(); break;
    case 'notice':
      R(f.x, f.y, f.w, f.h, '#8a6b4a');
      for (let i = 0; i < 6; i++)
        R(f.x + 14 + (i % 3) * 64, f.y + 14 + Math.floor(i / 3) * 50, 50, 38,
          ['#fff7d6', '#ffe3ec', '#dff3ff'][i % 3]);
      break;
    case 'lectern':
      R(f.x, f.y, f.w, f.h, '#7a5230'); R(f.x, f.y, f.w, 12, '#96683e');
      R(cx - 26, f.y + 16, 52, 26, '#fdf8ec'); R(cx - 2, f.y + 16, 3, 26, '#c9bfa5'); break; // 课本
    case 'desk':
      R(f.x, f.y, f.w, f.h, '#c99a5e'); R(f.x, f.y, f.w, 9, '#e0b878');
      R(f.x + 10, f.y + f.h - 6, 10, 8, '#8a6b4a'); R(f.x + f.w - 20, f.y + f.h - 6, 10, 8, '#8a6b4a');
      R(cx - 24, f.y + 13, 48, 28, '#fdf8ec'); R(cx - 1.5, f.y + 13, 3, 28, '#c9bfa5'); // 课本
      R(cx - 26, f.y + f.h + 12, 52, 30, '#a87c4c'); R(cx - 26, f.y + f.h + 12, 52, 8, '#c99a5e'); // 椅子
      break;
    case 'table':
      R(f.x, f.y, f.w, f.h, '#b8c4c9'); R(f.x, f.y, f.w, 10, '#d3dde1');
      R(f.x + 8, f.y - 24, f.w - 16, 16, '#8a6b4a'); R(f.x + 8, f.y + f.h + 8, f.w - 16, 16, '#8a6b4a'); // 长凳
      break;
    case 'bench':
      R(f.x, f.y, f.w, f.h, '#a87c4c'); R(f.x, f.y, f.w, 9, '#c99a5e');
      R(f.x + 10, f.y + f.h - 5, 10, 7, '#7a5a38'); R(f.x + f.w - 20, f.y + f.h - 5, 10, 7, '#7a5a38'); break;
    case 'bunk': case 'bed': {
      R(f.x, f.y, f.w, f.h, '#7a8aa0');                                   // 床架
      if (f.kind === 'bunk') { // 上下铺：上下两层床垫/枕头/被子，中间床板分隔
        const mid = f.y + f.h / 2;
        [f.y + 4, mid + 3].forEach((yy, layer) => {
          R(f.x + 5, yy, f.w - 10, f.h / 2 - 8, '#f2f0e6');               // 床垫
          R(f.x + 8, yy + 4, 34, f.h / 2 - 16, '#ffffff');                 // 枕头
          R(f.x + 48, yy + 3, f.w - 58, f.h / 2 - 14, layer ? '#4a6b9e' : '#5d82b5'); // 被子
        });
        R(f.x, mid - 3, f.w, 6, '#5d718c');                               // 床板
        g.strokeStyle = '#5d718c'; g.lineWidth = 4;                       // 爬梯
        [f.x + f.w - 24, f.x + f.w - 10].forEach(xx => {
          g.beginPath(); g.moveTo(xx, f.y + 4); g.lineTo(xx, f.y + f.h - 4); g.stroke(); });
        for (let i = 1; i < 4; i++) {
          g.beginPath(); g.moveTo(f.x + f.w - 24, f.y + i * f.h / 4);
          g.lineTo(f.x + f.w - 10, f.y + i * f.h / 4); g.stroke();
        }
      } else {
        R(f.x + 5, f.y + 5, f.w - 10, f.h - 10, '#f2f0e6');               // 床垫
        R(f.x + 8, f.y + 10, 34, f.h - 20, '#ffffff');                     // 枕头
        R(f.x + 48, f.y + 8, f.w - 58, f.h - 16, '#7fb3c8');               // 被子
      }
      break; }
    case 'wardrobe': case 'cabinet': case 'locker': case 'medicine': case 'fridge': {
      const body = { wardrobe:'#8a6b4a', cabinet:'#9a7a52', locker:'#7a8aa0',
                     medicine:'#eef4f2', fridge:'#cfe3ea' }[f.kind];
      R(f.x, f.y, f.w, f.h, body);
      const doors = Math.max(2, Math.round(f.w / 72));
      g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 3;
      for (let i = 0; i < doors; i++) g.strokeRect(f.x + 5 + i * (f.w - 10) / doors, f.y + 5, (f.w - 10) / doors - 4, f.h - 10);
      if (f.kind === 'medicine') { R(cx - 5, cy - 16, 10, 32, '#c0392b'); R(cx - 16, cy - 5, 32, 10, '#c0392b'); }
      if (f.kind === 'fridge')
        for (let i = 0; i < 8; i++) R(f.x + 14 + (i % 4) * 28, f.y + 14 + Math.floor(i / 4) * 30, 16, 22,
          ['#e07a2a', '#3f9e63', '#c0392b', '#2e6fb0'][i % 4]);
      break; }
    case 'shelf': case 'bookshelf': {
      R(f.x, f.y, f.w, f.h, '#8a6b4a');
      const vertical = f.h > f.w;
      const cols = ['#c0392b', '#2e6fb0', '#3f9e63', '#e8b93c', '#8e5aa8', '#e07a2a'];
      const n = Math.floor((vertical ? f.h : f.w) / 17);
      for (let i = 0; i < n; i++) {
        const c = cols[(i * 7 + f.x) % cols.length];
        if (vertical) R(f.x + 8, f.y + 8 + i * 17, f.w - 16, 12, c);
        else R(f.x + 8 + i * 17, f.y + 8, 12, f.h - 16, c);
      }
      break; }
    case 'counter': {
      R(f.x, f.y, f.w, f.h, '#c9bfa5'); R(f.x, f.y, f.w, 14, '#e8e0c8');
      if (f.windows) for (let i = 0; i < f.windows; i++) {
        const wx = f.x + (i + .5) * f.w / f.windows;
        const dumplingWin = isDongzhi() && i === 1; // 冬至：2号窗口是饺子窗口
        R(wx - 62, f.y + 22, 124, 44, dumplingWin ? 'rgba(255,224,170,.92)' : 'rgba(170,215,230,.75)'); // 打饭玻璃窗
        g.strokeStyle = dumplingWin ? '#c0392b' : '#8a94a0'; g.lineWidth = dumplingWin ? 4 : 3;
        g.strokeRect(wx - 62, f.y + 22, 124, 44);
        if (dumplingWin) {
          // 竹蒸笼摞 + 盘里饺子
          [-34, 6].forEach((ox, si) => {
            for (let lv = 0; lv < 3; lv++) {
              R(wx + ox, f.y + 52 - lv * 9, 34, 8, lv % 2 ? '#d9b878' : '#c9a55e');
              g.strokeStyle = 'rgba(120,85,40,.55)'; g.lineWidth = 1.6;
              g.strokeRect(wx + ox, f.y + 52 - lv * 9, 34, 8);
            }
            g.fillStyle = '#fff6e0'; // 笼盖上的饺子
            for (let j = 0; j < 3; j++) {
              g.beginPath(); g.ellipse(wx + ox + 8 + j * 10, f.y + 27, 5.5, 3.6, 0, Math.PI, 0); g.fill();
            }
          });
          g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(wx + 44, f.y + 56, 15, 8, 0, 0, 7); g.fill(); // 一盘饺子
          g.fillStyle = '#fff1d6';
          for (let j = 0; j < 4; j++) {
            g.beginPath(); g.ellipse(wx + 36 + (j % 2) * 15, f.y + 53 + Math.floor(j / 2) * 6, 6.5, 4, 0, Math.PI, 0); g.fill();
          }
          // 招牌
          g.fillStyle = '#c0392b'; roundRect(g, wx - 78, f.y - 36, 156, 32, 8); g.fill();
          g.strokeStyle = '#f1c40f'; g.lineWidth = 2.6; roundRect(g, wx - 78, f.y - 36, 156, 32, 8); g.stroke();
          g.fillStyle = '#fff8e1'; g.font = 'bold 19px "PingFang SC","Microsoft YaHei",sans-serif';
          g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText('🥟 饺子窗口 · 免费', wx, f.y - 19);
          // 热气
          g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2.6;
          for (let j = -1; j <= 1; j++) {
            const ph = (Date.now() / 800 + j * .33) % 1;
            g.beginPath();
            g.moveTo(wx + j * 30, f.y + 18 - ph * 12);
            g.quadraticCurveTo(wx + j * 30 + 6, f.y + 10 - ph * 12, wx + j * 30, f.y + 2 - ph * 12);
            g.stroke();
          }
        } else for (let j = 0; j < 3; j++) {                              // 菜盘
          g.fillStyle = ['#c96a3a', '#5da24c', '#e8c85a'][(i + j) % 3];
          g.beginPath(); g.ellipse(wx - 36 + j * 36, f.y + 56, 14, 7, 0, 0, 7); g.fill();
        }
      } else { R(cx - 30, f.y + 22, 60, 34, '#3c4652'); R(cx - 20, f.y + 28, 40, 16, '#9fe8b0'); } // 收银机
      break; }
    case 'rack': {
      R(f.x, f.y, f.w, f.h, '#6b7a8a'); R(f.x, f.y, f.w, 10, '#8a9aaa');
      for (let i = 0; i < 6; i++) {
        const bx = f.x + 32 + (i % 3) * 62, by = f.y + 38 + Math.floor(i / 3) * 48;
        if (f.balls === 'racket') {
          g.strokeStyle = '#d7dde2'; g.lineWidth = 3;
          g.beginPath(); g.ellipse(bx, by, 15, 20, .4, 0, 7); g.stroke();
          g.strokeStyle = '#8a5a3b'; g.beginPath(); g.moveTo(bx + 8, by + 16); g.lineTo(bx + 16, by + 30); g.stroke();
        } else {
          g.fillStyle = f.balls === 'basket' ? '#e07a2a' : '#ffffff';
          g.beginPath(); g.arc(bx, by, 17, 0, 7); g.fill();
          g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2;
          g.beginPath(); g.arc(bx, by, 17, 0, 7); g.stroke();
          if (f.balls === 'football') { g.fillStyle = '#26303a'; g.beginPath(); g.arc(bx, by, 6, 0, 7); g.fill(); }
        }
      }
      break; }
    case 'mat': R(f.x, f.y, f.w, f.h, '#4a7ab5'); R(f.x + 10, f.y + 10, f.w - 20, f.h - 20, '#5d8cc4'); break;
    case 'crates':
      R(f.x, f.y, f.w, f.h, '#b08a5a');
      g.strokeStyle = '#8a6b4a'; g.lineWidth = 3;
      for (let i = 0; i < 3; i++) g.strokeRect(f.x + 8 + i * (f.w - 16) / 3, f.y + 8, (f.w - 16) / 3 - 6, f.h - 16);
      break;
    case 'plant':
      R(cx - 13, f.y + f.h - 24, 26, 22, '#b05a3a');
      g.fillStyle = '#2f7a38';
      [[0,-30,20],[-14,-16,15],[14,-16,15]].forEach(p => {
        g.beginPath(); g.arc(cx + p[0], f.y + f.h - 24 + p[1], p[2], 0, 7); g.fill(); });
      break;
    case 'stairs':
      for (let i = 0; i < 7; i++) R(f.x, f.y + i * (f.h / 7), f.w, f.h / 7 - 3,
        i % 2 ? '#c9bfa5' : '#dcd2b8');
      g.strokeStyle = '#8a7a5c'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(f.x + 8, f.y + f.h); g.lineTo(f.x + 8, f.y); g.stroke(); break;
    case 'shower': {
      R(f.x, f.y, f.w, f.h, '#cfe0e6');
      g.strokeStyle = '#8fb3c0'; g.lineWidth = 4; g.strokeRect(f.x + 3, f.y + 3, f.w - 6, f.h - 6);
      R(cx - 4, f.y + 10, 8, 26, '#8a94a0');                              // 花洒杆
      g.fillStyle = '#5d718c'; g.beginPath(); g.ellipse(cx, f.y + 42, 17, 7, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(90,170,220,.65)'; g.lineWidth = 2.4;          // 水线
      for (let i = -2; i <= 2; i++) {
        g.beginPath(); g.moveTo(cx + i * 7, f.y + 50); g.lineTo(cx + i * 10, f.y + 108); g.stroke();
      }
      g.fillStyle = '#8a94a0'; g.beginPath(); g.arc(cx, f.y + f.h - 18, 8, 0, 7); g.fill(); // 地漏
      break; }
    case 'sink': {
      R(f.x, f.y, f.w, f.h, '#dfe6e8'); R(f.x, f.y, f.w, 10, '#f4f8f9');
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx, cy + 4, f.w * .3, f.h * .3, 0, 0, 7); g.fill();
      g.strokeStyle = '#aebfc6'; g.lineWidth = 3;
      g.beginPath(); g.ellipse(cx, cy + 4, f.w * .3, f.h * .3, 0, 0, 7); g.stroke();
      R(cx - 3, f.y + 4, 6, 16, '#8a94a0');                               // 水龙头
      g.fillStyle = 'rgba(90,170,220,.8)'; g.fillRect(cx - 2, f.y + 20, 4, 14);
      break; }
    case 'stall': {
      R(f.x, f.y, f.w, f.h, '#e8efec');
      g.strokeStyle = '#9ab3aa'; g.lineWidth = 4; g.strokeRect(f.x + 3, f.y + 3, f.w - 6, f.h - 6);
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx, f.y + 44, 24, 30, 0, 0, 7); g.fill(); // 马桶
      R(cx - 24, f.y + 8, 48, 18, '#dfe6e8');
      R(f.x + 10, f.y + f.h - 34, f.w - 20, 24, '#7fb3a0');               // 隔间门下沿
      break; }
    case 'urinal': { // 男厕小便池
      R(f.x, f.y, f.w, f.h, '#dfe6e8');
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx, cy + 4, 26, 24, 0, 0, 7); g.fill();
      g.strokeStyle = '#aebfc6'; g.lineWidth = 3;
      g.beginPath(); g.ellipse(cx, cy + 4, 26, 24, 0, 0, 7); g.stroke();
      R(cx - 14, f.y + 6, 28, 12, '#c8d4da');                             // 冲水箱
      g.fillStyle = '#8a94a0'; g.beginPath(); g.arc(cx, cy + 14, 5, 0, 7); g.fill();
      break; }
    case 'mirror':
      R(f.x, f.y, f.w, f.h, 'rgba(190,225,240,.85)');
      g.strokeStyle = '#8a94a0'; g.lineWidth = 3; g.strokeRect(f.x, f.y, f.w, f.h);
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 5;
      for (let i = 0; i < 4; i++) {
        g.beginPath(); g.moveTo(f.x + 60 + i * 140, f.y + f.h - 6);
        g.lineTo(f.x + 96 + i * 140, f.y + 6); g.stroke();
      }
      break;
    default: R(f.x, f.y, f.w, f.h, '#c9bfa5');
  }
}
function drawInterior(g, L, players, now) {
  // 地板（棋盘格）+ 墙
  gradRect(g, -80, -80, L.w + 160, L.h + 160, shade(L.wall, .08), shade(L.wall, -.12));
  const T = 46;
  for (let tx = 0; tx * T < L.w; tx++) for (let ty = 0; ty * T < L.h; ty++) {
    g.fillStyle = (tx + ty) % 2 ? L.floor : L.floor2;
    g.fillRect(tx * T, ty * T, T, T);
  }
  g.strokeStyle = 'rgba(90,80,60,.16)'; g.lineWidth = 1.6; g.beginPath();  // 地砖缝
  for (let x = 0; x <= L.w; x += T) { g.moveTo(x, 0); g.lineTo(x, L.h); }
  for (let y = 0; y <= L.h; y += T) { g.moveTo(0, y); g.lineTo(L.w, y); }
  g.stroke();
  const lg = g.createRadialGradient(L.w / 2, L.h * .42, 60, L.w / 2, L.h * .42, Math.max(L.w, L.h) * .72);
  lg.addColorStop(0, 'rgba(255,246,220,.14)'); lg.addColorStop(1, 'rgba(30,24,18,.16)'); // 室内光晕+四角压暗
  g.fillStyle = lg; g.fillRect(0, 0, L.w, L.h);
  g.strokeStyle = L.accent; g.lineWidth = 10; g.strokeRect(30, 30, L.w - 60, L.h - 60);
  // 北墙窗户
  for (let i = 0; i < 5; i++) {
    const wx = 90 + i * (L.w - 180) / 4;
    g.fillStyle = curPhase === 'night' ? 'rgba(24,34,72,.95)' : (curPhase === 'dawn' || curPhase === 'dusk') ? 'rgba(255,176,102,.92)' : 'rgba(175,220,240,.9)';
    g.fillRect(wx - 44, 6, 88, 26);
    g.strokeStyle = '#8a94a0'; g.lineWidth = 3; g.strokeRect(wx - 44, 6, 88, 26);
    g.beginPath(); g.moveTo(wx, 6); g.lineTo(wx, 32); g.stroke();
  }
  // 南门（出口）+ 门垫 + 出口牌
  g.fillStyle = '#5a4632'; g.fillRect(L.w / 2 - 46, L.h - 34, 92, 34);
  g.fillStyle = '#7a5f42'; g.fillRect(L.w / 2 - 40, L.h - 30, 80, 28);
  g.fillStyle = 'rgba(120,90,60,.55)'; g.fillRect(L.w / 2 - 58, L.h - 92, 116, 54);
  g.fillStyle = '#1e7a46'; roundRect(g, L.w / 2 - 42, L.h - 128, 84, 32, 8); g.fill();
  g.fillStyle = '#fff'; g.font = 'bold 19px "PingFang SC","Microsoft YaHei",sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('出口 ↓', L.w / 2, L.h - 111);
  // 家具 / NPC / 玩家按底边 y 排序（遮挡关系）
  const items = L.furniture.map(f => ({ y: f.y + f.h, f }))
    .concat(L.npcs.map(n => ({ y: n.y, npc: n })))
    .concat(players.map(p => ({ y: p.pose ? 1e9 + p.y : p.y, p }))) // 坐/躺的人画在家具之上，不被床桌盖住
    .sort((a, b) => a.y - b.y);
  items.forEach(it => {
    if (it.f) drawFurniture(g, it.f);
    else if (it.npc) drawNPC(g, it.npc, now);
    else drawPlayer(g, it.p, it.p === me);
  });
  // 吃饭餐盘+热气 / 看书书本（在人物之上）
  players.forEach(p => {
    const seat = seatOf(p);
    if (!seat) return;
    const fx = p.x, fy = p.y + (seat.dir === 'down' ? 34 : -34);
    if (seat.action === 'eat') {
      g.fillStyle = '#d7dde2'; roundRect(g, fx - 30, fy - 16, 60, 32, 6); g.fill();
      if (isDongzhi()) { // 冬至：一盘饺子 + 醋碟 + 筷子
        g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(fx - 6, fy, 21, 13, 0, 0, 7); g.fill();
        g.strokeStyle = '#b9c2ca'; g.lineWidth = 1.8;
        g.beginPath(); g.ellipse(fx - 6, fy, 21, 13, 0, 0, 7); g.stroke();
        for (let j = 0; j < 6; j++) { // 饺子（月牙形，花边朝上）
          const dx = fx - 17 + (j % 3) * 12, dy = fy - 4 + Math.floor(j / 3) * 9;
          g.fillStyle = '#fff6e0';
          g.beginPath(); g.ellipse(dx, dy, 6.4, 4.4, 0, Math.PI, 0); g.closePath(); g.fill();
          g.strokeStyle = '#e3c896'; g.lineWidth = 1.4;
          g.beginPath(); g.ellipse(dx, dy, 6.4, 4.4, 0, Math.PI, 0); g.stroke();
        }
        g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(fx + 20, fy + 6, 7, 5, 0, 0, 7); g.fill(); // 醋碟
        g.fillStyle = '#4a2c1a'; g.beginPath(); g.ellipse(fx + 20, fy + 6, 5, 3.4, 0, 0, 7); g.fill();
        g.strokeStyle = '#8a5a3b'; g.lineWidth = 2.2; g.lineCap = 'round'; // 筷子
        g.beginPath(); g.moveTo(fx + 8, fy - 13); g.lineTo(fx + 24, fy - 4); g.stroke();
        g.beginPath(); g.moveTo(fx + 12, fy - 14); g.lineTo(fx + 27, fy - 6); g.stroke();
      } else {
        g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(fx - 13, fy, 13, 9, 0, 0, 7); g.fill();
        g.fillStyle = '#c96a3a'; g.beginPath(); g.ellipse(fx + 14, fy - 3, 11, 8, 0, 0, 7); g.fill();
        g.fillStyle = '#5da24c'; g.beginPath(); g.ellipse(fx + 14, fy + 8, 10, 6, 0, 0, 7); g.fill();
      }
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2.4;        // 热气
      for (let i = -1; i <= 1; i++) {
        const ph = (now / 700 + i * .4) % 1;
        g.beginPath();
        g.moveTo(fx + i * 12, fy - 18 - ph * 16);
        g.quadraticCurveTo(fx + i * 12 + 5, fy - 26 - ph * 16, fx + i * 12, fy - 34 - ph * 16);
        g.stroke();
      }
    } else if (seat.action === 'read' || seat.action === 'study') {
      g.fillStyle = '#fdf8ec'; roundRect(g, fx - 24, fy - 15, 48, 30, 3); g.fill();
      g.strokeStyle = '#c9bfa5'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(fx, fy - 15); g.lineTo(fx, fy + 15); g.stroke();
    }
  });
  players.forEach(p => drawSpeechBubble(g, p)); // 气泡最上层，不被称号牌/名字牌/家具挡
}
function drawEntranceDoors(g, buildingId) {
  M.ENTRANCES.forEach(e => {
    if (buildingId && e.building !== buildingId) return;
    const near = entered && me.scene === 'outdoor' &&
      Math.hypot(me.x - e.doorX, me.y - e.doorY) <= 120;
    if (e.side === 'south') { // 栅栏带外厕所朝南门：门板在南立面内侧，牌挂门旁
      g.fillStyle = near ? '#8a5a2e' : '#5a3d28';
      g.fillRect(e.doorX - 19, e.doorY - 38, 38, 38);
      g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(e.doorX - 19, e.doorY - 38, 38, 6);
      g.fillStyle = '#e8b93c'; g.beginPath();
      g.arc(e.doorX + 11, e.doorY - 18, 3.4, 0, 7); g.fill();
      g.fillStyle = 'rgba(90,70,50,.5)'; // 门前台阶（北道栅栏一侧走廊）
      g.fillRect(e.doorX - 30, e.doorY, 60, 12);
      const sx = e.doorX + 42, sy = e.doorY - 19; // 标识牌
      g.fillStyle = e.sign === '男' ? '#2e6fb0' : '#c05a7a';
      roundRect(g, sx - 17, sy - 17, 34, 34, 7); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 2.4;
      roundRect(g, sx - 17, sy - 17, 34, 34, 7); g.stroke();
      g.fillStyle = '#fff'; g.font = 'bold 21px "PingFang SC","Microsoft YaHei",sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e.sign, sx, sy + 1);
      if (near) {
        g.strokeStyle = 'rgba(255,210,63,.9)'; g.lineWidth = 3;
        roundRect(g, e.doorX - 24, e.doorY - 44, 48, 50, 7); g.stroke();
      }
      return;
    }
    if (e.side) { // 厕所侧门（朝校园一侧立面）：男北女南，门旁挂「男/女」牌
      const out = e.side === 'east' ? 1 : -1; // 朝外方向
      const px = out > 0 ? e.doorX - 34 : e.doorX; // 门板在立面内侧
      g.fillStyle = near ? '#8a5a2e' : '#5a3d28';
      g.fillRect(px, e.doorY - 24, 34, 48);
      g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(px, e.doorY - 24, 34, 6);
      g.fillStyle = '#e8b93c'; g.beginPath();
      g.arc(e.doorX - out * 8, e.doorY, 3.4, 0, 7); g.fill();
      g.fillStyle = 'rgba(90,70,50,.5)'; // 门前台阶
      g.fillRect(out > 0 ? e.doorX : e.doorX - 14, e.doorY - 30, 14, 60);
      const sx = e.doorX + out * 26, sy = e.doorY - 46; // 标识牌
      g.fillStyle = e.sign === '男' ? '#2e6fb0' : '#c05a7a';
      roundRect(g, sx - 17, sy - 17, 34, 34, 7); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 2.4;
      roundRect(g, sx - 17, sy - 17, 34, 34, 7); g.stroke();
      g.fillStyle = '#fff'; g.font = 'bold 21px "PingFang SC","Microsoft YaHei",sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e.sign, sx, sy + 1);
      if (near) {
        g.strokeStyle = 'rgba(255,210,63,.9)'; g.lineWidth = 3;
        roundRect(g, px - 5, e.doorY - 30, 44, 60, 7); g.stroke();
      }
      return;
    }
    g.fillStyle = near ? '#8a5a2e' : '#5a3d28';
    g.fillRect(e.doorX - 19, e.doorY - 38, 38, 38);
    g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(e.doorX - 19, e.doorY - 38, 38, 6);
    g.fillStyle = '#e8b93c'; g.beginPath(); g.arc(e.doorX + 11, e.doorY - 18, 3.4, 0, 7); g.fill();
    g.fillStyle = 'rgba(90,70,50,.5)'; g.fillRect(e.doorX - 30, e.doorY, 60, 12); // 门前台阶
    if (near) {
      g.strokeStyle = 'rgba(255,210,63,.9)'; g.lineWidth = 3;
      roundRect(g, e.doorX - 24, e.doorY - 44, 48, 50, 7); g.stroke();
    }
  });
}
/* 室内/门口按钮 */
let currentEntrance = null, currentSeat = null, lastSceneUiAt = 0;
function updateSceneUI(now) {
  if (now - lastSceneUiAt < 120) return;
  lastSceneUiAt = now;
  const enterBtn = $('btn-enter-building'), exitBtn = $('btn-exit-building'),
        seatBtn = $('btn-seat'), sceneLabel = $('scene-label'), talkBtn = $('btn-dorm-talk'),
        talkBar = $('dorm-talk-bar');
  if (!entered) {
    enterBtn.classList.add('hidden'); exitBtn.classList.add('hidden');
    seatBtn.classList.add('hidden'); sceneLabel.classList.add('hidden');
    talkBtn.classList.add('hidden'); talkBar.classList.add('hidden');
    return;
  }
  if (me.scene === 'outdoor') {
    exitBtn.classList.add('hidden'); seatBtn.classList.add('hidden');
    talkBtn.classList.add('hidden'); talkBar.classList.add('hidden');
    sceneLabel.classList.add('hidden');
    $('minimap').classList.remove('hidden');
    currentEntrance = myActivity() ? null : M.ENTRANCES.find(e =>
      Math.hypot(me.x - e.doorX, me.y - e.doorY) <= 110) || null;
    if (currentEntrance) {
      enterBtn.textContent = '进入' + currentEntrance.label;
      enterBtn.classList.remove('hidden');
    } else enterBtn.classList.add('hidden');
    currentSeat = null;
    return;
  }
  enterBtn.classList.add('hidden');
  // 躲猫猫寻找阶段找人方进室内也留小地图，不然雷达在房子里看不见
  const radarIndoor = typeof hideState !== 'undefined' && hideState &&
    hideState.phase === 'seeking' && hideSeekSide(myHideRole());
  $('minimap').classList.toggle('hidden', !radarIndoor);
  const ent = M.entranceById(me.scene), L = myLayout();
  sceneLabel.textContent = (ent ? ent.label + ' · 室内' : '室内') +
    (isDongzhi() && ent && ent.type === 'canteen' ? ' · 🥟 冬至饺子免费' : '');
  sceneLabel.classList.remove('hidden');
  exitBtn.classList.toggle('hidden',
    !(L && Math.hypot(me.x - L.exit.x, me.y - L.exit.y) <= L.exit.r));
  if (me.seat) {
    const seat = seatOf(me);
    seatBtn.textContent = seat && seat.pose === 'lie' ? '起床' : '站起来';
    seatBtn.classList.remove('hidden');
    // 躺在宿舍床上才有「和舍友说话」按钮+自定义输入框，站起来消失
    const canTalk = me.pose === 'lie' && ent && (ent.type === 'dorm' || ent.type === 'dorm8');
    talkBtn.classList.toggle('hidden', !canTalk);
    talkBar.classList.toggle('hidden', !canTalk);
    if (!canTalk && document.activeElement === $('dorm-talk-input')) $('dorm-talk-input').blur();
    currentSeat = null;
    return;
  }
  talkBtn.classList.add('hidden'); talkBar.classList.add('hidden');
  const taken = new Set();
  others.forEach(o => { if (o.scene === me.scene && o.seat) taken.add(o.seat); });
  let best = null, bd = 1e9;
  (L ? L.seats : []).forEach(s => {
    const d = Math.hypot(me.x - s.x, me.y - s.y);
    if (d <= 92 && d < bd) { bd = d; best = s; }
  });
  currentSeat = best;
  if (best) {
    seatBtn.textContent = taken.has(best.id) ? '座位有人了'
      : (isDongzhi() && best.action === 'eat' ? '🥟 坐下吃饺子（免费）' : best.label);
    seatBtn.classList.remove('hidden');
  } else seatBtn.classList.add('hidden');
}
function fadeTo(fn) {
  const fade = $('fade');
  fade.classList.add('on');
  setTimeout(() => { fn(); setTimeout(() => fade.classList.remove('on'), 260); }, 250);
}
$('btn-enter-building').onclick = () => {
  if (!currentEntrance) return;
  if (!wsOpen) return toast('还没连上服务器，稍等一下');
  const id = currentEntrance.id;
  fadeTo(() => send({ type: 'scene_enter', building: id }));
};
$('btn-exit-building').onclick = () => {
  if (!wsOpen) return toast('还没连上服务器，稍等一下');
  fadeTo(() => send({ type: 'scene_exit' }));
};
$('btn-dorm-talk').onclick = () => {
  if (!wsOpen) return toast('还没连上服务器，稍等一下');
  send({ type: 'dorm_talk' }); // 不带 text：台词由服务端轮换并广播给同宿舍的人
};
function sendDormTalk() { // 自定义夜聊：自己想说的话，服务端校验后广播给同宿舍
  const input = $('dorm-talk-input'), v = input.value.trim();
  if (!v) return toast('先写点想说的话吧');
  if ([...v].length > 30) return toast('太长啦，30字以内慢慢说');
  if (!wsOpen) return toast('还没连上服务器，稍等一下');
  send({ type: 'dorm_talk', text: v });
  input.value = '';
}
$('dorm-talk-send').onclick = sendDormTalk;
$('dorm-talk-input').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); sendDormTalk(); }
});
// 手机键盘弹出时把输入框抬到键盘上方，不被遮挡
if (window.visualViewport) {
  const liftTalkBar = () => {
    const vv = window.visualViewport;
    const covered = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    $('dorm-talk-bar').style.bottom = (246 + covered) + 'px';
  };
  window.visualViewport.addEventListener('resize', liftTalkBar);
  window.visualViewport.addEventListener('scroll', liftTalkBar);
}
$('btn-seat').onclick = () => {
  if (!wsOpen) return toast('还没连上服务器，稍等一下');
  if (me.seat) { send({ type: 'seat_leave' }); return; }
  if (!currentSeat) return;
  const taken = [...others.values()].some(o => o.scene === me.scene && o.seat === currentSeat.id);
  if (taken) return toast('这个座位有人了，换一个吧');
  send({ type: 'seat_use', seat: currentSeat.id });
};


/* ---------- 小地图 ---------- */
const mm = $('minimap').getContext('2d');
function drawMinimap() {
  const sx = 132 / M.WORLD.w, sy = 180 / M.WORLD.h;
  const mmg = mm.createLinearGradient(0, 0, 0, 180);
  mmg.addColorStop(0, '#578c4c'); mmg.addColorStop(1, '#406e3a');
  mm.fillStyle = mmg; mm.fillRect(0, 0, 132, 180);
  mm.fillStyle = 'rgba(230,220,190,.8)';                   // 中轴大道
  mm.fillRect(1100 * M.SCALE * sx - 2.4, 1060 * M.SCALE * sy, 4.8, 1900 * M.SCALE * sy);
  mm.fillStyle = 'rgba(255,255,255,.85)';                  // 北标记
  mm.font = 'bold 10px sans-serif'; mm.textAlign = 'center'; mm.textBaseline = 'middle';
  mm.fillText('N↑', 118, 10);
  mm.strokeStyle = '#b23a2a'; mm.lineWidth = 5;
  mm.beginPath(); mm.ellipse(M.TRACK.cx * sx, M.TRACK.cy * sy, M.TRACK.rx * sx, M.TRACK.ry * sy, 0, 0, 7); mm.stroke();
  M.BUILDINGS.forEach(b => {
    mm.fillStyle = 'rgba(0,0,0,.28)';
    mm.fillRect(b.x * sx + 1, b.y * sy + 1, Math.max(2, b.w * sx), Math.max(2, b.h * sy));
    mm.fillStyle = b.roof || '#c9bfa5';
    mm.fillRect(b.x * sx, b.y * sy, Math.max(2, b.w * sx), Math.max(2, b.h * sy)); });
  mm.fillStyle = '#dcdcd8'; // 乒乓球桌
  M.TT_TABLES.forEach(t => mm.fillRect(t.x * sx, t.y * sy, 1.8, 3));
  mm.fillStyle = '#7fd8a4'; // 羽毛球场 x2（东弯道）
  M.BADMINTON.forEach(bd => mm.fillRect(bd.x * sx, bd.y * sy, Math.max(3, bd.w * sx), Math.max(2, bd.h * sy)));
  mm.strokeStyle = '#22282f'; mm.lineWidth = 1.6; // 铁栅栏双道封闭带
  M.FENCE.segments.forEach(seg => { mm.beginPath();
    mm.moveTo((seg.x + seg.w / 2) * sx, (seg.y + seg.h / 2) * sy);
    if (seg.w >= seg.h) mm.lineTo((seg.x + seg.w) * sx, (seg.y + seg.h / 2) * sy),
      mm.moveTo(seg.x * sx, (seg.y + seg.h / 2) * sy),
      mm.lineTo((seg.x + seg.w) * sx, (seg.y + seg.h / 2) * sy);
    else mm.moveTo((seg.x + seg.w / 2) * sx, seg.y * sy),
      mm.lineTo((seg.x + seg.w / 2) * sx, (seg.y + seg.h) * sy);
    mm.stroke(); });
  mm.fillStyle = '#f5a623'; // 电话墙 x2
  M.PHONE_WALLS.forEach(w => mm.fillRect(w.x * sx - 2, w.y * sy - 1.5, 5, 3.5));
  mm.fillStyle = '#e4572e'; // 水果窗口标记
  mm.fillRect(M.FRUIT_STALLS.x * sx, M.FRUIT_STALLS.y * sy,
              Math.max(4, M.FRUIT_STALLS.w * sx), 3);
  mm.fillStyle = '#e0342c'; // 操场升旗台标记
  mm.beginPath(); mm.arc(M.TRACK_FLAG.cx * sx, M.TRACK_FLAG.baseY * sy, 2.6, 0, 7); mm.fill();
  mm.fillStyle = '#e0342c'; // 高考倒计时牌标记
  mm.beginPath(); mm.arc(M.GAOKAO_SIGN.cx * sx, M.GAOKAO_SIGN.baseY * sy, 3, 0, 7); mm.fill();
  mm.fillStyle = '#fff'; mm.strokeStyle = '#e8b93c'; mm.lineWidth = 1.6; // 陶行知雕像标记
  mm.beginPath(); mm.arc(M.STATUE.cx * sx, M.STATUE.baseY * sy, 3.2, 0, 7); mm.fill(); mm.stroke();
  M.PHOTO_SPOTS.forEach(sp => { // 拍照打卡点：粉点，未拍粉、拍过金
    mm.fillStyle = photoDone.has(sp.id) ? '#ffd23f' : '#ff5f8f';
    mm.strokeStyle = '#fff'; mm.lineWidth = 1;
    mm.beginPath(); mm.arc(sp.x * sx, sp.y * sy, 2.7, 0, 7); mm.fill(); mm.stroke(); });
  mm.fillStyle = '#ff2e7e'; mm.strokeStyle = '#fff'; mm.lineWidth = 1.2; // 青春纪念墙
  mm.beginPath(); mm.arc(M.MEMORIAL_WALL.cx * sx, M.MEMORIAL_WALL.baseY * sy, 3.6, 0, 7);
  mm.fill(); mm.stroke();
  mm.fillStyle = '#ffd23f';
  others.forEach(p => { if (p.scene && p.scene !== 'outdoor') return;
    if (!hideVisible(p)) return; // 躲猫猫进行中对方不在小地图显示
    mm.beginPath(); mm.arc(p.x * sx, p.y * sy, 2.4, 0, 7); mm.fill(); });
  if (hideState && hideState.phase === 'seeking' && hideSeekSide(myHideRole())) {
    // 小雷达：每10秒扫一次，躲的人大概位置紫色光点闪约3秒（服务端只发给找人方）
    const age = Date.now() - hideRadar.at;
    if (age >= 0 && age < 4000) {
      const k = age / 4000, alpha = Math.max(.25, 1 - k);
      hideRadar.blips.forEach(b => {
        mm.fillStyle = `rgba(224,64,251,${0.4 * alpha})`;
        mm.beginPath(); mm.arc(b.x * sx, b.y * sy, 6 + k * 8, 0, 7); mm.fill();
        mm.strokeStyle = `rgba(255,255,255,${0.95 * alpha})`; mm.lineWidth = 1.6;
        mm.beginPath(); mm.arc(b.x * sx, b.y * sy, 4.2 + k * 3, 0, 7); mm.stroke();
        mm.fillStyle = `rgba(224,64,251,${alpha})`;
        mm.beginPath(); mm.arc(b.x * sx, b.y * sy, 3.4, 0, 7); mm.fill();
        if (b.indoor) { // 躲在房子里：门口光点+🏠，一眼看出在室内
          mm.font = '11px sans-serif'; mm.textAlign = 'center'; mm.textBaseline = 'middle';
          mm.fillText('🏠', b.x * sx, b.y * sy - 9);
        }
      });
    }
    // 自己脚下雷达波纹，提示雷达开着（自己在室内时按所在建筑门口画）
    const myEnt = me.scene !== 'outdoor' ? M.entranceById(me.scene) : null;
    const myMmX = myEnt ? myEnt.doorX : me.x, myMmY = myEnt ? myEnt.doorY : me.y;
    const pulse = (Date.now() % 2000) / 2000;
    mm.strokeStyle = `rgba(224,64,251,${0.75 * (1 - pulse)})`; mm.lineWidth = 1.6;
    mm.beginPath(); mm.arc(myMmX * sx, myMmY * sy, 5 + pulse * 9, 0, 7); mm.stroke();
    mm.fillStyle = 'rgba(255,255,255,.92)'; mm.font = 'bold 9px sans-serif';
    mm.textAlign = 'left'; mm.textBaseline = 'middle';
    const nextIn = hideRadar.at ? Math.max(0, Math.ceil((hideRadar.at + 10000 - Date.now()) / 1000)) : 0;
    mm.fillText('📡' + nextIn + 's', 3, 9);
  }
  if (hideState && hideState.phase === 'lobby') { // 发起人位置标记，方便走过去加入
    const h = hideHostPos();
    if (h && h.scene === 'outdoor') {
      mm.fillStyle = '#e040fb'; mm.strokeStyle = '#fff'; mm.lineWidth = 1.4;
      mm.beginPath(); mm.arc(h.x * sx, h.y * sy, 4 + Math.sin(Date.now() / 220) * 1.2, 0, 7);
      mm.fill(); mm.stroke();
    }
  }
  const selfEnt = me.scene !== 'outdoor' ? M.entranceById(me.scene) : null;
  mm.fillStyle = '#fff'; mm.strokeStyle = '#c0392b'; mm.lineWidth = 2;
  mm.beginPath(); mm.arc((selfEnt ? selfEnt.doorX : me.x) * sx,
    (selfEnt ? selfEnt.doorY : me.y) * sy, 4, 0, 7); mm.fill(); mm.stroke();
}

/* ---------- 互动运动：乒乓球 / 篮球 / 羽毛球 ----------
   服务端广播活动状态（参与者槽位、startedAt、seed），各客户端用确定性
   动画函数按服务器时间推算人物与球的位置，所有人看到的一致。 */
let activities = [], serverOffset = 0;
const serverNow = () => Date.now() + serverOffset;
const ACT_WAIT_MSG = { tt: '快叫你的朋友一起来打乒乓球 🏓', bd: '快叫你的朋友一起来打羽毛球 🏸' };
const ACT_FULL_MSG = { tt: '这张乒乓球桌已经满了，在旁边观战吧 🏓',
  bd: '羽毛球场已经有两个人了，在旁边观战吧 🏸', bb: '这个篮球场已经满了，在旁边观战吧 🏀' };
function myActivity() {
  return activities.find(a => a.players.some(p => p.id === me.id)) || null;
}
function actOf(zoneId) { return activities.find(a => a.zone === zoneId) || null; }
// 确定性伪随机（mulberry32），同 seed+cycle 各客户端结果一致
function actRng(seed) {
  let s = seed | 0;
  return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const clamp01 = v => Math.max(0, Math.min(1, v));
const easeIO = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
const lerp = (a, b, f) => a + (b - a) * f;

/* 乒乓球/羽毛球回合动画：一回合多次来回击球，偶尔打丢（飞出/下网），
   丢球后有人走过去捡球再回来继续。返回 {players:{slot:姿态}, ball} */
function rallyAnim(a, z, t) {
  const tt = a.kind === 'tt'; // 乒乓球桌竖着放：南北两端对打；羽毛球东西两端
  const half = tt ? 54 : 115, hitDur = tt ? .58 : .95;
  const baseY = z.cy;
  const homePos = slot => tt ? { x: z.cx, y: z.cy + (slot === 0 ? -half : half) }
                             : { x: z.cx + (slot === 0 ? -half : half), y: baseY };
  // 逐回合推进到当前时间（回合时长由 seed 决定，确定性）
  let cycle = 0, guard = 0;
  while (guard++ < 200000) {
    const r = actRng((a.seed ^ Math.imul(cycle + 1, 2654435761)) | 0);
    const hits = 4 + Math.floor(r() * 6);              // 4-9 板
    const miss = r() < .45;
    const missFly = r() < .6;                          // 飞出界 / 下网
    const yOff = []; for (let i = 0; i < hits; i++) yOff.push((r() - .5) * (tt ? 22 : 100));
    const rallyDur = hits * hitDur;
    const cycleDur = rallyDur + (miss ? 2.4 : .7);
    if (t < cycleDur) {
      const startSide = cycle % 2;                     // 发球方交替（slot 0/1）
      const P = [0, 1].map(slot => { const home = homePos(slot), sway = Math.sin(t * 2.3 + slot * 2.1) * 3;
        return { x: home.x + (tt ? sway : 0), y: home.y + (tt ? 0 : sway),
          dir: tt ? (slot === 0 ? 'down' : 'up') : (slot === 0 ? 'right' : 'left'),
          moving: false, swing: 0, bend: 0 }; });
      let ball = null;
      if (t < rallyDur) {
        const i = Math.min(hits - 1, Math.floor(t / hitDur)), f = (t - i * hitDur) / hitDur;
        const from = (startSide + i) % 2, to = 1 - from;
        const lastMiss = miss && i === hits - 1;
        P[from].swing = clamp01(1 - f * 3.2);
        const latFrom = yOff[i] * .55, latTo = (i + 1 < hits ? yOff[i + 1] : yOff[i]) * .55;
        if (tt) { P[from].x = z.cx + latFrom; P[to].x = z.cx + latTo; }
        else { P[from].y = baseY + latFrom; P[to].y = baseY + latTo; }
        const along0 = from === 0 ? -half + 8 : half - 8;
        let along1 = to === 0 ? -half + 8 : half - 8;
        if (lastMiss && missFly) along1 = to === 0 ? -half - (tt ? 62 : 70) : half + (tt ? 62 : 70); // 打飞
        if (lastMiss && !missFly) along1 = from === 0 ? -14 : 14;            // 下网
        const along = lerp(along0, along1, f), lateral = lerp(i ? yOff[i - 1] : 0, yOff[i], f);
        const bx = tt ? z.cx + lateral : z.cx + along;
        const by = tt ? z.cy + along : z.cy + lateral;
        let bz;
        if (tt) { // 抛物线 + 台面弹跳
          bz = f < .65 ? 26 + 30 * Math.sin(Math.PI * f / .65) - 10 * (f / .65)
                       : 16 + 12 * ((f - .65) / .35) + 8 * Math.sin(Math.PI * (f - .65) / .35);
          if (lastMiss) bz = Math.max(3, bz * (1 - f * .8));
        } else {
          bz = 32 + 96 * Math.sin(Math.PI * f);
          if (lastMiss && !missFly) bz = 32 + 40 * Math.sin(Math.PI * f) - 30 * f * f; // 挂网掉落
          if (lastMiss && missFly) bz = Math.max(3, bz * (1 - f * .75));
        }
        ball = { x: bx, y: by, z: bz, kind: a.kind };
      } else if (!miss) { // 回合间歇：下一发球方持球小颠
        const srv = (startSide + 1) % 2;
        ball = { x: P[srv].x + (tt ? 12 : srv === 0 ? 16 : -16),
                 y: P[srv].y + (tt ? (srv === 0 ? 16 : -16) : -4),
                 z: 24 + Math.abs(Math.sin((t - rallyDur) * 9)) * 12, kind: a.kind };
      } else { // 捡球：球落地，相关一方走过去捡回来
        const ft = t - rallyDur;
        const from = (startSide + hits - 1) % 2, to = 1 - from;
        const fetcher = missFly ? to : from;
        const restAlong = missFly ? (to === 0 ? -half - (tt ? 62 : 70) : half + (tt ? 62 : 70))
                                  : (from === 0 ? -16 : 16);
        const restX = tt ? z.cx + yOff[hits - 1] : z.cx + restAlong;
        const restY = tt ? z.cy + restAlong : z.cy + yOff[hits - 1] + 26;
        const home = homePos(fetcher);
        const fp = P[fetcher];
        if (ft < .9) { const f = easeIO(ft / .9);
          fp.x = lerp(home.x, restX, f); fp.y = lerp(home.y, restY, f); fp.moving = true;
        } else if (ft < 1.25) { fp.x = restX; fp.y = restY; fp.bend = 1; // 弯腰捡球
        } else if (ft < 2.15) { const f = easeIO((ft - 1.25) / .9);
          fp.x = lerp(restX, home.x, f); fp.y = lerp(restY, home.y, f); fp.moving = true;
        }
        if (fp.moving) {
          if (tt) { const go = Math.sign(restY - home.y) || (fetcher === 0 ? -1 : 1);
            fp.dir = (ft < .9 ? go : -go) > 0 ? 'down' : 'up'; }
          else fp.dir = Math.abs(restX - home.x) > 4
            ? ((ft < .9 ? restX > home.x : restX < home.x) ? 'right' : 'left') : fp.dir;
        }
        const held = ft >= 1.25;
        ball = { x: held ? fp.x + (tt ? 12 : fetcher === 0 ? 14 : -14) : restX,
                 y: held ? fp.y + (tt ? (fetcher === 0 ? 14 : -14) : -6) : restY,
                 z: held ? 22 : 3, kind: a.kind };
      }
      return { players: { 0: P[0], 1: P[1] }, ball };
    }
    t -= cycleDur; cycle++;
  }
  return { players: {}, ball: null };
}

/* 篮球（手动操作）：人物自由跑动，球位置由服务端球权状态推算：
   held=持球人身侧运球弹跳；flight=投篮/传球抛物线（服务端判定结果）；
   free=落地自由球，碰到的人得球。所有客户端按同一状态推算，一致。 */
function playerById(id) { return id === me.id ? me : others.get(id); }
let bbToastSeq = 0; // 已提示过的投篮 flight，避免重复 toast
function bbBallPos(a) {
  const b = a.ball;
  if (!b) return null;
  const now = serverNow();
  if (b.state === 'held' && b.holder) {
    const h = playerById(b.holder);
    if (!h) return { x: b.x, y: b.y, z: 26, kind: 'bb' };
    const side = h.dir === 'left' ? -1 : 1;
    const bounce = h.moving ? Math.abs(Math.sin(now / 95)) * 26 : Math.abs(Math.sin(now / 160)) * 10;
    return { x: h.x + side * 17, y: h.y - 2, z: 5 + bounce, kind: 'bb' };
  }
  if (b.state === 'flight' && b.flight) {
    const f = b.flight, t = clamp01((now - f.startedAt) / f.dur);
    if (f.kind === 'pass') {
      const to = playerById(f.toId);
      const tx = to ? to.x : f.landX, ty = to ? to.y - 16 : f.landY;
      return { x: lerp(f.fromX, tx, t), y: lerp(f.fromY - 22, ty, t),
               z: 30 + 34 * Math.sin(Math.PI * t), kind: 'bb' };
    }
    // 投篮：前 72% 飞向篮圈，后段进网下落或砸筐弹向落点
    const rimY = f.hoopY, rimZ = 62;
    if (t < .72) {
      const u = t / .72;
      return { x: lerp(f.fromX, f.hoopX, u), y: lerp(f.fromY - 26, rimY, u),
               z: lerp(38, rimZ, u) + 78 * Math.sin(Math.PI * Math.min(1, u * 1.08)), kind: 'bb' };
    }
    const u = (t - .72) / .28;
    if (f.score) return { x: lerp(f.hoopX, f.landX, u), y: lerp(rimY, f.landY, u),
                          z: Math.max(9, rimZ * (1 - u)), kind: 'bb' }; // 穿网下落
    return { x: lerp(f.hoopX, f.landX, u), y: lerp(rimY, f.landY, u),
             z: Math.max(9, rimZ * (1 - u) + 20 * Math.sin(Math.PI * u)), kind: 'bb' }; // 砸筐弹开
  }
  // free：落地弹跳衰减后静止
  return { x: b.x, y: b.y, z: 9, kind: 'bb' };
}
/* 投篮出手者姿态（挥臂+朝向篮筐），flight 前段生效 */
function bbShooterPose(a) {
  const b = a.ball;
  if (!b || b.state !== 'flight' || !b.flight || b.flight.kind !== 'shot') return null;
  const f = b.flight, el = serverNow() - f.startedAt;
  if (el > 420) return null;
  return { id: f.shooter, swing: clamp01(1 - el / 420),
           dir: f.hoopX >= f.fromX ? 'right' : 'left' };
}

/* 计算某活动的当前动画姿态：{slot:姿态} + 球；等待中站站位 */
function activityAnim(a) {
  const z = M.zoneById(a.zone);
  if (!z) return { players: {}, ball: null };
  if (a.kind === 'bb') return { players: {}, ball: bbBallPos(a), shooter: bbShooterPose(a) };
  if (a.state !== 'playing' || !a.startedAt) {
    const P = {};
    a.players.forEach(p => { const s = M.zoneSpot(z, p.slot);
      P[p.slot] = { x: s.x, y: s.y,
                    dir: a.kind === 'tt' ? (p.slot === 0 ? 'down' : 'up')
                                         : (p.slot === 0 ? 'right' : 'left'),
                    moving: false, swing: 0, bend: 0, wait: true }; });
    return { players: P, ball: a.kind === 'tt'
      ? { x: z.cx, y: z.cy, z: 18, kind: 'tt' } : null };
  }
  if (a.kind === 'bb') return { players: {}, ball: bbBallPos(a), shooter: bbShooterPose(a) };
  const t = Math.max(0, (serverNow() - a.startedAt) / 1000);
  return rallyAnim(a, z, t);
}
function drawBall(g, b) {
  g.fillStyle = 'rgba(0,0,0,.28)';
  g.beginPath(); g.ellipse(b.x, b.y + 3, b.kind === 'bb' ? 10 : 6, 3.4, 0, 0, 7); g.fill();
  const y = b.y - b.z;
  if (b.kind === 'tt') {
    g.fillStyle = '#fff'; g.beginPath(); g.arc(b.x, y, 4.4, 0, 7); g.fill();
    g.fillStyle = '#e8b93c'; g.beginPath(); g.arc(b.x - 1.2, y - 1.2, 1.6, 0, 7); g.fill();
  } else if (b.kind === 'bd') { // 羽毛球：球头+羽毛
    g.fillStyle = '#fff'; g.beginPath(); g.arc(b.x, y, 4, 0, 7); g.fill();
    g.strokeStyle = 'rgba(245,250,255,.95)'; g.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      g.beginPath(); g.moveTo(b.x, y); g.lineTo(b.x + i * 3.4, y - 11); g.stroke();
    }
  } else { // 篮球
    g.fillStyle = '#e07a2a'; g.beginPath(); g.arc(b.x, y, 9.5, 0, 7); g.fill();
    g.strokeStyle = '#8a4a16'; g.lineWidth = 1.8;
    g.beginPath(); g.arc(b.x, y, 9.5, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(b.x - 9.5, y); g.lineTo(b.x + 9.5, y); g.stroke();
    g.beginPath(); g.moveTo(b.x, y - 9.5); g.lineTo(b.x, y + 9.5); g.stroke();
  }
}

/* 活动按钮：靠近活动区出现，文案随人数变化；活动中显示退出+等待提示 */
let currentZone = null, lastActUiAt = 0;
function zoneNearMe() {
  // 乒乓球桌优先：东侧几张与篮球场/羽毛球场边缘范围重叠，站在桌边应先给打乒乓球
  let best = null, bd = 1e9;
  for (const t of M.TT_TABLES) {
    const d = Math.hypot(me.x - t.cx, me.y - t.cy);
    if (M.nearZone(t, me.x, me.y) && d < bd) { bd = d; best = t; }
  }
  if (best) return best;
  for (const z of M.BASKETBALL) if (M.nearZone(z, me.x, me.y)) return z;
  for (const z of M.BADMINTON) if (M.nearZone(z, me.x, me.y)) return z;
  return null;
}
function updateActivityUI(now) {
  if (now - lastActUiAt < 120) return;
  lastActUiAt = now;
  const btn = $('btn-activity'), leave = $('btn-activity-leave'), prompt = $('activity-prompt');
  const shootBtn = $('btn-bb-shoot'), passBtn = $('btn-bb-pass');
  const mine = entered && me.scene === 'outdoor' ? myActivity() : null;
  if (entered && me.scene !== 'outdoor') {
    btn.classList.add('hidden'); leave.classList.add('hidden');
    prompt.classList.add('hidden');
    $('btn-bb-shoot').classList.add('hidden'); $('btn-bb-pass').classList.add('hidden');
    currentZone = null;
    return;
  }
  if (mine) {
    btn.classList.add('hidden'); leave.classList.remove('hidden');
    const iHold = mine.kind === 'bb' && mine.ball && mine.ball.holder === me.id &&
                  mine.ball.state === 'held';
    shootBtn.classList.toggle('hidden', !iHold);
    passBtn.classList.toggle('hidden', !(iHold && mine.players.length > 1));
    if (mine.state === 'waiting') {
      prompt.textContent = ACT_WAIT_MSG[mine.kind] || '快叫你的朋友一起来玩';
      prompt.classList.remove('hidden');
    } else if (mine.kind === 'bb' && mine.ball && mine.ball.state === 'free') {
      prompt.textContent = '🏀 球落地了，快跑过去捡球！';
      prompt.classList.remove('hidden');
    } else prompt.classList.add('hidden');
    currentZone = null;
    return;
  }
  shootBtn.classList.add('hidden'); passBtn.classList.add('hidden');
  leave.classList.add('hidden'); prompt.classList.add('hidden');
  currentZone = entered ? zoneNearMe() : null;
  if (!currentZone) { btn.classList.add('hidden'); return; }
  const a = actOf(currentZone.id), n = a ? a.players.length : 0;
  const cap = currentZone.kind === 'bb' ? 10 : 2;
  const label = currentZone.kind === 'tt' ? (n === 0 ? '🏓 打乒乓球' : '🏓 加入打球')
    : currentZone.kind === 'bd' ? (n === 0 ? '🏸 打羽毛球' : '🏸 加入打球')
    : (n === 0 ? '🏀 打篮球' : '🏀 加入打篮球');
  btn.textContent = n >= cap ? label.replace(/打|加入打/, '已满员 · ') : label;
  btn.classList.toggle('full', n >= cap);
  btn.classList.remove('hidden');
}
function leaveActivity() {
  if (!myActivity()) return;
  send({ type: 'activity_leave', x: Math.round(me.x), y: Math.round(me.y) });
  activities = activities.map(a => ({ ...a, players: a.players.filter(p => p.id !== me.id) }))
    .filter(a => a.players.length);
  lastActUiAt = 0;
}
$('btn-activity').onclick = () => {
  const zone = zoneNearMe() || currentZone; // 点击瞬间重算，取离自己最近的那张桌
  if (!zone) return;
  if (!wsOpen) return toast('还没连上服务器，稍等一下');
  const a = actOf(zone.id), cap = zone.kind === 'bb' ? 10 : 2;
  if (a && a.players.length >= cap) return toast(ACT_FULL_MSG[zone.kind]);
  send({ type: 'activity_join', zone: zone.id, x: Math.round(me.x), y: Math.round(me.y) });
};
$('btn-activity-leave').onclick = leaveActivity;
$('btn-bb-shoot').onclick = () => send({ type: 'bb_shoot' });
$('btn-bb-pass').onclick = () => send({ type: 'bb_pass' });
window.addEventListener('keydown', e => {
  if (typing() || !entered) return;
  const mine = myActivity();
  if (!mine || mine.kind !== 'bb') return;
  if (e.key === ' ') { e.preventDefault(); send({ type: 'bb_shoot' }); }
  else if (e.key.toLowerCase() === 'f') send({ type: 'bb_pass' });
});


/* ---------- 躲猫猫小游戏（客户端） ----------
   一人发起当找的人，靠近发起人加入；开始后双方互相看不到位置
   （服务端不下发，小地图也没点），同场景靠近320px才现身；
   躲藏30秒找的人冻结闭眼，寻找时间按人数算，被抓变帮手。
   寻找阶段找人方小地图有小雷达：每10秒服务端扫一次躲的人大概
   位置（粗略取整），紫色光点闪约3秒消失。 */
let hideState = null, hidePanelOpen = false, hideBannerSec = -1, hideUiSuppressed = false;
let hideRadar = { at: 0, blips: [] }; // 最近一次雷达扫描（仅找人方收到）
let hideFinishTimer = null;
const hideSeekSide = r => r === 'seeker' || r === 'helper';
function myHideRole() {
  if (!hideState || !me.id) return null;
  const p = hideState.players.find(p => p.id === me.id);
  return p ? p.role : null;
}
function hideActive() {
  return !!hideState && (hideState.phase === 'hiding' || hideState.phase === 'seeking');
}
function hideParticipating() { // 已加入（含大厅等待）且未结算：只留进出建筑+躲猫猫相关+聊天/动作按钮
  return entered && !!myHideRole() && hideState.phase !== 'finished';
}
function syncHidePlayingUI() {
  const on = hideParticipating();
  document.body.classList.toggle('hide-playing', on);
  if (on === hideUiSuppressed) return;
  hideUiSuppressed = on;
  if (!on) return; // 退出/结算/取消后 CSS 类移除，各按钮按原逻辑自动恢复
  // 正在开着的其它面板一并关掉，免得挡画面或结算后自己弹回来（聊天面板保留，可继续聊）
  ['entry', 'online-panel', 'pm-panel', 'announce-panel', 'memoir-panel',
   'photo-modal', 'gaokao-panel', 'fruit-panel', 'wall-panel', 'img-lightbox']
    .forEach(id => { const el = $(id); if (el) el.classList.add('hidden'); });
  photoCompose = null; // 取消待拍的打卡拍照构图
  closeClinicTalk();
  if (myPhone) hangupPhone(true);
  const ae = document.activeElement;
  if (ae && ae.id !== 'chat-input' && ae.blur) ae.blur(); // 正在打字聊天就不收键盘
}
function hideVisible(o) { // 躲猫猫进行中对方是否现身（渲染/小地图共用）
  if (!hideActive()) return true;
  const mine = myHideRole(); if (!mine) return true;
  const op = hideState.players.find(p => p.id === o.id); if (!op) return true;
  if (hideSeekSide(mine) && hideSeekSide(op.role)) return true;
  if (o.scene !== me.scene) return false;
  if (Date.now() - (o.posAt || 0) > 2500) return false; // 位置太旧不现身（防残影）
  return Math.hypot(o.x - me.x, o.y - me.y) <= 320;
}
function hideHostPos() {
  if (!hideState) return null;
  if (hideState.hostId === me.id) return me;
  return others.get(hideState.hostId) || null;
}
function hideNearHost() {
  const h = hideHostPos();
  return !!h && me.scene === 'outdoor' && h.scene === 'outdoor' &&
    Math.hypot(me.x - h.x, me.y - h.y) <= 300;
}
function applyHideState(hide, event) {
  const prevPhase = hideState && hideState.phase;
  hideState = hide || null;
  const seekerStarts = prevPhase === 'hiding' && hideState &&
    hideState.phase === 'seeking' && myHideRole() === 'seeker';
  if (seekerStarts) {
    hidePanelOpen = false; // 数满30秒：关掉找的人的弹窗，别挡着找人
    toast('👀 数完啦，可以开始找了！');
    addSys('👀 数完啦，可以开始找了！');
  } else if (event) { toast(event); addSys(event); }
  if (hideState && hideState.phase === 'finished' && prevPhase !== 'finished') {
    hidePanelOpen = true; // 结算自动弹面板看结果，5秒后自动关
    clearTimeout(hideFinishTimer);
    hideFinishTimer = setTimeout(() => { hidePanelOpen = false; renderHidePanel(); }, 5000);
  }
  if (!hideState) { hidePanelOpen = false; clearTimeout(hideFinishTimer); }
  if (!hideState || hideState.phase !== 'seeking' || !hideSeekSide(myHideRole()))
    hideRadar = { at: 0, blips: [] };
  if (hideState && hideState.phase !== 'finished') clearTimeout(hideFinishTimer);
  hideBannerSec = -1;
  syncHidePlayingUI();
  renderHidePanel();
}
function hideRoleLabel(r) {
  return r === 'seeker' ? '👀 找的人' : r === 'helper' ? '🤝 帮手' : '🫣 躲的人';
}
function renderHidePanel() {
  const panel = $('hide-panel'), body = $('hide-body'), acts = $('hide-actions');
  if (!hidePanelOpen || !hideState) { panel.classList.add('hidden'); return; }
  panel.classList.remove('hidden');
  const g = hideState, mine = myHideRole(), isHost = g.hostId === me.id;
  const roster = g.players.map(p =>
    `<div>${hideRoleLabel(p.role)}　${esc(p.name)}${p.cohort ? '（' + esc(p.cohort) + '届）' : ''}` +
    `${p.id === me.id ? '（你）' : ''}${p.caughtBy ? ' · 被' + esc(p.caughtBy) + '抓到' : ''}</div>`).join('');
  let html = '', btns = '';
  if (g.phase === 'lobby') {
    html = `<div>发起人当<b>找的人</b>，其他人当<b>躲的人</b>。开始后躲藏 30 秒（躲的人这段时间跑得稍快一点、可以进建筑躲，开始找后恢复正常速度），` +
      `寻找时间按躲的人数算；双方互相看不到位置（小地图也没点），靠近了才现身；` +
      `找的人小地图有小雷达，每10秒扫一次躲的人大概位置（闪一下就没）；` +
      `被碰到就被抓到、变成帮手一起找。</div><div class="hide-roster">${roster}</div>` +
      (mine ? '' : `<div class="hide-tip">走到发起人身边，点「加入躲猫猫」就能参加。</div>`);
    if (isHost) btns = `<button type="button" class="primary" data-hide-act="start">开始躲猫猫（${g.players.length}人）</button>` +
      `<button type="button" class="danger" data-hide-act="cancel">取消</button>`;
    else if (mine) btns = `<button type="button" data-hide-act="leave">退出</button>`;
    else btns = `<button type="button" class="primary" data-hide-act="join">🫣 加入躲猫猫</button>`;
  } else if (g.phase === 'hiding' || g.phase === 'seeking') {
    html = `<div>${g.phase === 'hiding' ? '🫣 躲藏阶段：躲的人快藏好，找的人闭眼数数！'
      : '👀 寻找阶段：碰到躲的人就抓到了！'}</div><div class="hide-roster">${roster}</div>`;
    if (mine) btns = `<button type="button" data-hide-act="leave">退出这局</button>`;
  } else if (g.phase === 'finished' && g.result) {
    const r = g.result;
    html = `<div style="font-size:17px;font-weight:700">${r.winner === 'seekers'
      ? '🏆 找的人赢啦！躲的人全被抓到了' : '🏆 躲的人赢啦！还有人没被找到'}</div>` +
      (r.reason ? `<div class="hide-tip">${esc(r.reason)}</div>` : '') +
      `<div class="hide-roster">${roster}</div>` +
      (r.survivors.length ? `<div>🌟 没被找到：${r.survivors.map(esc).join('、')}</div>` : '') +
      `<div class="hide-tip">5 秒后自动关闭，之后就能再发起一局。</div>`;
    btns = `<button type="button" class="primary" data-hide-act="create">🫣 再来一局</button>` +
      `<button type="button" data-hide-act="close">知道了</button>`;
  }
  body.innerHTML = html;
  acts.innerHTML = btns;
  acts.querySelectorAll('button').forEach(b => b.onclick = () => {
    const a = b.dataset.hideAct;
    if (a === 'close') { hidePanelOpen = false; renderHidePanel(); return; }
    if (!wsOpen) return toast('还没连上服务器，稍等一下');
    if (a === 'join' && !hideNearHost()) return toast('要走到发起人身边才能加入');
    send({ type: 'hide_' + a });
    if (a === 'leave' || a === 'cancel') { hidePanelOpen = false; renderHidePanel(); }
  });
}
function updateHideUI(now) { // 每帧：按钮文案/靠近加入按钮/顶部横幅倒计时
  const btn = $('btn-hide'), joinBtn = $('btn-hide-join'), banner = $('hide-banner');
  syncHidePlayingUI();
  if (!entered) { joinBtn.classList.add('hidden'); banner.classList.add('hidden'); return; }
  const g = hideState, mine = myHideRole();
  btn.textContent = !g ? '🫣 躲猫猫'
    : g.phase === 'lobby' ? `🫣 躲猫猫·${g.players.length}人`
    : g.phase === 'finished' ? '🫣 躲猫猫·结算' : '🫣 躲猫猫中';
  joinBtn.classList.toggle('hidden',
    !(g && g.phase === 'lobby' && !mine && hideNearHost()));
  if (g && (g.phase === 'hiding' || g.phase === 'seeking')) {
    banner.classList.remove('hidden');
    const left = Math.max(0, Math.ceil(((g.endsAt || 0) - serverNow()) / 1000));
    if (left !== hideBannerSec) {
      hideBannerSec = left;
      const mm = Math.floor(left / 60), ss = String(left % 60).padStart(2, '0');
      const remain = g.players.filter(p => p.role === 'hider').length;
      $('hide-banner-text').textContent = g.phase === 'hiding'
        ? (mine === 'seeker' ? `🫣 闭眼数数… ${left} 秒后开始找`
           : mine ? `🫣 快藏好！还剩 ${left} 秒` : `🫣 躲猫猫躲藏中 ${left} 秒`)
        : (mine === 'seeker' ? `👀 可以开始找了！寻找中 ${mm}:${ss} · 还剩 ${remain} 人没被抓到`
           : `👀 寻找中 ${mm}:${ss} · 还剩 ${remain} 人没被抓到` +
             (mine === 'hider' ? ' · 别被碰到！' : mine ? ' · 碰到就抓到！' : ''));
      $('hide-quit').classList.toggle('hidden', !mine);
    }
  } else banner.classList.add('hidden');
}
$('btn-hide').onclick = () => {
  if (!wsOpen) return toast('还没连上服务器，稍等一下');
  if (!hideState) { // 发起：自己当找的人
    if (me.scene !== 'outdoor') return toast('在室外发起躲猫猫吧');
    if (myActivity()) return toast('先退出活动再发起躲猫猫');
    hidePanelOpen = true;
    send({ type: 'hide_create' });
    return;
  }
  hidePanelOpen = !hidePanelOpen;
  renderHidePanel();
};
$('btn-hide-join').onclick = () => {
  if (!wsOpen) return toast('还没连上服务器，稍等一下');
  hidePanelOpen = true;
  send({ type: 'hide_join' });
};
$('hide-close').onclick = () => { hidePanelOpen = false; renderHidePanel(); };
$('hide-quit').onclick = () => { send({ type: 'hide_leave' }); };

/* ---------- 网络 ---------- */
let ws = null, wsOpen = false, reconnectMs = 1500, connectStartedAt = 0, wakeTimer = null;
function wsUrl() {
  const cfg = (window.CAMPUS_CONFIG || {}).wsUrl;
  if (cfg) return cfg;
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  return proto + '//' + location.host + '/ws';
}
function connect() {
  connectStartedAt = Date.now();
  clearTimeout(wakeTimer);
  wakeTimer = setTimeout(() => { if (!wsOpen && entered) $('wake').classList.remove('hidden'); }, 3000);
  let sock;
  try { sock = new WebSocket(wsUrl()); } catch (e) { scheduleReconnect(); return; }
  ws = sock;
  // 事件按 socket 身份校验：重连后旧 socket 的 onclose 不能把新连接的 wsOpen 置 false，
  // 否则 send() 静默丢弃点赞/回复等消息且无任何提示（线上实测 bug）
  sock.onopen = () => {
    if (ws !== sock) return;
    wsOpen = true; reconnectMs = 1500;
    $('wake').classList.add('hidden');
    send({ type: 'join', name: me.name, cohort: me.cohort, gender: me.gender, hair: me.hair,
      authorCode: me.name === AUTHOR_TEST_NAME ? entryAuthorCode : undefined,
           secret: me.secret || undefined, x: me.x, y: me.y });
  };
  sock.onmessage = ev => { if (ws !== sock) return;
    let m; try { m = JSON.parse(ev.data); } catch (e) { return; } onMsg(m); };
  sock.onclose = () => { if (ws !== sock) return;
    wsOpen = false; setOnline(); scheduleReconnect(); };
  sock.onerror = () => { try { sock.close(); } catch (e) {} };
}
function scheduleReconnect() {
  if (!entered) return;
  setTimeout(connect, reconnectMs);
  reconnectMs = Math.min(reconnectMs * 1.6, 15000);
}
$('wake-retry').onclick = () => { reconnectMs = 1500; if (!wsOpen) connect(); };
function wsReady() { return !!(ws && ws.readyState === 1); }
function send(o) { // 以 socket 实际状态为准，返回是否真的发出（防静默丢弃）
  if (!wsReady()) { wsOpen = false; return false; }
  wsOpen = true;
  ws.send(JSON.stringify(o));
  return true;
}
function setOnline() {
  $('online').textContent = wsOpen
    ? `● 当前 ${onlineCount} 人 · 你是 ${me.name}${me.cohort ? '（' + me.cohort + '届）' : ''}`
    : '● 未连接，正在重连…';
  $('online').style.color = wsOpen ? '#7ee787' : '#ffb86b';
}
function onMsg(m) {
  switch (m.type) {
    case 'welcome':
      me.id = m.id;
      if (m.secret) { me.secret = m.secret; sessionStorage.setItem('campus_secret', m.secret); }
      others.clear();
      (m.players || []).forEach(p => { if (p.id !== me.id) others.set(p.id, { ...p, tx: p.x, ty: p.y }); });
      notes = m.notes || []; onlineCount = m.online || others.size + 1;
      myCheckins = new Set(m.checkins || []); me.title = m.title || null;
      applyAnnounce(m.announce || null, false); updateCheckinProgress();
      updateMemoirCount(m.memoirCount);
      activities = m.activities || [];
      applyHideState(m.hide || null, null);
      phoneBusy = m.phoneBusy || {};
      me.phone = null;
      const wasAuthor = authorUnlocked;
      me.author = !!m.author; authorUnlocked = !!m.author; // 入口口令对了，welcome 直接带权益
      adminMode = authorUnlocked; adminCode = ''; updateAuthorUi();
      if (authorUnlocked && !wasAuthor) toast('🔑 作者特权已开启：加速移动、发公告、删任意留言、红字聊天');
      applyWeather(m.weather);
      if (m.serverNow) serverOffset = m.serverNow - Date.now();
      $('chat-list').innerHTML = '';
      (m.chat || []).forEach(addChat);
      addSys('已进入校园，和大家打个招呼吧');
      setOnline(); renderWall();
      break;
    case 'player_joined':
      if (m.player.id !== me.id) { others.set(m.player.id, { ...m.player, tx: m.player.x, ty: m.player.y }); addSys(`${m.player.name} 进入了校园`); }
      onlineCount = m.online; setOnline(); break;
    case 'player_left':
      others.delete(m.id); onlineCount = m.online; setOnline(); break;
    case 'memoir_count': // 服务端统计：多少人已创建回忆录（按钮旁徽标）
      updateMemoirCount(m.memoirCount); break;
    case 'scene_changed':
      me.scene = m.scene; me.x = m.x; me.y = m.y;
      me.pose = null; me.seat = null; me.moving = false;
      lastSentPos = { x: -1, y: -1 }; lastSceneUiAt = 0; lastActUiAt = 0;
      toast(m.scene === 'outdoor' ? '回到室外啦' : '进入' + (m.label || '室内'));
      break;
    case 'scene_rejected':
      $('fade').classList.remove('on');
      toast(m.reason || '进不去'); break;
    case 'player_scene': {
      const o = m.id === me.id ? me : others.get(m.id);
      if (o) { o.scene = m.scene; o.pose = m.pose; o.seat = m.seat; o.posAt = Date.now();
        if (!m.pose) { o.bubble = null; o.talkAt = 0; } // 起身/出门后清掉夜聊气泡
        if (o !== me) { o.x = m.x; o.y = m.y; o.tx = m.x; o.ty = m.y; o.dir = m.dir; o.moving = false; } }
      lastSceneUiAt = 0;
      break; }
    case 'seat_changed':
      me.seat = m.seat; me.pose = m.pose; me.x = m.x; me.y = m.y; me.dir = m.dir;
      me.moving = false; lastSceneUiAt = 0;
      toast(m.action === 'eat' ? '开饭啦 🍚' : m.action === 'listen' ? '坐好，开始听课 📖'
        : m.action === 'read' ? '坐下看书 📚' : m.pose === 'lie' ? '躺下休息一会儿' : '坐下啦');
      break;
    case 'seat_left':
      me.seat = null; me.pose = null; me.x = m.x; me.y = m.y;
      me.bubble = null; me.talkAt = 0;
      lastSentPos = { x: -1, y: -1 }; lastSceneUiAt = 0;
      break;
    case 'dorm_talk': {
      const o = m.id === me.id ? me : others.get(m.id);
      if (o && o.scene === m.scene) { // 只显示同宿舍人的夜聊气泡+动作
        o.bubble = m.text; o.bubbleAt = Date.now(); o.talkAt = Date.now(); o.bubbleRed = false;
        o.bubbleDur = [...m.text].length > 14 ? 4600 : 3200; // 长句多停一会儿看得完
      }
      break; }
    case 'dorm_talk_rejected':
      toast(m.reason || '现在还不能说话'); break;
    case 'positions':
      (m.players || []).forEach(p => {
        const o = others.get(p.id); if (!o) return;
        o.tx = p.x; o.ty = p.y; o.dir = p.dir; o.moving = p.moving; o.posAt = Date.now();
        if (p.scene) o.scene = p.scene;
        o.pose = p.pose || null; o.seat = p.seat || null;
      }); break;
    case 'chat': {
      addChat(m);
      const o = m.id === me.id ? me : others.get(m.id);
      if (o) { o.bubble = m.text; o.bubbleAt = Date.now(); o.bubbleDur = 4200; o.bubbleRed = !!m.author; }
      break; }
    case 'note_added':
      notes.push(m.note); renderWall(); toast('留言已贴上墙，所有人都能看到'); break;
    case 'note_rejected':
      toast(m.reason || '留言失败'); break;
    case 'note_reply_added': {
      const n = notes.find(x => x.id === m.noteId);
      if (n) { n.replies = n.replies || [];
        // 去掉自己的乐观临时回复，换成服务端正式回复
        n.replies = n.replies.filter(r => !(r.pending && r.name === m.reply.name &&
          String(r.cohort) === String(m.reply.cohort) && r.text === m.reply.text));
        if (!n.replies.some(r => r.id === m.reply.id)) n.replies.push(m.reply); }
      if (m.reply.name === me.name && String(m.reply.cohort) === String(me.cohort)) {
        const inp = document.querySelector(`.reply-input[data-note="${m.noteId}"]`);
        if (inp && inp.value.trim() === m.reply.text) inp.value = '';
      }
      renderWall();
      if ($('wall-panel').classList.contains('hidden')) toast('💬 留言墙有新回复');
      break; }
    case 'note_reply_rejected': {
      // 回滚乐观临时回复；输入框草稿保留（发送时不再预先清空）
      notes.forEach(n => { if (!m.noteId || n.id === m.noteId)
        n.replies = (n.replies || []).filter(r => !r.pending); });
      renderWall();
      toast(m.reason || '回复失败'); break; }
    case 'note_liked': {
      pendingLikes.delete(m.noteId + '/' + (m.replyId || 0));
      const n = notes.find(x => x.id === m.noteId);
      const t = n && (m.replyId ? (n.replies || []).find(r => r.id === m.replyId) : n);
      if (t) { t.likes = m.likes; t.likeBy = m.likeBy || []; }
      renderWall(); break; }
    case 'note_like_rejected': {
      // 回滚乐观更新
      const keys = m.noteId ? [m.noteId + '/' + (m.replyId || 0)] : [...pendingLikes.keys()];
      keys.forEach(k => {
        const prev = pendingLikes.get(k); pendingLikes.delete(k);
        if (!prev) return;
        const [nid, rid] = k.split('/').map(Number);
        const n = notes.find(x => x.id === nid);
        const t = n && (rid ? (n.replies || []).find(r => r.id === rid) : n);
        if (t) { t.likeBy = prev; t.likes = prev.length; }
      });
      renderWall();
      toast(m.reason || '点赞失败'); break; }
    case 'note_deleted': {
      pendingDeletes.delete(deleteKey(m.noteId, m.replyId));
      if (m.replyId) {
        const n = notes.find(x => String(x.id) === String(m.noteId));
        if (n) n.replies = (n.replies || []).filter(r => String(r.id) !== String(m.replyId));
      } else {
        notes = notes.filter(x => String(x.id) !== String(m.noteId));
        expandedNotes.delete(m.noteId);
      }
      renderWall();
      if (!$('wall-panel').classList.contains('hidden'))
        toast(m.replyId ? '回复已删除' : '留言已删除');
      break; }
    case 'note_delete_rejected': {
      restorePendingDelete(m.noteId, m.replyId); // 服务端拒绝：恢复乐观移除的留言/回复
      renderWall();
      toast(m.reason || '删除失败'); break; }
    case 'author_unlocked':
      authorUnlocked = true; me.author = true; adminMode = true;
      updateAuthorUi(); renderWall();
      toast('🔑 作者特权已解锁：加速移动、发公告、删任意留言、红字聊天');
      break;
    case 'author_rejected':
      toast(m.reason || '口令不正确'); break;
    case 'player_author': {
      const o = m.id === me.id ? me : others.get(m.id);
      if (o) o.author = !!m.author;
      if (m.id === me.id && !m.author && authorUnlocked) {
        authorUnlocked = false; adminMode = false; adminCode = ''; updateAuthorUi(); renderWall();
      }
      break; }
    case 'admin_unlocked':
      adminMode = true; authorUnlocked = true; me.author = true; updateAuthorUi();
      $('btn-admin').textContent = '🛠 管理中';
      $('btn-admin').classList.add('on');
      renderWall(); $('wall-panel').classList.remove('hidden');
      toast('已进入管理模式，所有留言和回复都能删除');
      break;
    case 'admin_rejected':
      adminMode = false; adminCode = '';
      toast(m.reason || '口令不正确'); break;
    case 'emote': {
      const o = m.id === me.id ? me : others.get(m.id);
      if (o && o.scene === m.scene) { o.emote = m.kind; o.emoteAt = Date.now(); }
      break; }
    case 'emote_rejected':
      toast(m.reason || '动作太频繁'); break;
    case 'npc_greet': { // 作者NPC回应（全员同步）+ 打招呼玩家头顶气泡
      authorNpcReply = { text: m.text, kind: m.kind, at: Date.now() };
      const o = m.id === me.id ? me : others.get(m.id);
      if (o) { o.bubble = '你好呀，谢承1！👋'; o.bubbleAt = Date.now(); o.bubbleDur = 3200; }
      break; }
    case 'npc_greet_rejected':
      toast(m.reason || '走近谢承1再打招呼'); break;
    case 'checkin_done':
      myCheckins = new Set(m.checkins || []); me.title = m.title || me.title;
      updateCheckinProgress();
      toast(m.title && myCheckins.size >= m.total
        ? '🏆 集齐啦！解锁称号「' + m.title + '」'
        : '📍 「' + m.label + '」打卡成功（' + myCheckins.size + '/' + m.total + '）');
      break;
    case 'checkin_rejected':
      toast(m.reason || '打卡失败'); break;
    case 'player_title': {
      const o = m.id === me.id ? me : others.get(m.id);
      if (o) o.title = m.title;
      break; }
    case 'pm':
      receivePm(m); break;
    case 'pm_sent':
      confirmPm(m); break;
    case 'pm_rejected':
      toast(m.reason || '私聊发送失败'); break;
    case 'announce':
      applyAnnounce(m.announce || null, true);
      toast(m.announce ? '📢 新公告：' + m.announce.title : '公告已撤下');
      break;
    case 'announce_rejected':
      toast(m.reason || '公告发布失败'); break;
    case 'phone_state':
      phoneBusy = m.phones || {};
      renderPhoneSelect();
      break;
    case 'player_phone': {
      const o = m.id === me.id ? me : others.get(m.id);
      if (o) o.phone = m.phone || null;
      if (m.id === me.id && !m.phone && myPhone) hangupPhone(false); // 服务端释放（走远/断线恢复）
      break; }
    case 'phone_rejected':
      toast(m.reason || '电话打不通');
      if (myPhone && phoneBusy[myPhone] !== me.id) { /* 占用失败，保持面板可选别的 */ }
      renderPhoneSelect();
      break;
    case 'weather':
      applyWeather(m.weather);
      if (m.serverNow) serverOffset = m.serverNow - Date.now();
      break;
    case 'activities':
      activities = m.list || [];
      if (m.serverNow) serverOffset = m.serverNow - Date.now();
      lastActUiAt = 0;
      break;
    case 'activity_joined':
      toast(m.message || (m.kind === 'bb' ? '🏀 开始打篮球！' : '开始打球！动摇杆可以退出'));
      lastActUiAt = 0;
      break;
    case 'activity_rejected':
      toast(m.reason || '加入失败'); break;
    case 'activity_left':
      me.x = m.x; me.y = m.y; lastActUiAt = 0; break;
    case 'hide_state':
      applyHideState(m.hide || null, m.event || null); break;
    case 'hide_rejected':
      toast(m.reason || '躲猫猫操作失败'); break;
    case 'hide_radar': // 雷达扫描结果（服务端只发给找人方，坐标已粗略取整）
      if (hideState && hideState.phase === 'seeking' && hideSeekSide(myHideRole()))
        hideRadar = { at: Date.now(), blips: Array.isArray(m.blips) ? m.blips : [] };
      break;
    case 'correction':
      me.x = m.x; me.y = m.y; break;
    case 'join_rejected': // 作者口令不正确等：退回入口重填，不进游戏
      entered = false;
      $('hud').classList.add('hidden'); $('entry').classList.remove('hidden');
      syncEntryRows();
      if (ws) { const s = ws; ws = null; wsOpen = false; try { s.close(); } catch (e) {} }
      toastEntry(m.reason || '进不去，再检查一下');
      break;
    case 'profile_rejected': // 改形象被拒（如改成作者测试但口令不对）：恢复原形象并退回入口
      if (m.profile) { me.name = m.profile.name; me.cohort = m.profile.cohort;
        me.gender = m.profile.gender; me.hair = m.profile.hair;
        $('f-name').value = me.name; $('f-cohort').value = me.cohort; syncEntryRows();
        gender = me.gender; hair = me.hair;
        $('g-male').classList.toggle('on', gender === 'male');
        $('g-female').classList.toggle('on', gender === 'female'); buildHairs(); }
      $('entry').classList.remove('hidden');
      updateAuthorUi();
      toastEntry(m.reason || '改不了，再检查一下');
      break;
    case 'error':
      toast(m.reason || '出错了'); break;
  }
}

/* ---------- 聊天 / 留言墙 UI ---------- */
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function addChat(m) {
  const d = document.createElement('div');
  if (m.author) d.className = 'author-chat'; // 作者全图聊天红字
  d.innerHTML = `<span class="who">${esc(m.name)}${m.cohort ? '·' + esc(m.cohort) + '届' : ''}</span> ${esc(m.text)}`;
  $('chat-list').appendChild(d);
  $('chat-list').scrollTop = $('chat-list').scrollHeight;
}
function addSys(t) {
  const d = document.createElement('div'); d.className = 'sys'; d.textContent = t;
  $('chat-list').appendChild(d);
}
let toastTimer = null;
function toast(t) {
  const el = $('toast'); el.textContent = t; el.classList.remove('hidden');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}
$('btn-chat').onclick = () => { $('chat').classList.remove('hidden'); $('chat-input').focus(); };
$('chat-close').onclick = () => $('chat').classList.add('hidden');
function sendChat() {
  const v = $('chat-input').value.trim(); if (!v) return;
  if (!wsOpen) return toast('还没连上服务器，稍等一下');
  send({ type: 'chat', text: v }); $('chat-input').value = '';
}
$('chat-send').onclick = sendChat;
$('chat-input').addEventListener('keydown', e => { if (e.key === 'Enter') sendChat(); });

function nearWall() { return me.scene === 'outdoor' &&
  Math.hypot(me.x - M.WALL.cx, me.y - M.WALL.cy) <= M.WALL.radius; }
let pendingImage = null;   // 已压缩、待随留言发送的图片 data URL
function validImage(u) {
  return typeof u === 'string' && u.length <= 300000 &&
    /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(u);
}
let wallSort = 'new';                    // new 最新 / hot 热门
const expandedNotes = new Set();         // 展开回复的留言 id
let adminMode = false, adminCode = '';   // 管理留言模式（口令服务端校验后开启）
const pendingLikes = new Map();          // 乐观更新待确认的点赞 key -> 原 likeBy（被拒回滚）
function myLikeKey() { return me.name + '|' + me.cohort; }
function fmtTime(at) {
  const d = new Date(at);
  return d.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' }) + ' ' +
    d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
}
function likeBtn(noteId, replyId, item) {
  const b = document.createElement('button');
  const liked = (item.likeBy || []).includes(myLikeKey());
  b.className = 'like-btn' + (liked ? ' liked' : '');
  b.type = 'button';
  b.textContent = (liked ? '❤️ ' : '🤍 ') + (item.likes || (item.likeBy || []).length || 0);
  b.title = liked ? '取消点赞' : '点赞';
  b.onclick = () => {
    if (!wsReady()) return toast('还没连上服务器，稍等一下');
    const key = noteId + '/' + (replyId || 0);
    if (pendingLikes.has(key)) return; // 已点待确认，防连点把赞取消回去
    pendingLikes.set(key, [...(item.likeBy || [])]);
    const meKey = myLikeKey();          // 乐观更新：立刻变红/计数，广播回来再对账
    item.likeBy = Array.isArray(item.likeBy) ? item.likeBy : [];
    const i = item.likeBy.indexOf(meKey);
    if (i < 0) item.likeBy.push(meKey); else item.likeBy.splice(i, 1);
    item.likes = item.likeBy.length;
    renderWall();
    if (!send({ type: 'note_like', noteId, replyId: replyId || undefined })) {
      const prev = pendingLikes.get(key); pendingLikes.delete(key);
      item.likeBy = prev; item.likes = prev.length; renderWall();
      toast('还没连上服务器，稍等一下');
    }
  };
  return b;
}
function isMine(item) { // 作者本人：名字+届别与当前玩家一致
  return item.name === me.name && String(item.cohort) === String(me.cohort);
}
// 两段式删除确认：状态存全局 Map + 按钮 dataset，renderWall 重渲染不丢失（不用原生 confirm）
const armedDeletes = new Map();   // key -> 确认截止时间
const pendingDeletes = new Map(); // key -> {note,index,reply,replyIndex} 乐观移除待服务端确认
function deleteKey(noteId, replyId) { return String(noteId) + ':' + (replyId == null ? '' : String(replyId)); }
function restorePendingDelete(noteId, replyId) {
  const key = deleteKey(noteId, replyId);
  const p = pendingDeletes.get(key);
  if (!p) return;
  pendingDeletes.delete(key);
  if (p.reply) {
    const n = notes.find(x => String(x.id) === String(noteId));
    if (n && !(n.replies || []).some(r => String(r.id) === String(p.reply.id))) {
      n.replies = n.replies || [];
      n.replies.splice(Math.min(p.replyIndex, n.replies.length), 0, p.reply);
    }
  } else if (!notes.some(x => String(x.id) === String(p.note.id))) {
    notes.splice(Math.min(p.index, notes.length), 0, p.note);
  }
}
function deleteBtn(noteId, replyId, item) { // 自己的留言可删；作者管理模式下任意留言/回复可删
  if (!isMine(item) && !adminMode) return null;
  const key = deleteKey(noteId, replyId);
  const armed = (armedDeletes.get(key) || 0) > Date.now();
  const b = document.createElement('button');
  b.className = 'delete-btn' + (armed ? ' confirm' : ''); b.type = 'button';
  b.dataset.deleteKey = key;
  b.dataset.armed = armed ? '1' : '';
  b.textContent = armed ? '确认删除？' : '🗑 删除';
  b.title = replyId ? '删除这条回复' : '删除这条留言';
  b.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation();
    if (!wsReady()) return toast('还没连上服务器，稍等一下');
    const now = Date.now();
    const isArmed = b.dataset.armed === '1' || (armedDeletes.get(key) || 0) > now;
    if (!isArmed) {
      armedDeletes.set(key, now + 8000);
      b.dataset.armed = '1'; b.classList.add('confirm'); b.textContent = '确认删除？';
      toast(replyId ? '再点一次确认删除这条回复' : '再点一次确认删除（回复也会一起删）');
      setTimeout(() => {
        if ((armedDeletes.get(key) || 0) <= Date.now()) { armedDeletes.delete(key); renderWall(); }
      }, 8100);
      return;
    }
    armedDeletes.delete(key);
    // 乐观移除：立刻消失，服务端拒绝再恢复
    if (replyId) {
      const n = notes.find(x => String(x.id) === String(noteId));
      const idx = n ? (n.replies || []).findIndex(r => String(r.id) === String(replyId)) : -1;
      if (idx >= 0) pendingDeletes.set(key, { reply: n.replies[idx], replyIndex: idx }),
        n.replies.splice(idx, 1);
    } else {
      const idx = notes.findIndex(x => String(x.id) === String(noteId));
      if (idx >= 0) pendingDeletes.set(key, { note: notes[idx], index: idx }),
        notes.splice(idx, 1);
    }
    renderWall();
    if (!send({ type: 'note_delete', noteId, replyId: replyId || undefined })) {
      restorePendingDelete(noteId, replyId); renderWall();
      toast('还没连上服务器，稍等一下');
    }
  });
  return b;
}
function renderWall() {
  const list = $('wall-list');
  // 重渲染前保留回复输入草稿/焦点/滚动位置（实时广播不打断打字）
  const drafts = {}, scrollTop = list.scrollTop;
  let focusNote = null;
  list.querySelectorAll('.reply-input').forEach(inp => {
    if (inp.value) drafts[inp.dataset.note] = inp.value;
    if (document.activeElement === inp) focusNote = inp.dataset.note;
  });
  const fest = currentFestival();
  const card = document.querySelector('.wall-card');
  if (card) card.classList.toggle('festival', !!fest);
  $('wall-title').textContent = fest ? fest.icon + ' ' + fest.name + ' · 大门留言墙' : '大门留言墙';
  list.innerHTML = notes.length ? '' : '<div class="note">墙上还空着，来贴第一条吧。</div>';
  const sorted = [...notes].sort((a, b) => wallSort === 'hot'
    ? ((b.likes || 0) + (b.replies || []).length) - ((a.likes || 0) + (a.replies || []).length) || b.at - a.at
    : b.at - a.at);
  const near = nearWall();
  sorted.forEach(n => {
    const d = document.createElement('div'); d.className = 'note';
    if (n.text) { const t = document.createElement('div'); t.textContent = n.text; d.appendChild(t); }
    if (validImage(n.image)) {
      const img = document.createElement('img');
      img.className = 'note-img'; img.src = n.image; img.alt = '留言图片'; img.loading = 'lazy';
      img.onclick = () => { $('img-lightbox-img').src = n.image; $('img-lightbox').classList.remove('hidden'); };
      d.appendChild(img);
    }
    const foot = document.createElement('div'); foot.className = 'note-foot';
    const meta = document.createElement('div'); meta.className = 'meta';
    meta.textContent = n.name + cohortPart(n.cohort) + ' · ' + fmtTime(n.at);
    foot.appendChild(meta);
    const actions = document.createElement('div'); actions.className = 'note-actions';
    actions.appendChild(likeBtn(n.id, null, n));
    const replies = n.replies || [];
    const toggle = document.createElement('button');
    toggle.className = 'reply-toggle'; toggle.type = 'button';
    const open = expandedNotes.has(n.id);
    toggle.textContent = '💬 ' + (replies.length ? replies.length + '条回复' : '回复') + (open ? ' ▾' : ' ▸');
    toggle.onclick = () => {
      if (expandedNotes.has(n.id)) expandedNotes.delete(n.id); else expandedNotes.add(n.id);
      renderWall();
    };
    actions.appendChild(toggle);
    const delNote = deleteBtn(n.id, null, n);
    if (delNote) actions.appendChild(delNote);
    foot.appendChild(actions);
    d.appendChild(foot);
    if (open) {
      const box = document.createElement('div'); box.className = 'replies';
      if (!replies.length) {
        const e = document.createElement('div'); e.className = 'reply-empty';
        e.textContent = '还没有回复，来抢沙发。'; box.appendChild(e);
      }
      replies.forEach(r => {
        const rd = document.createElement('div'); rd.className = 'reply';
        const rt = document.createElement('div'); rt.textContent = r.text; rd.appendChild(rt);
        const rf = document.createElement('div'); rf.className = 'reply-foot';
        const rm = document.createElement('div'); rm.className = 'meta';
        rm.textContent = r.name + cohortPart(r.cohort) + ' · ' + fmtTime(r.at) +
          (r.pending ? ' · 发送中…' : '');
        rf.appendChild(rm);
        if (!r.pending) {
          const ra = document.createElement('div'); ra.className = 'note-actions';
          ra.appendChild(likeBtn(n.id, r.id, r));
          const delReply = deleteBtn(n.id, r.id, r);
          if (delReply) ra.appendChild(delReply);
          rf.appendChild(ra);
        }
        rd.appendChild(rf); box.appendChild(rd);
      });
      if (near) {
        const form = document.createElement('div'); form.className = 'reply-form';
        const inp = document.createElement('input');
        inp.className = 'reply-input'; inp.maxLength = 100; inp.dataset.note = n.id;
        inp.placeholder = '回复 ' + n.name + '…（100字内）'; inp.autocomplete = 'off';
        if (drafts[n.id]) inp.value = drafts[n.id];
        const btn = document.createElement('button');
        btn.className = 'reply-send'; btn.type = 'button'; btn.textContent = '回复';
        const doSend = () => {
          const v = inp.value.trim();
          if (!v) return toast('写点什么再回复');
          if (!wsReady()) return toast('还没连上服务器，稍等一下');
          if ((n.replies || []).some(r => r.pending)) return toast('上一条还在发送中');
          // 乐观上墙：先显示临时回复，广播回来换正式的；被拒回滚且草稿保留
          n.replies = n.replies || [];
          n.replies.push({ id: -Date.now(), noteId: n.id, name: me.name,
            cohort: me.cohort, text: v, at: Date.now(), likeBy: [], likes: 0, pending: true });
          expandedNotes.add(n.id);
          renderWall();
          if (!send({ type: 'note_reply', noteId: n.id, text: v })) {
            n.replies = n.replies.filter(r => !r.pending);
            renderWall();
            toast('还没连上服务器，稍等一下');
          }
        };
        btn.onclick = doSend;
        inp.addEventListener('keydown', e => {
          if (e.key === 'Enter' && !e.isComposing) doSend();
        });
        form.appendChild(inp); form.appendChild(btn); box.appendChild(form);
        if (String(focusNote) === String(n.id))
          setTimeout(() => { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }, 0);
      } else {
        const hint = document.createElement('div'); hint.className = 'reply-hint';
        hint.textContent = '走到大门旁的留言墙边，才能回复。'; box.appendChild(hint);
      }
      d.appendChild(box);
    }
    list.appendChild(d);
  });
  list.scrollTop = scrollTop;
  $('wall-send').disabled = !near;
  $('wall-img-btn').disabled = !near;
  $('wall-hint').textContent = adminMode ? '作者管理模式已开启：所有留言和回复都能删除。'
    : near ? '你就在留言墙边，可以贴留言、回复和点赞，自己的留言可删除。'
    : '走到大门旁的留言墙边，才能贴留言和回复（点赞、删自己的留言不限位置）。';
}
$('sort-new').onclick = () => { wallSort = 'new';
  $('sort-new').classList.add('on'); $('sort-hot').classList.remove('on'); renderWall(); };
$('sort-hot').onclick = () => { wallSort = 'hot';
  $('sort-hot').classList.add('on'); $('sort-new').classList.remove('on'); renderWall(); };
$('btn-wall').onclick = () => { renderWall(); $('wall-panel').classList.remove('hidden'); };
$('btn-note').onclick = () => { renderWall(); $('wall-panel').classList.remove('hidden'); setTimeout(() => $('wall-input').focus(), 60); };
$('wall-close').onclick = () => $('wall-panel').classList.add('hidden');
$('wall-panel').addEventListener('click', e => { if (e.target === $('wall-panel')) $('wall-panel').classList.add('hidden'); });
function sendNote() {
  const v = $('wall-input').value.trim();
  if (!v && !pendingImage) return toast('写点什么，或加一张图片');
  if (!wsOpen) return toast('还没连上服务器，稍等一下');
  const msg = { type: 'note', text: v };
  if (pendingImage) msg.image = pendingImage;
  send(msg);
  $('wall-input').value = ''; clearPendingImage();
}
$('wall-send').onclick = sendNote;
$('wall-input').addEventListener('keydown', e => { if (e.key === 'Enter') sendNote(); });
$('img-lightbox').onclick = () => $('img-lightbox').classList.add('hidden');

/* ---------- 留言图片：选图 + 压缩 ---------- */
function clearPendingImage() {
  pendingImage = null;
  $('wall-preview').classList.add('hidden');
  $('wall-preview-img').removeAttribute('src');
  $('wall-file').value = '';
}
$('wall-preview-cancel').onclick = clearPendingImage;
$('wall-img-btn').onclick = () => $('wall-file').click();
$('wall-file').addEventListener('change', async e => {
  const file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;
  if (!/^image\//.test(file.type)) return toast('只能选图片文件');
  try {
    pendingImage = await compressImage(file);
    $('wall-preview-img').src = pendingImage;
    $('wall-preview').classList.remove('hidden');
  } catch (err) { toast('图片处理失败，换一张试试'); }
});
async function compressImage(file) {
  let bmp;
  if (window.createImageBitmap) {
    try { bmp = await createImageBitmap(file); } catch (e) { bmp = null; }
  }
  if (!bmp) {
    bmp = await new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('load')); };
      img.src = url;
    });
  }
  const sw = bmp.width, sh = bmp.height;
  let maxDim = 800, quality = 0.72, out = '';
  for (let i = 0; i < 8; i++) {
    const scale = Math.min(1, maxDim / Math.max(sw, sh));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(sw * scale));
    c.height = Math.max(1, Math.round(sh * scale));
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(bmp, 0, 0, c.width, c.height);
    out = c.toDataURL('image/jpeg', quality);
    if (out.length <= 220000) break;
    if (quality > 0.4) quality -= 0.12; else maxDim = Math.round(maxDim * 0.75);
  }
  if (bmp.close) bmp.close();
  return out;
}
$('btn-look').onclick = () => { $('entry').classList.remove('hidden'); };


/* ---------- 深州真实天气 + 昼夜（服务端广播 Open-Meteo 数据，全员一致） ---------- */
// WX-PURE-BEGIN（纯函数，可抽出单测：昼夜阶段 + WMO 天气码分类）
function wxPhase(nowMin, sunriseMin, sunsetMin) {
  const sr = sunriseMin != null ? sunriseMin : 450;   // 兜底 07:30
  const ss = sunsetMin != null ? sunsetMin : 1022;    // 兜底 17:02
  const T = 40;                                       // 黎明/黄昏过渡分钟
  const clamp01 = v => Math.max(0, Math.min(1, v));
  if (nowMin >= sr - T && nowMin < sr + T) {
    const f = clamp01((nowMin - (sr - T)) / (2 * T));
    return { phase: 'dawn', darkness: .85 * (1 - f), warm: Math.sin(f * Math.PI),
             sunT: clamp01((nowMin - sr) / Math.max(1, ss - sr)), moonT: null };
  }
  if (nowMin >= ss - T && nowMin < ss + T) {
    const f = clamp01((nowMin - (ss - T)) / (2 * T));
    return { phase: 'dusk', darkness: .85 * f, warm: Math.sin(f * Math.PI),
             sunT: clamp01((nowMin - sr) / Math.max(1, ss - sr)), moonT: null };
  }
  if (nowMin >= sr + T && nowMin < ss - T)
    return { phase: 'day', darkness: 0, warm: 0,
             sunT: clamp01((nowMin - sr) / Math.max(1, ss - sr)), moonT: null };
  const nightLen = Math.max(1, 1440 - (ss - sr));
  const sinceSet = nowMin >= ss ? nowMin - ss : nowMin + 1440 - ss;
  return { phase: 'night', darkness: .85, warm: 0, sunT: null,
           moonT: clamp01(sinceSet / nightLen) };
}
function wxKind(code) {
  if (code === 0) return 'clear';
  if (code === 1 || code === 2) return 'partly';
  if (code === 3) return 'overcast';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 51 && code <= 57) return 'drizzle';
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 95) return 'thunder';
  return 'partly';
}
const WX_TEXT = { clear: ['☀️', '晴'], partly: ['🌤️', '多云'], overcast: ['☁️', '阴'],
  fog: ['🌫️', '雾'], drizzle: ['🌦️', '毛毛雨'], rain: ['🌧️', '雨'],
  snow: ['🌨️', '雪'], thunder: ['⛈️', '雷阵雨'] };
// WX-PURE-END
let weather = null;          // 服务端广播的深州天气（null=还没拿到，按本地时间兜底）
let curDark = 0, curPhase = 'day', curSunsetPassed = false; // 当前帧昼夜；日落后至日出前开教室/宿舍灯
const wxReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function shanghaiMin() { // Asia/Shanghai 当日分钟数（用服务端校时后的 epoch +8h）
  const d = new Date(serverNow() + 8 * 3600 * 1000);
  return d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60;
}
function applyWeather(w) {
  if (!w) return;
  weather = w;
  const [icon, text] = WX_TEXT[wxKind(w.code)] || WX_TEXT.partly;
  const el = $('weather');
  if (el) el.textContent = `${icon} 深州 ${w.temp != null ? Math.round(w.temp) + '°C ' : ''}${text}` +
    (w.sunrise && w.sunset ? ` · 日出${w.sunrise} 日落${w.sunset}` : '');
}
// 路灯位置（中轴大道两侧 + 主楼前广场 + 大门 + 球场/乒乓球桌区）
const LAMPS = (() => {
  const P = v => Math.round(v * M.SCALE), pts = [];
  for (let y = 1150; y <= 2850; y += 240) { pts.push([P(1100) - 140, P(y)]); pts.push([P(1100) + 140, P(y + 120)]); }
  [[700,2350],[1500,2350],[700,2750],[1500,2750],[1100,2550],[950,2900],[1250,2900]].forEach(p => pts.push([P(p[0]), P(p[1])]));
  return pts;
})();
function drawLamps(g, cam, darkness) {
  if (darkness < .12) return;
  const x0 = cam.x - 160, x1 = cam.x + VW / cam.zoom + 160;
  const y0 = cam.y - 160, y1 = cam.y + VH / cam.zoom + 160;
  LAMPS.forEach(([x, y]) => {
    if (x < x0 || x > x1 || y < y0 || y > y1) return;
    const a = .5 * darkness;
    const grad = g.createRadialGradient(x, y - 46, 4, x, y - 46, 130);
    grad.addColorStop(0, `rgba(255,214,120,${a})`);
    grad.addColorStop(1, 'rgba(255,214,120,0)');
    g.fillStyle = grad; g.beginPath(); g.arc(x, y - 46, 130, 0, 7); g.fill();
    g.fillStyle = `rgba(255,205,110,${.16 * darkness})`;               // 地面光池
    g.beginPath(); g.ellipse(x, y + 4, 62, 20, 0, 0, 7); g.fill();
    g.fillStyle = '#3a4149'; g.fillRect(x - 3, y - 52, 6, 52);          // 灯杆
    g.fillStyle = '#ffd678'; g.beginPath(); g.arc(x, y - 56, 7, 0, 7); g.fill(); // 灯头
  });
}
// 天气粒子（屏幕空间，数量适中；reduced-motion 时大幅减少）
const wxParts = Array.from({ length: wxReduced ? 36 : 150 }, () => ({
  x: Math.random(), y: Math.random(), s: .6 + Math.random() * .9, ph: Math.random() * 7 }));
const wxClouds = Array.from({ length: 6 }, (_, i) => ({
  x: (i * .19 + .05) % 1.2, y: .04 + (i % 3) * .09, s: .8 + (i % 3) * .45, v: .004 + i * .0012 }));
function drawWeatherOverlay(g, now, dt, indoor) {
  const w = weather || {};
  const mins = shanghaiMin();
  const ph = wxPhase(mins, w.sunriseMin, w.sunsetMin);
  curDark = ph.darkness; curPhase = ph.phase;
  curSunsetPassed = mins >= (w.sunsetMin != null ? w.sunsetMin : 1022) ||
                    mins < (w.sunriseMin != null ? w.sunriseMin : 450);
  const kind = wxKind(w.code != null ? w.code : 1);
  const wind = Math.min(28, w.wind || 0);            // km/h，影响雨雪飘移
  g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (indoor) {
    // 室内：夜晚开灯暖光 + 轻微暗角；白天自然光（窗色在 drawInterior 里按 curPhase 变）
    if (ph.darkness > .1) {
      g.fillStyle = `rgba(255,190,90,${.10 * ph.darkness})`; g.fillRect(0, 0, VW, VH);
      const vg = g.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * .35, VW / 2, VH / 2, Math.max(VW, VH) * .75);
      vg.addColorStop(0, 'rgba(20,16,40,0)');
      vg.addColorStop(1, `rgba(20,16,40,${.38 * ph.darkness})`);
      g.fillStyle = vg; g.fillRect(0, 0, VW, VH);
    }
    g.restore(); return ph;
  }
  if (kind === 'clear' && ph.phase === 'day') {            // 晴天暖阳薄罩
    g.fillStyle = 'rgba(255,214,130,.07)'; g.fillRect(0, 0, VW, VH);
  }
  const vg2 = g.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * .52, VW / 2, VH / 2, Math.max(VW, VH) * .82);
  vg2.addColorStop(0, 'rgba(8,16,28,0)');
  vg2.addColorStop(1, `rgba(8,16,28,${.16 + ph.darkness * .22})`);   // 画面暗角，夜里更深
  g.fillStyle = vg2; g.fillRect(0, 0, VW, VH);
  // 阴天/雨雪天灰调
  const grey = kind === 'overcast' ? .16 : kind === 'fog' ? .20 :
    (kind === 'rain' || kind === 'thunder') ? .22 : kind === 'drizzle' ? .13 :
    kind === 'snow' ? .10 : kind === 'partly' ? .05 : 0;
  if (grey) { g.fillStyle = `rgba(96,110,128,${grey})`; g.fillRect(0, 0, VW, VH); }
  // 夜色罩层 + 黎明/黄昏暖橙
  if (ph.darkness > .01) { g.fillStyle = `rgba(10,18,55,${ph.darkness * .52})`; g.fillRect(0, 0, VW, VH); }
  if (ph.warm > .02) {
    const wg = g.createLinearGradient(0, 0, 0, VH * .75);
    wg.addColorStop(0, `rgba(255,140,60,${ph.warm * .30})`);
    wg.addColorStop(1, 'rgba(255,140,60,0)');
    g.fillStyle = wg; g.fillRect(0, 0, VW, VH);
  }
  // 太阳 / 月亮弧线（画面上方随真实时间移动）
  const arc = t => ({ x: VW * (.08 + .84 * t), y: VH * .30 - Math.sin(t * Math.PI) * VH * .20 });
  if (ph.sunT != null && kind !== 'rain' && kind !== 'thunder' && kind !== 'fog') {
    const p = arc(ph.sunT), low = ph.phase === 'dawn' || ph.phase === 'dusk';
    const sg = g.createRadialGradient(p.x, p.y, 6, p.x, p.y, 90);
    sg.addColorStop(0, low ? 'rgba(255,150,70,.75)' : 'rgba(255,230,140,.65)');
    sg.addColorStop(1, 'rgba(255,220,120,0)');
    g.fillStyle = sg; g.beginPath(); g.arc(p.x, p.y, 90, 0, 7); g.fill();
    g.fillStyle = low ? '#ff9a4d' : '#ffd94d';
    g.beginPath(); g.arc(p.x, p.y, 21, 0, 7); g.fill();
    g.fillStyle = low ? '#ffb27a' : '#ffe98a';
    g.beginPath(); g.arc(p.x - 5, p.y - 5, 13, 0, 7); g.fill();
  }
  if (ph.moonT != null) {
    const p = arc(ph.moonT);
    const mg = g.createRadialGradient(p.x, p.y, 4, p.x, p.y, 64);
    mg.addColorStop(0, 'rgba(200,215,255,.4)'); mg.addColorStop(1, 'rgba(200,215,255,0)');
    g.fillStyle = mg; g.beginPath(); g.arc(p.x, p.y, 64, 0, 7); g.fill();
    g.fillStyle = '#eef2ff'; g.beginPath(); g.arc(p.x, p.y, 16, 0, 7); g.fill();
    g.fillStyle = 'rgba(16,24,60,.92)'; g.beginPath(); g.arc(p.x + 8, p.y - 5, 13.5, 0, 7); g.fill(); // 月牙
    g.fillStyle = 'rgba(255,255,255,.85)';   // 星星（确定性位置，夜里闪烁）
    for (let i = 0; i < (w.single ? 10 : 46); i++) {
      const sx = ((i * 197.3) % 100) / 100 * VW, sy = ((i * 89.7) % 42) / 100 * VH;
      const tw = .35 + .65 * Math.abs(Math.sin(now / 900 + i * 1.7));
      g.globalAlpha = tw * Math.min(1, ph.darkness);
      g.fillRect(sx, sy, 2.2, 2.2);
    }
    g.globalAlpha = 1;
  }
  // 飘云（少云/多云/阴）
  if (kind === 'partly' || kind === 'overcast' || kind === 'drizzle') {
    const n = kind === 'overcast' ? 6 : 4;
    wxClouds.slice(0, n).forEach(c => {
      c.x += dt * c.v * (1 + wind * .06); if (c.x > 1.25) c.x = -.25;
      const cx = c.x * VW, cy = c.y * VH, s = c.s * Math.min(VW, 520) / 5.2;
      g.fillStyle = kind === 'overcast' ? 'rgba(120,130,145,.55)' : 'rgba(255,255,255,.72)';
      [[0,0,1],[-.55,.16,.7],[.55,.14,.75],[.1,-.24,.66]].forEach(p => {
        g.beginPath(); g.ellipse(cx + p[0] * s, cy + p[1] * s * .5, s * .52 * p[2], s * .24 * p[2], 0, 0, 7); g.fill();
      });
    });
  }
  // 雾：横向雾带缓慢漂移
  if (kind === 'fog') {
    for (let i = 0; i < 5; i++) {
      const fy = VH * (.16 + i * .18), off = ((now / 26000 + i * .23) % 1.4 - .2) * VW;
      const fg = g.createLinearGradient(off - VW * .5, 0, off + VW * .5, 0);
      fg.addColorStop(0, 'rgba(225,232,238,0)');
      fg.addColorStop(.5, 'rgba(225,232,238,.42)');
      fg.addColorStop(1, 'rgba(225,232,238,0)');
      g.fillStyle = fg; g.fillRect(0, fy, VW, VH * .13);
    }
    g.fillStyle = 'rgba(220,228,236,.18)'; g.fillRect(0, 0, VW, VH);
  }
  // 雨 / 毛毛雨 / 阵雨 / 雷暴：雨丝 + 地面水花
  if (kind === 'rain' || kind === 'drizzle' || kind === 'thunder') {
    const heavy = kind !== 'drizzle';
    const slant = wind * .55;                        // 风越大越斜
    g.strokeStyle = 'rgba(175,205,240,.65)'; g.lineWidth = heavy ? 1.8 : 1.2;
    g.beginPath();
    wxParts.forEach(p => {
      p.y += dt * (heavy ? 1.25 : .8) * p.s; p.x += dt * slant / Math.max(300, VW) * p.s;
      if (p.y > 1.02) { p.y = -.02; p.x = Math.random() * 1.1 - .05; }
      const x = p.x * VW, y = p.y * VH, len = (heavy ? 17 : 10) * p.s;
      g.moveTo(x, y); g.lineTo(x - slant * .35, y + len);
    });
    g.stroke();
    g.strokeStyle = 'rgba(190,220,250,.5)'; g.lineWidth = 1.4;   // 水花小涟漪
    for (let i = 0; i < (wxReduced ? 5 : 16); i++) {
      const ph2 = ((now / 620) + i * .37) % 1;
      const sx = ((i * 263.7) % 100) / 100 * VW, sy = VH * (.55 + ((i * 41.3) % 42) / 100);
      g.globalAlpha = (1 - ph2) * .8;
      g.beginPath(); g.ellipse(sx, sy, 3 + ph2 * 11, (3 + ph2 * 11) * .36, 0, 0, 7); g.stroke();
    }
    g.globalAlpha = 1;
    if (kind === 'thunder' && !wxReduced) {           // 偶尔闪电（确定性时间桶，约每7秒一次双闪）
      const bucket = Math.floor(now / 7000), bt = (now % 7000) / 1000;
      const on = ((bucket * 2654435761) >>> 8) % 3 !== 0 && (bt < .09 || (bt > .17 && bt < .27));
      if (on) { g.fillStyle = 'rgba(235,242,255,.55)'; g.fillRect(0, 0, VW, VH); }
    }
  }
  // 雪：飘雪 + 摆动
  if (kind === 'snow') {
    g.fillStyle = 'rgba(255,255,255,.92)';
    wxParts.forEach(p => {
      p.y += dt * .14 * p.s; p.x += dt * (wind * .004 + Math.sin(now / 700 + p.ph) * .012);
      if (p.y > 1.02) { p.y = -.02; p.x = Math.random() * 1.1 - .05; }
      if (p.x > 1.05) p.x = -.05;
      const x = (p.x + Math.sin(now / 900 + p.ph) * .008) * VW, y = p.y * VH;
      g.beginPath(); g.arc(x, y, 2.6 * p.s, 0, 7); g.fill();
    });
    g.fillStyle = 'rgba(245,249,255,.14)'; g.fillRect(0, VH * .86, VW, VH * .14); // 地面积雪感
  }
  g.restore();
  return ph;
}

/* ---------- 进入 ---------- */
/* 禁用名字：去掉空格/分隔符后包含即拦截，防加空格绕过（前后端一致） */
const BANNED_NAMES = ['张胖胖'];
const isBannedName = n => {
  const s = String(n || '').replace(/[\s\u200b-\u200d\ufeff·.\-_]/g, '');
  return BANNED_NAMES.some(b => s.includes(b));
};
function syncEntryRows() { // 起名「作者测试」时届别行换成作者口令行，输对直接进并获权益
  const isTest = $('f-name').value.trim() === AUTHOR_TEST_NAME;
  $('f-cohort-row').classList.toggle('hidden', isTest);
  $('f-author-row').classList.toggle('hidden', !isTest);
}
$('f-name').addEventListener('input', syncEntryRows); syncEntryRows();
$('btn-enter').onclick = () => {
  const name = $('f-name').value.trim();
  const cohort = name === AUTHOR_TEST_NAME ? '' : $('f-cohort').value.trim();
  if (!name) return toastEntry('先填一下姓名');
  if (isBannedName(name)) return toastEntry('这个名字不能用，换个名字吧');
  if (name !== AUTHOR_TEST_NAME && !/^\d{4}$/.test(cohort)) return toastEntry('届别填四位年份，如 2023');
  const code = $('f-author-code').value.trim();
  if (name === AUTHOR_TEST_NAME && !code && !authorUnlocked) return toastEntry('输入作者口令');
  if (name === AUTHOR_TEST_NAME) { if (code) entryAuthorCode = code; }
  else entryAuthorCode = '';
  const first = !entered;
  me.name = name; me.cohort = cohort; me.gender = gender; me.hair = hair;
  updateAuthorUi();
  $('entry').classList.add('hidden');
  $('hud').classList.remove('hidden');
  entered = true; setOnline();
  if (first) connect();
  else if (wsOpen) send({ type: 'profile', name, cohort, gender, hair, authorCode: name === AUTHOR_TEST_NAME ? entryAuthorCode : undefined });
};
function toastEntry(t) { alert(t); }

/* ---------- 主循环 ---------- */
let lastT = performance.now(), lastSent = 0, lastSentPos = { x: -1, y: -1 };
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - lastT) / 1000, .05); lastT = now;
  // 活动动画姿态（所有在线玩家一致推算）
  const actPose = new Map(), actBalls = [], bbShooters = new Map();
  activities.forEach(a => {
    const anim = activityAnim(a);
    a.players.forEach(p => {
      const pose = anim.players[p.slot];
      if (pose) actPose.set(p.id, { ...pose, kind: a.kind });
    });
    if (anim.ball) actBalls.push(anim.ball);
    if (anim.shooter) bbShooters.set(anim.shooter.id, anim.shooter);
    // 自己投篮结果提示（flight 结束变自由球时）
    if (a.kind === 'bb' && a.ball && a.ball.state === 'free' && a.ball.lastShot &&
        a.ball.lastShot.shooter === me.id && a.ball.lastShot.seq !== bbToastSeq) {
      bbToastSeq = a.ball.lastShot.seq;
      toast(a.ball.lastShot.score ? '🏀 进了！漂亮！' : '没进，快去抢篮板捡球！');
    }
  });
  if (entered) {
    const v = inputVec();
    if (me.scene !== 'outdoor') {
      // 室内：坐/躺时动摇杆先站起来，再自由走动（家具碰撞）
      if (me.seat && (v.x || v.y)) {
        const seat = seatOf(me);
        send({ type: 'seat_leave' });
        if (seat) { me.x = seat.standX; me.y = seat.standY; }
        me.seat = null; me.pose = null; lastSentPos = { x: -1, y: -1 }; lastSceneUiAt = 0;
      }
      me.swing = 0; me.actKind = null; me.actWait = false;
      me.moving = !me.seat && !!(v.x || v.y);
      if (me.moving) {
        me.dir = Math.abs(v.x) > Math.abs(v.y) ? (v.x > 0 ? 'right' : 'left') : (v.y > 0 ? 'down' : 'up');
        moveMe(v, dt, (x, y) => M.interiorHits(me.scene, x, y, 14));
      }
      if (wsOpen && now - lastSent > (authorUnlocked ? 100 : 200) &&
          (Math.hypot(me.x - lastSentPos.x, me.y - lastSentPos.y) > 2 || me.moving !== lastSentPos.moving)) {
        send({ type: 'pos', x: Math.round(me.x), y: Math.round(me.y), dir: me.dir, moving: me.moving });
        lastSent = now; lastSentPos = { x: me.x, y: me.y, moving: me.moving };
      }
    } else {
    let mine = myActivity();
    // 乒乓/羽毛球动摇杆即退出；篮球手动操作，摇杆就是运球跑动，不退出
    if (mine && mine.kind !== 'bb' && (v.x || v.y)) { leaveActivity(); mine = null; }
    if (mine && mine.kind === 'bb') {
      me.actKind = 'bb'; me.actWait = false;
      const sh = bbShooters.get(me.id);
      me.swing = sh ? sh.swing : 0;
      if (sh) me.dir = sh.dir;
      me.moving = !sh && !!(v.x || v.y); // 投篮瞬间停下出手
      if (me.moving) {
        me.dir = Math.abs(v.x) > Math.abs(v.y) ? (v.x > 0 ? 'right' : 'left') : (v.y > 0 ? 'down' : 'up');
        moveMe(v, dt, (x, y) => outdoorHits(x, y, 14, me.x, me.y));
      }
      if (wsOpen && now - lastSent > (authorUnlocked ? 100 : 200) &&
          (Math.hypot(me.x - lastSentPos.x, me.y - lastSentPos.y) > 2 || me.moving !== lastSentPos.moving)) {
        send({ type: 'pos', x: Math.round(me.x), y: Math.round(me.y), dir: me.dir, moving: me.moving });
        lastSent = now; lastSentPos = { x: me.x, y: me.y, moving: me.moving };
      }
    } else if (mine) { // 位置由活动动画接管
      const pose = actPose.get(me.id);
      if (pose) {
        me.x = pose.x; me.y = pose.y; me.dir = pose.dir; me.moving = pose.moving;
        me.swing = pose.swing; me.actKind = pose.kind; me.actWait = !!pose.wait;
        if (me.moving) me.walk += dt * 11;
      }
    } else {
      me.swing = 0; me.actKind = null; me.actWait = false;
      me.moving = !!(v.x || v.y);
      if (me.moving) {
        me.dir = Math.abs(v.x) > Math.abs(v.y) ? (v.x > 0 ? 'right' : 'left') : (v.y > 0 ? 'down' : 'up');
        moveMe(v, dt, (x, y) => outdoorHits(x, y, 14, me.x, me.y));
      }
      // 位置同步约5Hz，仅移动时发（活动中不发，服务端忽略）
      if (wsOpen && now - lastSent > (authorUnlocked ? 100 : 200) &&
          (Math.hypot(me.x - lastSentPos.x, me.y - lastSentPos.y) > 2 || me.moving !== lastSentPos.moving)) {
        send({ type: 'pos', x: Math.round(me.x), y: Math.round(me.y), dir: me.dir, moving: me.moving });
        lastSent = now; lastSentPos = { x: me.x, y: me.y, moving: me.moving };
      }
    }
    }
    $('btn-note').classList.toggle('hidden', !nearWall());
    $('btn-greet').classList.toggle('hidden', !nearAuthorNpc());
    updateClinicTalkUI();
    $('btn-gaokao').classList.toggle('hidden', !nearGaokaoSign());
    $('btn-fruit').classList.toggle('hidden', !nearFruitStall());
    if (!nearFruitStall()) $('fruit-panel').classList.add('hidden');
    updateActivityUI(now);
    updateHideUI(now);
    if (wsOpen && hideActive() && myHideRole() && !me.seat &&
        now - (updateHideUI._hb || 0) > 900) {
      updateHideUI._hb = now;
      send({ type: 'pos', x: Math.round(me.x), y: Math.round(me.y), dir: me.dir, moving: me.moving });
    }
    updateSceneUI(now);
    updateCheckinUI(now);
    updatePhotoSpotUI(now);
    updatePhoneUI(now);
    updateScheduleUI(now);
  }
  // 其他玩家：活动中用动画姿态，否则插值平滑
  others.forEach(o => {
    const pose = actPose.get(o.id);
    const sh = bbShooters.get(o.id);
    if (sh) { o.swing = sh.swing; o.dir = sh.dir; o.actKind = 'bb'; }
    if (pose) {
      o.x = pose.x; o.y = pose.y; o.tx = pose.x; o.ty = pose.y;
      o.dir = pose.dir; o.moving = pose.moving;
      o.swing = pose.swing; o.actKind = pose.kind; o.actWait = !!pose.wait;
    } else {
      if (!sh) { o.swing = 0; o.actKind = null; }
      o.actWait = false;
      const dx = o.tx - o.x, dy = o.ty - o.y;
      const k = Math.min(1, dt * (o.author ? 16 : 10)); o.x += dx * k; o.y += dy * k;
    }
    if (o.moving) o.walk = (o.walk || 0) + dt * 11;
  });
  // 镜头跟随（室外大世界 / 室内房间，房间比屏幕小时居中）
  let zoom = Math.max(.62, Math.min(1.05, Math.min(VW, VH) / 760));
  const layout = entered && me.scene !== 'outdoor' ? myLayout() : null;
  const worldW = layout ? layout.w : M.WORLD.w;
  const worldH = layout ? layout.h : M.WORLD.h;
  // 拍照打卡自动构图：镜头拉远并对准地标中心，人物站在地面标记处入镜
  const composing = photoCompose && !layout ? photoCompose.spot : null;
  if (composing) zoom = Math.max(.4, Math.min(.92, Math.min(VW, VH) / (composing.frameW || 760)));
  const cam = { zoom,
    x: Math.max(0, Math.min(worldW - VW / zoom,
      (composing ? composing.focusX : me.x) - VW / zoom / 2)),
    y: Math.max(0, Math.min(worldH - VH / zoom,
      (composing ? composing.focusY : me.y) - VH / zoom / 2)) };
  if (VW / zoom >= worldW) cam.x = (worldW - VW / zoom) / 2;
  if (VH / zoom >= worldH) cam.y = (worldH - VH / zoom) / 2;
  lastCam = cam;
  // 昼夜阶段（深州真实日出日落）：先算好，建筑窗户亮灯/室内窗色要用
  const wxMins = shanghaiMin();
  const wxNow = wxPhase(wxMins, weather && weather.sunriseMin, weather && weather.sunsetMin);
  curDark = wxNow.darkness; curPhase = wxNow.phase;
  curSunsetPassed = wxMins >= (weather && weather.sunsetMin != null ? weather.sunsetMin : 1022) ||
                    wxMins < (weather && weather.sunriseMin != null ? weather.sunriseMin : 450);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = layout ? '#2c2620' : (curDark > .4 ? '#24402e' : '#3d6b35');
  ctx.fillRect(0, 0, VW, VH);
  ctx.translate(-cam.x * zoom, -cam.y * zoom); ctx.scale(zoom, zoom);
  if (layout) {
    const inPlayers = [...others.values()].filter(o => o.scene === me.scene && hideVisible(o));
    if (entered) inPlayers.push(me);
    drawInterior(ctx, layout, inPlayers, now);
    if (entered && hideState && hideState.phase === 'seeking' && hideSeekSide(myHideRole()))
      drawMinimap(); // 室内寻找也画小地图雷达
  } else {
    litGlowQueue = []; // 本帧亮窗收集，夜色罩层之后重画
    drawGround(ctx, cam);
    drawPhotoSpots(ctx, now); // 网红拍照打卡点地面标记（构图时隐藏，成片干净）
    drawFestival(ctx); // 节日彩旗横幅（非节日自动跳过）
    // 深度排序：建筑/大门/设施/树木/人物统一按基底 y 排序——站在楼北边被楼挡住，
    // 站在楼南边在楼前（头顶与立面重叠是透视，脚下影子在墙外），不再穿模；
    // 树同理：人物在树北侧（y 更小）先画、被树冠挡住，南侧后画、在树前
    const outOthers = [...others.values()]
      .filter(o => (!o.scene || o.scene === 'outdoor') && hideVisible(o));
    const players = [...outOthers, ...(entered ? [me] : [])];
    const viewW = VW / cam.zoom, viewH = VH / cam.zoom; // 树木视口裁剪（树冠约 ±65 横、向上约 110）
    const visibleTrees = trees.filter(t =>
      t.x > cam.x - 70 && t.x < cam.x + viewW + 70 &&
      t.y > cam.y - 20 && t.y < cam.y + viewH + 115);
    const sorted = M.BUILDINGS.map(b => ({ y: b.y + b.h, building: b }))
      .concat([{ y: 4298, gate: true }])
      .concat(players.map(p => ({ y: p.y, p })))
      .concat(visibleTrees.map(t => ({ y: t.y, tree: t })))
      .concat([{ y: M.STATUE.baseY, statue: true }])
      .concat(M.PHONE_WALLS.map(w => ({ y: w.y + w.h, phoneWall: w })))
      .concat([{ y: M.AUTHOR_NPC.y, authorNpc: true }])
      .concat([{ y: M.GAOKAO_SIGN.baseY, gaokaoSign: true }])
      .concat([{ y: M.FRUIT_STALLS.y + M.FRUIT_STALLS.h, fruitStalls: true }])
      .concat([{ y: M.TRACK_FLAG.baseY, trackFlag: true }])
      .concat([{ y: M.MEMORIAL_WALL.baseY, memorialWall: true }])
      .sort((a, b) => a.y - b.y);
    sorted.forEach(it => {
      if (it.building) {
        drawBuilding(ctx, it.building);
        if (it.building.id === 'canteen') drawDongzhiCanteenBanner(ctx, now);
        drawEntranceDoors(ctx, it.building.id); // 门画在自家立面上，随楼排序
      }
      else if (it.gate) drawGate(ctx);
      else if (it.statue) drawStatue(ctx);
      else if (it.gaokaoSign) drawGaokaoSign(ctx, now);
      else if (it.fruitStalls) drawFruitStalls(ctx, now);
      else if (it.trackFlag) drawTrackFlag(ctx, now);
      else if (it.memorialWall) drawMemorialWall(ctx, now);
      else if (it.authorNpc) drawAuthorNpc(ctx, now);
      else if (it.tree) drawTree(ctx, it.tree);
      else if (it.phoneWall) drawPhoneWall(ctx, it.phoneWall);
      else drawPlayer(ctx, it.p, it.p === me);
    });
    players.forEach(p => drawSpeechBubble(ctx, p)); // 气泡最上层，不被称号牌/建筑/树挡
    if (hideState && hideState.phase === 'lobby') { // 发起人头顶标记，方便走过去加入
      const h = hideHostPos();
      if (h && h.scene === 'outdoor') {
        const bob = Math.sin(now / 260) * 4;
        ctx.strokeStyle = 'rgba(224,64,251,.85)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(h.x, h.y + 4, 30 + Math.sin(now / 220) * 4, 11, 0, 0, 7); ctx.stroke();
        ctx.font = '30px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🫣', h.x, h.y - 86 + bob);
      }
    }
    // 亮窗重画的前景遮挡盒：人物按身体/名字牌/气泡实际矩形拆（见 playerGlowOccluders），
    // 楼前设施用其实际占地，frontY 为其基底；重画时只挖掉重叠部分，不整窗变黑
    glowOccluders = players.flatMap(p => playerGlowOccluders(ctx, p))
      .concat([
        { x: M.GAOKAO_SIGN.cx - 74, y: M.GAOKAO_SIGN.baseY - 178, w: 148, h: 178, frontY: M.GAOKAO_SIGN.baseY },
        { x: M.STATUE.cx - 60, y: M.STATUE.baseY - 196, w: 120, h: 196, frontY: M.STATUE.baseY },
        { x: M.FRUIT_STALLS.x, y: M.FRUIT_STALLS.y - 34, w: M.FRUIT_STALLS.w, h: M.FRUIT_STALLS.h + 34, frontY: M.FRUIT_STALLS.y + M.FRUIT_STALLS.h },
        { x: M.MEMORIAL_WALL.x - 24, y: M.MEMORIAL_WALL.baseY - 252, w: M.MEMORIAL_WALL.w + 48, h: 252, frontY: M.MEMORIAL_WALL.baseY },
        { x: M.AUTHOR_NPC.x - 80, y: M.AUTHOR_NPC.y - 156, w: 160, h: 164, frontY: M.AUTHOR_NPC.y }
      ])
      .concat(M.PHONE_WALLS.map(w => ({ x: w.x, y: w.y, w: w.w, h: w.h, frontY: w.y + w.h })))
      // 楼前（基底 y 更大）的树冠同样挡亮窗重画；楼后的树不挡（frontY 判断）
      .concat(visibleTrees.map(t => ({ x: t.x - 44 * t.s, y: t.y - 70 * t.s,
        w: 88 * t.s, h: 80 * t.s, frontY: t.y })));
    actBalls.forEach(b => drawBall(ctx, b));
    drawLamps(ctx, cam, curDark); // 夜晚路灯光晕
    if (entered) drawMinimap();
  }
  drawWeatherOverlay(ctx, now, dt, !!layout); // 夜色/暖橙/日月/雨雪雾（屏幕空间）
  if (!layout) drawLitGlow(ctx); // 教室/宿舍灯光画在夜色罩层之上，夜里明显发亮
  if (photoCompose && !layout && now >= photoCompose.captureAt) {
    const spot = photoCompose.spot; photoCompose = null;
    capturePhoto(spot); // 构图帧已渲染，截取成片
  }
}
requestAnimationFrame(frame);

/* ---------- 开屏启动动画 ---------- */
(function splash() {
  const el = $('splash');
  if (!el) return;
  let gone = false;
  const dismiss = () => {
    if (gone) return; gone = true;
    el.classList.add('done');
    setTimeout(() => el.remove(), 560);
  };
  el.addEventListener('click', dismiss);
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) { setTimeout(dismiss, 250); return; }
  // 第一幕水印动画约3.05秒，第二幕反诈海报约2.8秒（跳过按钮带倒计时）
  const skipBtn = $('splash-skip');
  setTimeout(() => {
    if (gone) return;
    el.classList.add('act2');
    let left = 3;
    if (skipBtn) skipBtn.textContent = '跳过 ' + left;
    const tick = setInterval(() => {
      left -= 1;
      if (gone || left <= 0) { clearInterval(tick); return; }
      if (skipBtn) skipBtn.textContent = '跳过 ' + left;
    }, 1000);
  }, 3050);
  setTimeout(dismiss, 3050 + 2800);
})();

/* ---------- 动作表情 / 打卡 / 私聊 / 公告 / 课表铃声 / 节日 / 拍照 ---------- */
let myCheckins = new Set();
const EMOTE_ICON = { wave: '👋', jump: '🦘', heart: '❤️', clap: '👏' };
document.querySelectorAll('#emote-bar button').forEach(b => {
  b.onclick = () => {
    if (!wsOpen) return toast('还没连上服务器，稍等一下');
    send({ type: 'emote', kind: b.dataset.emote });
  };
});
$('btn-greet').onclick = () => {
  if (!wsOpen) return toast('还没连上服务器，稍等一下');
  send({ type: 'npc_greet' });
};
$('btn-gaokao').onclick = () => { // 走近点开倒计时牌大图
  const info = gaokaoInfo();
  $('gaokao-days').textContent = info.days;
  $('gaokao-date').textContent = info.days === 0
    ? '今天就是高考日，加油！' : info.year + ' 年 6 月 7 日高考';
  $('gaokao-panel').classList.remove('hidden');
};
$('gaokao-close').onclick = () => $('gaokao-panel').classList.add('hidden');
$('btn-fruit').onclick = () => { // 走近开着的水果窗口买水果
  const st = nearFruitStall(); if (!st) return;
  $('fruit-say').textContent = ['同学，看看想吃点啥？都是新鲜的！',
    '今天的水果可甜啦，尝尝？', '多吃水果，身体棒棒！'][st.n % 3];
  $('fruit-panel').classList.remove('hidden');
};
$('fruit-close').onclick = () => $('fruit-panel').classList.add('hidden');
$('fruit-panel').addEventListener('click', e => {
  if (e.target === $('fruit-panel')) $('fruit-panel').classList.add('hidden');
});
document.querySelectorAll('#fruit-panel [data-fruit]').forEach(b => {
  b.onclick = () => {
    const st = nearFruitStall(); if (!st) return;
    me.fruitIcon = b.dataset.fruit; me.fruitAt = Date.now(); // 头顶冒水果
    me.bubble = b.dataset.fruit + ' 谢谢！'; me.bubbleAt = Date.now(); me.bubbleDur = 2600;
    fruitVendorSay = { i: st.n - 1, at: Date.now(),
      text: ['好嘞，' + b.dataset.name + '拿好！', '慢走啊同学！', '好吃下次再来！'][st.n % 3] };
    toast('买到了' + b.dataset.fruit + b.dataset.name);
    $('fruit-panel').classList.add('hidden');
  };
});
/* ---------- 医务室阿姨：选项式多轮对话（纯前端） ---------- */
function clinicAunt() { // 当前室内布局里的阿姨（不在医务室返回 null）
  if (!entered || me.scene === 'outdoor') return null;
  const L = myLayout();
  return L ? L.npcs.find(n => n.role === 'wang') || null : null;
}
function nearClinicAunt() {
  const n = clinicAunt();
  return !!n && Math.hypot(me.x - n.x, me.y - n.y) <= 180;
}
let clinicTalkOpen = false;
function updateClinicTalkUI() {
  const near = nearClinicAunt();
  $('btn-clinic-talk').classList.toggle('hidden', !near || clinicTalkOpen);
  if (!near && clinicTalkOpen) closeClinicTalk(); // 走远/出门自动关面板
}
function closeClinicTalk() {
  clinicTalkOpen = false;
  $('clinic-panel').classList.add('hidden');
}
$('clinic-close').onclick = closeClinicTalk;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const CLINIC_BACK = [
  { label: '再聊聊别的', next: 'menu' },
  { label: '谢谢阿姨，我走啦 👋', next: 'bye' }];
const CLINIC_TALK = {
  start: { text: () => pick([
      '哎哟，同学来啦！快坐快坐。哪儿不舒服？跟阿姨说说，阿姨这儿啥都有——板蓝根、创可贴，还有一颗操碎了的心。',
      '来啦来啦，脸色瞅着还行嘛。说吧，今天是真难受，还是想阿姨了？',
      '哟，这不是咱们学校的小可爱嘛。进来进来，先喝口热水，慢慢说。']),
    opts: () => CLINIC_TALK.menu.opts() },
  menu: { text: '说吧，今儿个是咋啦？',
    opts: () => [
      { label: '🤕 阿姨，我头疼', next: 'head' },
      { label: '🤢 肚子不舒服', next: 'belly' },
      { label: '🤧 好像感冒了', next: 'cold' },
      { label: '📝 想开张请假条…', next: 'leave' },
      { label: '😏 其实我是装的', next: 'fake' },
      { label: '🍵 问问养生秘诀', next: 'health' },
      { label: '🎋 抽个健康签', next: 'fortune' },
      { label: '👋 没事，就来看看您', next: 'visit' }] },
  head: { text: () => pick([
      '头疼？先别慌。昨晚几点睡的？……你这眼神一飘，阿姨就知道，肯定又熬夜了！',
      '来，脑门伸过来。嗯，不烫。头疼八成是没睡好，剩下两成是数学题看的。']),
    opts: () => [
      { label: '昨晚确实熬夜了…', next: 'head1' },
      { label: '是数学题看的！', next: 'head2' },
      { label: '能给片药吗？', next: 'head3' }] },
  head1: { text: '我就说嘛！年轻人，熬夜一时爽，早上火葬场——哦不，早上头疼场。去床上躺十分钟，闭眼，啥也别想。手机？手机没收五分钟，躺好了还你。',
    opts: () => CLINIC_BACK },
  head2: { text: '哈哈，数学老师的威力比感冒还大。听阿姨的：题先放一放，出去走两圈，看看绿树。回来还不会？那就不是头的问题了，是题的问题，找老师去！',
    opts: () => CLINIC_BACK },
  head3: { text: '药可不能乱吃，阿姨这儿的药比食堂的肉还金贵，得对症。先量体温、多喝热水、躺一会儿，还疼得厉害，阿姨立马给班主任打电话，咱去医院，不含糊。',
    opts: () => CLINIC_BACK },
  belly: { text: () => pick([
      '肚子疼？中午吃的啥？是不是又在小卖部买辣条配冰可乐了？这俩凑一块儿，肚子不抗议才怪。',
      '哎哟，捂着肚子进来的。来，先坐下，热水袋给你。说说，疼多久了？']),
    opts: () => [
      { label: '辣条配可乐，被您猜中了', next: 'belly1' },
      { label: '没乱吃，就是疼', next: 'belly2' }] },
  belly1: { text: '我就知道！你们这帮孩子，胃是铁打的吗？阿姨年轻时也这么干过，疼得在宿舍打滚。现在听话：热水慢慢喝，辣条这周戒了。戒不掉？那阿姨见你一次唠叨一次。',
    opts: () => CLINIC_BACK },
  belly2: { text: '那得认真对待。先躺下休息，热水袋捂着。疼得越来越厉害、或者发烧，马上告诉老师和家长去医院，听见没？身体的事儿，阿姨从不开玩笑——除了刚才那句。',
    opts: () => CLINIC_BACK },
  cold: { text: '感冒啦？来，体温计夹好——哎哎，先甩甩，甩到35度以下再夹，不然量出来42度，阿姨还得给你叫救护车，怪吓人的。',
    opts: () => [
      { label: '（夹好体温计）阿姨，好了', next: 'cold1' },
      { label: '能来包板蓝根吗？', next: 'cold2' }] },
  cold1: { text: () => pick([
      '我看看……36度8，不烧！就是着凉了。板蓝根一包，热水一大杯，今天早点睡。明天还难受再来，阿姨这儿管够。',
      '37度2，有点低烧。回去多喝水、好好休息，难受了跟班主任说，别硬撑。撑出个肺炎来，阿姨可要心疼的。']),
    opts: () => CLINIC_BACK },
  cold2: { text: '板蓝根？有！甜的，跟糖水似的。感冒了喝它，不感冒……也别当饮料喝啊，去年有个孩子一天喝三包，说比奶茶好喝，把阿姨都整不会了。',
    opts: () => CLINIC_BACK },
  leave: { text: '请假条？哎哟，这可是医务室的「硬通货」。先说说，为啥请假？理由得经得起阿姨这双火眼金睛。',
    opts: () => [
      { label: '真的难受，想回宿舍躺会儿', next: 'leave1' },
      { label: '下午有体育课，不想跑800米', next: 'leave2' },
      { label: '作业没写完，想躲一节课', next: 'leave3' }] },
  leave1: { text: '真难受咱不硬撑。阿姨给你量量体温、写个条子，你回宿舍好好躺着。记住：请假是用来休息的，不是用来打游戏的，阿姨的耳朵可灵着呢。',
    opts: () => CLINIC_BACK },
  leave2: { text: '800米啊……阿姨年轻时也怕。可是孩子，躲得过初一躲不过十五，体测它不等人呐。真跑不动就跟体育老师实话实说，慢慢跑，跑完阿姨这儿有葡萄糖水等你。',
    opts: () => CLINIC_BACK },
  leave3: { text: '好家伙，作业没写完来医务室躲？这招阿姨二十年前就见过了。回去吧，补作业要趁早，实在写不完跟老师坦白——坦白从宽，装病从严，哈哈。',
    opts: () => CLINIC_BACK },
  fake: { text: () => pick([
      '哟，还挺诚实！装病这事儿，阿姨见得多了：捂肚子的、扶额头的、走路一瘸一拐进门、出去健步如飞的。',
      '哈哈，主动交代，态度不错。知道为啥阿姨一眼能看穿吗？真难受的人，进门先找床；装病的人，进门先找请假条。']),
    opts: () => [
      { label: '阿姨您也太厉害了', next: 'fake1' },
      { label: '那…能放我一马吗？', next: 'fake2' }] },
  fake1: { text: '那可不，阿姨在这医务室待了十几年，啥阵仗没见过。有个孩子装发烧，把体温计放热水杯里，量出来39度8，杯子还冒着热气呢！',
    opts: () => CLINIC_BACK },
  fake2: { text: '放你一马可以，回去好好上课。真累了就来阿姨这儿坐五分钟，喝杯热水，聊聊天，不用装。阿姨这儿，累了能歇，心里堵了能说。',
    opts: () => CLINIC_BACK },
  health: { text: '养生？问对人了。阿姨的秘诀就四条：多喝热水、早点睡觉、好好吃饭、少生闷气。听着简单吧？做到的人没几个。',
    opts: () => [
      { label: '多喝热水真有用吗？', next: 'health1' },
      { label: '早睡太难了…', next: 'health2' },
      { label: '阿姨您咋保养的？', next: 'health3' }] },
  health1: { text: '有用！热水下肚，浑身暖和，嗓子也舒服。当然了，骨折了喝热水没用，该去医院去医院。阿姨说多喝热水，是关心，不是糊弄，懂不？',
    opts: () => CLINIC_BACK },
  health2: { text: '难是难，可你想想，手机刷到半夜，第二天上课钓鱼，老师讲的没听见，晚上又得熬夜补——死循环啊孩子。今晚试试早睡半小时，阿姨看好你。',
    opts: () => CLINIC_BACK },
  health3: { text: '哎哟，问阿姨保养？心宽体胖，笑口常开！阿姨这身肉，都是幸福的存货。再说了，能吃能睡、没心没肺，就是最好的保养。',
    opts: () => CLINIC_BACK },
  fortune: { text: () => '来，摇一摇……签出来了！' + pick([
      '「上上签」：今日宜多喝热水，忌熬夜刷题到天明。身体倍儿棒，吃嘛嘛香！',
      '「平安签」：小病小痛绕着走，板蓝根都省了。记得课间出去晒晒太阳。',
      '「元气签」：宜跑步、宜大笑、宜吃食堂的红烧肉。忌把心事憋心里。',
      '「福气签」：阿姨掐指一算，你这周运气不错，考试蒙的都对——当然，复习了更对。',
      '「隐藏签」：哎哟，这签可不多见！宜来医务室陪阿姨聊天，忌装病，哈哈。']),
    opts: () => [
      { label: '再抽一签 🎋', next: 'fortune' },
      ...CLINIC_BACK] },
  visit: { text: () => pick([
      '哎哟，没事还来看阿姨？这孩子，嘴真甜。来，坐会儿，阿姨给你倒杯热水。最近学习累不累？',
      '没病没痛的来看我，阿姨高兴！不像有些孩子，进门就喊「阿姨请假条」，哈哈。']),
    opts: () => [
      { label: '学习有点累…', next: 'visit1' },
      { label: '就是想您了', next: 'visit2' }] },
  visit1: { text: '累就对了，说明你用功了。可弦绷太紧会断，课间出去走走，跟同学唠唠嗑。实在撑不住就来阿姨这儿歇五分钟，天塌不下来，听见没？',
    opts: () => CLINIC_BACK },
  visit2: { text: '哎哟哟，这小嘴抹了蜜了。阿姨也想你们。等你们毕业了，回来看看阿姨，阿姨还在这儿，热水管够。',
    opts: () => CLINIC_BACK },
  bye: { text: () => pick([
      '去吧去吧，好好上课。难受了随时来，阿姨这儿门一直开着——热水也一直热着。',
      '慢走啊，路上别跑。记住阿姨的话：多喝热水，早点睡觉！']),
    opts: () => [] },
};
function clinicSay(who, text) {
  const log = $('clinic-log');
  const div = document.createElement('div');
  div.className = 'clinic-msg ' + who;
  div.textContent = text;
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
}
function clinicNode(id) {
  const node = CLINIC_TALK[id] || CLINIC_TALK.menu;
  clinicSay('aunt', typeof node.text === 'function' ? node.text() : node.text);
  const box = $('clinic-opts');
  box.innerHTML = '';
  (node.opts ? node.opts() : []).forEach(o => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = o.label;
    b.onclick = () => { clinicSay('me', o.label); clinicNode(o.next); };
    box.appendChild(b);
  });
  if (!box.children.length) { // 对话结束：给个关闭按钮
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = '关上门，回去上课 🚪';
    b.onclick = closeClinicTalk;
    box.appendChild(b);
  }
}
$('btn-clinic-talk').onclick = () => {
  clinicTalkOpen = true;
  $('clinic-panel').classList.remove('hidden');
  $('btn-clinic-talk').classList.add('hidden');
  $('clinic-log').innerHTML = '';
  clinicNode('start');
};

$('gaokao-panel').addEventListener('click', e => {
  if (e.target === $('gaokao-panel')) $('gaokao-panel').classList.add('hidden');
});
function updateCheckinProgress() {
  const el = $('checkin-progress');
  if (!el) return;
  el.textContent = me.title ? '🏆 ' + me.title + '（打卡 ' + myCheckins.size + '/' + M.CHECKINS.length + '）'
    : myCheckins.size ? '📍 打卡 ' + myCheckins.size + '/' + M.CHECKINS.length + '，集齐解锁称号' : '';
}
function nearestCheckin() {
  if (!entered || me.scene !== 'outdoor') return null;
  return M.CHECKINS.find(c => !myCheckins.has(c.id) &&
    Math.hypot(me.x - c.x, me.y - c.y) <= c.radius) || null;
}
let lastCheckinUiAt = 0;
function updateCheckinUI(now) {
  if (now - lastCheckinUiAt < 250) return;
  lastCheckinUiAt = now;
  const c = nearestCheckin();
  const btn = $('btn-checkin');
  btn.classList.toggle('hidden', !c);
  if (c) btn.textContent = '📍 打卡 · ' + c.label + '（' + myCheckins.size + '/' + M.CHECKINS.length + '）';
}
$('btn-checkin').onclick = () => {
  const c = nearestCheckin();
  if (!c) return;
  if (!wsOpen) return toast('还没连上服务器，稍等一下');
  send({ type: 'checkin', spot: c.id });
};

/* 私聊：在线列表点名字 / 点附近玩家名字发起，只有两人可见 */
const pmThreads = new Map(); // peerId -> {name, cohort, msgs:[{mine,text,at}], unread}
let pmPeer = null;
function pmThread(id, name, cohort) {
  if (!pmThreads.has(id)) pmThreads.set(id, { name, cohort, msgs: [], unread: 0 });
  const t = pmThreads.get(id);
  if (name) { t.name = name; t.cohort = cohort; }
  return t;
}
function updatePmBadge() {
  let n = 0; pmThreads.forEach(t => { n += t.unread; });
  $('btn-online').innerHTML = '👥 在线' + (n ? '<span class="badge">' + n + '</span>' : '');
}
function renderOnline() {
  const pk = $('online-count');
  if (pk) pk.textContent = `当前 ${onlineCount} 人`;
  const list = $('online-list'); list.innerHTML = '';
  const where = p => !p.scene || p.scene === 'outdoor' ? '室外'
    : ((M.entranceById(p.scene) || {}).label || '室内');
  const mk = (p, isMe) => {
    const b = document.createElement('button');
    b.className = 'online-item'; b.type = 'button';
    const t = pmThreads.get(p.id);
    b.innerHTML = '<span>' + esc(p.name + cohortPart(p.cohort)) +
      (p.title ? ' 🏆' : '') + (isMe ? '（我）' : '') +
      (t && t.unread ? '<span class="unread">' + t.unread + '</span>' : '') +
      '</span><span class="where">' + where(p) + (isMe ? '' : ' · 私聊') + '</span>';
    if (!isMe) b.onclick = () => openPm(p.id, p.name, p.cohort);
    list.appendChild(b);
  };
  mk(me, true);
  [...others.values()].sort((a, b) => a.name.localeCompare(b.name, 'zh')).forEach(p => mk(p, false));
  if (!others.size) {
    const d = document.createElement('div'); d.className = 'reply-empty';
    d.textContent = '现在只有你一个人，喊同学一起来吧。'; list.appendChild(d);
  }
}
function openPm(id, name, cohort) {
  pmPeer = id;
  const t = pmThread(id, name, cohort);
  t.unread = 0; updatePmBadge();
  $('pm-title').textContent = '💬 ' + t.name + cohortPart(t.cohort) + '（私聊）';
  $('online-panel').classList.add('hidden');
  $('pm-panel').classList.remove('hidden');
  renderPm();
  setTimeout(() => $('pm-input').focus(), 60);
}
function renderPm() {
  const list = $('pm-list'); list.innerHTML = '';
  const t = pmPeer && pmThreads.get(pmPeer);
  if (!t || !t.msgs.length) {
    const d = document.createElement('div'); d.className = 'reply-empty';
    d.textContent = '打个招呼吧，只有你们俩能看到。'; list.appendChild(d);
  } else t.msgs.forEach(m => {
    const d = document.createElement('div');
    d.className = 'pm-msg' + (m.mine ? ' mine' : '');
    d.innerHTML = esc(m.text) + '<div class="pm-meta">' + fmtTime(m.at) + '</div>';
    list.appendChild(d);
  });
  list.scrollTop = list.scrollHeight;
}
function receivePm(m) {
  const t = pmThread(m.fromId, m.fromName, m.fromCohort);
  t.msgs.push({ mine: false, text: m.text, at: m.at });
  if (pmPeer === m.fromId && !$('pm-panel').classList.contains('hidden')) renderPm();
  else { t.unread++; updatePmBadge(); toast('💬 ' + m.fromName + ' 给你发了私聊'); }
  if (!$('online-panel').classList.contains('hidden')) renderOnline();
}
function confirmPm(m) {
  const peer = others.get(m.toId);
  const t = pmThread(m.toId, peer && peer.name, peer && peer.cohort);
  t.msgs.push({ mine: true, text: m.text, at: m.at });
  if (pmPeer === m.toId) renderPm();
}
function sendPm() {
  const v = $('pm-input').value.trim();
  if (!v || !pmPeer) return;
  if (!wsOpen) return toast('还没连上服务器，稍等一下');
  send({ type: 'pm', toId: pmPeer, text: v });
  $('pm-input').value = '';
}
$('pm-send').onclick = sendPm;
$('pm-input').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) sendPm(); });
$('pm-close').onclick = () => $('pm-panel').classList.add('hidden');
$('btn-online').onclick = () => { renderOnline(); $('online-panel').classList.remove('hidden'); };
$('online-close').onclick = () => $('online-panel').classList.add('hidden');
// 点附近玩家（名字牌/人物）发起私聊
let lastCam = null;
canvas.addEventListener('click', e => {
  if (!entered || !lastCam) return;
  const wx = lastCam.x + e.clientX / lastCam.zoom;
  const wy = lastCam.y + e.clientY / lastCam.zoom;
  let best = null, bestD = 70;
  others.forEach(o => {
    if ((o.scene || 'outdoor') !== me.scene) return;
    const d = Math.hypot(o.x - wx, (o.y - 40) - wy);
    if (d < bestD) { bestD = d; best = o; }
  });
  if (best) openPm(best.id, best.name, best.cohort);
});

/* 公告：顶部公告条，点开展开正文，可关闭本次；发布需作者口令 */
let curAnnounce = null, announceDismissedAt = 0;
function applyAnnounce(a, isNew) {
  curAnnounce = a;
  const bar = $('announce-bar');
  if (!a || (!isNew && a.at <= announceDismissedAt)) { bar.classList.add('hidden'); return; }
  bar.classList.remove('hidden', 'open');
  $('announce-text').textContent = '📢 ' + a.title + (a.body ? '（点开看）' : '');
  bar.dataset.body = a.body || '';
}
$('announce-bar').onclick = e => {
  if (e.target === $('announce-close')) return;
  const bar = $('announce-bar');
  const open = bar.classList.toggle('open');
  $('announce-text').textContent = '📢 ' + curAnnounce.title +
    (open && curAnnounce.body ? '：' + curAnnounce.body : curAnnounce.body ? '（点开看）' : '');
};
$('announce-close').onclick = e => {
  e.stopPropagation();
  if (curAnnounce) announceDismissedAt = curAnnounce.at;
  $('announce-bar').classList.add('hidden');
};
/* 作者特权：只有名字「作者测试」看得到解锁入口，输口令服务端校验后
   开启加速/发公告/管理删留言/红字聊天；发公告权利已从谢承1转到这里 */
function updateAuthorUi() {
  const isTest = me.name === '作者测试';
  if (!isTest && authorUnlocked) { // 改名离开作者身份，特权失效
    authorUnlocked = false; me.author = false;
  }
  $('btn-author-unlock').classList.toggle('hidden', !isTest || authorUnlocked);
  $('btn-announce').classList.toggle('hidden', !authorUnlocked);
  $('btn-admin').classList.toggle('hidden', !authorUnlocked);
  $('btn-admin').textContent = adminMode ? '🛠 管理中' : '🛠 管理留言';
  $('btn-admin').classList.toggle('on', adminMode);
  $('announce-code').classList.toggle('hidden', authorUnlocked); // 已解锁不用再输口令
  if (!authorUnlocked) {
    $('announce-panel').classList.add('hidden');
    if (adminMode) { adminMode = false; adminCode = ''; renderWall(); }
  }
}
$('btn-author-unlock').onclick = () => {
  if (!wsOpen) return toast('还没连上服务器，稍等一下');
  const code = prompt('输入作者口令，解锁作者特权');
  if (!code) return;
  send({ type: 'author_unlock', code });
};
$('btn-announce').onclick = () => $('announce-panel').classList.remove('hidden');
$('btn-admin').onclick = () => { // 已解锁作者开关管理模式（删任意留言/回复）
  adminMode = !adminMode;
  updateAuthorUi(); renderWall();
  toast(adminMode ? '已进入管理模式，所有留言和回复都能删除' : '已退出管理模式');
  if (adminMode) $('wall-panel').classList.remove('hidden');
};
$('announce-panel-close').onclick = () => $('announce-panel').classList.add('hidden');
$('announce-publish').onclick = () => {
  if (!wsOpen) return toast('还没连上服务器，稍等一下');
  send({ type: 'announce_publish', code: $('announce-code').value,
    title: $('announce-title').value.trim(), body: $('announce-body').value.trim() });
  $('announce-panel').classList.add('hidden');
};
$('announce-clear').onclick = () => {
  if (!wsOpen) return toast('还没连上服务器，稍等一下');
  send({ type: 'announce_clear', code: $('announce-code').value });
  $('announce-panel').classList.add('hidden');
};

/* 课表作息（Asia/Shanghai 真实时间）+ WebAudio 合成铃声 */
const SCHEDULE = [
  [0, '熄灯休息'], [390, '早读'], [420, '早餐'], [450, '上午第一节'], [495, '课间'],
  [505, '上午第二节'], [550, '大课间'], [580, '上午第三节'], [625, '课间'],
  [635, '上午第四节'], [680, '课间'], [690, '上午第五节'], [735, '午休'],
  [840, '下午第一节'], [885, '课间'], [895, '下午第二节'], [940, '课间'],
  [950, '下午第三节'], [995, '课外活动'], [1050, '晚餐'], [1110, '晚自习第一节'],
  [1200, '课间'], [1210, '晚自习第二节'], [1300, '洗漱'], [1320, '熄灯休息']
];
function currentPeriod(min) {
  let cur = SCHEDULE[0];
  for (const s of SCHEDULE) if (min >= s[0]) cur = s;
  return { start: cur[0], name: cur[1],
    inClass: /节|早读|晚自习/.test(cur[1]) && !/课间/.test(cur[1]) };
}
let curPeriodName = '', curInClass = null, bellMuted = localStorage.getItem('campus_bell_muted') === '1';
let audioCtx = null;
function ensureAudio() { // 首次用户交互后才能出声
  if (!audioCtx) { try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}
window.addEventListener('pointerdown', ensureAudio);
window.addEventListener('keydown', ensureAudio);
/* 经典校园电子铃：叮咚-叮咚-叮咚-叮咚（mi-do / re-sol / do-mi / re-do 上下行），
   基频+泛音合成带余音，旋律后语音播报（上课/下课）。 */
const BELL_MELODY = [659.25, 523.25, 587.33, 392.00, 523.25, 659.25, 587.33, 523.25];
const BELL_VOICE = {
  class: '同学们，上课时间到了，请迅速回到教室准备上课',
  break: '下课时间到了'
};
let bellVoiceTimer = null;
function speakBell(text) { // 中文女声播报，失败静默
  try {
    if (!window.speechSynthesis || bellMuted) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN'; u.rate = .92; u.pitch = 1.05; u.volume = 1;
    const voices = speechSynthesis.getVoices() || [];
    const zh = voices.filter(v => /^zh/i.test(v.lang || ''));
    u.voice = zh.find(v => /xiaoxiao|tingting|mei|female|女/i.test(v.name)) || zh[0] || null;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch (e) {}
}
if (window.speechSynthesis) { try { speechSynthesis.getVoices(); } catch (e) {} }
function ringBell(kind) { // kind: 'class' 上课 / 'break' 下课 / 空=只响旋律
  if (bellMuted || !audioCtx) return; // 未交互过 audioCtx 为空，不出声
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const t0 = audioCtx.currentTime + .05;
  BELL_MELODY.forEach((f, i) => {
    const at = t0 + Math.floor(i / 2) * .95 + (i % 2) * .45; // 每组叮咚间隔 .45，组间 .5
    [[1, .20], [2, .07], [3, .025]].forEach(([mult, vol]) => { // 基频+泛音=电子铃余音
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sine'; o.frequency.value = f * mult;
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(vol, at + .015);
      g.gain.exponentialRampToValueAtTime(.0001, at + 1.1);
      o.connect(g).connect(audioCtx.destination);
      o.start(at); o.stop(at + 1.15);
    });
  });
  clearTimeout(bellVoiceTimer);
  if (BELL_VOICE[kind]) // 旋律约 3.8 秒，响完再播报
    bellVoiceTimer = setTimeout(() => speakBell(BELL_VOICE[kind]), 3900);
}
function updateBellBtn() { $('btn-bell').textContent = bellMuted ? '🔕' : '🔔'; }
$('btn-bell').onclick = () => {
  bellMuted = !bellMuted;
  localStorage.setItem('campus_bell_muted', bellMuted ? '1' : '0');
  updateBellBtn();
  toast(bellMuted ? '铃声已静音' : '铃声已开启');
  if (bellMuted) { clearTimeout(bellVoiceTimer); try { speechSynthesis.cancel(); } catch (e) {} }
  else { ensureAudio(); ringBell('class'); } // 开启时试听上课铃
};
updateBellBtn();
let lastScheduleUiAt = 0;
function updateScheduleUI(now) {
  if (now - lastScheduleUiAt < 1000) return;
  lastScheduleUiAt = now;
  const min = shanghaiMin();
  const p = currentPeriod(min);
  const hh = String(Math.floor(min / 60)).padStart(2, '0');
  const mm = String(Math.floor(min % 60)).padStart(2, '0');
  $('schedule').textContent = '🔔 ' + hh + ':' + mm + ' · ' + p.name;
  const dzEl = $('dongzhi');
  if (dzEl) {
    const dz = isDongzhi();
    dzEl.textContent = dz ? '🥟 今天冬至 · 食堂饺子免费吃！' : '';
    dzEl.classList.toggle('hidden', !dz);
    if (dz && entered && !window.__dongzhiToasted) {
      window.__dongzhiToasted = true;
      toast('🥟 冬至快乐！今天食堂免费吃饺子，快去食堂！');
    }
  }
  if (curPeriodName && p.name !== curPeriodName && entered) {
    // 进课堂=上课铃+播报，离课堂=下课铃+播报，其余时段只响旋律
    ringBell(p.inClass && !curInClass ? 'class' : (!p.inClass && curInClass ? 'break' : null));
    toast('🔔 ' + p.name + '时间到');
  }
  curPeriodName = p.name; curInClass = p.inClass;
  window.__inClass = p.inClass;
}

/* 节日活动：当天彩旗横幅 + 留言墙主题 */
const CNY = { 2025: '01-29', 2026: '02-17', 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03' };
function shanghaiDate() {
  const d = new Date(serverNow() + 8 * 3600 * 1000);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, day: d.getUTCDate() };
}
function currentFestival() {
  const { y, m, day } = shanghaiDate();
  if (m === 1 && day === 1) return { name: '元旦快乐', icon: '🎉', banner: '🎉 元旦快乐 · 新年新气象 🎉' };
  if (m === 9 && day === 10) return { name: '教师节快乐', icon: '💐', banner: '💐 教师节快乐 · 感恩老师 💐' };
  if (m === 10 && day >= 1 && day <= 7) return { name: '国庆快乐', icon: '🇨🇳', banner: '🇨🇳 国庆快乐 · 祖国万岁 🇨🇳' };
  if (isDongzhi()) return { name: '冬至快乐', icon: '🥟', banner: '🥟 冬至快乐 · 食堂饺子免费 🥟' };
  const cny = CNY[y];
  if (cny) {
    const [cm, cd] = cny.split('-').map(Number);
    const diff = (Date.UTC(y, m - 1, day) - Date.UTC(y, cm - 1, cd)) / 86400000;
    if (diff >= -1 && diff <= 6) return { name: '春节快乐', icon: '🧧', banner: '🧧 春节快乐 · 恭喜发财 🧧' };
  }
  return null;
}
function drawFestival(g) {
  const fest = currentFestival();
  if (!fest) return;
  const P = v => Math.round(v * M.SCALE);
  const colors = ['#e74c3c', '#f39c12', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6'];
  // 彩旗串：大门—主楼中轴大道两侧 + 主楼前广场横拉
  const strings = [
    [P(1100) - 300, P(2820), P(1100) + 300, P(2820)],
    [P(1100) - 420, P(2560), P(1100) + 420, P(2560)],
    [P(1100) - 520, P(2280), P(1100) + 520, P(2280)]
  ];
  strings.forEach(([x1, y1, x2, y2], si) => {
    g.strokeStyle = 'rgba(60,40,20,.7)'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(x1, y1);
    g.quadraticCurveTo((x1 + x2) / 2, y1 + 70, x2, y2); g.stroke();
    const n = 18;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * (x1 + x2) / 2 + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (y1 + 70) + t * t * y2;
      g.fillStyle = colors[(i + si * 2) % colors.length];
      g.beginPath(); g.moveTo(x - 13, y); g.lineTo(x + 13, y); g.lineTo(x, y + 30);
      g.closePath(); g.fill();
    }
  });
  // 横幅：主楼前
  const bx = P(1100), by = P(2280) - 86;
  g.fillStyle = '#c0392b';
  roundRect(g, bx - 430, by - 34, 860, 68, 12); g.fill();
  g.strokeStyle = '#f1c40f'; g.lineWidth = 4; roundRect(g, bx - 430, by - 34, 860, 68, 12); g.stroke();
  g.fillStyle = '#fff8e1'; g.font = 'bold 40px "PingFang SC","Microsoft YaHei",sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(fest.banner, bx, by + 2);
}

/* ---------- 网红拍照打卡点 + 怀旧胶片拍照 ----------
   8 处地面相机标记（大门/留言墙/红字石墙/主楼前/雕像/高考牌/操场升旗台/
   篮球场），走近出现「📸 打卡拍照」，镜头自动构图后出片：老照片滤镜、
   胶片边框（齿孔）、怀旧文案、届别与日期、谢承1抖音署名，保存发抖音/
   朋友圈。进度按姓名+届别存本机 localStorage，集齐 8 处有提示。 */
let photoDone = new Set(), photoProgressKey = '', lastPhotoSpotUiAt = 0;
function ensurePhotoProgress() {
  const key = 'campus-photo-spots:' + (me.name || 'guest') + '|' + (me.cohort || '');
  if (key === photoProgressKey) return;
  photoProgressKey = key;
  try {
    const arr = JSON.parse(localStorage.getItem(key) || '[]');
    photoDone = new Set((Array.isArray(arr) ? arr : [])
      .filter(id => M.PHOTO_SPOTS.some(sp => sp.id === id)));
  } catch (e) { photoDone = new Set(); }
  updatePhotoProgress();
}
function savePhotoProgress() {
  try { localStorage.setItem(photoProgressKey, JSON.stringify([...photoDone])); } catch (e) {}
}
function updatePhotoProgress() {
  const el = $('photo-progress');
  if (!el) return;
  el.textContent = photoDone.size >= M.PHOTO_SPOTS.length
    ? '📸 拍照打卡集齐 ' + M.PHOTO_SPOTS.length + '/' + M.PHOTO_SPOTS.length + '，青春不散场！'
    : '📸 拍照打卡 ' + photoDone.size + '/' + M.PHOTO_SPOTS.length;
}
function nearestPhotoSpot() {
  if (!entered || me.scene !== 'outdoor') return null;
  let best = null, bestD = 1e9;
  M.PHOTO_SPOTS.forEach(sp => {
    const d = Math.hypot(me.x - sp.x, me.y - sp.y);
    if (d <= sp.radius && d < bestD) { best = sp; bestD = d; }
  });
  return best;
}
function updatePhotoSpotUI(now) {
  if (now - lastPhotoSpotUiAt < 200) return;
  lastPhotoSpotUiAt = now;
  ensurePhotoProgress();
  const sp = photoCompose ? null : nearestPhotoSpot();
  const btn = $('btn-photo-spot');
  btn.classList.toggle('hidden', !sp);
  if (sp) btn.textContent = '📸 打卡拍照 · ' + sp.label +
    (photoDone.has(sp.id) ? ' ✓' : '') +
    '（' + photoDone.size + '/' + M.PHOTO_SPOTS.length + '）';
}
$('btn-photo-spot').onclick = () => {
  const sp = nearestPhotoSpot();
  if (!sp || photoCompose) return;
  photoCompose = { spot: sp, captureAt: performance.now() + 320 };
  $('btn-photo-spot').classList.add('hidden');
  toast('📸 正在构图，站好别动…');
};
/* 青春纪念墙：专属怀念打卡场景——老照片墙（拍立得照片格）+ 毕业季布置
   （彩旗/气球/花束/毕业帽）+ 中央怀旧相框，站红毯上拍照就是回忆杀 */
function drawMemorialWall(g, now) {
  const mw = M.MEMORIAL_WALL, cx = mw.cx, baseY = mw.baseY;
  const x = mw.x, top = baseY - 238, w = mw.w;
  g.save();
  // 红毯（向南铺到拍照站位）
  g.fillStyle = 'rgba(0,0,0,.18)';
  g.beginPath(); g.ellipse(cx, baseY + 66, 150, 58, 0, 0, 7); g.fill();
  const carpet = g.createLinearGradient(0, baseY, 0, baseY + 132);
  carpet.addColorStop(0, '#c0392b'); carpet.addColorStop(1, '#96281b');
  g.fillStyle = carpet;
  g.beginPath();
  g.moveTo(cx - 86, baseY); g.lineTo(cx + 86, baseY);
  g.lineTo(cx + 118, baseY + 132); g.lineTo(cx - 118, baseY + 132);
  g.closePath(); g.fill();
  g.strokeStyle = '#e8b93c'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(cx - 78, baseY + 6); g.lineTo(cx - 108, baseY + 126);
  g.moveTo(cx + 78, baseY + 6); g.lineTo(cx + 108, baseY + 126); g.stroke();
  // 背景墙：奶油墙面 + 砖纹 + 木框
  g.fillStyle = 'rgba(0,0,0,.22)';
  roundRect(g, x + 6, top + 8, w, 238, 14); g.fill();
  const wallGr = g.createLinearGradient(0, top, 0, baseY);
  wallGr.addColorStop(0, '#fdf0d2'); wallGr.addColorStop(1, '#f3dcae');
  g.fillStyle = wallGr; roundRect(g, x, top, w, 238, 14); g.fill();
  g.strokeStyle = 'rgba(180,130,80,.20)'; g.lineWidth = 2;
  for (let yy = top + 30; yy < baseY - 8; yy += 30) {
    g.beginPath(); g.moveTo(x + 10, yy); g.lineTo(x + w - 10, yy); g.stroke();
  }
  g.strokeStyle = '#8a5a34'; g.lineWidth = 7;
  roundRect(g, x + 3, top + 3, w - 6, 232, 12); g.stroke();
  // 标题牌
  g.fillStyle = '#7a2436';
  roundRect(g, cx - 132, top + 14, 264, 52, 12); g.fill();
  g.strokeStyle = '#e8b93c'; g.lineWidth = 3;
  roundRect(g, cx - 132, top + 14, 264, 52, 12); g.stroke();
  g.fillStyle = '#fdf3d8'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 35px "KaiTi","STKaiti","PingFang SC",serif';
  g.fillText('青春纪念墙', cx, top + 36);
  g.font = '700 15px "PingFang SC","Microsoft YaHei",sans-serif';
  g.fillStyle = '#f2c894';
  g.fillText('时 光 打 卡 点 · 毕 业 季', cx, top + 58);
  // 老照片拍立得格（左右各 4 张，微倾，画面是校园小景 + 手写字）
  const photos = [
    { t:'大门', c:'#b03a2a', sky:'#f7d9a0' }, { t:'操场', c:'#2e7d4f', sky:'#cfe8c8' },
    { t:'教室', c:'#35649c', sky:'#f3e6cf' }, { t:'食堂', c:'#e67e22', sky:'#fdebd0' },
    { t:'那年夏天', c:'#1aa6b8', sky:'#d8f0ee' }, { t:'晚自习', c:'#5a4a8a', sky:'#d9d4ee' },
    { t:'篮球场', c:'#d96a35', sky:'#f7e3c8' }, { t:'毕业啦', c:'#b03a5b', sky:'#fbdce6' }
  ];
  photos.forEach((ph, i) => {
    const side = i < 4 ? -1 : 1, row = i % 4;
    const px2 = cx + side * (128 + (row % 2) * 62);
    const py2 = top + 96 + Math.floor(row / 2) * 74 + (row % 2) * 8;
    g.save(); g.translate(px2, py2); g.rotate((i % 2 ? 1 : -1) * .045);
    g.fillStyle = 'rgba(0,0,0,.20)'; roundRect(g, -29, -25, 62, 70, 4); g.fill();
    g.fillStyle = '#fffaf0'; roundRect(g, -32, -28, 62, 70, 4); g.fill();
    g.fillStyle = ph.sky; g.fillRect(-26, -22, 50, 40);
    g.fillStyle = ph.c;
    g.fillRect(-26, 8, 50, 10);                       // 地面/跑道
    g.fillRect(-14, -12, 28, 20);                     // 建筑剪影
    g.beginPath(); g.moveTo(-18, -12); g.lineTo(0, -21); g.lineTo(18, -12);
    g.closePath(); g.fill();                          // 屋顶
    g.fillStyle = '#fff3c8';
    g.fillRect(-9, -7, 6, 7); g.fillRect(3, -7, 6, 7); // 窗光
    g.fillStyle = '#6b4a2f';
    g.font = '700 13px "KaiTi","STKaiti",serif';
    g.fillText(ph.t, -1, 31);
    g.restore();
  });
  // 中央怀旧相框（金边拱门，人站框前入镜）
  g.strokeStyle = '#c9962e'; g.lineWidth = 9;
  g.beginPath();
  g.moveTo(cx - 62, baseY - 6); g.lineTo(cx - 62, top + 112);
  g.quadraticCurveTo(cx, top + 58, cx + 62, top + 112);
  g.lineTo(cx + 62, baseY - 6); g.stroke();
  g.strokeStyle = '#fdf3d8'; g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(cx - 54, baseY - 6); g.lineTo(cx - 54, top + 114);
  g.quadraticCurveTo(cx, top + 66, cx + 54, top + 114);
  g.lineTo(cx + 54, baseY - 6); g.stroke();
  // 相框顶毕业帽
  g.save(); g.translate(cx, top + 76); g.rotate(-.08);
  g.fillStyle = '#26303a';
  g.beginPath(); g.moveTo(-30, 0); g.lineTo(0, -13); g.lineTo(30, 0); g.lineTo(0, 13);
  g.closePath(); g.fill();
  g.fillRect(-14, 4, 28, 11);
  g.strokeStyle = '#e8b93c'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(24, 2); g.quadraticCurveTo(32, 14, 30, 26); g.stroke();
  g.fillStyle = '#e8b93c'; g.beginPath(); g.arc(30, 29, 4.4, 0, 7); g.fill();
  g.restore();
  g.fillStyle = '#8a3b22';
  g.font = '900 21px "KaiTi","STKaiti",serif';
  g.fillText('青春不散场', cx, baseY - 34);
  g.font = '700 14px "PingFang SC","Microsoft YaHei",sans-serif';
  g.fillStyle = '#a06844';
  g.fillText('站这里拍一张', cx, baseY - 13);
  // 顶部彩旗串 + 小灯（毕业季布置）
  const flagCols = ['#e0342c', '#f2b705', '#2e7d4f', '#35649c', '#e88ca0'];
  g.strokeStyle = 'rgba(90,60,30,.65)'; g.lineWidth = 2.4;
  g.beginPath(); g.moveTo(x + 8, top + 4);
  g.quadraticCurveTo(cx, top + 34, x + w - 8, top + 4); g.stroke();
  for (let i = 0; i < 13; i++) {
    const t = i / 12, fx = x + 14 + t * (w - 28);
    const fy = top + 6 + Math.sin(t * Math.PI) * 20;
    g.fillStyle = flagCols[i % flagCols.length];
    g.beginPath(); g.moveTo(fx - 11, fy); g.lineTo(fx + 11, fy); g.lineTo(fx, fy + 21);
    g.closePath(); g.fill();
    if (curDark > .25) { // 夜里串灯发光
      g.fillStyle = 'rgba(255,214,120,' + (.55 + .35 * Math.sin(now / 300 + i)) + ')';
      g.beginPath(); g.arc(fx, fy + 24, 4.6, 0, 7); g.fill();
    }
  }
  // 两侧气球束 + 花盆
  [-1, 1].forEach(sd => {
    const bx = cx + sd * (w / 2 + 26), by = baseY - 118 + Math.sin(now / 700 + sd) * 4;
    g.strokeStyle = 'rgba(90,60,30,.6)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(bx, by + 46);
    g.quadraticCurveTo(bx - sd * 8, baseY - 46, bx - sd * 4, baseY - 12); g.stroke();
    [['#e0342c', -17, 8], ['#f2b705', 15, 2], ['#e88ca0', 0, -24]].forEach(b => {
      g.fillStyle = b[0];
      g.beginPath(); g.ellipse(bx + b[1], by + b[2], 19, 24, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.5)';
      g.beginPath(); g.ellipse(bx + b[1] - 6, by + b[2] - 8, 5, 8, -.5, 0, 7); g.fill();
    });
    // 花盆
    g.fillStyle = '#a85a34';
    g.beginPath(); g.moveTo(bx - 20, baseY - 26); g.lineTo(bx + 20, baseY - 26);
    g.lineTo(bx + 14, baseY); g.lineTo(bx - 14, baseY); g.closePath(); g.fill();
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2;
      g.fillStyle = i % 2 ? '#e88ca0' : '#f2b705';
      g.beginPath(); g.arc(bx + Math.cos(a) * 15, baseY - 34 + Math.sin(a) * 7, 6.4, 0, 7); g.fill();
    }
    g.fillStyle = '#3f7d4a';
    g.beginPath(); g.ellipse(bx, baseY - 29, 19, 8, 0, 0, 7); g.fill();
  });
  // 墙基
  g.fillStyle = '#8a5a34'; g.fillRect(x - 6, baseY - 8, w + 12, 10);
  g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x - 6, baseY - 8, w + 12, 3);
  g.restore();
}
/* 地面标记：呼吸光圈 + 相机图标 + 地点小牌，拍过变金色对勾 */
function drawPhotoSpots(g, now) {
  if (photoCompose) return; // 构图成片里不出现标记
  ensurePhotoProgress();
  const pulse = .5 + .5 * Math.sin(now / 420);
  M.PHOTO_SPOTS.forEach(sp => {
    const done = photoDone.has(sp.id);
    const col = done ? '#f2b705' : '#ff5f8f';
    g.save();
    g.fillStyle = done ? 'rgba(242,183,5,.16)' : 'rgba(255,95,143,.16)';
    g.beginPath(); g.ellipse(sp.x, sp.y, 46 + pulse * 7, 19 + pulse * 3, 0, 0, 7); g.fill();
    g.strokeStyle = col; g.lineWidth = 3; g.setLineDash([9, 7]);
    g.beginPath(); g.ellipse(sp.x, sp.y, 42, 17, 0, 0, 7); g.stroke();
    g.setLineDash([]);
    // 相机图标
    g.fillStyle = 'rgba(20,16,12,.72)';
    roundRect(g, sp.x - 17, sp.y - 13, 34, 24, 5); g.fill();
    g.fillRect(sp.x - 8, sp.y - 18, 13, 6);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(sp.x, sp.y - 1, 7.5, 0, 7); g.fill();
    g.fillStyle = col; g.beginPath(); g.arc(sp.x, sp.y - 1, 4.6, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(sp.x + 11, sp.y - 8, 2.2, 0, 7); g.fill();
    if (done) {
      g.strokeStyle = '#fff'; g.lineWidth = 3.4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(sp.x + 18, sp.y - 16);
      g.lineTo(sp.x + 24, sp.y - 9); g.lineTo(sp.x + 34, sp.y - 22); g.stroke();
      g.lineCap = 'butt';
    }
    // 地点小牌
    g.font = 'bold 17px "PingFang SC","Microsoft YaHei",sans-serif';
    const tw = g.measureText(sp.label).width + 24;
    g.fillStyle = 'rgba(24,16,14,.78)';
    roundRect(g, sp.x - tw / 2, sp.y + 24, tw, 27, 13); g.fill();
    g.strokeStyle = col; g.lineWidth = 1.8;
    roundRect(g, sp.x - tw / 2, sp.y + 24, tw, 27, 13); g.stroke();
    g.fillStyle = '#fff3e0'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(sp.label, sp.x, sp.y + 38);
    g.restore();
  });
}

/* 拍照模式：当前画面 + 水印 + 地点时间，下载/长按保存 */
function photoLocation() {
  if (me.scene !== 'outdoor') {
    const ent = M.entranceById(me.scene);
    return ent ? ent.label + '室内' : '室内';
  }
  let best = '校园里', bestD = 1e9;
  M.PHOTO_SPOTS.forEach(sp => {
    const d = Math.hypot(me.x - sp.x, me.y - sp.y);
    if (d < bestD) { bestD = d; best = sp.label; }
  });
  M.CHECKINS.forEach(c => {
    const d = Math.hypot(me.x - c.x, me.y - c.y);
    if (d < bestD) { bestD = d; best = c.label; }
  });
  M.BUILDINGS.forEach(b => {
    if (!b.label) return;
    const d = Math.hypot(me.x - (b.x + b.w / 2), me.y - (b.y + b.h / 2));
    if (d < bestD) { bestD = d; best = b.label + '旁'; }
  });
  M.PHONE_WALLS.forEach(w => {
    const d = Math.hypot(me.x - w.cx, me.y - w.cy);
    if (d < bestD) { bestD = d; best = '校园电话墙旁'; }
  });
  { const d = Math.hypot(me.x - M.GAOKAO_SIGN.cx, me.y - M.GAOKAO_SIGN.baseY);
    if (d < bestD) { bestD = d; best = '高考倒计时牌旁'; } }
  { const d = Math.hypot(me.x - M.FRUIT_STALLS.cx, me.y - M.FRUIT_STALLS.cy);
    if (d < bestD) { bestD = d; best = '水果窗口旁'; } }
  { const d = Math.hypot(me.x - M.TRACK_FLAG.cx, me.y - M.TRACK_FLAG.baseY);
    if (d < bestD) { bestD = d; best = '操场升旗台旁'; } }
  return best;
}
/* 怀旧胶片成片：3:4 竖版（发抖音/朋友圈），老照片滤镜 + 胶片齿孔边框 +
   怀旧文案贴纸 + 校名/地点/日期/届别/谢承1抖音署名 */
function capturePhoto(spot) {
  ensurePhotoProgress();
  const label = spot ? spot.label : photoLocation();
  const slogan = spot ? spot.slogan : '青春不散场';
  const out = document.createElement('canvas');
  out.width = 1080; out.height = 1440;
  const g = out.getContext('2d');
  // 胶片底
  g.fillStyle = '#17110c'; g.fillRect(0, 0, out.width, out.height);
  const ix = 76, iy = 58, iw = out.width - ix * 2, ih = 1088;
  // 中心裁剪当前画面到照片区比例
  const targetRatio = iw / ih;
  let sw = canvas.width, sh = canvas.height, sx = 0, sy = 0;
  if (sw / sh > targetRatio) { sw = sh * targetRatio; sx = (canvas.width - sw) / 2; }
  else { sh = sw / targetRatio; sy = (canvas.height - sh) / 2; }
  g.save();
  g.beginPath(); g.rect(ix, iy, iw, ih); g.clip();
  try { g.filter = 'sepia(.42) saturate(.78) contrast(1.06) brightness(1.04)'; } catch (e) {}
  g.drawImage(canvas, sx, sy, sw, sh, ix, iy, iw, ih);
  try { g.filter = 'none'; } catch (e) {}
  // 暖黄老照片罩 + 漏光 + 暗角
  const warm = g.createLinearGradient(0, iy, 0, iy + ih);
  warm.addColorStop(0, 'rgba(255,190,90,.20)');
  warm.addColorStop(.55, 'rgba(190,120,50,.08)');
  warm.addColorStop(1, 'rgba(90,45,20,.24)');
  g.fillStyle = warm; g.fillRect(ix, iy, iw, ih);
  const leak = g.createRadialGradient(ix + iw * .92, iy + 40, 10, ix + iw * .92, iy + 40, 520);
  leak.addColorStop(0, 'rgba(255,170,80,.42)'); leak.addColorStop(1, 'rgba(255,170,80,0)');
  g.fillStyle = leak; g.fillRect(ix, iy, iw, ih);
  const vig = g.createRadialGradient(out.width / 2, iy + ih / 2, ih * .32,
                                     out.width / 2, iy + ih / 2, ih * .78);
  vig.addColorStop(0, 'rgba(40,20,8,0)'); vig.addColorStop(1, 'rgba(40,20,8,.46)');
  g.fillStyle = vig; g.fillRect(ix, iy, iw, ih);
  // 胶片颗粒 + 划痕（确定性伪随机，每次成片略不同也无妨）
  let seed = (Date.now() % 2147483647) || 7;
  const rnd = () => (seed = seed * 1103515245 + 12345 & 0x7fffffff) / 0x7fffffff;
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = rnd() < .5 ? 'rgba(255,240,210,.10)' : 'rgba(30,18,8,.12)';
    g.fillRect(ix + rnd() * iw, iy + rnd() * ih, 1.8, 1.8);
  }
  g.strokeStyle = 'rgba(255,244,214,.16)'; g.lineWidth = 1.4;
  for (let i = 0; i < 7; i++) {
    const lx = ix + rnd() * iw;
    g.beginPath(); g.moveTo(lx, iy + rnd() * 180);
    g.lineTo(lx + (rnd() - .5) * 14, iy + ih - rnd() * 180); g.stroke();
  }
  g.restore();
  // 胶片齿孔（左右两列）
  g.fillStyle = '#f3e7cf';
  for (let y = 34; y < out.height - 50; y += 74) {
    roundRect(g, 22, y, 34, 46, 8); g.fill();
    roundRect(g, out.width - 56, y, 34, 46, 8); g.fill();
  }
  g.strokeStyle = 'rgba(243,231,207,.85)'; g.lineWidth = 3;
  g.strokeRect(ix, iy, iw, ih);
  const { y, m, day } = shanghaiDate();
  const min = shanghaiMin();
  const dateStr = y + '年' + m + '月' + day + '日';
  const timeStr = String(Math.floor(min / 60)).padStart(2, '0') + ':' +
                  String(Math.floor(min % 60)).padStart(2, '0');
  const cohortStr = me.cohort ? me.cohort + '届' : '那年夏天';
  // 老相机日期戳（右下，橙色等宽字）
  g.save();
  g.translate(ix + iw - 26, iy + ih - 34); g.rotate(-.018);
  g.fillStyle = 'rgba(255,138,42,.92)';
  g.font = 'bold 40px "Courier New",monospace';
  g.textAlign = 'right'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(120,40,0,.55)'; g.shadowBlur = 5;
  g.fillText("'" + String(y).slice(2) + ' ' + String(m).padStart(2, '0') + ' ' +
             String(day).padStart(2, '0'), 0, 0);
  g.restore();
  // 怀旧文案贴纸（右上斜贴）
  g.save();
  g.translate(ix + iw - 168, iy + 66); g.rotate(.055);
  g.font = '900 43px "KaiTi","STKaiti","PingFang SC",serif';
  const stw = g.measureText(slogan).width + 52;
  g.fillStyle = 'rgba(0,0,0,.28)'; roundRect(g, -stw / 2 + 4, -34 + 5, stw, 68, 14); g.fill();
  g.fillStyle = '#fdf3d8'; roundRect(g, -stw / 2, -34, stw, 68, 14); g.fill();
  g.strokeStyle = spot ? spot.color : '#c0392b'; g.lineWidth = 3.4;
  roundRect(g, -stw / 2, -34, stw, 68, 14); g.stroke();
  g.fillStyle = '#8a3b22'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(slogan, 0, 3);
  g.restore();
  // 校徽小贴纸（左上）
  if (emblemReady) {
    g.save();
    g.beginPath(); g.arc(ix + 62, iy + 62, 46, 0, 7); g.clip();
    g.drawImage(emblemImg, ix + 16, iy + 16, 92, 92);
    g.restore();
    g.strokeStyle = '#fdf3d8'; g.lineWidth = 4;
    g.beginPath(); g.arc(ix + 62, iy + 62, 46, 0, 7); g.stroke();
  }
  // 底部胶片字幕区
  const by = iy + ih;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#fdf3d8';
  g.font = '900 58px "KaiTi","STKaiti","PingFang SC",serif';
  g.fillText('深州长江中学', out.width / 2, by + 66);
  g.font = '700 36px "PingFang SC","Microsoft YaHei",sans-serif';
  g.fillStyle = '#f2c894';
  g.fillText('📍 ' + label + ' · ' + slogan, out.width / 2, by + 126);
  g.font = '30px "PingFang SC","Microsoft YaHei",sans-serif';
  g.fillStyle = 'rgba(253,243,216,.86)';
  g.fillText((me.name ? me.name + ' · ' : '') + cohortStr + ' · ' + dateStr + ' ' + timeStr,
             out.width / 2, by + 176);
  g.font = '700 29px "PingFang SC","Microsoft YaHei",sans-serif';
  g.fillStyle = '#e8b93c';
  g.fillText('谢承1 · 抖音 Xcheng1312', out.width / 2, by + 224);
  // 快门闪光
  const flash = $('photo-flash');
  flash.classList.remove('hidden'); flash.classList.add('on');
  setTimeout(() => { flash.classList.remove('on');
    setTimeout(() => flash.classList.add('hidden'), 240); }, 60);
  // 记进度
  let firstTime = false;
  if (spot && !photoDone.has(spot.id)) {
    photoDone.add(spot.id); firstTime = true;
    savePhotoProgress(); updatePhotoProgress();
  }
  const url = out.toDataURL('image/png');
  $('photo-img').src = url;
  const dl = $('photo-download');
  dl.href = url;
  dl.download = 'shen-zhou-' + (spot ? spot.id : 'campus') + '-' +
    y + String(m).padStart(2, '0') + String(day).padStart(2, '0') + '.png';
  $('photo-modal').classList.remove('hidden');
  if (spot) toast(firstTime
    ? '📸 「' + label + '」打卡成功（' + photoDone.size + '/' + M.PHOTO_SPOTS.length + '）' +
      (photoDone.size >= M.PHOTO_SPOTS.length ? '，集齐啦！' : '')
    : '📸 又拍了一张「' + label + '」');
}
$('btn-photo').onclick = () => capturePhoto(null);
$('photo-close').onclick = () => $('photo-modal').classList.add('hidden');
$('photo-modal').addEventListener('click', e => {
  if (e.target === $('photo-modal')) $('photo-modal').classList.add('hidden');
});

/* ---------- 校园墙式电话 ----------
   三处电话（西南/东南教学楼旁竖贴墙电话墙，五台竖着一列 +
   栅栏厕所西侧小电话亭，只显示一台）各 5 台黄色墙式电话机，
   每台独立占用，墙面干净。 */
let myPhone = null, phoneWallCur = null;
let dialed = '', callState = 'idle', callWho = '', callLines = [], callIdx = 0;
let callTimers = [];
const FAMILY_CALLS = [
  { who: '妈妈', lines: ['喂，是宝贝吗？在学校吃得好吗？',
    '天冷了记得加衣服，别感冒了', '钱还够花吗？不够妈给你打',
    '学习别太累，身体最重要', '周末回家吗？妈给你包饺子',
    '好好吃饭，听见没？妈先挂了啊'] },
  { who: '爸爸', lines: ['喂，儿子/闺女，最近怎么样？',
    '在学校听老师的话，别惹事', '生活费够不够？不够跟爸说',
    '多运动运动，别老坐着', '考试别紧张，正常发挥就行',
    '行了，爸不耽误你了，挂了啊'] },
  { who: '奶奶', lines: ['喂——是我的大孙子吗？',
    '奶奶给你织了件毛衣，周末回来试试', '在学校吃饱没？别饿着',
    '天凉了多穿点，奶奶惦记你', '好好学习，奶奶给你做好吃的',
    '哎，好，好，奶奶挂了啊'] }
];
function nearestPhoneWall() {
  if (!entered || me.scene !== 'outdoor') return null;
  return M.PHONE_WALLS.find(w => M.nearPhoneWall(w, me.x, me.y)) || null;
}
let lastPhoneUiAt = 0;
function updatePhoneUI(now) {
  if (now - lastPhoneUiAt < 150) return;
  lastPhoneUiAt = now;
  const w = nearestPhoneWall();
  const show = !!w && !myActivity();
  $('btn-phone').classList.toggle('hidden', !show);
  if (show) {
    const free = w.phones.filter(ph => !phoneBusy[ph.id]).length;
    $('btn-phone').textContent = free ? '☎️ 打电话' : '☎️ 电话全占线';
  }
  // 打着电话走远了自动挂断
  if (myPhone) {
    const ph = M.phoneById(myPhone);
    if (!ph || me.scene !== 'outdoor' ||
        Math.hypot(me.x - ph.cx, me.y - ph.cy) > 320) hangupPhone(true);
  }
}
function beep(freq, dur, delay) { // 按键音/提示音（WebAudio 合成）
  ensureAudio(); if (!audioCtx || bellMuted) return;
  const t0 = audioCtx.currentTime + (delay || 0);
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = 'sine'; o.frequency.value = freq;
  g.gain.setValueAtTime(.12, t0);
  g.gain.exponentialRampToValueAtTime(.0001, t0 + (dur || .12));
  o.connect(g).connect(audioCtx.destination);
  o.start(t0); o.stop(t0 + (dur || .12) + .02);
}
function ringTone() { // 电话铃声：双音齐鸣一秒
  beep(440, 1); beep(480, 1);
}
function renderPhoneSelect() {
  const box = $('phone-select');
  if (!box || !phoneWallCur) return;
  box.innerHTML = '';
  phoneWallCur.phones.forEach(ph => {
    const b = document.createElement('button');
    b.type = 'button';
    const busyBy = phoneBusy[ph.id];
    b.textContent = '☎ ' + ph.n + (busyBy && busyBy !== me.id ? ' 占线' : '');
    b.className = myPhone === ph.id ? 'on' : '';
    b.disabled = !!busyBy && busyBy !== me.id;
    b.onclick = () => { if (myPhone !== ph.id) usePhone(ph); };
    box.appendChild(b);
  });
}
function phoneDisplay(t) { $('phone-display').textContent = t; }
function resetCall() {
  callTimers.forEach(clearTimeout); callTimers = [];
  callState = 'idle'; dialed = ''; callIdx = 0;
  $('phone-talk').classList.add('hidden');
  $('phone-next').classList.add('hidden');
  $('phone-call').classList.remove('hidden');
  phoneDisplay('拿起听筒，拨个号码吧');
}
function usePhone(ph) {
  if (!wsReady()) return toast('还没连上服务器，稍等一下');
  if (phoneBusy[ph.id] && phoneBusy[ph.id] !== me.id)
    return toast('这台电话有人在打，换一台吧');
  if (myPhone && myPhone !== ph.id) send({ type: 'phone_leave' });
  myPhone = ph.id; me.phone = ph.id;
  phoneBusy[ph.id] = me.id; // 乐观占用，服务端广播对账
  resetCall();
  $('phone-title').textContent = phoneWallCur.label + ' · ' + ph.n + '号机';
  renderPhoneSelect();
  send({ type: 'phone_use', phone: ph.id });
  beep(660, .15);
}
$('btn-phone').onclick = () => {
  const w = nearestPhoneWall();
  if (!w) return;
  if (!wsReady()) return toast('还没连上服务器，稍等一下');
  const free = w.phones.filter(ph => !phoneBusy[ph.id] || phoneBusy[ph.id] === me.id);
  if (!free.length) return toast('5台电话都有人在打，稍等一下再来');
  phoneWallCur = w;
  $('phone-panel').classList.remove('hidden');
  // 选离自己最近的空电话
  free.sort((a, b) => Math.hypot(me.x - a.cx, me.y - a.cy) -
                      Math.hypot(me.x - b.cx, me.y - b.cy));
  usePhone(free[0]);
};
(function buildPhoneKeys() {
  const box = $('phone-keys');
  const FREQ = { '1':697,'2':770,'3':852,'4':697,'5':770,'6':852,
                 '7':697,'8':770,'9':852,'*':941,'0':941,'#':941 };
  '123456789*0#'.split('').forEach(k => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = k;
    b.onclick = () => {
      if (callState !== 'idle') return;
      if (dialed.length >= 11) return toast('号码太长啦');
      dialed += k;
      beep(FREQ[k] || 770, .13);
      phoneDisplay(dialed);
    };
    box.appendChild(b);
  });
})();
function showCallLine() {
  const el = $('phone-talk');
  el.innerHTML = '<span class="who">' + esc(callWho) + '：</span>' +
                 esc(callLines[callIdx] || '');
  el.classList.remove('hidden');
  $('phone-next').classList.toggle('hidden', callIdx >= callLines.length - 1);
  callTimers.forEach(clearTimeout); callTimers = [];
  if (callIdx < callLines.length - 1) // 不点下一句也会自己往下聊
    callTimers.push(setTimeout(() => { callIdx++; showCallLine(); }, 5200));
}
$('phone-call').onclick = () => {
  if (!myPhone) return;
  if (dialed.length < 3) return toast('先拨个号码吧（比如家里的）');
  callState = 'ringing';
  $('phone-call').classList.add('hidden');
  phoneDisplay('正在拨打 ' + dialed + ' …');
  ringTone();
  callTimers.push(setTimeout(ringTone, 1700));
  callTimers.push(setTimeout(ringTone, 3400));
  callTimers.push(setTimeout(() => { // 响铃几声后接通，随机家人
    if (callState !== 'ringing') return;
    const fam = FAMILY_CALLS[Math.floor(Math.random() * FAMILY_CALLS.length)];
    callWho = fam.who; callLines = fam.lines; callIdx = 0;
    callState = 'talking';
    phoneDisplay('已接通 · ' + dialed);
    beep(880, .12); beep(1174, .16, .13);
    showCallLine();
  }, 5000));
};
$('phone-next').onclick = () => {
  if (callState !== 'talking') return;
  if (callIdx < callLines.length - 1) { callIdx++; showCallLine(); }
};
function hangupPhone(notifyServer) {
  const was = myPhone;
  myPhone = null; me.phone = null;
  if (was && phoneBusy[was] === me.id) delete phoneBusy[was];
  resetCall();
  $('phone-panel').classList.add('hidden');
  if (notifyServer && was) send({ type: 'phone_leave' });
  if (was) beep(440, .14);
}
$('phone-hangup').onclick = () => { hangupPhone(true); toast('电话挂断啦'); };
$('phone-close').onclick = () => hangupPhone(true);


/* ---------- 回忆录：左右翻页，每人数据不同 ----------
   数据全取本人真实进度：姓名届别、寻宝打卡（myCheckins）、拍照打卡
   （photoDone）、留言墙上自己的留言/收到的回复与点赞、称号；
   在线时长按姓名+届别累计存本机 localStorage；专属关键词与配色由
   姓名+届别+进度哈希生成，每个人都不一样。末页生成纪念卡可保存。 */
let memoirPage = 0, memoirPages = 0, memoirCount = null;
function updateMemoirCount(n) { // 回忆录按钮旁显示「N人已创建」（服务端计数广播）
  if (typeof n !== 'number' || !(n >= 0)) return;
  memoirCount = Math.floor(n);
  const el = $('memoir-count');
  if (el) { el.textContent = memoirCount + '人已创建'; el.classList.remove('hidden'); }
}
let onlineKey = '', onlineBaseSec = 0, onlineSessionAt = 0;
function memoirHash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function ensureOnlineClock() {
  if (!entered || !me.name) return;
  const key = 'campus-online-time:' + me.name + '|' + me.cohort;
  if (key === onlineKey) return;
  saveOnlineClock();
  onlineKey = key;
  onlineBaseSec = Math.max(0, parseInt(localStorage.getItem(key) || '0', 10) || 0);
  onlineSessionAt = Date.now();
}
function onlineTotalSec() {
  ensureOnlineClock();
  return onlineBaseSec + (onlineSessionAt ? (Date.now() - onlineSessionAt) / 1000 : 0);
}
function saveOnlineClock() {
  if (!onlineKey || !onlineSessionAt) return;
  onlineBaseSec += (Date.now() - onlineSessionAt) / 1000;
  onlineSessionAt = Date.now();
  try { localStorage.setItem(onlineKey, String(Math.floor(onlineBaseSec))); } catch (e) {}
}
setInterval(() => { ensureOnlineClock(); saveOnlineClock(); }, 30000);
window.addEventListener('beforeunload', saveOnlineClock);
function fmtDuration(sec) {
  sec = Math.floor(sec);
  if (sec < 60) return sec + ' 秒';
  const m = Math.floor(sec / 60);
  if (m < 60) return m + ' 分钟';
  const h = Math.floor(m / 60);
  return h + ' 小时 ' + (m % 60) + ' 分钟';
}
const MEMOIR_KEYWORDS = ['晚自习的风', '操场上的夏天', '食堂的烟火气', '走廊里的笑声',
  '那年夏天', '青春不散场', '课间的十分钟', '宿舍夜聊', '高考倒计时', '校服的味道',
  '升旗台的清晨', '篮球场的黄昏', '留言墙的心事', '电话亭的牵挂', '红字石墙下',
  '图书馆的午后', '水果窗口的甜', '雨后的校园', '雪落操场', '同桌的你'];
const MEMOIR_QUOTES = ['有些路，只能一个人走；有些夏天，永远回不去。',
  '我们曾以为毕业遥遥无期，转眼就各奔东西。',
  '操场上的风，吹过一届又一届的青春。',
  '那时候总想快点长大，长大后总想回到那时候。',
  '校服是最丑的衣服，却是我们最想再穿一次的衣服。',
  '青春是一本太仓促的书，我们含着泪一读再读。',
  '愿你走出半生，归来仍是少年。',
  '时光不老，我们不散。'];

/* 青春问答：打开回忆录先答 5 题 + 一句心里话，答案决定专属关键词、
   配色、语录与「青春答卷」页，每个人生成的回忆录都不一样。
   答案按姓名+届别存本机，下次打开自动带出，可改了重新生成。 */
const MEMOIR_QUIZ = [
  { q: '🌅 你最怀念校园的哪个地方？', opts: [
    { t: '🏃 操场', kw: '操场', hue: 18, line: '操场上的风一吹，好像又回到了那个夏天' },
    { t: '📚 教室', kw: '教室', hue: 210, line: '教室的窗边，还留着看云发呆的午后' },
    { t: '🍚 食堂', kw: '食堂', hue: 36, line: '食堂的烟火气，是青春最香的味道' },
    { t: '🛏️ 学生宿舍', kw: '宿舍', hue: 265, line: '宿舍熄灯后的夜聊，聊到了未来' },
    { t: '🌙 宿舍上铺', kw: '宿舍', hue: 250, line: '上铺离天花板最近，离梦想也最近' },
    { t: '🧸 宿舍下铺', kw: '宿舍', hue: 285, line: '下铺是全宿舍的客厅，谁都来坐一坐' },
    { t: '🏠 老师宿舍', kw: '宿舍', hue: 200, line: '路过老师宿舍，总忍不住放轻脚步' },
    { t: '🚪 学校大门', kw: '大门', hue: 150, line: '大门进进出出，走着走着就长大了' } ] },
  { q: '⏰ 最想重温的时刻是？', opts: [
    { t: '🌇 晚自习的风', kw: '晚自习的风', line: '晚自习的风，吹过摊开的课本' },
    { t: '🔔 课间十分钟', kw: '课间的十分钟', line: '课间十分钟，笑声比铃声还响' },
    { t: '🏸 体育课的操场', kw: '体育课的操场', line: '体育课的操场，有人打羽毛球、乒乓球、篮球，笑声传得老远' },
    { t: '🎓 毕业那天', kw: '毕业那天', line: '毕业那天说好不哭，最后都笑了' },
    { t: '🌧️ 雨后一起跑回教室', kw: '雨后的奔跑', line: '雨后一起跑回教室，校服湿了也开心' } ] },
  { q: '💛 青春里最想感谢谁？', opts: [
    { t: '👭 同桌', line: '谢谢同桌，陪我熬过每一节课' },
    { t: '👩‍🏫 老师', line: '谢谢老师，把我们当自己的孩子' },
    { t: '👨‍👩‍👧 爸爸妈妈', line: '谢谢爸妈，电话那头永远有热饭' },
    { t: '🛏️ 舍友', line: '谢谢舍友，深夜里分我一半零食' },
    { t: '🌱 那个努力的自己', line: '谢谢那个努力的自己，没有放弃' } ] },
  { q: '🌸 你的青春是什么颜色？', opts: [
    { t: '🌸 粉色 · 心动', hue: 335, line: '粉色的心动，藏在课本的夹页里' },
    { t: '☀️ 金色 · 阳光', hue: 42, line: '金色的阳光，洒满每一条校道' },
    { t: '🌿 绿色 · 生长', hue: 130, line: '绿色的生长，一天比一天高' },
    { t: '🌊 蓝色 · 梦想', hue: 205, line: '蓝色的梦想，像天空一样大' },
    { t: '🍁 红色 · 热血', hue: 5, line: '红色的热血，为班级喊破了嗓子' } ] },
  { q: '✉️ 想对那时的自己说什么？', opts: [
    { t: '💪 你已经很棒了', line: '你已经很棒了，真的' },
    { t: '😄 多笑笑，别怕', line: '多笑笑，别怕，都会过去的' },
    { t: '📖 认真读书不后悔', line: '认真读书的你，不会后悔' },
    { t: '🤝 珍惜身边的人', line: '珍惜身边的人，他们很难再聚齐' },
    { t: '🌈 未来比想象中好', line: '未来比想象中还要好' } ] }
];
/* 回忆录模板：多照片拼图 / 多个宿舍模板 / 朋友模板（可写多个朋友）。
   每种模板照片位、相框样式、配字都不同；照片不够时用像素校园照补满
   （一张都没传时），传了自己的就只用自己的。 */
const MEMOIR_TEMPLATES = [
  { id: 'collage', icon: '🧩', name: '青春拼图墙', slots: 9,
    desc: '多张照片大小不一贴满一墙，像毕业拼图',
    cap: '舍不得，短短副歌；心还热着，也该告一段落',
    caps: ['那年夏天', '毕业快乐', '我们', '青春不散场', '操场上的风', '同桌的你', '笑一个', '长江中学', '后会有期'] },
  { id: 'dorm-night', icon: '🌙', name: '宿舍夜话', slots: 8,
    desc: '熄灯后的宿舍，照片挂在上下铺之间',
    cap: '熄了灯还偷偷说话，聊到未来都不困',
    caps: ['上铺的兄弟', '下铺的我', '靠窗的床', '门口的床', '夜聊到天亮', '分一半零食', '查寝啦快装睡', '晚安，舍友'] },
  { id: 'dorm-home', icon: '🛏️', name: '宿舍小窝', slots: 8,
    desc: '暖暖的宿舍小窝，晾衣绳上挂满照片',
    cap: '小小的宿舍，装下了我们整个青春',
    caps: ['我的小窝', '晾着的校服', '阳台的风', '一起吃泡面', '借我抄抄作业', '闹钟响了', '谁的袜子', '回家啦'] },
  { id: 'dorm-grad', icon: '🎓', name: '宿舍毕业季', slots: 8,
    desc: '毕业季的宿舍，照片和学士帽一起飞',
    cap: '搬空了宿舍，搬不走这几年的我们',
    caps: ['最后一晚', '行李打包好', '学士帽飞起来', '再睡一觉', '墙上的身高线', '毕业照', '各奔东西', '常联系'] },
  { id: 'friends', icon: '👭', name: '朋友们', slots: 9,
    desc: '不止一个朋友，每个人都有自己的位置',
    cap: '朋友不止一个，青春才够热闹',
    caps: ['好朋友', '死党', '同桌', '舍友', '球友', '饭搭子', '一起挨罚的', '一起笑的', '一辈子的朋友'] }
];
function memoirTemplate(id) {
  return MEMOIR_TEMPLATES.find(t => t.id === id) || MEMOIR_TEMPLATES[0];
}
/* 青春最值得珍惜的画面：写进回忆录的专属页，按答案挑一幅置顶 */
const MEMOIR_SCENES = [
  { id: 'desk', icon: '😴', title: '趴在课桌上睡觉',
    text: '上课趴在课桌上睡着，胳膊压麻了，脸上还印着校服的褶子。老师走过来，同桌赶紧用胳膊肘捅你——那一觉，睡得比任何时候都香。' },
  { id: 'dorm', icon: '🌙', title: '宿舍里偷着说话',
    text: '熄了灯，宿舍里还偷着说话。从今天的球赛聊到以后的梦想，声音压得低低的，笑声却藏不住。查寝的脚步声一来，全宿舍秒变安静。' },
  { id: 'crush', icon: '💗', title: '下课偷偷说说话',
    text: '下课和对象在学校里偷着在一起说说话，还怕被老师发现。走廊拐角、操场边、楼梯口，几分钟的聊天，能开心一整天。' },
  { id: 'play', icon: '🤣', title: '下课和朋友打闹',
    text: '下课和朋友打闹，追着跑过走廊，笑到直不起腰。那时候的快乐特别简单，有朋友在身边，什么烦恼都追不上我们。' }
];
let memoirAnswers = null; // {a:[选项下标×5], words:'心里话', tpl:'模板id', friends:'朋友名字'}
function memoirQuizKey() { return 'campus-memoir-quiz:' + me.name + '|' + me.cohort; }
function loadMemoirAnswers() {
  try {
    const v = JSON.parse(localStorage.getItem(memoirQuizKey()) || 'null');
    if (v && Array.isArray(v.a) && v.a.length === MEMOIR_QUIZ.length &&
        v.a.every((x, i) => x >= 0 && x < MEMOIR_QUIZ[i].opts.length))
      return { a: v.a, words: String(v.words || '').slice(0, 40),
        tpl: MEMOIR_TEMPLATES.some(t => t.id === v.tpl) ? v.tpl : 'collage',
        friends: String(v.friends || '').slice(0, 80) };
  } catch (e) {}
  return null;
}
function memoirAnswerOpts() {
  return memoirAnswers ? memoirAnswers.a.map((x, i) => MEMOIR_QUIZ[i].opts[x]) : null;
}

/* 回忆录照片：可一次上传多张（最多 9 张，压缩后只存本机 localStorage，
   不上传服务器，按姓名+届别分开存）；一张不传则按青春问答最怀念的
   地方生成多张像素校园照补满拼图模板。旧版单张照片自动迁移。 */
const MEMOIR_MAX_PHOTOS = 9;
let memoirPhotos = [], memoirPhotoKeyLoaded = '', refreshQuizPhoto = null;
function memoirPhotoKey() { return 'campus-memoir-photo:' + me.name + '|' + me.cohort; }
function loadMemoirPhotos() {
  const key = memoirPhotoKey();
  if (key === memoirPhotoKeyLoaded) return memoirPhotos;
  memoirPhotoKeyLoaded = key; memoirPhotos = [];
  try {
    const v = localStorage.getItem(key);
    if (!v) return memoirPhotos;
    const arr = v.startsWith('data:image/') ? [v] : JSON.parse(v); // 旧版单张迁移
    if (Array.isArray(arr))
      memoirPhotos = arr.filter(x => typeof x === 'string' &&
        /^data:image\/(jpeg|png);base64,/.test(x) && x.length <= 400000)
        .slice(0, MEMOIR_MAX_PHOTOS);
  } catch (e) {}
  return memoirPhotos;
}
function saveMemoirPhotos() {
  memoirPhotoKeyLoaded = memoirPhotoKey();
  try {
    if (memoirPhotos.length) localStorage.setItem(memoirPhotoKey(), JSON.stringify(memoirPhotos));
    else localStorage.removeItem(memoirPhotoKey());
  } catch (e) { toast('照片太多了存不下，这次先这样，少传几张下次就能存住'); }
  if (refreshQuizPhoto) refreshQuizPhoto();
  if (!$('memoir-viewport').classList.contains('hidden') && memoirPages)
    buildMemoir(memoirPage); // 停在当前页刷新拼图与纪念卡
}
async function compressMemoirImage(file) { // 多张照片压小一点，9 张也存得下
  let bmp;
  if (window.createImageBitmap) {
    try { bmp = await createImageBitmap(file); } catch (e) { bmp = null; }
  }
  if (!bmp) bmp = await new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('load')); };
    img.src = url;
  });
  let maxDim = 560, quality = 0.62, out = '';
  for (let i = 0; i < 8; i++) {
    const scale = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(bmp.width * scale));
    c.height = Math.max(1, Math.round(bmp.height * scale));
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(bmp, 0, 0, c.width, c.height);
    out = c.toDataURL('image/jpeg', quality);
    if (out.length <= 110000) break;
    if (quality > 0.38) quality -= 0.1; else maxDim = Math.round(maxDim * 0.75);
  }
  if (bmp.close) bmp.close();
  return out;
}
$('memoir-file').addEventListener('change', async e => {
  const files = [...(e.target.files || [])].filter(f => /^image\//.test(f.type));
  e.target.value = '';
  if (!files.length) return toast('只能选图片文件');
  loadMemoirPhotos();
  const room = MEMOIR_MAX_PHOTOS - memoirPhotos.length;
  if (room <= 0) return toast('已经放满 ' + MEMOIR_MAX_PHOTOS + ' 张啦，先删几张再加');
  let added = 0;
  for (const file of files.slice(0, room)) {
    try { memoirPhotos.push(await compressMemoirImage(file)); added++; } catch (err) {}
  }
  if (!added) return toast('图片处理失败，换几张试试');
  saveMemoirPhotos();
  toast('📷 放进 ' + added + ' 张照片，回忆录里有 ' + memoirPhotos.length + ' 张啦');
});
function pickMemoirPhoto() { loadMemoirPhotos(); $('memoir-file').click(); }
/* 像素校园照：240×180 低清画布 + pixelated 放大，按怀念地点换场景，
   云/窗光/花色由姓名+届别+地点种子决定，每个人生成的都不一样 */
function memoirPixelPhoto(place, hue, variant) {
  const c = document.createElement('canvas'); c.width = 240; c.height = 180;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  let s = memoirHash(me.name + '|' + me.cohort + '|' + place + '|' + (variant || 0)) || 7;
  const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const R = (x, y, w, h, col) => { g.fillStyle = col;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  for (let y = 0; y < 118; y += 6) // 天空渐变（带一点青春颜色）
    R(0, y, 240, 6, 'hsl(' + (208 - y / 118 * 58) + ',72%,' + (68 + y / 118 * 18) + '%)');
  R(0, 0, 240, 12, 'hsla(' + hue + ',85%,72%,.28)');
  R(200, 14, 20, 20, '#ffd23f'); R(196, 18, 28, 12, '#ffd23f'); // 像素太阳
  R(204, 10, 12, 28, '#ffd23f'); R(204, 18, 12, 12, '#ffe89a');
  for (let i = 0; i < 4; i++) { // 云
    const cx = rnd() * 190, cy = 8 + rnd() * 34;
    R(cx, cy + 5, 34, 8, 'rgba(255,255,255,.92)'); R(cx + 7, cy, 20, 8, 'rgba(255,255,255,.92)');
  }
  g.strokeStyle = 'rgba(40,50,70,.75)'; g.lineWidth = 1.6; // 飞鸟
  for (let i = 0; i < 3; i++) { const bx = 24 + rnd() * 120, by = 16 + rnd() * 26;
    g.beginPath(); g.moveTo(bx - 5, by); g.lineTo(bx, by - 3); g.lineTo(bx + 5, by); g.stroke(); }
  R(0, 104, 52, 22, 'rgba(120,140,165,.45)'); R(188, 98, 52, 28, 'rgba(120,140,165,.4)'); // 远楼
  R(0, 118, 240, 62, '#57a84e'); R(0, 118, 240, 7, '#6cbb5e'); R(0, 158, 240, 22, '#4c9844'); // 草地
  for (let i = 0; i < 7; i++) R(102 - i * 3, 124 + i * 8, 36 + i * 6, 8, '#e3d3ac'); // 中央小路
  const tree = (x, y, sc) => {
    R(x - 2 * sc, y - 16 * sc, 4 * sc, 16 * sc, '#6b4a2c');
    R(x - 13 * sc, y - 38 * sc, 26 * sc, 16 * sc, '#2f7d3a');
    R(x - 9 * sc, y - 46 * sc, 18 * sc, 12 * sc, '#3d9950');
    R(x - 5 * sc, y - 42 * sc, 7 * sc, 6 * sc, '#5cb85e');
  };
  const building = (x, y, w, h, roof, sign, floors, cols, warm) => {
    R(x + 3, y + 4, w, h, 'rgba(0,0,0,.18)');
    R(x, y, w, h, '#f3e6c8'); R(x, y, w, 5, '#e0cda3');
    for (let i = 0; i < 4; i++) R(x - 5 + i * 4, y - 13 + i * 3.4, w + 10 - i * 8, 4, roof); // 坡屋顶
    const ww = (w - 16) / cols, wh = (h - 26) / floors;
    for (let f = 0; f < floors; f++) for (let col = 0; col < cols; col++) {
      const wx = x + 8 + col * ww, wy = y + 18 + f * wh;
      R(wx, wy, ww - 5, wh - 6, '#fffdf5');
      R(wx + 1.5, wy + 1.5, ww - 8, wh - 9,
        rnd() < warm ? '#ffca6a' : (rnd() < .5 ? '#7fb6d9' : '#a8cfe4'));
    }
    R(x + w / 2 - 9, y + h - 24, 18, 24, '#5a3d26'); R(x + w / 2 - 1, y + h - 24, 2, 24, '#3d2a1a');
    R(x + w / 2 - 26, y + 2, 52, 15, '#a83226'); // 红底招牌
    g.fillStyle = '#fff3d6'; g.font = 'bold 11px "PingFang SC","Microsoft YaHei",sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(sign, x + w / 2, y + 10);
  };
  if (place === '操场') {
    building(6, 52, 74, 62, '#c96a3b', '长江中学', 3, 4, .25);
    R(196, 30, 3, 92, '#d8dee6'); R(199, 32, 26, 15, '#d92323'); // 升旗台国旗
    R(202, 35, 5, 5, '#ffd23f'); R(184, 118, 28, 8, '#8a8f96');
    R(0, 124, 240, 56, '#b5523c'); // 红色跑道
    for (let i = 0; i < 4; i++) R(0, 132 + i * 13, 240, 2, 'rgba(255,255,255,.85)');
    R(30, 130, 180, 34, '#4fae57'); R(30, 130, 180, 3, '#fff'); R(118, 130, 3, 34, '#fff'); // 绿茵场
    R(38, 138, 3, 20, '#fff'); R(38, 138, 26, 3, '#fff'); R(61, 138, 3, 20, '#fff'); // 球门
    tree(226, 122, .8);
  } else if (place === '教室') {
    building(42, 40, 156, 84, '#c96a3b', '教 室', 3, 6, .3);
    R(58, 104, 124, 12, '#c0392b'); // 励志横幅
    g.fillStyle = '#ffe9a8'; g.font = 'bold 9px "PingFang SC","Microsoft YaHei",sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('崇 德 笃 学 · 追 求 卓 越', 120, 110);
    tree(24, 128, 1); tree(218, 128, 1.1);
  } else if (place === '食堂') {
    building(34, 54, 172, 70, '#a83a2e', '食 堂', 2, 7, .85);
    [[70, 34], [112, 26], [154, 36]].forEach(p => { // 炊烟
      R(p[0], p[1], 14, 7, 'rgba(255,255,255,.85)'); R(p[0] + 4, p[1] - 7, 9, 7, 'rgba(255,255,255,.7)'); });
    R(196, 102, 38, 6, '#e8437a'); R(198, 108, 34, 14, '#f7ead2'); // 水果窗口
    ['#f39c3c', '#e8437a', '#7ac74f', '#9b59b6'].forEach((col, i) =>
      R(201 + i * 8, 111, 6, 6, col));
    tree(18, 128, .9);
  } else if (place === '宿舍') {
    building(66, 20, 108, 104, '#5a6b8a', '宿 舍', 5, 5, .65);
    for (let f = 0; f < 4; f++) R(72, 52 + f * 18, 96, 2, 'rgba(90,107,138,.55)'); // 阳台栏杆
    ['#e8437a', '#35c2d4', '#ffd23f', '#7ac74f'].forEach((col, i) =>
      R(82 + i * 22, 54 + (i % 2) * 36, 9, 11, col)); // 晾着的衣服
    tree(34, 130, 1.05); tree(208, 130, .95);
  } else if (place === '大门') {
    R(30, 92, 34, 34, '#f3e6c8'); R(26, 84, 42, 10, '#a83a2e'); // 保安室
    R(176, 92, 34, 34, '#f3e6c8'); R(172, 84, 42, 10, '#a83a2e');
    [58, 164].forEach(x => { // 双柱 + 挑檐
      R(x - 9, 40, 38, 7, '#e8e2d4'); R(x - 5, 32, 30, 7, '#f4efe2');
      R(x, 38, 20, 90, '#7a5a44'); R(x, 38, 6, 90, '#93755c'); R(x - 3, 124, 26, 7, '#5d4433');
      for (let i = 0; i < 9; i++) R(x + 3 + rnd() * 13, 44 + rnd() * 76, 2, 2, 'rgba(255,235,200,.5)');
    });
    if (emblemReady) { g.save(); g.beginPath(); g.arc(68, 56, 9, 0, 7); g.clip();
      g.drawImage(emblemImg, 59, 47, 18, 18); g.restore(); }
    else { g.fillStyle = '#2456a6'; g.beginPath(); g.arc(68, 56, 9, 0, 7); g.fill(); }
    g.fillStyle = '#ffd23f'; g.font = 'bold 10px "KaiTi","STKaiti",serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    '深州长江中学'.split('').forEach((ch, i) => g.fillText(ch, 174, 52 + i * 12)); // 右柱金字
    for (let x = 82; x < 162; x += 7) R(x, 88, 3, 38, '#23272e'); // 伸缩门
    R(80, 86, 84, 4, '#23272e'); R(80, 122, 84, 4, '#23272e');
    for (let i = 0; i < 6; i++) R(150 + i * 9, 116 - i * 3, 9, 5, i % 2 ? '#fff' : '#d92323'); // 道闸杆
    R(66, 14, 108, 20, '#fffaf0'); R(66, 14, 108, 3, '#c0392b');
    g.fillStyle = '#a83226'; g.font = 'bold 14px "KaiTi","STKaiti",serif';
    g.fillText('深州长江中学', 120, 25);
    tree(14, 130, .85); tree(228, 130, .85);
  } else { // 校园 / 主楼
    building(38, 36, 164, 88, '#c96a3b', '主 楼', 4, 7, .35);
    R(104, 16, 32, 22, '#e08a4c'); R(100, 12, 40, 6, '#c96a3b'); // 中央塔楼
    R(58, 58, 3, 66, '#d8dee6'); R(61, 60, 22, 13, '#d92323'); R(64, 63, 4, 4, '#ffd23f'); // 旗杆
    R(140, 104, 52, 20, '#e8e0cc'); // 红字石墙
    g.fillStyle = '#c0392b'; g.font = 'bold 10px "KaiTi","STKaiti",serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('崇德笃学', 162, 110); g.fillText('追求卓越', 170, 119);
    tree(20, 130, 1); tree(222, 130, 1.05);
  }
  // 彩旗串（青春颜色打头）
  for (let side = 0; side < 2; side++) for (let i = 0; i < 7; i++) {
    const t = i / 6, x = side ? 238 - t * 86 : 2 + t * 86, y = 4 + Math.sin(t * Math.PI) * 13;
    R(x, y, 7, 9, 'hsl(' + ((hue + i * 48) % 360) + ',78%,62%)');
  }
  for (let i = 0; i < 26; i++) // 草地小花
    R(rnd() * 236, 128 + rnd() * 46, 3, 3, 'hsl(' + ((hue + rnd() * 120) % 360) + ',85%,72%)');
  R(88, 168, 30, 5, 'rgba(0,0,0,.22)'); R(128, 168, 26, 5, 'rgba(0,0,0,.2)'); // 影子
  drawAvatar(g, 140, 172, { gender: me.gender === 'female' ? 'male' : 'female',
    hair: me.gender === 'female' ? 'm3' : 'f2', dir: 'down', walk: 2.1, scale: 1.32 }); // 同学
  drawAvatar(g, 104, 174, { gender: me.gender, hair: me.hair, dir: 'down', walk: .9, scale: 1.5 }); // 本人
  R(0, 0, 240, 3, 'rgba(90,45,20,.25)'); R(0, 177, 240, 3, 'rgba(90,45,20,.25)');
  R(0, 0, 3, 180, 'rgba(90,45,20,.25)'); R(237, 0, 3, 180, 'rgba(90,45,20,.25)');
  return c.toDataURL('image/png');
}

function showMemoirQuiz() {
  loadMemoirPhotos();
  let selTpl = 'collage';
  const saved = loadMemoirAnswers();
  if (saved) send({ type: 'memoir_created' }); // 以前创建过：补报服务端计数（按姓名+届别去重）
  const sel = saved ? saved.a.slice() : MEMOIR_QUIZ.map(() => -1);
  if (saved) selTpl = saved.tpl;
  const quiz = $('memoir-quiz');
  quiz.innerHTML =
    '<h2>🌸 青春问答</h2>' +
    '<p class="mq-sub">答完这几道题，就为你生成专属回忆录<br>每个人的答案不同，回忆录也不一样</p>' +
    MEMOIR_QUIZ.map((item, qi) =>
      '<div class="mq-q"><p>' + (qi + 1) + '. ' + escHtml(item.q) + '</p><div class="mq-opts">' +
      item.opts.map((o, oi) => '<button type="button" class="mq-opt' +
        (sel[qi] === oi ? ' on' : '') + '" data-q="' + qi + '" data-o="' + oi + '">' +
        escHtml(o.t) + '</button>').join('') + '</div></div>').join('') +
    '<div class="mq-q"><p>6. 💌 写一句心里话（可不填）</p>' +
    '<input id="mq-words" maxlength="40" placeholder="比如：长江中学，我的青春在这里">' +
    '</div>' +
    '<div class="mq-q"><p>7. 🧩 选个回忆录模板</p><div class="mq-tpls">' +
    MEMOIR_TEMPLATES.map(t => '<button type="button" class="mq-tpl' +
      (selTpl === t.id ? ' on' : '') + '" data-tpl="' + t.id + '">' +
      '<b>' + t.icon + ' ' + escHtml(t.name) + '</b><span>' + escHtml(t.desc) + '</span></button>').join('') +
    '</div></div>' +
    '<div class="mq-q"><p>8. 👭 朋友们的名字（可不填）</p>' +
    '<input id="mq-friends" maxlength="80" placeholder="多写几个，用逗号分开，比如：小明,小红,阿强">' +
    '<p class="mq-photo-tip">选「朋友们」模板时，每位朋友都有自己的照片位和名字</p></div>' +
    '<div class="mq-q"><p>9. 📷 放你的照片（可多选，最多 ' + MEMOIR_MAX_PHOTOS + ' 张）</p>' +
    '<div class="mq-photo"><div class="mq-thumbs" id="mq-thumbs"></div>' +
    '<div class="mq-photo-side"><p class="mq-photo-cap" id="mq-photo-cap"></p>' +
    '<div class="mq-photo-btns"><button id="mq-photo-btn" type="button">📷 上传照片</button>' +
    '<button id="mq-photo-del" type="button" class="mq-photo-del hidden">清空，用像素照</button></div>' +
    '<p class="mq-photo-tip">拼图模板照片越多越好看<br>一张不传就用为你生成的像素校园照<br>照片只存在你手机里，不会上传</p>' +
    '</div></div></div>' +
    '<button id="mq-go" type="button">✨ 生成我的回忆录</button>' +
    '<div class="mq-err" id="mq-err"></div>';
  $('mq-words').value = saved ? saved.words : '';
  $('mq-friends').value = saved ? saved.friends : '';
  refreshQuizPhoto = () => { // 预览：自己的照片缩略图（可删），没有就像素校园照
    const box = $('mq-thumbs'); if (!box) return;
    const place = sel[0] >= 0 ? MEMOIR_QUIZ[0].opts[sel[0]].kw : '校园';
    const hue = sel[3] >= 0 ? MEMOIR_QUIZ[3].opts[sel[3]].hue : 335;
    if (memoirPhotos.length) {
      box.innerHTML = memoirPhotos.map((src, i) =>
        '<span class="mq-thumb"><img src="' + src + '" alt="照片' + (i + 1) + '">' +
        '<button type="button" class="mq-thumb-del" data-i="' + i + '" title="删掉这张">×</button></span>').join('');
      box.querySelectorAll('.mq-thumb-del').forEach(b => {
        b.onclick = () => { memoirPhotos.splice(+b.dataset.i, 1); saveMemoirPhotos(); };
      });
    } else {
      box.innerHTML = ['操场', '宿舍', '大门'].map((pl, i) =>
        '<span class="mq-thumb"><img class="pixel" src="' +
        memoirPixelPhoto(i === 0 ? place : pl, hue, i) + '" alt="像素校园照"></span>').join('');
    }
    $('mq-photo-cap').textContent = memoirPhotos.length
      ? '📷 已放 ' + memoirPhotos.length + ' / ' + MEMOIR_MAX_PHOTOS + ' 张照片'
      : '🎮 像素校园照拼图 · ' + place + '（传了照片就换成你的）';
    $('mq-photo-btn').textContent = memoirPhotos.length ? '📷 再加几张' : '📷 上传照片（可多选）';
    $('mq-photo-del').classList.toggle('hidden', !memoirPhotos.length);
  };
  refreshQuizPhoto();
  $('mq-photo-btn').onclick = pickMemoirPhoto;
  $('mq-photo-del').onclick = () => { memoirPhotos = []; saveMemoirPhotos(); };
  quiz.querySelectorAll('.mq-tpl').forEach(btn => {
    btn.onclick = () => {
      selTpl = btn.dataset.tpl;
      quiz.querySelectorAll('.mq-tpl').forEach(b => b.classList.toggle('on', b === btn));
    };
  });
  quiz.querySelectorAll('.mq-opt').forEach(btn => {
    btn.onclick = () => {
      const qi = +btn.dataset.q;
      sel[qi] = +btn.dataset.o;
      quiz.querySelectorAll('.mq-opt[data-q="' + qi + '"]')
        .forEach(b => b.classList.toggle('on', b === btn));
      $('mq-err').textContent = '';
      if ((qi === 0 || qi === 3) && refreshQuizPhoto) refreshQuizPhoto();
    };
  });
  $('mq-go').onclick = () => {
    const miss = sel.findIndex(x => x < 0);
    if (miss >= 0) {
      $('mq-err').textContent = '第 ' + (miss + 1) + ' 题还没选哦，选完就能生成啦';
      return;
    }
    memoirAnswers = { a: sel.slice(), words: $('mq-words').value.trim().slice(0, 40),
      tpl: selTpl, friends: $('mq-friends').value.trim().slice(0, 80) };
    send({ type: 'memoir_created' }); // 服务端按姓名+届别去重计数并广播人数
    try { localStorage.setItem(memoirQuizKey(), JSON.stringify(memoirAnswers)); } catch (e) {}
    quiz.classList.add('hidden');
    $('memoir-viewport').classList.remove('hidden');
    $('memoir-nav').classList.remove('hidden');
    $('memoir-tip').classList.remove('hidden');
    buildMemoir();
  };
  $('memoir-viewport').classList.add('hidden');
  $('memoir-nav').classList.add('hidden');
  $('memoir-tip').classList.add('hidden');
  quiz.classList.remove('hidden');
  quiz.scrollTop = 0;
}
function memoirData() {
  ensurePhotoProgress();
  const mine = notes.filter(n => n.name === me.name && String(n.cohort) === String(me.cohort));
  const myReplies = notes.reduce((s, n) => s + (n.replies || [])
    .filter(r => r.name === me.name && String(r.cohort) === String(me.cohort)).length, 0);
  const likesGot = mine.reduce((s, n) => s + (n.likes || 0), 0);
  const repliesGot = mine.reduce((s, n) => s + (n.replies || []).length, 0);
  const opts = memoirAnswerOpts();
  const seed = memoirHash(me.name + '|' + me.cohort + '|' + myCheckins.size + '|' +
    photoDone.size + '|' + mine.length + '|' +
    (memoirAnswers ? memoirAnswers.a.join(',') + '|' + memoirAnswers.words : ''));
  const title = me.title || (photoDone.size >= M.PHOTO_SPOTS.length ? '拍照打卡达人'
    : mine.length >= 5 ? '留言墙常客' : myCheckins.size >= 3 ? '校园探索者' : '长江学子');
  const hue = opts ? (opts[0].hue + opts[3].hue) / 2 : seed % 360;
  const place = opts ? opts[0].kw : '校园';
  loadMemoirPhotos();
  const tpl = memoirTemplate(memoirAnswers ? memoirAnswers.tpl : 'collage');
  const friends = (memoirAnswers ? memoirAnswers.friends : '')
    .split(/[,，、\s]+/).map(x => x.trim()).filter(Boolean).slice(0, 9);
  const pixelPlaces = [place, '操场', '宿舍', '教室', '食堂', '大门', '校园', '宿舍', '操场'];
  const photos = memoirPhotos.length
    ? memoirPhotos.map(src => ({ src, mine: true }))
    : pixelPlaces.slice(0, tpl.slots).map((pl, i) =>
        ({ src: memoirPixelPhoto(pl, hue, i), mine: false, place: pl }));
  // 青春画面：按答案挑最珍惜的一幅置顶（感谢舍友→宿舍夜话，同桌→趴桌睡…）
  const scenePick = opts ? [ 'play', 'desk', 'crush', 'dorm', 'play' ][memoirAnswers.a[2]] : null;
  const scenes = MEMOIR_SCENES.slice().sort((a, b) =>
    (b.id === scenePick) - (a.id === scenePick));
  return { mine, myReplies, likesGot, repliesGot, title, opts, hue, place,
    tpl, friends, photos, scenes, scenePick,
    photo: photos[0].src, photoIsMine: photos[0].mine,
    words: memoirAnswers ? memoirAnswers.words : '',
    keyword: opts ? opts[0].kw + ' · ' + opts[1].kw
      : MEMOIR_KEYWORDS[seed % MEMOIR_KEYWORDS.length],
    quote: opts ? opts[0].line + '；' + opts[3].line + '。'
      : MEMOIR_QUOTES[(seed >> 5) % MEMOIR_QUOTES.length],
    onlineSec: onlineTotalSec(),
    latest: mine.length ? mine[mine.length - 1] : null };
}
const escHtml = s => String(s == null ? '' : s)
  .replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function memoirPageBg(hue, i) {
  const h = (hue + i * 38) % 360;
  return 'background:linear-gradient(165deg,hsl(' + h + ',72%,90%),hsl(' + ((h + 42) % 360) +
    ',68%,80%));color:hsl(' + h + ',45%,26%)';
}
/* 拼图模板渲染：照片大小不一、彩色相框、胶带、倾斜，像毕业拼图；
   宿舍模板是上下铺/晾衣绳式相框，朋友模板每张标朋友名字。 */
function memoirCollageHtml(d) {
  const frames = ['#fffaf0', '#ffd23f', '#7fd4e8', '#ffb3c8', '#b8e6a0', '#d9c2f0', '#ff9d76', '#fffaf0', '#f6e3b4'];
  const items = d.photos.slice(0, d.tpl.slots).map((ph, i) => {
    let cap;
    if (d.tpl.id === 'friends')
      cap = d.friends.length ? d.friends[i % d.friends.length]
        : d.tpl.caps[i % d.tpl.caps.length];
    else cap = d.tpl.caps[i % d.tpl.caps.length];
    if (!ph.mine && d.tpl.id === 'collage') cap = '🎮 ' + ph.place;
    const rot = ((memoirHash(me.name + d.tpl.id + i) % 7) - 3) * 1.1;
    return '<figure class="mc-item' + (i === 0 ? ' mc-big' : '') +
      '" style="--frame:' + frames[i % frames.length] + ';transform:rotate(' + rot + 'deg)">' +
      '<img class="' + (ph.mine ? '' : 'pixel') + '" src="' + ph.src + '" alt="回忆录照片' + (i + 1) + '">' +
      '<figcaption>' + escHtml(cap) + '</figcaption></figure>';
  }).join('');
  return '<div class="memoir-collage tpl-' + d.tpl.id + ' n-' + Math.min(d.photos.length, d.tpl.slots) + '">' +
    '<div class="mc-head">' + d.tpl.icon + ' ' + escHtml(d.tpl.name) +
    (me.cohort ? ' <span>CLASS OF ' + escHtml(me.cohort) + '</span>' : '') + '</div>' +
    '<div class="mc-grid">' + items + '</div>' +
    '<p class="mc-cap">“' + escHtml(d.tpl.cap) + '”</p></div>';
}
function buildMemoir(keepPage) {
  const d = memoirData();
  const { y, m, day } = shanghaiDate();
  const dateStr = y + '年' + m + '月' + day + '日';
  const checkList = M.CHECKINS.map(c => '<div class="memoir-item"><span>📍 ' + escHtml(c.label) +
    '</span>' + (myCheckins.has(c.id) ? '<span class="done">✓ 已打卡</span>'
      : '<span class="todo">还没去</span>') + '</div>').join('');
  const photoList = M.PHOTO_SPOTS.map(sp => '<div class="memoir-item"><span>📸 ' + escHtml(sp.label) +
    '</span>' + (photoDone.has(sp.id) ? '<span class="done">✓ 拍过啦</span>'
      : '<span class="todo">还没拍</span>') + '</div>').join('');
  const pages = [
    '<div class="memoir-page" style="' + memoirPageBg(d.hue, 0) + '">' +
      '<p class="mp-sub">深州长江中学 · 像素校园</p>' +
      '<img class="memoir-emblem" src="emblem.jpg" alt="校徽" onerror="this.remove()">' +
      '<h2>' + escHtml(me.name) + ' 的回忆录</h2>' +
      '<p class="mp-sub">' + (me.cohort ? escHtml(me.cohort) + '届 · ' : '') + '🏆 ' + escHtml(d.title) + '</p>' +
      memoirCollageHtml(d) +
      '<div class="memoir-photo-btns"><button id="memoir-photo-btn" type="button">' +
        (d.photos[0].mine ? '📷 再加几张照片' : '📷 上传我的照片（可多选）') + '</button>' +
        (d.photos[0].mine ? '<button id="memoir-photo-del" type="button">清空，用像素照</button>' : '') +
      '</div>' +
      '<p class="mp-sub">' + (d.photos[0].mine
        ? '已放 ' + d.photos.length + ' 张自己的照片 · 照片只存在你手机里'
        : '还没传照片，先用像素校园照拼图 · 传多张更好看') + '</p>' +
      '<div class="memoir-keyword">「' + escHtml(d.keyword) + '」</div>' +
      '<p class="mp-sub">这是根据你的青春问答生成的专属关键词</p>' +
      '<p class="memoir-quote">' + escHtml(d.quote) + '</p>' +
      '<p class="mp-sub" style="margin-top:16px">' + dateStr + ' · 向左滑，翻开回忆 ›</p>' +
      '<button id="memoir-redo" type="button">↩ 重新答题，换一本回忆录</button></div>',
    '<div class="memoir-page" style="' + memoirPageBg(d.hue, 1) + '">' +
      '<h2>🎞️ 青春最值得珍惜的画面</h2>' +
      '<p class="mp-sub">这些小事，才是青春真正的样子</p>' +
      d.scenes.map(sc => '<div class="memoir-scene' +
        (sc.id === d.scenePick ? ' featured' : '') + '">' +
        '<div class="ms-icon">' + sc.icon + '</div><div class="ms-body">' +
        '<b>' + escHtml(sc.title) + (sc.id === d.scenePick ? ' <span class="ms-badge">你最珍惜</span>' : '') + '</b>' +
        '<p>' + escHtml(sc.text) + '</p></div></div>').join('') +
      '</div>',
    '<div class="memoir-page" style="' + memoirPageBg(d.hue, 1) + '">' +
      '<h2>🌸 我的青春答卷</h2>' +
      '<p class="mp-sub">这些答案，拼成了你的青春</p>' +
      (d.opts ? MEMOIR_QUIZ.map((item, i) =>
        '<div class="memoir-qa"><b>' + escHtml(item.q) + '</b>' +
        escHtml(d.opts[i].t) + ' —— ' + escHtml(d.opts[i].line) + '。</div>').join('')
        : '<p class="memoir-quote">还没有答题记录。</p>') +
      (d.words ? '<div class="memoir-words">💌「' + escHtml(d.words) + '」</div>' : '') +
      '</div>',
    '<div class="memoir-page" style="' + memoirPageBg(d.hue, 2) + '">' +
      '<h2>📍 我的校园足迹</h2>' +
      '<div class="memoir-big">' + myCheckins.size + ' / ' + M.CHECKINS.length + '</div>' +
      '<p class="mp-sub">' + (myCheckins.size >= M.CHECKINS.length
        ? '六个地方都走遍啦，称号「校园打卡达人」是你的！'
        : '还差 ' + (M.CHECKINS.length - myCheckins.size) + ' 个地方，集齐解锁称号') + '</p>' +
      '<div class="memoir-bar"><i style="width:' +
        Math.round(myCheckins.size / M.CHECKINS.length * 100) + '%;background:hsl(' + d.hue + ',65%,48%)"></i></div>' +
      '<div class="memoir-list">' + checkList + '</div></div>',
    '<div class="memoir-page" style="' + memoirPageBg(d.hue, 3) + '">' +
      '<h2>📸 拍照打卡</h2>' +
      '<div class="memoir-big">' + photoDone.size + ' / ' + M.PHOTO_SPOTS.length + '</div>' +
      '<p class="mp-sub">' + (photoDone.size >= M.PHOTO_SPOTS.length
        ? '九处怀念打卡点全拍完，回忆杀拉满！'
        : '去粉色相机标记处拍一张，存下你的回忆') + '</p>' +
      '<div class="memoir-bar"><i style="width:' +
        Math.round(photoDone.size / M.PHOTO_SPOTS.length * 100) + '%;background:hsl(' + ((d.hue + 76) % 360) + ',65%,48%)"></i></div>' +
      '<div class="memoir-list">' + photoList + '</div></div>',
    '<div class="memoir-page" style="' + memoirPageBg(d.hue, 4) + '">' +
      '<h2>💌 留言墙上的我</h2>' +
      '<div class="memoir-stats">' +
        '<div class="memoir-stat"><b>' + d.mine.length + '</b><span>我贴的留言</span></div>' +
        '<div class="memoir-stat"><b>' + d.myReplies + '</b><span>我的回复</span></div>' +
        '<div class="memoir-stat"><b>' + d.likesGot + '</b><span>收到的点赞</span></div>' +
        '<div class="memoir-stat"><b>' + d.repliesGot + '</b><span>收到的回复</span></div>' +
      '</div>' +
      (d.latest
        ? '<div class="memoir-note">我最近贴的一条：<br>「' + escHtml(d.latest.text || '（一张图片）') + '」</div>'
        : '<p class="memoir-quote">留言墙上还没有你的话，<br>去大门边贴第一条吧。</p>') +
      '</div>',
    '<div class="memoir-page" style="' + memoirPageBg(d.hue, 5) + '">' +
      '<h2>⏳ 时光统计</h2>' +
      '<div class="memoir-stats">' +
        '<div class="memoir-stat"><b style="font-size:19px;padding-top:4px">' + fmtDuration(d.onlineSec) + '</b><span>累计在校园里</span></div>' +
        '<div class="memoir-stat"><b style="font-size:19px;padding-top:4px">🏆 ' + escHtml(d.title) + '</b><span>我的称号</span></div>' +
      '</div>' +
      '<img id="memoir-card-img" alt="专属纪念卡">' +
      '<a id="memoir-card-dl" download="shen-zhou-memoir.png">⬇️ 保存纪念卡</a>' +
      '<p class="mp-sub" style="margin-top:10px">保存后可发抖音 / 朋友圈，手机上也可以长按图片保存</p></div>'
  ];
  $('memoir-track').innerHTML = pages.join('');
  memoirPages = pages.length;
  memoirPage = Math.max(0, Math.min(pages.length - 1, keepPage || 0));
  $('memoir-dots').innerHTML = pages.map((_, i) =>
    '<i' + (i === memoirPage ? ' class="on"' : '') + '></i>').join('');
  updateMemoirNav();
  const redo = $('memoir-redo');
  if (redo) redo.onclick = showMemoirQuiz;
  $('memoir-photo-btn').onclick = pickMemoirPhoto;
  const mpd = $('memoir-photo-del');
  if (mpd) mpd.onclick = () => { memoirPhotos = []; saveMemoirPhotos(); };
  drawMemoirCard(d, dateStr);
}
function updateMemoirNav() {
  $('memoir-track').style.transform = 'translateX(-' + memoirPage * 100 + '%)';
  $('memoir-prev').disabled = memoirPage <= 0;
  $('memoir-next').disabled = memoirPage >= memoirPages - 1;
  [...$('memoir-dots').children].forEach((el, i) =>
    el.classList.toggle('on', i === memoirPage));
}
function memoirGo(delta) {
  const next = Math.max(0, Math.min(memoirPages - 1, memoirPage + delta));
  if (next !== memoirPage) { memoirPage = next; updateMemoirNav(); }
}
$('btn-memoir').onclick = () => {
  if (!entered) return;
  showMemoirQuiz(); // 先青春问答，再按答案生成回忆录
  $('memoir-panel').classList.remove('hidden');
};
$('memoir-close').onclick = () => $('memoir-panel').classList.add('hidden');
$('memoir-panel').addEventListener('click', e => {
  if (e.target === $('memoir-panel')) $('memoir-panel').classList.add('hidden');
});
$('memoir-prev').onclick = () => memoirGo(-1);
$('memoir-next').onclick = () => memoirGo(1);
(function () { // 左右滑动翻页（触摸 + 鼠标拖动），不做上下翻页
  const vp = $('memoir-viewport');
  let startX = null, startY = null;
  vp.addEventListener('pointerdown', e => { startX = e.clientX; startY = e.clientY; });
  vp.addEventListener('pointerup', e => {
    if (startX === null) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    startX = startY = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) memoirGo(dx < 0 ? 1 : -1);
  });
  vp.addEventListener('pointercancel', () => { startX = startY = null; });
})();
/* 专属纪念卡：1080×1440 竖版，带回忆录照片（自己的照片或像素校园照），
   配色/关键词/数据每人不同，可保存分享 */
function drawMemoirCard(d, dateStr) {
  Promise.all(d.photos.slice(0, d.tpl.slots).map(ph => new Promise(res => {
    const img = new Image();
    img.onload = () => res({ img, mine: ph.mine });
    img.onerror = () => res(null);
    img.src = ph.src;
  }))).then(list => paintMemoirCard(d, dateStr, list.filter(Boolean)));
}
function paintMemoirCard(d, dateStr, photoImgs) {
  const out = document.createElement('canvas');
  out.width = 1080; out.height = 1440;
  const g = out.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, 1440);
  bg.addColorStop(0, 'hsl(' + d.hue + ',72%,88%)');
  bg.addColorStop(1, 'hsl(' + ((d.hue + 60) % 360) + ',68%,72%)');
  g.fillStyle = bg; g.fillRect(0, 0, 1080, 1440);
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 6;
  roundRect(g, 44, 44, 992, 1352, 36); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'hsl(' + d.hue + ',45%,26%)';
  g.font = '700 38px "PingFang SC","Microsoft YaHei",sans-serif';
  g.fillText('深州长江中学 · 像素校园', 540, 104);
  // 多照片拼图（模板）：大小不一的彩色相框贴满，像毕业拼图
  g.font = '900 40px "KaiTi","STKaiti","PingFang SC",serif';
  g.fillStyle = 'hsl(' + d.hue + ',50%,26%)';
  g.fillText(d.tpl.icon + ' ' + d.tpl.name + (me.cohort ? ' · CLASS OF ' + me.cohort : ''), 540, 158);
  const frames = ['#fffaf0', '#ffd23f', '#7fd4e8', '#ffb3c8', '#b8e6a0', '#d9c2f0', '#ff9d76', '#fffaf0', '#f6e3b4'];
  const n = Math.max(1, photoImgs.length);
  const cols = n === 1 ? 1 : n <= 4 ? 2 : 3;
  const rows = Math.ceil(n / cols);
  const areaX = 120, areaY = 196, areaW = 840, areaH = 356;
  const cw = areaW / cols, ch = areaH / rows;
  photoImgs.forEach((ph, i) => {
    const cx = areaX + (i % cols) * cw + cw / 2;
    const cy = areaY + Math.floor(i / cols) * ch + ch / 2;
    const w = cw - 18, h = ch - 14;
    g.save(); g.translate(cx, cy);
    g.rotate(((memoirHash(me.name + d.tpl.id + i) % 7) - 3) * 0.012);
    g.fillStyle = 'rgba(60,35,10,.28)'; roundRect(g, -w / 2 + 5, -h / 2 + 7, w, h, 10); g.fill();
    g.fillStyle = frames[i % frames.length]; roundRect(g, -w / 2, -h / 2, w, h, 10); g.fill();
    const iw = w - 18, ih = h - 40, ix = -iw / 2, iy = -h / 2 + 9;
    let sw = ph.img.width, sh = ph.img.height, sx = 0, sy = 0;
    if (sw / sh > iw / ih) { sw = sh * iw / ih; sx = (ph.img.width - sw) / 2; }
    else { sh = sw * ih / iw; sy = (ph.img.height - sh) / 2; }
    g.save(); g.beginPath(); g.rect(ix, iy, iw, ih); g.clip();
    g.imageSmoothingEnabled = ph.mine;
    g.drawImage(ph.img, sx, sy, sw, sh, ix, iy, iw, ih);
    g.restore();
    g.fillStyle = '#7a3b22';
    g.font = '700 ' + Math.max(20, Math.min(30, cw / 9)) + 'px "KaiTi","STKaiti","PingFang SC",serif';
    const cap = d.tpl.id === 'friends' && d.friends.length
      ? d.friends[i % d.friends.length] : d.tpl.caps[i % d.tpl.caps.length];
    g.fillText(cap, 0, h / 2 - 15);
    g.restore();
  });
  g.font = 'italic 700 32px "KaiTi","STKaiti",serif';
  g.fillStyle = 'hsl(' + d.hue + ',45%,28%)';
  g.fillText('“' + d.tpl.cap + '”', 540, 592);
  if (emblemReady) { // 校徽小圆章压在照片右下角
    g.save();
    g.beginPath(); g.arc(952, 112, 46, 0, 7); g.clip();
    g.drawImage(emblemImg, 906, 66, 92, 92);
    g.restore();
    g.strokeStyle = '#fff'; g.lineWidth = 6;
    g.beginPath(); g.arc(952, 112, 46, 0, 7); g.stroke();
  }
  g.fillStyle = 'hsl(' + d.hue + ',50%,22%)';
  g.font = '900 76px "KaiTi","STKaiti","PingFang SC",serif';
  g.fillText(me.name + ' 的回忆录', 540, 644);
  g.font = '700 40px "PingFang SC","Microsoft YaHei",sans-serif';
  g.fillText((me.cohort ? me.cohort + '届 · ' : '') + '🏆 ' + d.title, 540, 718);
  g.save();
  g.translate(540, 812); g.rotate(-.03);
  g.font = '900 54px "KaiTi","STKaiti","PingFang SC",serif';
  const kw = g.measureText('「' + d.keyword + '」').width + 90;
  g.fillStyle = 'rgba(255,255,255,.88)';
  roundRect(g, -kw / 2, -52, kw, 104, 52); g.fill();
  g.strokeStyle = 'hsl(' + d.hue + ',60%,42%)'; g.lineWidth = 4;
  g.setLineDash([12, 9]); roundRect(g, -kw / 2, -52, kw, 104, 52); g.stroke();
  g.setLineDash([]);
  g.fillStyle = 'hsl(' + d.hue + ',55%,30%)';
  g.fillText('「' + d.keyword + '」', 0, 4);
  g.restore();
  g.font = '600 38px "PingFang SC","Microsoft YaHei",sans-serif';
  g.fillStyle = 'hsl(' + d.hue + ',42%,28%)';
  const lines = [
    '📍 校园打卡 ' + myCheckins.size + ' / ' + M.CHECKINS.length,
    '📸 拍照打卡 ' + photoDone.size + ' / ' + M.PHOTO_SPOTS.length,
    '💌 留言 ' + d.mine.length + ' 条 · 收到点赞 ' + d.likesGot,
    '⏳ 在校园里 ' + fmtDuration(d.onlineSec)
  ];
  lines.forEach((t, i) => g.fillText(t, 540, 914 + i * 70));
  if (d.opts) {
    g.font = '700 34px "PingFang SC","Microsoft YaHei",sans-serif';
    g.fillText(d.opts.map(o => o.t.replace(/^\S+\s/, '')).join(' · '), 540, 1194);
  }
  g.font = 'italic 600 35px "KaiTi","STKaiti",serif';
  const cardQuote = d.words ? '💌「' + d.words + '」'
    : (d.opts ? d.opts[4].line + '。' : d.quote);
  g.fillText(cardQuote.length > 26 ? cardQuote.slice(0, 26) + '…' : cardQuote, 540, 1250);
  g.font = '32px "PingFang SC","Microsoft YaHei",sans-serif';
  g.fillStyle = 'rgba(60,45,30,.75)';
  g.fillText(dateStr + (memoirCount ? ' · 已有 ' + memoirCount + ' 人创建回忆录' : ''), 540, 1306);
  g.font = '600 23px "PingFang SC","Microsoft YaHei",sans-serif';
  g.fillStyle = 'rgba(168,123,18,.78)';
  g.fillText('像素校园作者谢承1 · 抖音 Xcheng1312', 540, 1362);
  const url = out.toDataURL('image/png');
  const img = $('memoir-card-img'), dl = $('memoir-card-dl');
  if (img) img.src = url;
  if (dl) dl.href = url;
}
