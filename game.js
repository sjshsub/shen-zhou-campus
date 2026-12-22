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
  // 腿：藏青长裤 + 白边 + 白鞋（走路摆动）
  const sw = o.walk ? Math.sin(o.walk) * 3 : 0;
  R(-7 + sw * .4, -14, 6, 12, '#232c4a'); R(1 - sw * .4, -14, 6, 12, '#232c4a');
  R(-7 + sw * .4, -14, 1.6, 12, '#f4f4f4'); R(5.4 - sw * .4, -14, 1.6, 12, '#f4f4f4');
  R(-8 + sw * .4, -2.5, 8, 2.5, '#ffffff'); R(0 - sw * .4, -2.5, 8, 2.5, '#ffffff');
  // 躯干：白 Polo + 青蓝横条，外套白藏青拼色（两侧+袖）
  R(-8, -30, 16, 17, '#ffffff');
  R(-8, -25, 16, 4.5, '#1aa6b8');                       // 青蓝横条
  R(-8, -30, 4.5, 17, '#f7f7f7'); R(3.5, -30, 4.5, 17, '#232c4a'); // 外套拼色
  R(-11.5, -29, 3.5, 13, '#232c4a'); R(8, -29, 3.5, 13, '#f7f7f7'); // 袖
  R(-11.5, -17, 3.5, 3, '#f2c79b'); R(8, -17, 3.5, 3, '#f2c79b');   // 手
  // 头
  R(-6.5, -43, 13, 13, '#f6cf9f');
  if (o.dir !== 'up') { R(-3.6, -36.5, 2, 2.6, '#26303a'); R(1.8, -36.5, 2, 2.6, '#26303a'); }
  // 发型
  const hc = '#26221f', hb = '#4a3220';
  switch (o.hair) {
    case 'm1': R(-7, -45, 14, 6, hc); R(-7, -40, 2.4, 5, hc); R(4.6, -40, 2.4, 5, hc); break;
    case 'm2': R(-6.8, -44.4, 13.6, 4, hc); break;
    case 'm3': R(-7, -45, 14, 6.5, hb); R(-7, -45, 9, 3, '#5d4028'); R(4.6, -40, 2.4, 5, hb); break;
    case 'm4': R(-7, -44, 14, 5, hc); [-7,-3,1,5].forEach(px => R(px, -47, 2.6, 3.4, hc)); break;
    case 'f1': R(-7, -45, 14, 7, hc); R(-10.5, -40, 3.4, 15, hc); R(7.1, -40, 3.4, 15, hc);
               R(-10.5, -27, 3.4, 2.4, '#c0392b'); R(7.1, -27, 3.4, 2.4, '#c0392b'); break;
    case 'f2': R(-7, -45, 14, 7, hc); R(5.5, -40, 4, 19, hc); R(5.5, -23, 4, 2.4, '#1aa6b8'); break;
    case 'f3': R(-7, -45, 14, 7, hb); for (let i = 0; i < 4; i++) R(-10.6 + (i % 2) * 1.4, -39 + i * 4.4, 3.6, 4.4, hb);
               for (let i = 0; i < 4; i++) R(7 + (i % 2) * 1.4, -39 + i * 4.4, 3.6, 4.4, hb); break;
    case 'f4': R(-7, -45, 14, 8, hc); R(-9.8, -40, 3.2, 24, hc); R(6.6, -40, 3.2, 24, hc); break;
    default: R(-7, -45, 14, 6, hc);
  }
  g.restore();
}
buildHairs();

/* ---------- 玩家与世界状态 ---------- */
const me = { id: null, secret: sessionStorage.getItem('campus_secret') || '',
  name: '', cohort: '', gender: 'male', hair: 'm1',
  x: M.SPAWN.x, y: M.SPAWN.y, dir: 'down', walk: 0, moving: false };
const others = new Map(); // id -> {.., tx, ty 目标位置用于插值}
let notes = [], onlineCount = 0, entered = false;
const SPEED = 205; // px/s，适中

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
  for (let i = 0; i < 260 && trees.length < 90; i++) {
    const x = 90 + rnd() * (M.WORLD.w - 180), y = 90 + rnd() * (M.WORLD.h - 180);
    const inTrack = ((x - M.TRACK.cx) / (M.TRACK.rx + 40)) ** 2 + ((y - M.TRACK.cy) / (M.TRACK.ry + 40)) ** 2 < 1;
    const onRoad = Math.abs(x - 1100) < 110 || Math.abs(y - 1115) < 55;
    const st = M.STATUE;
    const nearStatue = Math.abs(x - st.cx) < 120 && y > st.baseY - 210 && y < st.baseY + 50;
    if (inTrack || onRoad || nearStatue || M.hits(x, y, 26)) continue;
    trees.push({ x, y, s: .8 + rnd() * .7 });
  }
})();
function label(g, text, x, y, vertical) {
  g.save(); g.font = 'bold 25px "PingFang SC","Microsoft YaHei",sans-serif';
  const w = g.measureText(text).width + 22;
  g.fillStyle = 'rgba(12,22,38,.78)';
  if (vertical) { g.translate(x, y); g.rotate(Math.PI / 2); x = 0; y = 0; }
  roundRect(g, x - w / 2, y - 19, w, 38, 9); g.fill();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, x, y + 1); g.restore();
}
function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r); g.closePath();
}
function drawBuilding(g, b) {
  if (b.special === 'main') return drawMain(g, b);
  if (b.special === 'stone') return drawStone(g, b);
  if (b.special === 'flagstage') return drawFlagStage(g, b);
  if (b.special === 'wall') return drawWall(g, b);
  const fh = Math.min(b.h * .52, 26 + b.floors * 17); // 立面高（窗排数=层数）
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(b.x + 7, b.y + 9, b.w, b.h);
  g.fillStyle = b.roof; g.fillRect(b.x, b.y, b.w, b.h - fh + 8);
  g.fillStyle = 'rgba(255,255,255,.13)';
  for (let x = b.x + 26; x < b.x + b.w - 8; x += 52) g.fillRect(x, b.y + 4, 3, b.h - fh);
  g.fillStyle = b.facade; g.fillRect(b.x, b.y + b.h - fh, b.w, fh);
  // 窗户：floors 排
  g.fillStyle = '#33506e';
  const cols = Math.max(2, Math.floor(b.w / 62));
  for (let r = 0; r < b.floors; r++)
    for (let c = 0; c < cols; c++) {
      const wx = b.x + (c + .5) * b.w / cols - 11;
      const wy = b.y + b.h - fh + 7 + r * (fh - 12) / Math.max(1, b.floors);
      g.fillRect(wx, wy, 22, Math.min(15, (fh - 14) / b.floors));
    }
  // 门
  g.fillStyle = '#5a3d28'; g.fillRect(b.x + b.w / 2 - 17, b.y + b.h - 34, 34, 34);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(b.x + b.w / 2 - 24, b.y + b.h - 40, 48, 7);
  if (b.labels) b.labels.forEach(L => label(g, L.text, b.x + b.w * L.fx, b.y + 34));
  else if (b.label) label(g, b.label, b.x + b.w / 2, b.y + b.h / 2, b.vertical);
}
function drawMain(g, b) {
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(b.x + 8, b.y + 10, b.w, b.h);
  g.fillStyle = '#c65a2e'; g.fillRect(b.x, b.y, b.w, 34);               // 橙红屋檐
  g.fillStyle = b.facade; g.fillRect(b.x, b.y + 34, b.w, b.h - 34);     // 米白两翼
  g.fillStyle = '#e8732a';                                               // 橙色塔楼（中央+两端）
  g.fillRect(b.x + b.w / 2 - 85, b.y + 20, 170, b.h - 20);
  g.fillRect(b.x, b.y + 20, 74, b.h - 20); g.fillRect(b.x + b.w - 74, b.y + 20, 74, b.h - 20);
  g.fillStyle = '#33506e';                                               // 4层窗
  for (let r = 0; r < 4; r++) for (let c = 0; c < 13; c++) {
    const wx = b.x + 26 + c * (b.w - 52) / 12 - 13;
    g.fillRect(wx, b.y + 52 + r * 46, 26, 30);
    g.fillStyle = 'rgba(140,190,150,.75)'; g.fillRect(wx + 2, b.y + 54 + r * 46, 10, 26); // 绿窗帘
    g.fillStyle = '#33506e';
  }
  g.fillStyle = '#c0271b'; g.font = 'bold 37px "PingFang SC","Microsoft YaHei",sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('学会做人 学会求知', b.x + b.w * .245, b.y + 128);
  g.fillText('学会做事 学会共处', b.x + b.w * .755, b.y + 128);
  label(g, '主楼', b.x + b.w / 2, b.y + 30);
  // 楼前宣传栏 + 绿篱
  for (let i = 0; i < 6; i++) {
    const px = b.x + 40 + i * (b.w - 80) / 5;
    g.fillStyle = '#e8e2cc'; g.fillRect(px - 52, b.y + b.h + 8, 104, 34);
    g.strokeStyle = '#7a7a72'; g.lineWidth = 3; g.strokeRect(px - 52, b.y + b.h + 8, 104, 34);
  }
  g.fillStyle = '#2f6b33'; g.fillRect(b.x, b.y + b.h + 46, b.w, 14);
}
function drawStone(g, b) {
  g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(b.x + 6, b.y + 8, b.w, b.h);
  g.fillStyle = '#e9e6da'; g.fillRect(b.x, b.y, b.w, b.h);
  g.strokeStyle = 'rgba(150,150,140,.55)'; g.lineWidth = 2;              // 大理石纹
  for (let i = 0; i < 9; i++) {
    g.beginPath(); g.moveTo(b.x + (i * 67) % b.w, b.y + 4);
    g.bezierCurveTo(b.x + (i * 97) % b.w, b.y + b.h * .4, b.x + (i * 53) % b.w, b.y + b.h * .6,
                    b.x + (i * 83) % b.w, b.y + b.h - 4); g.stroke();
  }
  g.fillStyle = '#c0271b'; g.font = 'bold 40px "KaiTi","STKaiti",serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('崇 德 笃 学', b.x + b.w * .42, b.y + 24);
  g.fillText('追 求 卓 越', b.x + b.w * .60, b.y + 58);
}
function drawFlagStage(g, b) {
  g.fillStyle = '#4c4238'; g.fillRect(b.x, b.y, b.w, b.h);               // 深色台基
  g.fillStyle = '#aebfc6';                                               // 浅蓝灰栏杆
  g.fillRect(b.x - 26, b.y + 16, 26, b.h - 16); g.fillRect(b.x + b.w, b.y + 16, 26, b.h - 16);
  g.fillStyle = '#6b5d4c';
  for (let i = 0; i < 3; i++) g.fillRect(b.x + b.w / 2 - 34, b.y + b.h - 12 - i * 11, 68, 9); // 台阶
  const px = b.x + b.w / 2;
  g.fillStyle = '#d7dde2'; g.fillRect(px - 3, b.y - 218, 6, 240);        // 银色旗杆
  g.fillStyle = '#d9261c';                                               // 红旗
  g.beginPath(); g.moveTo(px + 3, b.y - 218);
  g.quadraticCurveTo(px + 40, b.y - 210, px + 66, b.y - 216);
  g.quadraticCurveTo(px + 40, b.y - 198, px + 3, b.y - 190); g.closePath(); g.fill();
}
function drawWall(g, b) {
  g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(b.x + 5, b.y + 7, b.w, b.h);
  g.fillStyle = '#8a5a3b'; g.fillRect(b.x, b.y, b.w, b.h);
  g.fillStyle = '#a06a44'; g.fillRect(b.x, b.y, b.w, 12);
  const cols = ['#fff7d6', '#ffe3ec', '#dff3ff', '#e6ffd9'];
  notes.slice(-14).forEach((n, i) => {                                   // 墙上便签（最近14条）
    g.fillStyle = cols[i % 4];
    g.fillRect(b.x + 12 + (i % 7) * 27, b.y + 18 + Math.floor(i / 7) * 24, 22, 19);
  });
  label(g, '留言墙', b.x + b.w / 2, b.y - 16);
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
function drawGate(g) {
  const gx = 1100, gy = 2956;
  g.fillStyle = '#5b5f66'; g.fillRect(56, gy - 6, M.WORLD.w - 112, 12);  // 南围墙线
  g.fillStyle = '#e8dcc0'; g.fillRect(gx - 26, gy - 96, 52, 104);        // 米黄石柱
  g.fillStyle = '#cbbd97'; g.fillRect(gx - 26, gy - 96, 52, 10);
  g.fillStyle = '#4a3b28'; g.font = 'bold 21px "KaiTi","STKaiti",serif';
  g.textAlign = 'center';
  '深州长江中学'.split('').forEach((ch, i) => g.fillText(ch, gx, gy - 72 + i * 24));
  g.fillStyle = '#d9d4c8';                                               // 弧形悬挑顶盖
  g.beginPath(); g.moveTo(gx - 150, gy - 96);
  g.quadraticCurveTo(gx, gy - 158, gx + 150, gy - 96);
  g.quadraticCurveTo(gx, gy - 122, gx - 150, gy - 96); g.closePath(); g.fill();
  g.fillStyle = '#8f8a7c';
  for (let i = -5; i <= 5; i++) { g.beginPath(); g.arc(gx + i * 27, gy - 104 - (25 - Math.abs(i) * 4), 3.4, 0, 7); g.fill(); }
}
function drawGround(g, cam) {
  const x0 = Math.max(0, cam.x - 60), y0 = Math.max(0, cam.y - 60);
  const x1 = Math.min(M.WORLD.w, cam.x + VW / cam.zoom + 60);
  const y1 = Math.min(M.WORLD.h, cam.y + VH / cam.zoom + 60);
  g.fillStyle = '#69a854'; g.fillRect(0, 0, M.WORLD.w, M.WORLD.h);
  g.fillStyle = '#62a04e';
  const T = 92;
  for (let tx = Math.floor(x0 / T); tx * T < x1; tx++)
    for (let ty = Math.floor(y0 / T); ty * T < y1; ty++)
      if ((tx + ty) % 2 === 0) g.fillRect(tx * T, ty * T, T, T);
  // 道路与广场
  g.fillStyle = '#ddd3b8';
  g.fillRect(1016, 1060, 168, 1900);          // 中轴大道（南区到分隔带）
  g.fillRect(56, 1078, M.WORLD.w - 112, 74);  // 东西向分隔带道路
  g.fillRect(56, 1820, 1250, 66);             // 食堂南东西路
  g.fillStyle = '#8d9299'; g.fillRect(560, 2270, 1080, 660); // 主楼前广场沥青
  g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 4;
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(600, 2380 + i * 120); g.lineTo(1600, 2380 + i * 120); g.stroke(); }
  // 操场：红跑道 + 绿条纹足球场
  const tr = M.TRACK;
  g.fillStyle = '#b23a2a'; g.beginPath(); g.ellipse(tr.cx, tr.cy, tr.rx, tr.ry, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3;
  for (let i = 1; i <= 4; i++) { g.beginPath(); g.ellipse(tr.cx, tr.cy, tr.rx - i * 26, tr.ry - i * 26, 0, 0, 7); g.stroke(); }
  g.save(); g.beginPath(); g.ellipse(tr.cx, tr.cy, tr.rx - 130, tr.ry - 130, 0, 0, 7); g.clip();
  for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#5da24c' : '#67b054'; g.fillRect(tr.cx - tr.rx + i * 140, tr.cy - tr.ry, 140, tr.ry * 2); }
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 4;
  g.strokeRect(tr.cx - 520, tr.cy - 150, 1040, 300);
  g.beginPath(); g.moveTo(tr.cx, tr.cy - 150); g.lineTo(tr.cx, tr.cy + 150); g.stroke();
  g.beginPath(); g.arc(tr.cx, tr.cy, 62, 0, 7); g.stroke(); g.restore();
  g.fillStyle = '#fff'; g.fillRect(tr.cx - 540, tr.cy - 34, 10, 68); g.fillRect(tr.cx + 530, tr.cy - 34, 10, 68); // 球门
  // 篮球场：绿地红边多块
  const ct = M.COURTS;
  for (let r = 0; r < 3; r++) {
    const cy = ct.y + r * (ct.h / 3);
    g.fillStyle = '#b85c43'; g.fillRect(ct.x, cy, ct.w, ct.h / 3 - 8);
    g.fillStyle = '#3f9e63'; g.fillRect(ct.x + 14, cy + 14, ct.w - 28, ct.h / 3 - 36);
    g.strokeStyle = '#fff'; g.lineWidth = 3;
    g.strokeRect(ct.x + 14, cy + 14, ct.w - 28, ct.h / 3 - 36);
    g.beginPath(); g.arc(ct.x + ct.w / 2, cy + ct.h / 6 - 4, 30, 0, 7); g.stroke();
    g.fillStyle = '#e8e8e8'; g.fillRect(ct.x + 30, cy + ct.h / 6 - 16, 6, 32); g.fillRect(ct.x + ct.w - 36, cy + ct.h / 6 - 16, 6, 32);
  }
  label(g, '操场', tr.cx, tr.cy - tr.ry + 40);
  label(g, '篮球场', ct.x + ct.w / 2, ct.y - 26);
  // 围墙
  g.strokeStyle = '#9a8f78'; g.lineWidth = 12;
  g.strokeRect(50, 50, M.WORLD.w - 100, M.WORLD.h - 100);
  // 树
  trees.forEach(t => {
    if (t.x < x0 - 60 || t.x > x1 + 60 || t.y < y0 - 60 || t.y > y1 + 60) return;
    g.fillStyle = '#6b4a2f'; g.fillRect(t.x - 4 * t.s, t.y - 8 * t.s, 8 * t.s, 16 * t.s);
    g.fillStyle = '#2f7a38';
    [[0,-34,30],[-20,-20,22],[20,-20,22],[0,-14,26]].forEach(p => {
      g.beginPath(); g.arc(t.x + p[0] * t.s, t.y + p[1] * t.s, p[2] * t.s, 0, 7); g.fill();
    });
  });
}
function drawPlayer(g, p, isMe) {
  g.fillStyle = 'rgba(0,0,0,.25)';
  g.beginPath(); g.ellipse(p.x, p.y + 3, 15, 6, 0, 0, 7); g.fill();
  drawAvatar(g, p.x, p.y, { gender: p.gender, hair: p.hair, dir: p.dir, walk: p.moving ? p.walk : 0, scale: 1.12 });
  const tag = `${p.name} · ${p.cohort}届`;
  g.font = 'bold 19px "PingFang SC","Microsoft YaHei",sans-serif';
  const w = g.measureText(tag).width + 18;
  g.fillStyle = isMe ? 'rgba(39,75,115,.92)' : 'rgba(12,22,38,.78)';
  roundRect(g, p.x - w / 2, p.y - 86, w, 30, 8); g.fill();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(tag, p.x, p.y - 70);
  if (p.bubble && Date.now() - p.bubbleAt < 4200) {
    g.font = '17px "PingFang SC","Microsoft YaHei",sans-serif';
    const bw = Math.min(300, g.measureText(p.bubble).width + 22);
    g.fillStyle = 'rgba(255,255,255,.96)';
    roundRect(g, p.x - bw / 2, p.y - 128, bw, 34, 10); g.fill();
    g.fillStyle = '#26303a';
    g.fillText(p.bubble.length > 18 ? p.bubble.slice(0, 18) + '…' : p.bubble, p.x, p.y - 110);
  }
}

/* ---------- 小地图 ---------- */
const mm = $('minimap').getContext('2d');
function drawMinimap() {
  const sx = 132 / M.WORLD.w, sy = 180 / M.WORLD.h;
  mm.fillStyle = '#4a7c43'; mm.fillRect(0, 0, 132, 180);
  mm.strokeStyle = '#b23a2a'; mm.lineWidth = 5;
  mm.beginPath(); mm.ellipse(M.TRACK.cx * sx, M.TRACK.cy * sy, M.TRACK.rx * sx, M.TRACK.ry * sy, 0, 0, 7); mm.stroke();
  M.BUILDINGS.forEach(b => { mm.fillStyle = b.roof || '#c9bfa5'; mm.fillRect(b.x * sx, b.y * sy, Math.max(2, b.w * sx), Math.max(2, b.h * sy)); });
  mm.fillStyle = '#fff'; mm.strokeStyle = '#e8b93c'; mm.lineWidth = 1.6; // 陶行知雕像标记
  mm.beginPath(); mm.arc(M.STATUE.cx * sx, M.STATUE.baseY * sy, 3.2, 0, 7); mm.fill(); mm.stroke();
  mm.fillStyle = '#ffd23f';
  others.forEach(p => { mm.beginPath(); mm.arc(p.x * sx, p.y * sy, 2.4, 0, 7); mm.fill(); });
  mm.fillStyle = '#fff'; mm.strokeStyle = '#c0392b'; mm.lineWidth = 2;
  mm.beginPath(); mm.arc(me.x * sx, me.y * sy, 4, 0, 7); mm.fill(); mm.stroke();
}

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
  try { ws = new WebSocket(wsUrl()); } catch (e) { scheduleReconnect(); return; }
  ws.onopen = () => {
    wsOpen = true; reconnectMs = 1500;
    $('wake').classList.add('hidden');
    send({ type: 'join', name: me.name, cohort: me.cohort, gender: me.gender, hair: me.hair,
           secret: me.secret || undefined, x: me.x, y: me.y });
  };
  ws.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; } onMsg(m); };
  ws.onclose = () => { wsOpen = false; setOnline(); scheduleReconnect(); };
  ws.onerror = () => { try { ws.close(); } catch (e) {} };
}
function scheduleReconnect() {
  if (!entered) return;
  setTimeout(connect, reconnectMs);
  reconnectMs = Math.min(reconnectMs * 1.6, 15000);
}
$('wake-retry').onclick = () => { reconnectMs = 1500; if (!wsOpen) connect(); };
function send(o) { if (wsOpen && ws.readyState === 1) ws.send(JSON.stringify(o)); }
function setOnline() {
  $('online').textContent = wsOpen
    ? `● 在线 ${onlineCount} 人 · 你是 ${me.name}（${me.cohort}届）`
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
    case 'positions':
      (m.players || []).forEach(p => {
        const o = others.get(p.id); if (!o) return;
        o.tx = p.x; o.ty = p.y; o.dir = p.dir; o.moving = p.moving;
      }); break;
    case 'chat': {
      addChat(m);
      const o = m.id === me.id ? me : others.get(m.id);
      if (o) { o.bubble = m.text; o.bubbleAt = Date.now(); }
      break; }
    case 'note_added':
      notes.push(m.note); renderWall(); toast('留言已贴上墙，所有人都能看到'); break;
    case 'note_rejected':
      toast(m.reason || '留言失败'); break;
    case 'correction':
      me.x = m.x; me.y = m.y; break;
    case 'error':
      toast(m.reason || '出错了'); break;
  }
}

/* ---------- 聊天 / 留言墙 UI ---------- */
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function addChat(m) {
  const d = document.createElement('div');
  d.innerHTML = `<span class="who">${esc(m.name)}·${esc(m.cohort)}届</span> ${esc(m.text)}`;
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

function nearWall() { return Math.hypot(me.x - M.WALL.cx, me.y - M.WALL.cy) <= M.WALL.radius; }
let pendingImage = null;   // 已压缩、待随留言发送的图片 data URL
function validImage(u) {
  return typeof u === 'string' && u.length <= 300000 &&
    /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(u);
}
function renderWall() {
  const list = $('wall-list');
  list.innerHTML = notes.length ? '' : '<div class="note">墙上还空着，来贴第一条吧。</div>';
  [...notes].reverse().forEach(n => {
    const d = document.createElement('div'); d.className = 'note';
    if (n.text) { const t = document.createElement('div'); t.textContent = n.text; d.appendChild(t); }
    if (validImage(n.image)) {
      const img = document.createElement('img');
      img.className = 'note-img'; img.src = n.image; img.alt = '留言图片'; img.loading = 'lazy';
      img.onclick = () => { $('img-lightbox-img').src = n.image; $('img-lightbox').classList.remove('hidden'); };
      d.appendChild(img);
    }
    const date = new Date(n.at).toLocaleDateString('zh-CN');
    const meta = document.createElement('div'); meta.className = 'meta';
    meta.textContent = `${n.name} · ${n.cohort}届 · ${date}`;
    d.appendChild(meta);
    list.appendChild(d);
  });
  const near = nearWall();
  $('wall-send').disabled = !near;
  $('wall-img-btn').disabled = !near;
  $('wall-hint').textContent = near ? '你就在留言墙边，可以贴留言。' : '走到大门旁的留言墙边，才能贴留言。';
}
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

/* ---------- 进入 ---------- */
$('btn-enter').onclick = () => {
  const name = $('f-name').value.trim();
  const cohort = $('f-cohort').value.trim();
  if (!name) return toastEntry('先填一下姓名');
  if (!/^\d{4}$/.test(cohort)) return toastEntry('届别填四位年份，如 2023');
  const first = !entered;
  me.name = name; me.cohort = cohort; me.gender = gender; me.hair = hair;
  $('entry').classList.add('hidden');
  $('hud').classList.remove('hidden');
  entered = true; setOnline();
  if (first) connect();
  else if (wsOpen) send({ type: 'profile', name, cohort, gender, hair });
};
function toastEntry(t) { alert(t); }

/* ---------- 主循环 ---------- */
let lastT = performance.now(), lastSent = 0, lastSentPos = { x: -1, y: -1 };
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - lastT) / 1000, .05); lastT = now;
  if (entered) {
    const v = inputVec();
    me.moving = !!(v.x || v.y);
    if (me.moving) {
      me.dir = Math.abs(v.x) > Math.abs(v.y) ? (v.x > 0 ? 'right' : 'left') : (v.y > 0 ? 'down' : 'up');
      const nx = me.x + v.x * SPEED * dt, ny = me.y + v.y * SPEED * dt;
      if (!M.hits(nx, me.y, 14)) me.x = nx;
      if (!M.hits(me.x, ny, 14)) me.y = ny;
      me.walk += dt * 11;
    }
    // 位置同步约5Hz，仅移动时发
    if (wsOpen && now - lastSent > 200 &&
        (Math.hypot(me.x - lastSentPos.x, me.y - lastSentPos.y) > 2 || me.moving !== lastSentPos.moving)) {
      send({ type: 'pos', x: Math.round(me.x), y: Math.round(me.y), dir: me.dir, moving: me.moving });
      lastSent = now; lastSentPos = { x: me.x, y: me.y, moving: me.moving };
    }
    $('btn-note').classList.toggle('hidden', !nearWall());
  }
  // 其他玩家插值平滑
  others.forEach(o => {
    const dx = o.tx - o.x, dy = o.ty - o.y;
    o.x += dx * Math.min(1, dt * 10); o.y += dy * Math.min(1, dt * 10);
    if (o.moving) o.walk = (o.walk || 0) + dt * 11;
  });
  // 镜头跟随
  const zoom = Math.max(.62, Math.min(1.05, Math.min(VW, VH) / 760));
  const cam = { zoom,
    x: Math.max(0, Math.min(M.WORLD.w - VW / zoom, me.x - VW / zoom / 2)),
    y: Math.max(0, Math.min(M.WORLD.h - VH / zoom, me.y - VH / zoom / 2)) };
  if (VW / zoom >= M.WORLD.w) cam.x = (M.WORLD.w - VW / zoom) / 2;
  if (VH / zoom >= M.WORLD.h) cam.y = (M.WORLD.h - VH / zoom) / 2;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = '#3d6b35'; ctx.fillRect(0, 0, VW, VH);
  ctx.translate(-cam.x * zoom, -cam.y * zoom); ctx.scale(zoom, zoom);
  drawGround(ctx, cam);
  const drawables = [...M.BUILDINGS].sort((a, b) => (a.y + a.h) - (b.y + b.h));
  drawables.forEach(b => drawBuilding(ctx, b));
  drawGate(ctx);
  // 人物与雕像按 y 排序：站在雕像北边的人会被雕像挡住，南边的人在雕像前
  const sorted = [...others.values(), ...(entered ? [me] : [])]
    .map(p => ({ y: p.y, p })).concat([{ y: M.STATUE.baseY, statue: true }])
    .sort((a, b) => a.y - b.y);
  sorted.forEach(it => it.statue ? drawStatue(ctx) : drawPlayer(ctx, it.p, it.p === me));
  if (entered) drawMinimap();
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
