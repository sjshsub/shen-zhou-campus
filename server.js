'use strict';
/* 深州长江中学像素校园 - Node WebSocket 服务端（Render 免费层可跑）
   留言存储：有 TURSO_DATABASE_URL + TURSO_AUTH_TOKEN 时用 Turso，
   否则用本地 JSON 文件（server/data/notes.json，仅本地测试兜底，
   Render 免费层文件系统重启会丢，正式部署请配 Turso）。 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');
const M = require('./map-data.js');

const PORT = process.env.PORT || 3000;
const PUBLIC = __dirname;
const DATA_FILE = process.env.NOTES_FILE || path.join(__dirname, 'notes.json');

/* ---------- 留言存储 ---------- */
let turso = null;
async function initStore() {
  if (process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN) {
    const { createClient } = require('@libsql/client');
    turso = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN });
    await turso.execute(`CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, cohort TEXT, text TEXT, at INTEGER, image TEXT)`);
    // 线上库可能已按旧结构（无 image 列）创建，容错迁移
    try { await turso.execute('ALTER TABLE notes ADD COLUMN image TEXT'); } catch (e) {}
    console.log('[store] Turso 已连接');
  } else {
    console.log('[store] 未配置 Turso，使用本地 JSON 文件:', DATA_FILE);
  }
}
async function loadNotes() {
  if (turso) {
    // 只回最近200条（带图片时列表较大）
    const rs = await turso.execute(
      'SELECT name, cohort, text, at, image FROM notes ORDER BY id DESC LIMIT 200');
    return rs.rows.reverse().map(r => ({ name: r.name, cohort: r.cohort, text: r.text,
      at: Number(r.at), image: r.image || null }));
  }
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')).slice(-200); } catch (e) { return []; }
}
async function saveNote(note) {
  if (turso) {
    await turso.execute({ sql: 'INSERT INTO notes (name, cohort, text, at, image) VALUES (?,?,?,?,?)',
      args: [note.name, note.cohort, note.text, note.at, note.image || null] });
    return;
  }
  let all = [];
  try { all = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch (e) {}
  all.push(note);
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(all.slice(-500), null, 2));
}

/* ---------- HTTP：静态站 + 健康检查 ---------- */
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8', '.json':'application/json', '.png':'image/png',
  '.jpg':'image/jpeg', '.svg':'image/svg+xml', '.ico':'image/x-icon' };
let notesCache = [];
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, online: players.size, notes: notesCache.length }));
  }
  if (url.pathname === '/api/notes') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*' });
    return res.end(JSON.stringify(notesCache));
  }
  let p = url.pathname === '/' ? '/index.html' : url.pathname;
  const file = path.normalize(path.join(PUBLIC, p));
  if (!file.startsWith(PUBLIC)) { res.writeHead(403); return res.end('forbidden'); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-cache' });
    res.end(data);
  });
});

/* ---------- 多人状态 ---------- */
const players = new Map();   // id -> player（含 secret，仅服务端）
const bySecret = new Map();  // secret -> id（重连恢复身份）
const chatHistory = [];      // 最近50条，仅内存
const MAX_SPEED = 325;       // px/s 服务端上限（客户端246，留余量）
const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
// 留言图片：只接受 jpeg/png 的 data URL，长度上限约300KB 字符
const validImage = u => typeof u === 'string' && u.length <= 300000 &&
  /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(u);
const pub = p => ({ id: p.id, name: p.name, cohort: p.cohort, gender: p.gender,
  hair: p.hair, x: Math.round(p.x), y: Math.round(p.y), dir: p.dir, moving: p.moving,
  activity: p.activity || null });

/* ---------- 互动运动（乒乓球/篮球/羽毛球）服务端权威状态 ----------
   每区独立：tt/bd 需2人（1人等待，2人开打），bb 1-10人即打。
   广播 {type:'activities', serverNow, list:[{zone,kind,state,startedAt,seed,
   players:[{id,slot}]}]}；客户端用 seed+startedAt 确定性推算动画，全员一致。 */
const ACT_CAP = { tt: 2, bd: 2, bb: 10 };
const activities = new Map(); // zoneId -> {zone,kind,state,startedAt,seed,members:Map id->slot}
const actList = () => [...activities.values()].map(a => ({
  zone: a.zone, kind: a.kind, state: a.state, startedAt: a.startedAt, seed: a.seed,
  players: [...a.members.entries()].map(([id, slot]) => ({ id, slot }))
    .sort((x, y) => x.slot - y.slot) }));
function broadcastActs() {
  broadcast({ type: 'activities', serverNow: Date.now(), list: actList() });
}
function actRefresh(a) { // 按人数更新 waiting/playing
  const n = a.members.size;
  if (n === 0) { activities.delete(a.zone); return; }
  const need = a.kind === 'bb' ? 1 : 2;
  if (n >= need) {
    if (a.state !== 'playing') {
      a.state = 'playing'; a.startedAt = Date.now();
      a.seed = crypto.randomBytes(4).readUInt32LE(0);
    }
  } else { a.state = 'waiting'; a.startedAt = null; }
}
function actLeave(p, silent) { // 退出/断线/走远共用
  if (!p.activity) return;
  const a = activities.get(p.activity);
  p.activity = null;
  if (a) { a.members.delete(p.id); actRefresh(a); }
  if (!silent) broadcastActs();
}
const ACT_WAIT_MSG = { tt: '快叫你的朋友一起来打乒乓球', bd: '快叫你的朋友一起来打羽毛球' };
const ACT_FULL_MSG = { tt: '这张乒乓球桌已经满了，可以在旁边观战',
  bd: '羽毛球场已经有两个人了，可以在旁边观战', bb: '这个篮球场已经满了，可以在旁边观战' };

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 512 * 1024 });
function broadcast(obj, exceptId) {
  const s = JSON.stringify(obj);
  players.forEach(p => { if (p.id !== exceptId && p.ws.readyState === 1) p.ws.send(s); });
}
// 位置增量广播：每200ms（5Hz）只发有变化的玩家
const dirty = new Set();
setInterval(() => {
  if (!dirty.size) return;
  const list = [...dirty].map(id => players.get(id)).filter(Boolean)
    .map(p => ({ id: p.id, x: Math.round(p.x), y: Math.round(p.y), dir: p.dir, moving: p.moving }));
  dirty.clear();
  if (list.length) broadcast({ type: 'positions', players: list });
}, 200);
// 心跳，清理死连接
setInterval(() => players.forEach(p => { if (p.ws.readyState === 1) p.ws.ping(); }), 30000);

wss.on('connection', ws => {
  let me = null;
  const send = o => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); };
  ws.on('message', async raw => {
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (m.type === 'join' && !me) {
      const name = clean(m.name, 12), cohort = clean(m.cohort, 6);
      if (!name || !/^\d{4}$/.test(cohort)) return send({ type: 'error', reason: '姓名或届别不正确' });
      // 凭私密凭证恢复身份（防冒充：公开 id 不能当凭证）
      let id = m.secret && bySecret.get(m.secret);
      let secret = id ? m.secret : crypto.randomBytes(24).toString('hex');
      if (!id) id = crypto.randomBytes(8).toString('hex');
      const old = players.get(id);
      if (old && old.ws !== ws) { actLeave(old, true); try { old.ws.close(); } catch (e) {} }
      me = { id, secret, ws, name, cohort,
        gender: m.gender === 'female' ? 'female' : 'male',
        hair: /^[mf][1-4]$/.test(m.hair || '') ? m.hair : 'm1',
        x: M.SPAWN.x + (Math.random() * 60 - 30), y: M.SPAWN.y,
        dir: 'up', moving: false, activity: null,
        lastPosAt: Date.now(), lastChatAt: 0, lastNoteAt: 0 };
      players.set(id, me); bySecret.set(secret, id);
      send({ type: 'welcome', id, secret, online: players.size, serverNow: Date.now(),
        players: [...players.values()].map(pub), notes: notesCache, chat: chatHistory,
        activities: actList() });
      broadcast({ type: 'player_joined', player: pub(me), online: players.size }, id);
      return;
    }
    if (!me) return; // 未 join 的连接不能做任何事（聊天/留言都以连接身份为准，忽略客户端自报 id）
    if (m.type === 'activity_join') {
      const z = M.zoneById(String(m.zone || ''));
      const reject = reason => send({ type: 'activity_rejected', zone: m.zone, reason });
      if (!z) return reject('没有这个活动区');
      if (me.activity === z.id) return reject('你已经在这里了');
      if (me.activity) return reject('你已经在参加一个活动了，先退出再来');
      // 距离校验用服务端记录的位置，防冒充/远程加入
      if (!M.nearZone(z, me.x, me.y)) return reject('要走近一点才能加入');
      let a = activities.get(z.id);
      if (!a) {
        a = { zone: z.id, kind: z.kind, state: 'waiting', startedAt: null, seed: 0,
              members: new Map() };
        activities.set(z.id, a);
      }
      if (a.members.size >= ACT_CAP[z.kind]) return reject(ACT_FULL_MSG[z.kind]);
      let slot = 0; while ([...a.members.values()].includes(slot)) slot++;
      a.members.set(me.id, slot);
      me.activity = z.id;
      const spot = M.zoneSpot(z, slot); // 落点到活动站位，动画接管位置
      me.x = spot.x; me.y = spot.y; me.moving = false; me.lastPosAt = Date.now();
      dirty.add(me.id);
      actRefresh(a);
      send({ type: 'activity_joined', zone: z.id, kind: z.kind, state: a.state, slot,
        message: a.state === 'waiting' ? ACT_WAIT_MSG[z.kind] : null });
      broadcastActs();
      return;
    }
    if (m.type === 'activity_leave') {
      if (me.activity) {
        // 客户端报退出落点（动画当前位置），校验在活动区附近才接受
        const z = M.zoneById(me.activity);
        const x = Number(m.x), y = Number(m.y);
        actLeave(me, true);
        if (z && isFinite(x) && isFinite(y) && !M.hits(x, y, 14) &&
            Math.hypot(x - z.cx, y - z.cy) < 520) { me.x = x; me.y = y; }
        me.moving = false; me.lastPosAt = Date.now();
        dirty.add(me.id);
        send({ type: 'activity_left', x: Math.round(me.x), y: Math.round(me.y) });
        broadcastActs();
      }
      return;
    }
    if (m.type === 'pos') {
      const x = Number(m.x), y = Number(m.y);
      if (!isFinite(x) || !isFinite(y)) return;
      if (me.activity) {
        const a = activities.get(me.activity);
        const z = M.zoneById(me.activity);
        if (a && a.state === 'playing') return; // 动画接管，忽略位置上报（不拉回）
        if (z && !M.nearZone(z, x, y)) actLeave(me); // 等待中走远，自动取消等待
        else if (a) return; // 等待中站在站位，忽略上报
      }
      const now = Date.now(), dt = Math.max((now - me.lastPosAt) / 1000, .05);
      const dist = Math.hypot(x - me.x, y - me.y);
      if (dist > MAX_SPEED * dt + 40) { // 瞬移/加速：拉回
        return send({ type: 'correction', x: Math.round(me.x), y: Math.round(me.y) });
      }
      if (M.hits(x, y, 14)) return send({ type: 'correction', x: Math.round(me.x), y: Math.round(me.y) });
      me.x = x; me.y = y; me.lastPosAt = now;
      me.dir = ['up','down','left','right'].includes(m.dir) ? m.dir : me.dir;
      me.moving = !!m.moving;
      dirty.add(me.id);
    } else if (m.type === 'profile') {
      me.name = clean(m.name, 12) || me.name;
      if (/^\d{4}$/.test(m.cohort || '')) me.cohort = m.cohort;
      me.gender = m.gender === 'female' ? 'female' : 'male';
      if (/^[mf][1-4]$/.test(m.hair || '')) me.hair = m.hair;
      broadcast({ type: 'player_joined', player: pub(me), online: players.size }, me.id);
    } else if (m.type === 'chat') {
      const text = clean(m.text, 120);
      if (!text || Date.now() - me.lastChatAt < 600) return;
      me.lastChatAt = Date.now();
      const msg = { type: 'chat', id: me.id, name: me.name, cohort: me.cohort, text, at: Date.now() };
      chatHistory.push(msg); if (chatHistory.length > 50) chatHistory.shift();
      broadcast(msg);
    } else if (m.type === 'note') {
      const text = clean(m.text, 80);
      let image = null;
      if (m.image != null) {
        if (!validImage(m.image))
          return send({ type: 'note_rejected', reason: '图片格式不正确或太大了' });
        image = m.image;
      }
      if (!text && !image) return send({ type: 'note_rejected', reason: '留言不能为空' });
      if (Date.now() - me.lastNoteAt < 5000)
        return send({ type: 'note_rejected', reason: '留言太频繁，稍等几秒' });
      // 服务端校验：必须站在留言墙边（用服务端记录的位置，客户端改不了）
      if (Math.hypot(me.x - M.WALL.cx, me.y - M.WALL.cy) > M.WALL.radius)
        return send({ type: 'note_rejected', reason: '要走到大门旁的留言墙边才能留言' });
      me.lastNoteAt = Date.now();
      const note = { name: me.name, cohort: me.cohort, text, at: Date.now(), image };
      try { await saveNote(note); } catch (e) {
        console.error('[note] 保存失败', e.message);
        return send({ type: 'note_rejected', reason: '保存失败，请稍后再试' });
      }
      notesCache.push(note);
      if (notesCache.length > 200) notesCache = notesCache.slice(-200);
      broadcast({ type: 'note_added', note });
    }
  });
  ws.on('close', () => {
    if (me && players.get(me.id) === me) {
      actLeave(me, true); // 断线自动退出活动
      players.delete(me.id);
      broadcast({ type: 'player_left', id: me.id, online: players.size });
      broadcastActs();
    }
  });
});

initStore().then(loadNotes).then(n => {
  notesCache = n;
  server.listen(PORT, () => console.log(`[campus] http://localhost:${PORT}  留言 ${n.length} 条`));
}).catch(e => { console.error('启动失败', e); process.exit(1); });
