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

/* ---------- 留言存储（留言 + 回复） ----------
   留言 {id,name,cohort,text,at,image,replies:[{id,noteId,name,cohort,text,at}]}
   Turso：notes / replies 两张表；本地 JSON：{notes,replies,nextNoteId,nextReplyId}
   （兼容旧版纯数组 notes.json，读到时自动迁移并给旧留言补 id）。 */
let turso = null;
let localStore = null; // 本地 JSON 模式的内存副本
async function initStore() {
  if (process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN) {
    const { createClient } = require('@libsql/client');
    turso = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN });
    await turso.execute(`CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, cohort TEXT, text TEXT, at INTEGER, image TEXT)`);
    // 线上库可能已按旧结构（无 image 列）创建，容错迁移
    try { await turso.execute('ALTER TABLE notes ADD COLUMN image TEXT'); } catch (e) {}
    await turso.execute(`CREATE TABLE IF NOT EXISTS replies (
      id INTEGER PRIMARY KEY AUTOINCREMENT, note_id INTEGER, name TEXT, cohort TEXT, text TEXT, at INTEGER)`);
    await turso.execute('CREATE INDEX IF NOT EXISTS idx_replies_note ON replies(note_id)');
    // 点赞：一人一赞，likeBy 存「名字|届别」数组 JSON
    try { await turso.execute("ALTER TABLE notes ADD COLUMN likes TEXT DEFAULT '[]'"); } catch (e) {}
    try { await turso.execute("ALTER TABLE replies ADD COLUMN likes TEXT DEFAULT '[]'"); } catch (e) {}
    await turso.execute(`CREATE TABLE IF NOT EXISTS checkins (
      k TEXT PRIMARY KEY, spots TEXT, updated INTEGER)`);
    await turso.execute(`CREATE TABLE IF NOT EXISTS announce (
      id INTEGER PRIMARY KEY, title TEXT, body TEXT, at INTEGER)`);
    await turso.execute(`CREATE TABLE IF NOT EXISTS stats (
      k TEXT PRIMARY KEY, v TEXT, updated INTEGER)`);
    console.log('[store] Turso 已连接');
  } else {
    console.log('[store] 未配置 Turso，使用本地 JSON 文件:', DATA_FILE);
  }
}
function readLocalStore() {
  if (localStore) return localStore;
  let raw = null;
  try { raw = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch (e) {}
  if (Array.isArray(raw)) raw = { notes: raw, replies: [] }; // 旧版格式迁移
  if (!raw || typeof raw !== 'object') raw = { notes: [], replies: [] };
  raw.notes = Array.isArray(raw.notes) ? raw.notes : [];
  raw.replies = Array.isArray(raw.replies) ? raw.replies : [];
  raw.checkins = raw.checkins && typeof raw.checkins === 'object' ? raw.checkins : {};
  raw.announce = raw.announce || null;
  raw.memoirCreators = Array.isArray(raw.memoirCreators)
    ? [...new Set(raw.memoirCreators.filter(x => typeof x === 'string'))] : [];
  raw.peak = raw.peak && Number(raw.peak.count) > 0
    ? { count: Math.floor(Number(raw.peak.count)), at: Number(raw.peak.at) || null }
    : { count: 0, at: null };
  let maxNote = 0, maxReply = 0;
  raw.notes.forEach(n => { if (Number(n.id) > maxNote) maxNote = Number(n.id); });
  raw.notes.forEach(n => { if (!Number(n.id)) n.id = ++maxNote; }); // 旧留言补 id
  raw.replies.forEach(r => { if (Number(r.id) > maxReply) maxReply = Number(r.id); });
  raw.replies.forEach(r => { if (!Number(r.id)) r.id = ++maxReply; });
  raw.nextNoteId = Math.max(Number(raw.nextNoteId) || 0, maxNote + 1);
  raw.nextReplyId = Math.max(Number(raw.nextReplyId) || 0, maxReply + 1);
  localStore = raw;
  return localStore;
}
function writeLocalStore() {
  const st = readLocalStore();
  st.notes = st.notes.slice(-500);
  const keep = new Set(st.notes.map(n => n.id));
  st.replies = st.replies.filter(r => keep.has(r.noteId)).slice(-5000);
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(st, null, 2));
}
function attachReplies(notes, replies) { // 把回复挂到留言上（每条最多回最近200条回复）
  const byNote = new Map(notes.map(n => [n.id, []]));
  replies.forEach(r => { const a = byNote.get(r.noteId); if (a) a.push(r); });
  notes.forEach(n => { n.replies = (byNote.get(n.id) || []).slice(-200); });
  return notes;
}
async function loadNotes() {
  if (turso) {
    // 只回最近200条留言（带图片时列表较大）及其回复
    const rs = await turso.execute(
      'SELECT id, name, cohort, text, at, image, likes FROM notes ORDER BY id DESC LIMIT 200');
    const notes = rs.rows.reverse().map(r => ({ id: Number(r.id), name: r.name,
      cohort: r.cohort, text: r.text, at: Number(r.at), image: r.image || null,
      likeBy: parseLikes(r.likes), replies: [] }));
    notes.forEach(n => { n.likes = n.likeBy.length; });
    if (notes.length) {
      const ids = notes.map(n => n.id).join(',');
      const rr = await turso.execute(
        `SELECT id, note_id, name, cohort, text, at, likes FROM replies
         WHERE note_id IN (${ids}) ORDER BY id ASC`);
      attachReplies(notes, rr.rows.map(r => { const likeBy = parseLikes(r.likes);
        return { id: Number(r.id), noteId: Number(r.note_id), name: r.name,
          cohort: r.cohort, text: r.text, at: Number(r.at), likeBy, likes: likeBy.length }; }));
    }
    return notes;
  }
  const st = readLocalStore();
  const notes = st.notes.slice(-200).map(n => { const likeBy = Array.isArray(n.likeBy) ? n.likeBy : [];
    return { ...n, likeBy, likes: likeBy.length, replies: [] }; });
  return attachReplies(notes, st.replies.map(r => { const likeBy = Array.isArray(r.likeBy) ? r.likeBy : [];
    return { ...r, likeBy, likes: likeBy.length }; }));
}
async function noteExists(noteId) { // 目标留言是否存在（不只看最近200条缓存）
  if (notesCache.some(n => n.id === noteId)) return true;
  if (turso) {
    const rs = await turso.execute({ sql: 'SELECT id FROM notes WHERE id = ?', args: [noteId] });
    return rs.rows.length > 0;
  }
  return readLocalStore().notes.some(n => n.id === noteId);
}
async function saveNote(note) { // 写入并回填 note.id
  if (turso) {
    const rs = await turso.execute({ sql: 'INSERT INTO notes (name, cohort, text, at, image) VALUES (?,?,?,?,?)',
      args: [note.name, note.cohort, note.text, note.at, note.image || null] });
    note.id = Number(rs.lastInsertRowid);
    return note;
  }
  const st = readLocalStore();
  note.id = st.nextNoteId++;
  st.notes.push({ id: note.id, name: note.name, cohort: note.cohort,
    text: note.text, at: note.at, image: note.image || null, likeBy: [] });
  writeLocalStore();
  return note;
}
async function saveReply(reply) { // 写入并回填 reply.id
  if (turso) {
    const rs = await turso.execute({ sql: 'INSERT INTO replies (note_id, name, cohort, text, at) VALUES (?,?,?,?,?)',
      args: [reply.noteId, reply.name, reply.cohort, reply.text, reply.at] });
    reply.id = Number(rs.lastInsertRowid);
    return reply;
  }
  const st = readLocalStore();
  reply.id = st.nextReplyId++;
  st.replies.push({ ...reply });
  writeLocalStore();
  return reply;
}

function parseLikes(v) {
  try { const a = JSON.parse(v || '[]'); return Array.isArray(a) ? a.filter(x => typeof x === 'string') : []; }
  catch (e) { return []; }
}
async function saveLikes(noteId, replyId, likeBy) { // 点赞落盘
  if (turso) {
    if (replyId) await turso.execute({ sql: 'UPDATE replies SET likes = ? WHERE id = ?',
      args: [JSON.stringify(likeBy), replyId] });
    else await turso.execute({ sql: 'UPDATE notes SET likes = ? WHERE id = ?',
      args: [JSON.stringify(likeBy), noteId] });
    return;
  }
  const st = readLocalStore();
  const t = replyId ? st.replies.find(r => r.id === replyId) : st.notes.find(n => n.id === noteId);
  if (t) t.likeBy = likeBy;
  writeLocalStore();
}
/* 留言删除：查作者（不限最近200条缓存）+ 持久化删除（删留言连带回复） */
async function findNoteTarget(noteId, replyId) { // 返回 {name,cohort} 或 null
  const cached = notesCache.find(n => n.id === noteId);
  if (cached) {
    const t = replyId ? (cached.replies || []).find(r => r.id === replyId) : cached;
    if (t) return { name: t.name, cohort: t.cohort };
    if (!replyId) return null;
  }
  if (turso) {
    const rs = replyId
      ? await turso.execute({ sql: 'SELECT name, cohort FROM replies WHERE id = ? AND note_id = ?',
          args: [replyId, noteId] })
      : await turso.execute({ sql: 'SELECT name, cohort FROM notes WHERE id = ?', args: [noteId] });
    return rs.rows.length ? { name: rs.rows[0].name, cohort: rs.rows[0].cohort } : null;
  }
  const st = readLocalStore();
  const t = replyId ? st.replies.find(r => r.id === replyId && r.noteId === noteId)
                    : st.notes.find(n => n.id === noteId);
  return t ? { name: t.name, cohort: t.cohort } : null;
}
async function deleteNoteTarget(noteId, replyId) { // 落盘删除，并同步内存缓存
  if (turso) {
    if (replyId) await turso.execute({ sql: 'DELETE FROM replies WHERE id = ? AND note_id = ?',
      args: [replyId, noteId] });
    else {
      await turso.execute({ sql: 'DELETE FROM replies WHERE note_id = ?', args: [noteId] });
      await turso.execute({ sql: 'DELETE FROM notes WHERE id = ?', args: [noteId] });
    }
  } else {
    const st = readLocalStore();
    if (replyId) st.replies = st.replies.filter(r => !(r.id === replyId && r.noteId === noteId));
    else {
      st.notes = st.notes.filter(n => n.id !== noteId);
      st.replies = st.replies.filter(r => r.noteId !== noteId);
    }
    writeLocalStore();
  }
  if (replyId) {
    const n = notesCache.find(x => x.id === noteId);
    if (n) n.replies = (n.replies || []).filter(r => r.id !== replyId);
  } else notesCache = notesCache.filter(n => n.id !== noteId);
}
/* 打卡进度：按「名字|届别」保存，集齐 6 点解锁称号 */
const CHECKIN_TITLE = '校园打卡达人';
let checkinStore = {};   // key -> [spotId]
async function loadCheckins() {
  if (turso) {
    const rs = await turso.execute('SELECT k, spots FROM checkins');
    checkinStore = {};
    rs.rows.forEach(r => { try { checkinStore[r.k] = JSON.parse(r.spots || '[]'); } catch (e) {} });
  } else checkinStore = readLocalStore().checkins || {};
  return checkinStore;
}
async function saveCheckin(key, spots) {
  checkinStore[key] = spots;
  if (turso) await turso.execute({ sql: `INSERT INTO checkins (k, spots, updated) VALUES (?,?,?)
    ON CONFLICT(k) DO UPDATE SET spots = excluded.spots, updated = excluded.updated`,
    args: [key, JSON.stringify(spots), Date.now()] });
  else { readLocalStore().checkins = checkinStore; writeLocalStore(); }
}
/* 作者特权：只有名字「作者测试」输入作者口令才能解锁（加速/发公告/删任意留言/红字聊天）。
   口令只存 SHA-256 hash（环境变量 AUTHOR_CODE 可覆盖），明文不进代码。 */
let announceCache = null;
const AUTHOR_NAME = '作者测试';
const AUTHOR_CODE_HASH = '5600715f42bf51c40dc330d750cd996f58fead4ddea56466ce7498d17801b3a5';
const AUTHOR_MAX_SPEED = 900; // 作者解锁后服务端速度上限（客户端680，留余量）
function authorCodeOk(code) {
  if (typeof code !== 'string' || !code) return false;
  const h = crypto.createHash('sha256').update(code).digest('hex');
  const want = process.env.AUTHOR_CODE
    ? crypto.createHash('sha256').update(process.env.AUTHOR_CODE).digest('hex')
    : AUTHOR_CODE_HASH;
  return crypto.timingSafeEqual(Buffer.from(h), Buffer.from(want));
}
async function loadAnnounce() {
  if (turso) {
    const rs = await turso.execute('SELECT title, body, at FROM announce WHERE id = 1');
    announceCache = rs.rows.length ? { title: rs.rows[0].title, body: rs.rows[0].body,
      at: Number(rs.rows[0].at) } : null;
  } else announceCache = readLocalStore().announce || null;
  return announceCache;
}
async function saveAnnounce(a) {
  announceCache = a;
  if (turso) {
    if (a) await turso.execute({ sql: `INSERT INTO announce (id, title, body, at) VALUES (1,?,?,?)
      ON CONFLICT(id) DO UPDATE SET title = excluded.title, body = excluded.body, at = excluded.at`,
      args: [a.title, a.body, a.at] });
    else await turso.execute('DELETE FROM announce WHERE id = 1');
  } else { readLocalStore().announce = a; writeLocalStore(); }
}

/* 历史最高同时在线：峰值人数 + 发生时间，持久化（Turso stats 表 / 本地 JSON peak） */
let peak = { count: 0, at: null };
async function loadPeak() {
  if (turso) {
    const rs = await turso.execute("SELECT v FROM stats WHERE k = 'peak'");
    try { const p = rs.rows.length ? JSON.parse(rs.rows[0].v || 'null') : null;
      if (p && Number(p.count) > 0)
        peak = { count: Math.floor(Number(p.count)), at: Number(p.at) || null };
    } catch (e) {}
  } else peak = readLocalStore().peak || { count: 0, at: null };
  return peak;
}
async function noteOnlinePeak() { // 在线人数变化（有人加入）时调用，破纪录才落盘
  if (players.size <= peak.count) return peak;
  peak = { count: players.size, at: Date.now() };
  try {
    if (turso) await turso.execute({ sql: `INSERT INTO stats (k, v, updated) VALUES ('peak',?,?)
      ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated = excluded.updated`,
      args: [JSON.stringify(peak), peak.at] });
    else { readLocalStore().peak = peak; writeLocalStore(); }
  } catch (e) { console.error('[peak] 保存失败', e.message); }
  return peak;
}

/* 回忆录已创建人数：按「名字|届别」去重，持久化（Turso stats 表 / 本地 JSON），
   welcome 带当前人数，新增时广播 memoir_count，按钮旁徽标实时更新 */
let memoirCreators = new Set();
async function loadMemoirCreators() {
  if (turso) {
    const rs = await turso.execute("SELECT v FROM stats WHERE k = 'memoir_creators'");
    try { const a = rs.rows.length ? JSON.parse(rs.rows[0].v || '[]') : [];
      if (Array.isArray(a)) memoirCreators = new Set(a.filter(x => typeof x === 'string'));
    } catch (e) {}
  } else memoirCreators = new Set(readLocalStore().memoirCreators || []);
  return memoirCreators;
}
async function noteMemoirCreated(key) { // 返回是否新增（同一个人重复生成只算一次）
  if (memoirCreators.has(key)) return false;
  memoirCreators.add(key);
  try {
    if (turso) await turso.execute({ sql: `INSERT INTO stats (k, v, updated)
      VALUES ('memoir_creators',?,?)
      ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated = excluded.updated`,
      args: [JSON.stringify([...memoirCreators]), Date.now()] });
    else { readLocalStore().memoirCreators = [...memoirCreators]; writeLocalStore(); }
  } catch (e) { console.error('[memoir] 保存失败', e.message); }
  return true;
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
    return res.end(JSON.stringify({ ok: true, online: players.size,
      peak: peak.count, peakAt: peak.at, notes: notesCache.length,
      memoirCount: memoirCreators.size,
      weather: weatherCache ? { code: weatherCache.code, temp: weatherCache.temp } : null }));
  }
  if (url.pathname === '/api/weather') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*' });
    return res.end(JSON.stringify(weatherCache));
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
/* 禁用名字：去掉空格/分隔符后包含即拦截，防加空格绕过（前后端一致） */
const BANNED_NAMES = ['张胖胖'];
const isBannedName = n => {
  const s = String(n || '').replace(/[\s\u200b-\u200d\ufeff·.\-_]/g, '');
  return BANNED_NAMES.some(b => s.includes(b));
};
// 留言图片：只接受 jpeg/png 的 data URL，长度上限约300KB 字符
const validImage = u => typeof u === 'string' && u.length <= 300000 &&
  /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(u);
const pub = p => ({ id: p.id, name: p.name, cohort: p.cohort, gender: p.gender,
  hair: p.hair, x: Math.round(p.x), y: Math.round(p.y), dir: p.dir, moving: p.moving,
  activity: p.activity || null, scene: p.scene || 'outdoor',
  pose: p.pose || null, seat: p.seat || null, title: p.title || null,
  phone: p.phone || null, author: !!p.author });

/* ---------- 建筑室内：场景与座位（服务端权威） ----------
   scene='outdoor' 或入口 id（每栋建筑独立场景，连通长楼两段分开）；
   室内坐标为该室内布局坐标系，与室外互不可见（客户端按 scene 过滤）；
   座位一人一座，seatTaken 记录占用，断线/出门/站起时释放。 */
const seatTaken = new Map(); // `${scene}/${seatId}` -> playerId
function freeSeat(p) {
  if (p.seat && seatTaken.get(p.scene + '/' + p.seat) === p.id)
    seatTaken.delete(p.scene + '/' + p.seat);
  p.seat = null; p.pose = null;
}
function broadcastScene(p) {
  const s = JSON.stringify({ type: 'player_scene', id: p.id, scene: p.scene,
    x: Math.round(p.x), y: Math.round(p.y), dir: p.dir, moving: false,
    pose: p.pose || null, seat: p.seat || null });
  players.forEach(o => { if (o.ws.readyState === 1 && canSeePos(o, p)) o.ws.send(s); });
}
/* 躺床和舍友说话：预设台词服务端轮换，或自定义文本（≤30字）；只广播给同宿舍（同 scene）的人 */
const DORM_TALK_LINES = ['今天作业写完了吗？','明天几点起床？','食堂的饭好吃吗？','你睡了吗？',
  '周末回家吗？','借我一下充电器呗','明天跑操别迟到','这周谁值日来着？','熄灯了小点声','我有点想家了',
  '明天早饭吃啥？','晚安，明天见'];
function broadcastDormTalk(p, line, text) {
  const s = JSON.stringify({ type: 'dorm_talk', id: p.id, scene: p.scene,
    line, text, at: Date.now() });
  players.forEach(o => { if (o.scene === p.scene && o.ws.readyState === 1) o.ws.send(s); });
}

/* ---------- 互动运动（乒乓球/篮球/羽毛球）服务端权威状态 ----------
   每区独立：tt/bd 需2人（1人等待，2人开打），动画由 seed+startedAt 确定性推算；
   bb 1-10人手动操作：服务端记录球权（holder/飞行/自由球），玩家自由跑动运球，
   投篮/传球由服务端判定并广播 flight 事件，各客户端同步播放，全员一致。
   广播 {type:'activities', serverNow, list:[{zone,kind,state,startedAt,seed,
   players:[{id,slot}], ball(bb)}]}。 */
const ACT_CAP = { tt: 2, bd: 2, bb: 10 };
const activities = new Map(); // zoneId -> {zone,kind,state,startedAt,seed,members:Map id->slot}
const actList = () => [...activities.values()].map(a => ({
  zone: a.zone, kind: a.kind, state: a.state, startedAt: a.startedAt, seed: a.seed,
  players: [...a.members.entries()].map(([id, slot]) => ({ id, slot }))
    .sort((x, y) => x.slot - y.slot),
  ball: a.kind === 'bb' && a.ball ? bbBallPub(a.ball) : undefined }));
/* 篮球球状态：held 持球 / flight 投篮或传球飞行中 / free 自由球落地 */
function bbBallPub(b) {
  return { holder: b.holder, state: b.state, lastShot: b.lastShot || null,
    x: Math.round(b.x), y: Math.round(b.y),
    flight: b.flight ? { ...b.flight,
      fromX: Math.round(b.flight.fromX), fromY: Math.round(b.flight.fromY),
      landX: Math.round(b.flight.landX || 0), landY: Math.round(b.flight.landY || 0) } : null };
}
let bbFlightSeq = 0;
function bbDropBall(a, x, y) { // 球变自由球落在 (x,y)
  if (!a.ball) return;
  a.ball.holder = null; a.ball.state = 'free'; a.ball.flight = null;
  a.ball.x = x; a.ball.y = y;
}
function bbFinishFlight(a, seq) { // 飞行结束：投篮落地成自由球 / 传球接球者持球
  const b = a.ball;
  if (!b || !b.flight || b.flight.seq !== seq) return;
  const f = b.flight;
  if (f.kind === 'pass') {
    const to = players.get(f.toId);
    if (to && a.members.has(to.id)) {
      b.holder = to.id; b.state = 'held'; b.flight = null; b.x = to.x; b.y = to.y;
    } else bbDropBall(a, f.landX, f.landY);
  } else { b.lastShot = { seq, shooter: f.shooter, score: !!f.score };
           bbDropBall(a, f.landX, f.landY); }
  broadcastActs();
}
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
  if (a) {
    if (a.kind === 'bb' && a.ball && a.ball.holder === p.id) {
      const z = M.zoneById(a.zone); // 球留在场内（落点夹回球场范围）
      bbDropBall(a, Math.max(z.x + 16, Math.min(z.x + z.w - 16, p.x)),
                    Math.max(z.y + 16, Math.min(z.y + z.h - 16, p.y)));
    }
    a.members.delete(p.id); actRefresh(a);
  }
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
/* 校园墙式电话占用：每台一台一人，phoneId -> playerId */
const phoneTaken = new Map();
function phoneBusyObj() {
  const o = {}; phoneTaken.forEach((pid, phone) => { o[phone] = pid; }); return o;
}
function releasePhone(p, silent) {
  if (!p.phone) return;
  if (phoneTaken.get(p.phone) === p.id) phoneTaken.delete(p.phone);
  p.phone = null;
  if (!silent) {
    broadcast({ type: 'player_phone', id: p.id, phone: null });
    broadcast({ type: 'phone_state', phones: phoneBusyObj() });
  }
}


/* ---------- 躲猫猫小游戏（服务端权威） ----------
   一人发起当找的人（seeker），其他人走近发起人加入当躲的人（hider）；
   开始后躲藏30秒（找的人原地闭眼、服务端冻结其位置），然后寻找阶段
   时长按躲的人数算（90+45×人数，上限300秒）。寻找中双方互相看不到
   位置：服务端不向对方下发位置（小地图/画面都看不到），只有同场景
   靠近到340px内才下发（画面320px内才现身）；找的人碰到躲的人
   （同场景≤75px）即抓到，被抓的变成帮手（helper）一起找；
   全部抓到找的人赢，时间到还有人没被抓躲的人赢。
   小雷达：寻找阶段每10秒只给找人方（找的人+帮手）发一次躲的人
   大概位置（240px网格取整、室内按门口位置、不带名字），小地图上
   闪一下就消失；躲的人和旁观者收不到。 */
const HIDE_JOIN_R = 300, HIDE_REVEAL_R = 340, HIDE_CATCH_R = 75, HIDE_CAP = 12;
const HIDE_HIDE_MS = 30000;
const HIDE_RADAR_MS = 10000, HIDE_RADAR_GRID = 240; // 雷达间隔/粗略网格
const HIDE_HIDER_MAX_SPEED = 390; // 躲藏阶段躲的人客户端295，服务端同步放宽上限
let hideGame = null; // {phase,hostId,seekerId,endsAt,seekMs,players:Map id->{id,name,cohort,role,caughtBy},result,timers:[]}
const hideSeekSide = r => r === 'seeker' || r === 'helper';
function maxSpeedFor(p) {
  if (p.author) return AUTHOR_MAX_SPEED;
  const r = hideGame && hideGame.phase === 'hiding' ? hideGame.players.get(p.id) : null;
  return r && r.role === 'hider' ? HIDE_HIDER_MAX_SPEED : MAX_SPEED;
}
function hidePub() {
  if (!hideGame) return null;
  return { phase: hideGame.phase, hostId: hideGame.hostId, seekerId: hideGame.seekerId,
    endsAt: hideGame.endsAt, seekMs: hideGame.seekMs, result: hideGame.result || null,
    players: [...hideGame.players.values()].map(r => ({ id: r.id, name: r.name,
      cohort: r.cohort, role: r.role, caughtBy: r.caughtBy || null })) };
}
function hideBroadcast(event) {
  broadcast({ type: 'hide_state', hide: hidePub(), event: event || null, serverNow: Date.now() });
}
function hideClearTimers() {
  if (hideGame) hideGame.timers.forEach(t => clearTimeout(t));
  if (hideGame) hideGame.timers = [];
}
function canSeePos(viewer, target) { // 躲猫猫进行中：对方位置不下发，靠近才给
  if (!hideGame || (hideGame.phase !== 'hiding' && hideGame.phase !== 'seeking')) return true;
  const v = hideGame.players.get(viewer.id), t = hideGame.players.get(target.id);
  if (!v || !t) return true;
  if (hideSeekSide(v.role) && hideSeekSide(t.role)) return true;
  if (viewer.scene !== target.scene) return false;
  return Math.hypot(viewer.x - target.x, viewer.y - target.y) <= HIDE_REVEAL_R;
}
function hideEnd(winner, reason) {
  if (!hideGame || hideGame.phase === 'finished') return;
  hideClearTimers();
  const g = hideGame;
  g.phase = 'finished'; g.endsAt = null;
  const survivors = [...g.players.values()].filter(r => r.role === 'hider').map(r => r.name);
  const caught = [...g.players.values()].filter(r => r.role === 'helper')
    .map(r => ({ name: r.name, by: r.caughtBy || '' }));
  const seeker = g.players.get(g.seekerId);
  g.result = { winner, reason: reason || '', survivors, caught,
    seekerName: seeker ? seeker.name : '' };
  hideBroadcast(winner === 'seekers'
    ? '🏆 躲猫猫结束：躲的人全被抓到了，找的人赢！'
    : '🏆 躲猫猫结束：还有 ' + survivors.length + ' 人没被找到，躲的人赢！');
  g.timers.push(setTimeout(() => { if (hideGame === g) { hideGame = null; hideBroadcast(); } }, 5000)); // 结算5秒后清局，可再发起
}
function hideCatchCheck() { // 寻找阶段：找的人/帮手碰到躲的人即抓到
  if (!hideGame || hideGame.phase !== 'seeking') return;
  const events = [];
  const seekers = [...hideGame.players.values()].filter(r => hideSeekSide(r.role));
  for (const h of [...hideGame.players.values()].filter(r => r.role === 'hider')) {
    const hp = players.get(h.id); if (!hp) continue;
    for (const s of seekers) {
      const sp = players.get(s.id); if (!sp) continue;
      if (sp.scene === hp.scene && Math.hypot(sp.x - hp.x, sp.y - hp.y) <= HIDE_CATCH_R) {
        h.role = 'helper'; h.caughtBy = sp.name;
        events.push('🎉 ' + sp.name + ' 抓到了 ' + hp.name + '！' + hp.name + ' 加入寻找队');
        break;
      }
    }
  }
  if (!events.length) return;
  if (![...hideGame.players.values()].some(r => r.role === 'hider')) hideEnd('seekers');
  else hideBroadcast(events.join('；'));
}
function hideLeave(p) { // 退出/断线共用
  if (!hideGame || !hideGame.players.has(p.id)) return;
  const g = hideGame, r = g.players.get(p.id);
  g.players.delete(p.id);
  if (g.phase === 'lobby') {
    if (p.id === g.hostId) { hideClearTimers(); hideGame = null;
      hideBroadcast('🫣 躲猫猫取消了（发起人退出了）'); }
    else hideBroadcast(p.name + ' 退出了躲猫猫');
    return;
  }
  if (g.phase === 'finished') {
    if (!g.players.size) { hideClearTimers(); hideGame = null; hideBroadcast(); }
    else hideBroadcast();
    return;
  }
  // 进行中
  if (r.role === 'seeker') {
    const helper = [...g.players.values()].find(x => x.role === 'helper');
    if (helper) { helper.role = 'seeker'; g.seekerId = helper.id; g.hostId = helper.id;
      hideBroadcast('👀 找的人退出了，' + helper.name + ' 接替继续找！'); }
    else hideEnd('hiders', '找的人退出了');
  } else if (r.role === 'hider') {
    if (![...g.players.values()].some(x => x.role === 'hider')) hideEnd('seekers');
    else hideBroadcast(p.name + ' 退出了躲猫猫');
  } else hideBroadcast(p.name + ' 退出了躲猫猫');
}
function hideRevealTo(p) { // 移动后把靠近的对方位置补发给自己（现身用）
  if (!hideGame || (hideGame.phase !== 'hiding' && hideGame.phase !== 'seeking')) return;
  if (!hideGame.players.has(p.id) || p.ws.readyState !== 1) return;
  const list = [...players.values()]
    .filter(o => o.id !== p.id && hideGame.players.has(o.id) && canSeePos(p, o))
    .map(o => ({ id: o.id, x: Math.round(o.x), y: Math.round(o.y), dir: o.dir,
      moving: o.moving, scene: o.scene || 'outdoor', pose: o.pose || null, seat: o.seat || null }));
  if (list.length) p.ws.send(JSON.stringify({ type: 'positions', players: list }));
}
function hideRadarPing(g) { // 雷达扫描：只发给找人方，坐标粗略取整
  if (hideGame !== g || g.phase !== 'seeking') return;
  const blips = [...g.players.values()].filter(r => r.role === 'hider')
    .map(r => players.get(r.id)).filter(Boolean).map(p => {
      // 室内按所在建筑门口扫（returnX 可能为0/过期，不能只靠它，否则室内扫不到）
      const ent = p.scene !== 'outdoor' ? M.entranceById(p.scene) : null;
      const x = ent ? ent.doorX : (p.scene === 'outdoor' ? p.x : (p.returnX || p.x));
      const y = ent ? ent.doorY : (p.scene === 'outdoor' ? p.y : (p.returnY || p.y));
      return { x: Math.floor(x / HIDE_RADAR_GRID) * HIDE_RADAR_GRID + HIDE_RADAR_GRID / 2,
               y: Math.floor(y / HIDE_RADAR_GRID) * HIDE_RADAR_GRID + HIDE_RADAR_GRID / 2,
               indoor: p.scene !== 'outdoor' };
    });
  const msg = JSON.stringify({ type: 'hide_radar', at: Date.now(), blips });
  for (const r of g.players.values()) {
    if (!hideSeekSide(r.role)) continue;
    const p = players.get(r.id);
    if (p && p.ws.readyState === 1) { try { p.ws.send(msg); } catch (e) {} }
  }
}
function hideRadarLoop(g) { // 寻找开始先扫一次，之后每10秒扫一次（清局时随 timers 一起清）
  hideRadarPing(g);
  g.timers.push(setTimeout(() => {
    if (hideGame === g && g.phase === 'seeking') hideRadarLoop(g);
  }, HIDE_RADAR_MS));
}

/* ---------- 深州真实天气（Open-Meteo 免费无 key，服务端代理缓存+广播，全员一致） ----------
   每20分钟刷新；接口失败保留上次缓存，首次失败则 weather=null，客户端按本地时间兜底。 */
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast?latitude=37.99&longitude=115.56' +
  '&current=temperature_2m,weather_code,is_day,wind_speed_10m' +
  '&daily=sunrise,sunset,weather_code,temperature_2m_max,temperature_2m_min' +
  '&timezone=Asia%2FShanghai&forecast_days=1';
let weatherCache = null;
const hmToMin = s => { const m = /T(\d{2}):(\d{2})/.exec(s || ''); return m ? (+m[1]) * 60 + (+m[2]) : null; };
async function refreshWeather() {
  try {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 8000);
    const r = await fetch(WEATHER_URL, { signal: ctl.signal });
    clearTimeout(timer);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    const cur = j.current || {}, day = j.daily || {};
    const sunrise = (day.sunrise || [])[0] || '', sunset = (day.sunset || [])[0] || '';
    const next = {
      temp: cur.temperature_2m != null ? Math.round(cur.temperature_2m * 10) / 10 : null,
      code: cur.weather_code != null ? cur.weather_code : 1,
      isDay: cur.is_day != null ? cur.is_day : 1,
      wind: cur.wind_speed_10m != null ? Math.round(cur.wind_speed_10m * 10) / 10 : 0,
      sunrise: sunrise.slice(11, 16), sunset: sunset.slice(11, 16),
      sunriseMin: hmToMin(sunrise), sunsetMin: hmToMin(sunset),
      tmax: (day.temperature_2m_max || [])[0] != null ? Math.round(day.temperature_2m_max[0]) : null,
      tmin: (day.temperature_2m_min || [])[0] != null ? Math.round(day.temperature_2m_min[0]) : null,
      date: (day.time || [])[0] || '', at: Date.now()
    };
    const changed = JSON.stringify({ ...next, at: 0 }) !==
      JSON.stringify(weatherCache ? { ...weatherCache, at: 0 } : null);
    weatherCache = next;
    if (changed) broadcast({ type: 'weather', weather: weatherCache, serverNow: Date.now() });
    console.log('[weather] 深州', next.temp + '°C code=' + next.code,
      '日出' + next.sunrise, '日落' + next.sunset);
  } catch (e) {
    console.log('[weather] 拉取失败，保留缓存:', e.message);
  }
}
refreshWeather();
setInterval(refreshWeather, 20 * 60 * 1000);
// 位置增量广播：每200ms（5Hz）只发有变化的玩家
const dirty = new Set();
setInterval(() => {
  if (!dirty.size) return;
  const moved = [...dirty].map(id => players.get(id)).filter(Boolean);
  dirty.clear();
  if (moved.length) players.forEach(o => {
    if (o.ws.readyState !== 1) return;
    const list = moved.filter(p => canSeePos(o, p))
      .map(p => ({ id: p.id, x: Math.round(p.x), y: Math.round(p.y), dir: p.dir, moving: p.moving,
        scene: p.scene || 'outdoor', pose: p.pose || null, seat: p.seat || null }));
    if (list.length) o.ws.send(JSON.stringify({ type: 'positions', players: list }));
  });
}, 200);
// 心跳，清理死连接
setInterval(() => players.forEach(p => { if (p.ws.readyState === 1) p.ws.ping(); }), 30000);

wss.on('connection', ws => {
  let me = null;
  const send = o => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); };
  ws.on('message', async raw => {
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (m.type === 'join' && !me) {
      const name = clean(m.name, 12);
      const cohort = name === AUTHOR_NAME ? '' : clean(m.cohort, 6); // 作者测试不用届别
      if (!name || (name !== AUTHOR_NAME && !/^\d{4}$/.test(cohort))) return send({ type: 'join_rejected', reason: '姓名或届别不正确' });
      if (isBannedName(name)) return send({ type: 'join_rejected', reason: '这个名字不能用，换个名字吧' });
      // 作者测试在入口输口令：对了直接进并获权益，错了不进游戏（退回入口重输）
      const isAuthor = name === AUTHOR_NAME && authorCodeOk(m.authorCode);
      if (name === AUTHOR_NAME && !isAuthor) return send({ type: 'join_rejected', reason: '作者口令不正确' });
      // 凭私密凭证恢复身份（防冒充：公开 id 不能当凭证）
      let id = m.secret && bySecret.get(m.secret);
      let secret = id ? m.secret : crypto.randomBytes(24).toString('hex');
      if (!id) id = crypto.randomBytes(8).toString('hex');
      const old = players.get(id);
      if (old && old.ws !== ws) { actLeave(old, true); freeSeat(old); try { old.ws.close(); } catch (e) {} }
      const myCheckins = (checkinStore[name + '|' + cohort] || []).slice();
      me = { id, secret, ws, name, cohort, checkins: myCheckins,
        title: myCheckins.length >= M.CHECKINS.length ? CHECKIN_TITLE : null,
        gender: m.gender === 'female' ? 'female' : 'male',
        hair: /^[mf][1-4]$/.test(m.hair || '') ? m.hair : 'm1',
        x: M.SPAWN.x + (Math.random() * 60 - 30), y: M.SPAWN.y,
        dir: 'up', moving: false, activity: null,
        scene: 'outdoor', pose: null, seat: null, returnX: 0, returnY: 0,
        author: isAuthor, lastPosAt: Date.now(), lastChatAt: 0, lastNoteAt: 0, lastReplyAt: 0, lastLikeAt: 0, lastEmoteAt: 0, lastPmAt: 0, lastDormTalkAt: 0, dormTalkIdx: 0, lastDeleteAt: 0, lastAdminAt: 0, phone: null, lastGreetAt: 0, lastMemoirAt: 0 };
      players.set(id, me); bySecret.set(secret, id);
      await noteOnlinePeak(); // 破纪录则更新历史最高并落盘
      send({ type: 'welcome', id, secret, online: players.size,
        peak: peak.count, peakAt: peak.at, serverNow: Date.now(),
        players: [...players.values()].map(pub), notes: notesCache, chat: chatHistory,
        activities: actList(), weather: weatherCache,
        announce: announceCache, checkins: me.checkins, title: me.title, author: me.author,
        phoneBusy: phoneBusyObj(), memoirCount: memoirCreators.size, hide: hidePub() });
      broadcast({ type: 'player_joined', player: pub(me), online: players.size,
        peak: peak.count, peakAt: peak.at }, id);
      return;
    }
    if (!me) return; // 未 join 的连接不能做任何事（聊天/留言都以连接身份为准，忽略客户端自报 id）
    if (m.type === 'scene_enter') {
      const ent = M.entranceById(String(m.building || ''));
      const reject = reason => send({ type: 'scene_rejected', reason });
      if (!ent) return reject('这栋建筑进不去');
      if (me.scene !== 'outdoor') return reject('你已经在室内了，先出去再进');
      if (me.activity) return reject('先退出活动再进建筑');
      if (hideGame && hideGame.phase === 'hiding' && hideGame.seekerId === me.id)
        return reject('闭眼数数中，先别动 🫣');
      // 距离校验用服务端记录的位置，必须走到门口
      if (Math.hypot(me.x - ent.doorX, me.y - ent.doorY) > 120)
        return reject('要走到' + ent.label + '门口才能进去');
      releasePhone(me);
      const L = M.INTERIORS[ent.type];
      me.returnX = me.x; me.returnY = me.y; // 出门回原位置
      me.scene = ent.id; me.x = L.spawn.x; me.y = L.spawn.y;
      me.dir = 'up'; me.moving = false; me.pose = null; me.seat = null;
      me.lastPosAt = Date.now();
      send({ type: 'scene_changed', scene: me.scene, label: ent.label,
        x: Math.round(me.x), y: Math.round(me.y) });
      broadcastScene(me);
      return;
    }
    if (m.type === 'scene_exit') {
      if (me.scene === 'outdoor') return;
      const ent = M.entranceById(me.scene);
      const L = ent && M.INTERIORS[ent.type];
      if (!L) return;
      if (Math.hypot(me.x - L.exit.x, me.y - L.exit.y) > L.exit.r + 30)
        return send({ type: 'scene_rejected', reason: '走到门口（下方）才能出去' });
      freeSeat(me);
      me.scene = 'outdoor'; me.x = me.returnX; me.y = me.returnY;
      me.dir = 'down'; me.moving = false; me.lastPosAt = Date.now();
      send({ type: 'scene_changed', scene: 'outdoor', label: null,
        x: Math.round(me.x), y: Math.round(me.y) });
      broadcastScene(me);
      return;
    }
    if (m.type === 'seat_use') {
      const ent = M.entranceById(me.scene);
      const L = ent && M.INTERIORS[ent.type];
      const reject = reason => send({ type: 'scene_rejected', reason });
      if (!L) return reject('先进入建筑再坐下');
      const seat = L.seats.find(st => st.id === String(m.seat || ''));
      if (!seat) return reject('没有这个座位');
      if (me.seat === seat.id) return reject('你已经坐在这里了');
      const taker = seatTaken.get(me.scene + '/' + seat.id);
      if (taker && taker !== me.id) return reject('这个座位有人了，换一个吧');
      if (Math.hypot(me.x - seat.x, me.y - seat.y) > 95)
        return reject('走近一点再坐下');
      freeSeat(me);
      seatTaken.set(me.scene + '/' + seat.id, me.id);
      me.seat = seat.id; me.pose = seat.pose;
      me.x = seat.x; me.y = seat.y; me.dir = seat.dir; me.moving = false;
      me.lastPosAt = Date.now();
      send({ type: 'seat_changed', seat: seat.id, pose: seat.pose, action: seat.action,
        x: Math.round(me.x), y: Math.round(me.y), dir: me.dir });
      broadcastScene(me);
      return;
    }
    if (m.type === 'seat_leave') {
      if (!me.seat) return;
      const ent = M.entranceById(me.scene);
      const L = ent && M.INTERIORS[ent.type];
      const seat = L && L.seats.find(st => st.id === me.seat);
      freeSeat(me);
      if (seat) { me.x = seat.standX; me.y = seat.standY; }
      me.moving = false; me.lastPosAt = Date.now();
      send({ type: 'seat_left', x: Math.round(me.x), y: Math.round(me.y) });
      broadcastScene(me);
      return;
    }
    if (m.type === 'dorm_talk') {
      const reject = reason => send({ type: 'dorm_talk_rejected', reason });
      const ent = M.entranceById(me.scene);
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
      if (custom) { broadcastDormTalk(me, -1, custom); return; }
      const line = (me.dormTalkIdx || 0) % DORM_TALK_LINES.length;
      me.dormTalkIdx = line + 1;
      broadcastDormTalk(me, line, DORM_TALK_LINES[line]);
      return;
    }
    if (m.type === 'activity_join') {
      const z = M.zoneById(String(m.zone || ''));
      const reject = reason => send({ type: 'activity_rejected', zone: m.zone, reason });
      if (!z) return reject('没有这个活动区');
      if (me.scene !== 'outdoor') return reject('活动在室外，先出去再来');
      if (hideGame && hideGame.players.has(me.id)) return reject('先退出躲猫猫再参加活动');
      if (me.activity === z.id) return reject('你已经在这里了');
      if (me.activity) return reject('你已经在参加一个活动了，先退出再来');
      // 点击时坐标：位置同步约5Hz，服务端记录可能滞后一步；坐标合理（速度范围内）就先采纳再判定，
      // 仍防远程加入（瞬移过来的坐标会被速度校验挡下）
      const jx = Number(m.x), jy = Number(m.y);
      if (isFinite(jx) && isFinite(jy) && jx > 70 && jx < M.WORLD.w - 70 &&
          jy > 70 && jy < M.WORLD.h - 38) {
        const dtJ = Math.max((Date.now() - me.lastPosAt) / 1000, .05);
        if (Math.hypot(jx - me.x, jy - me.y) <= maxSpeedFor(me) * dtJ + 120) {
          me.x = jx; me.y = jy; me.lastPosAt = Date.now();
        }
      }
      if (!M.nearZone(z, me.x, me.y)) return reject('要走近一点才能加入');
      let a = activities.get(z.id);
      if (!a) {
        a = { zone: z.id, kind: z.kind, state: 'waiting', startedAt: null, seed: 0,
              members: new Map(),
              ball: z.kind === 'bb' ? { holder: null, state: 'free', x: z.cx, y: z.cy, flight: null } : null };
        activities.set(z.id, a);
      }
      if (a.members.size >= ACT_CAP[z.kind]) return reject(ACT_FULL_MSG[z.kind]);
      releasePhone(me);
      let slot = 0; while ([...a.members.values()].includes(slot)) slot++;
      a.members.set(me.id, slot);
      me.activity = z.id;
      let joinMsg = null;
      if (z.kind === 'bb') { // 手动操作：不传送，玩家就在原地；没人持球且球不在飞行时加入者得球
        if (a.ball.state === 'free' && a.members.size === 1) {
          a.ball.holder = me.id; a.ball.state = 'held'; a.ball.x = me.x; a.ball.y = me.y;
          joinMsg = '🏀 球在你手里：摇杆运球跑，点「投篮」！';
        } else if (a.ball.holder === me.id) joinMsg = '🏀 球在你手里';
        else joinMsg = '🏀 加入成功：跑位等传球，球落地就去捡！';
        me.lastPosAt = Date.now();
      } else {
        const spot = M.zoneSpot(z, slot); // 落点到活动站位，动画接管位置
        me.x = spot.x; me.y = spot.y; me.moving = false; me.lastPosAt = Date.now();
        dirty.add(me.id);
      }
      actRefresh(a);
      send({ type: 'activity_joined', zone: z.id, kind: z.kind, state: a.state, slot,
        message: a.state === 'waiting' ? ACT_WAIT_MSG[z.kind] : joinMsg });
      broadcastActs();
      return;
    }
    if (m.type === 'bb_shoot' || m.type === 'bb_pass') {
      const a = me.activity ? activities.get(me.activity) : null;
      const z = me.activity ? M.zoneById(me.activity) : null;
      const reject = reason => send({ type: 'activity_rejected', zone: me.activity, reason });
      if (!a || !z || z.kind !== 'bb' || !a.ball) return reject('先加入篮球场再打球');
      if (a.ball.holder !== me.id || a.ball.state !== 'held') return reject('球不在你手里');
      const now = Date.now();
      if (now - (me.lastBbAt || 0) < 1100) return reject('出手太快了，稍等一下');
      if (m.type === 'bb_pass') {
        const mates = [...a.members.keys()].filter(id => id !== me.id)
          .map(id => players.get(id)).filter(Boolean)
          .sort((p1, p2) => Math.hypot(p1.x - me.x, p1.y - me.y) - Math.hypot(p2.x - me.x, p2.y - me.y));
        if (!mates.length) return reject('场上就你一个人，没法传球');
        const to = mates[0];
        me.lastBbAt = now;
        const seq = ++bbFlightSeq;
        a.ball.holder = null; a.ball.state = 'flight';
        a.ball.flight = { seq, kind: 'pass', shooter: me.id, toId: to.id,
          fromX: me.x, fromY: me.y, landX: to.x, landY: to.y,
          startedAt: now, dur: 450 };
        setTimeout(() => bbFinishFlight(a, seq), 450);
        broadcastActs();
        return;
      }
      // 投篮：飞向最近篮筐，命中率随距离 85%→35%
      const hoop = z.hoops.slice().sort((h1, h2) =>
        Math.hypot(h1.x - me.x, h1.y - me.y) - Math.hypot(h2.x - me.x, h2.y - me.y))[0];
      const dist = Math.hypot(hoop.x - me.x, hoop.y - me.y);
      const prob = Math.max(.35, Math.min(.85, .85 - (dist - 70) * .5 / 310));
      const score = Math.random() < prob;
      const dirIn = hoop.x < z.cx ? 1 : -1; // 朝场内弹开方向
      const landX = score ? hoop.x + dirIn * 8
        : hoop.x + dirIn * (52 + Math.random() * 46);
      const landY = hoop.y + (score ? 10 : (Math.random() - .5) * 84);
      me.lastBbAt = now;
      me.moving = false;
      const seq = ++bbFlightSeq;
      const dur = Math.round(Math.max(650, Math.min(980, 560 + dist * 1.1)));
      a.ball.holder = null; a.ball.state = 'flight';
      a.ball.flight = { seq, kind: 'shot', shooter: me.id,
        fromX: me.x, fromY: me.y, hoopX: hoop.x, hoopY: hoop.y, score,
        landX: Math.max(z.x + 18, Math.min(z.x + z.w - 18, landX)),
        landY: Math.max(z.y + 18, Math.min(z.y + z.h - 18, landY)),
        startedAt: now, dur };
      a.ball.x = me.x; a.ball.y = me.y;
      setTimeout(() => bbFinishFlight(a, seq), dur);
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
      if (hideGame && hideGame.phase === 'hiding' && hideGame.seekerId === me.id)
        return; // 躲藏阶段找的人原地闭眼，位置冻结（防偷看跟随）
      if (me.scene !== 'outdoor') {
        // 室内移动：坐/躺时不接受位置上报（动摇杆由客户端先发 seat_leave 站起）
        if (me.seat) return send({ type: 'correction', x: Math.round(me.x), y: Math.round(me.y) });
        const nowI = Date.now(), dtI = Math.max((nowI - me.lastPosAt) / 1000, .05);
        if (Math.hypot(x - me.x, y - me.y) > maxSpeedFor(me) * dtI + 40 ||
            M.interiorHits(me.scene, x, y, 14)) {
          return send({ type: 'correction', x: Math.round(me.x), y: Math.round(me.y) });
        }
        me.x = x; me.y = y; me.lastPosAt = nowI;
        me.dir = ['up','down','left','right'].includes(m.dir) ? m.dir : me.dir;
        me.moving = !!m.moving;
        dirty.add(me.id);
        hideRevealTo(me); hideCatchCheck();
        return;
      }
      if (me.activity) {
        const a = activities.get(me.activity);
        const z = M.zoneById(me.activity);
        if (z && z.kind === 'bb') {
          // 篮球手动操作：自由跑动；跑出球场较远（>110px）自动退出，球留在场内
          if (x < z.x - 110 || x > z.x + z.w + 110 || y < z.y - 110 || y > z.y + z.h + 110) {
            actLeave(me);
            send({ type: 'activity_left', x: Math.round(me.x), y: Math.round(me.y) });
          }
          // 否则落到下方正常移动校验
        } else {
          if (a && a.state === 'playing') return; // 动画接管，忽略位置上报（不拉回）
          if (z && !M.nearZone(z, x, y)) actLeave(me); // 等待中走远，自动取消等待
          else if (a) return; // 等待中站在站位，忽略上报
        }
      }
      const now = Date.now(), dt = Math.max((now - me.lastPosAt) / 1000, .05);
      const dist = Math.hypot(x - me.x, y - me.y);
      if (dist > maxSpeedFor(me) * dt + 40) { // 瞬移/加速：拉回（作者解锁后放宽）
        return send({ type: 'correction', x: Math.round(me.x), y: Math.round(me.y) });
      }
      if (M.hits(x, y, 14)) return send({ type: 'correction', x: Math.round(me.x), y: Math.round(me.y) });
      me.x = x; me.y = y; me.lastPosAt = now;
      me.dir = ['up','down','left','right'].includes(m.dir) ? m.dir : me.dir;
      me.moving = !!m.moving;
      dirty.add(me.id);
      if (me.phone) { // 打着电话走远自动挂断释放
        const ph = M.phoneById(me.phone);
        if (!ph || Math.hypot(me.x - ph.cx, me.y - ph.cy) > 340) releasePhone(me);
      }
      hideRevealTo(me); hideCatchCheck();
      // 篮球：碰到自由球即得球（先到先得，服务端判定）
      if (me.activity) {
        const a = activities.get(me.activity);
        if (a && a.kind === 'bb' && a.ball && a.ball.state === 'free' &&
            Math.hypot(me.x - a.ball.x, me.y - a.ball.y) <= 40) {
          a.ball.holder = me.id; a.ball.state = 'held';
          a.ball.x = me.x; a.ball.y = me.y;
          broadcastActs();
        }
      }
    } else if (m.type === 'profile') {
      const newName = clean(m.name, 12);
      if (newName && isBannedName(newName)) return send({ type: 'profile_rejected', reason: '这个名字不能用，换个名字吧',
        profile: { name: me.name, cohort: me.cohort, gender: me.gender, hair: me.hair } });
      // 改形象改成作者测试同样要在入口输对口令（已解锁的保持权益，不用重输）
      if (newName === AUTHOR_NAME && !me.author && !authorCodeOk(m.authorCode))
        return send({ type: 'profile_rejected', reason: '作者口令不正确',
          profile: { name: me.name, cohort: me.cohort, gender: me.gender, hair: me.hair } });
      me.name = newName || me.name;
      if (me.name === AUTHOR_NAME && !me.author) { // 入口口令对了，直接获权益
        me.author = true;
        send({ type: 'author_unlocked' });
        broadcast({ type: 'player_author', id: me.id, author: true });
      }
      if (me.author && me.name !== AUTHOR_NAME) { // 改名离开作者身份，特权立即失效
        me.author = false;
        broadcast({ type: 'player_author', id: me.id, author: false });
      }
      if (me.name === AUTHOR_NAME) me.cohort = ''; // 作者测试无届别
      else if (/^\d{4}$/.test(m.cohort || '')) me.cohort = m.cohort;
      me.gender = m.gender === 'female' ? 'female' : 'male';
      if (/^[mf][1-4]$/.test(m.hair || '')) me.hair = m.hair;
      broadcast({ type: 'player_joined', player: pub(me), online: players.size,
        peak: peak.count, peakAt: peak.at }, me.id);
    } else if (m.type === 'chat') {
      const text = clean(m.text, 120);
      if (!text || Date.now() - me.lastChatAt < 600) return;
      me.lastChatAt = Date.now();
      const msg = { type: 'chat', id: me.id, name: me.name, cohort: me.cohort, text, at: Date.now(), author: !!me.author };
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
      if (me.scene !== 'outdoor')
        return send({ type: 'note_rejected', reason: '留言墙在大门旁，先出去再留言' });
      // 服务端校验：必须站在留言墙边（用服务端记录的位置，客户端改不了）
      if (Math.hypot(me.x - M.WALL.cx, me.y - M.WALL.cy) > M.WALL.radius)
        return send({ type: 'note_rejected', reason: '要走到大门旁的留言墙边才能留言' });
      me.lastNoteAt = Date.now();
      const note = { name: me.name, cohort: me.cohort, text, at: Date.now(), image, likeBy: [], likes: 0, replies: [] };
      try { await saveNote(note); } catch (e) {
        console.error('[note] 保存失败', e.message);
        return send({ type: 'note_rejected', reason: '保存失败，请稍后再试' });
      }
      notesCache.push(note);
      if (notesCache.length > 200) notesCache = notesCache.slice(-200);
      broadcast({ type: 'note_added', note });
    } else if (m.type === 'note_reply') {
      // 回复留言：身份以连接为准（忽略客户端自报名字），须站在留言墙边
      const reject = reason => send({ type: 'note_reply_rejected', noteId: Number(m.noteId) || null, reason });
      const noteId = Number(m.noteId);
      if (!Number.isInteger(noteId) || noteId <= 0) return reject('这条留言不存在了');
      if (typeof m.text !== 'string') return reject('回复不能为空');
      const text = clean(m.text, 300);
      if (!text) return reject('回复不能为空');
      if ([...text].length > 100) return reject('回复太长啦，100字以内');
      if (Date.now() - me.lastReplyAt < 3000) return reject('回复太频繁，稍等几秒');
      if (me.scene !== 'outdoor') return reject('留言墙在大门旁，先出去再回复');
      if (Math.hypot(me.x - M.WALL.cx, me.y - M.WALL.cy) > M.WALL.radius)
        return reject('要走到大门旁的留言墙边才能回复');
      let exists = false;
      try { exists = await noteExists(noteId); } catch (e) {
        console.error('[reply] 查询留言失败', e.message);
        return reject('保存失败，请稍后再试');
      }
      if (!exists) return reject('这条留言不存在了');
      me.lastReplyAt = Date.now();
      const reply = { noteId, name: me.name, cohort: me.cohort, text, at: Date.now(), likeBy: [], likes: 0 };
      try { await saveReply(reply); } catch (e) {
        console.error('[reply] 保存失败', e.message);
        return reject('保存失败，请稍后再试');
      }
      const target = notesCache.find(n => n.id === noteId);
      if (target) { target.replies = target.replies || []; target.replies.push(reply);
        if (target.replies.length > 200) target.replies = target.replies.slice(-200); }
      broadcast({ type: 'note_reply_added', noteId, reply });
    } else if (m.type === 'note_like') {
      // 点赞/取消：留言或回复，一人一赞（身份=名字|届别），身份以连接为准
      const reject = reason => send({ type: 'note_like_rejected', noteId: Number(m.noteId) || null, replyId: m.replyId != null ? Number(m.replyId) : null, reason });
      const noteId = Number(m.noteId);
      const replyId = m.replyId != null ? Number(m.replyId) : null;
      if (!Number.isInteger(noteId) || noteId <= 0) return reject('这条留言不存在了');
      if (replyId != null && (!Number.isInteger(replyId) || replyId <= 0)) return reject('这条回复不存在了');
      if (Date.now() - me.lastLikeAt < 300) return reject('点太快啦');
      const note = notesCache.find(n => n.id === noteId);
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
      try { await saveLikes(noteId, replyId, target.likeBy); } catch (e) {
        console.error('[like] 保存失败', e.message);
      }
      broadcast({ type: 'note_liked', noteId, replyId, likes: target.likes,
        likeBy: target.likeBy, by: key, liked });
    } else if (m.type === 'author_unlock' || m.type === 'admin_unlock') {
      // 作者特权解锁：名字必须是「作者测试」且口令正确（服务端校验），
      // 解锁状态只挂在本次连接上，断线/改名即失效，别人起同名没口令也解锁不了
      const rejectType = m.type === 'admin_unlock' ? 'admin_rejected' : 'author_rejected';
      if (Date.now() - me.lastAdminAt < 1000)
        return send({ type: rejectType, reason: '试太快啦，稍等一下' });
      me.lastAdminAt = Date.now();
      if (me.name !== AUTHOR_NAME)
        return send({ type: rejectType, reason: '只有作者本人能解锁' });
      if (!authorCodeOk(m.code))
        return send({ type: rejectType, reason: '口令不正确' });
      me.author = true;
      send({ type: 'author_unlocked' });
      if (m.type === 'admin_unlock') send({ type: 'admin_unlocked' });
      broadcast({ type: 'player_author', id: me.id, author: true });
    } else if (m.type === 'note_delete') {
      // 删除留言/回复：作者本人（名字+届别与连接身份一致）或管理员（口令校验）；
      // 不限位置（同点赞）。注意身份是入场自报的名字+届别，同名同届可冒充删，
      // 与点赞/打卡同一身份模型；删他人留言必须有作者口令。
      const reject = reason => send({ type: 'note_delete_rejected', noteId: Number(m.noteId) || null, replyId: m.replyId != null ? Number(m.replyId) : null, reason });
      const noteId = Number(m.noteId);
      const replyId = m.replyId != null ? Number(m.replyId) : null;
      if (!Number.isInteger(noteId) || noteId <= 0) return reject('这条留言不存在了');
      if (replyId != null && (!Number.isInteger(replyId) || replyId <= 0)) return reject('这条回复不存在了');
      if (Date.now() - me.lastDeleteAt < 400) return reject('删太快啦，稍等一下');
      let target = null;
      try { target = await findNoteTarget(noteId, replyId); } catch (e) {
        console.error('[delete] 查询失败', e.message);
        return reject('删除失败，请稍后再试');
      }
      if (!target) return reject(replyId ? '这条回复不存在了' : '这条留言不存在了');
      const isOwn = target.name === me.name && String(target.cohort) === String(me.cohort);
      const isAdmin = !!me.author || (me.name === AUTHOR_NAME && m.code != null && authorCodeOk(m.code));
      if (!isOwn && !isAdmin)
        return reject(m.code != null ? '口令不正确' : '只能删除自己的留言');
      me.lastDeleteAt = Date.now();
      try { await deleteNoteTarget(noteId, replyId); } catch (e) {
        console.error('[delete] 保存失败', e.message);
        return reject('删除失败，请稍后再试');
      }
      broadcast({ type: 'note_deleted', noteId, replyId });
    } else if (m.type === 'emote') {
      // 动作表情：挥手/跳/比心/鼓掌，同场景广播，冷却防刷
      const KINDS = ['wave', 'jump', 'heart', 'clap'];
      if (!KINDS.includes(m.kind)) return;
      if (Date.now() - me.lastEmoteAt < 1200)
        return send({ type: 'emote_rejected', reason: '动作太频繁，稍等一下' });
      me.lastEmoteAt = Date.now();
      const s2 = JSON.stringify({ type: 'emote', id: me.id, kind: m.kind,
        scene: me.scene, at: Date.now() });
      players.forEach(o => { if (o.scene === me.scene && o.ws.readyState === 1) o.ws.send(s2); });
    } else if (m.type === 'npc_greet') {
      // 和作者NPC打招呼：须站在大门口NPC旁，回应随机一句全员广播，冷却防刷
      if (me.scene !== 'outdoor' ||
          Math.hypot(me.x - M.AUTHOR_NPC.x, me.y - M.AUTHOR_NPC.y) > M.AUTHOR_NPC.radius + 40)
        return send({ type: 'npc_greet_rejected', reason: '走近大门口的谢承1再打招呼' });
      if (Date.now() - me.lastGreetAt < 2500)
        return send({ type: 'npc_greet_rejected', reason: '刚打过招呼啦，稍等一下' });
      me.lastGreetAt = Date.now();
      const replies = M.AUTHOR_NPC.replies;
      broadcast({ type: 'npc_greet', id: me.id,
        text: replies[Math.floor(Math.random() * replies.length)],
        kind: Math.random() < .5 ? 'wave' : 'heart', at: Date.now() });
    } else if (m.type === 'checkin') {
      const reject = reason => send({ type: 'checkin_rejected', reason });
      const spot = M.checkinById(String(m.spot || ''));
      if (!spot) return reject('没有这个打卡点');
      if (me.scene !== 'outdoor') return reject('打卡点在室外，先出去');
      if (me.checkins.includes(spot.id)) return reject('这里已经打过卡啦');
      if (Math.hypot(me.x - spot.x, me.y - spot.y) > spot.radius)
        return reject('走近「' + spot.label + '」再打卡');
      me.checkins.push(spot.id);
      try { await saveCheckin(me.name + '|' + me.cohort, me.checkins); } catch (e) {
        console.error('[checkin] 保存失败', e.message);
        return reject('保存失败，请稍后再试');
      }
      const done = me.checkins.length >= M.CHECKINS.length;
      const newTitle = done && !me.title;
      if (done) me.title = CHECKIN_TITLE;
      send({ type: 'checkin_done', spot: spot.id, label: spot.label,
        checkins: me.checkins, total: M.CHECKINS.length, title: me.title });
      if (newTitle) broadcast({ type: 'player_title', id: me.id, title: me.title });
    } else if (m.type === 'pm') {
      // 私聊：只有两人可见，服务端按连接身份转发
      const reject = reason => send({ type: 'pm_rejected', reason });
      const to = players.get(String(m.toId || ''));
      if (!to || to.id === me.id) return reject('对方不在线了');
      if (typeof m.text !== 'string') return reject('消息不能为空');
      const text = clean(m.text, 300);
      if (!text) return reject('消息不能为空');
      if ([...text].length > 120) return reject('太长啦，120字以内');
      if (Date.now() - me.lastPmAt < 600) return reject('发太快啦，稍等一下');
      me.lastPmAt = Date.now();
      const at = Date.now();
      if (to.ws.readyState === 1) to.ws.send(JSON.stringify({ type: 'pm',
        fromId: me.id, fromName: me.name, fromCohort: me.cohort, text, at }));
      send({ type: 'pm_sent', toId: to.id, text, at });
    } else if (m.type === 'announce_publish' || m.type === 'announce_clear') {
      const reject = reason => send({ type: 'announce_rejected', reason });
      // 发公告权利只在作者特权（已解锁，或作者测试+口令），其他名字有口令也不行
      if (!me.author && !(me.name === AUTHOR_NAME && authorCodeOk(m.code)))
        return reject('口令不正确');
      if (m.type === 'announce_clear') {
        try { await saveAnnounce(null); } catch (e) { return reject('保存失败，请稍后再试'); }
        broadcast({ type: 'announce', announce: null });
        return;
      }
      const title = clean(m.title, 60), body = clean(m.body, 500);
      if (!title) return reject('公告标题不能为空');
      if ([...title].length > 30) return reject('标题太长啦，30字以内');
      if ([...body].length > 200) return reject('正文太长啦，200字以内');
      const a = { title, body, at: Date.now() };
      try { await saveAnnounce(a); } catch (e) {
        console.error('[announce] 保存失败', e.message);
        return reject('保存失败，请稍后再试');
      }
      broadcast({ type: 'announce', announce: a });
    } else if (m.type === 'phone_use') {
      // 拿起墙式电话：须站在电话墙边，每台一台一人
      const reject = reason => send({ type: 'phone_rejected', reason });
      const ph = M.phoneById(String(m.phone || ''));
      if (!ph) return reject('没有这台电话');
      if (me.scene !== 'outdoor') return reject('电话墙在室外，先出去再打');
      if (me.activity) return reject('先退出活动再打电话');
      if (hideGame && hideGame.players.has(me.id)) return reject('先退出躲猫猫再打电话');
      const wall = M.phoneWallById(ph.wall);
      if (!M.nearPhoneWall(wall, me.x, me.y))
        return reject('要走到电话墙边才能打电话');
      const taker = phoneTaken.get(ph.id);
      if (taker && taker !== me.id) return reject('这台电话有人在打，换一台吧');
      if (me.phone && me.phone !== ph.id) releasePhone(me, true);
      me.phone = ph.id; me.moving = false;
      phoneTaken.set(ph.id, me.id);
      broadcast({ type: 'player_phone', id: me.id, phone: ph.id });
      broadcast({ type: 'phone_state', phones: phoneBusyObj() });
    } else if (m.type === 'phone_leave') {
      releasePhone(me);
    } else if (m.type === 'hide_create' || m.type === 'hide_join' ||
               m.type === 'hide_leave' || m.type === 'hide_start' || m.type === 'hide_cancel') {
      const reject = reason => send({ type: 'hide_rejected', reason });
      if (m.type === 'hide_create') {
        if (hideGame && hideGame.phase !== 'finished') return reject('已经有一局躲猫猫了，等这局结束再发起');
        if (hideGame) { hideClearTimers(); hideGame = null; } // 结算期可直接开新局
        if (me.scene !== 'outdoor') return reject('在室外发起躲猫猫吧');
        if (me.activity) return reject('先退出活动再发起躲猫猫');
        hideGame = { phase: 'lobby', hostId: me.id, seekerId: me.id, endsAt: null,
          seekMs: 0, result: null, timers: [],
          players: new Map([[me.id, { id: me.id, name: me.name, cohort: me.cohort, role: 'seeker' }]]) };
        const g = hideGame;
        g.timers.push(setTimeout(() => { // 3分钟没人加入/没开始自动取消
          if (hideGame === g && g.phase === 'lobby') { hideGame = null;
            hideBroadcast('🫣 躲猫猫等太久没开始，自动取消了'); } }, 180000));
        hideBroadcast('🫣 ' + me.name + ' 发起了躲猫猫！走到他身边点「加入躲猫猫」');
      } else if (m.type === 'hide_join') {
        if (!hideGame || hideGame.phase !== 'lobby') return reject('现在没有能加入的躲猫猫');
        if (hideGame.players.has(me.id)) return reject('你已经在躲猫猫里了');
        if (hideGame.players.size >= HIDE_CAP) return reject('这局躲猫猫人满了');
        if (me.scene !== 'outdoor') return reject('先出去，走到发起人身边再加入');
        if (me.activity) return reject('先退出活动再加入躲猫猫');
        const host = players.get(hideGame.hostId);
        if (!host || host.scene !== 'outdoor' ||
            Math.hypot(me.x - host.x, me.y - host.y) > HIDE_JOIN_R)
          return reject('要走到发起人身边才能加入');
        hideGame.players.set(me.id, { id: me.id, name: me.name, cohort: me.cohort, role: 'hider' });
        hideBroadcast('🙋 ' + me.name + ' 加入了躲猫猫（共 ' + hideGame.players.size + ' 人）');
      } else if (m.type === 'hide_leave') {
        hideLeave(me);
      } else if (m.type === 'hide_cancel') {
        if (!hideGame || hideGame.hostId !== me.id) return reject('只有发起人能取消');
        hideClearTimers(); hideGame = null;
        hideBroadcast('🫣 躲猫猫被发起人取消了');
      } else if (m.type === 'hide_start') {
        if (!hideGame || hideGame.phase !== 'lobby') return reject('现在不能开始');
        if (hideGame.hostId !== me.id) return reject('只有发起人能开始');
        const hiders = [...hideGame.players.values()].filter(r => r.role === 'hider').length;
        if (hiders < 1) return reject('至少要有一个人加入才能开始');
        hideClearTimers();
        const g = hideGame;
        g.phase = 'hiding'; g.endsAt = Date.now() + HIDE_HIDE_MS;
        g.seekMs = Math.min(300, 90 + 45 * hiders) * 1000; // 寻找时间按躲的人数算
        g.timers.push(setTimeout(() => {
          if (hideGame !== g || g.phase !== 'hiding') return;
          g.phase = 'seeking'; g.endsAt = Date.now() + g.seekMs;
          hideBroadcast('👀 躲好了吗？开始找啦！寻找时间 ' + Math.round(g.seekMs / 1000) +
            ' 秒（小地图雷达每10秒扫一次躲的人大概位置）');
          hideRadarLoop(g);
          g.timers.push(setTimeout(() => {
            if (hideGame === g && g.phase === 'seeking') hideEnd('hiders');
          }, g.seekMs));
        }, HIDE_HIDE_MS));
        hideBroadcast('🫣 躲猫猫开始！躲的人有 30 秒藏好（可以进建筑躲），找的人闭眼数数');
      }
    } else if (m.type === 'memoir_created') {
      // 创建回忆录计数：身份以连接为准（名字+届别去重），限速防刷
      const now = Date.now();
      if (now - me.lastMemoirAt < 2000)
        return send({ type: 'memoir_count', memoirCount: memoirCreators.size });
      me.lastMemoirAt = now;
      await noteMemoirCreated(me.name + '|' + me.cohort);
      broadcast({ type: 'memoir_count', memoirCount: memoirCreators.size });
    }
  });
  ws.on('close', () => {
    if (me && players.get(me.id) === me) {
      actLeave(me, true); freeSeat(me); releasePhone(me); hideLeave(me); // 断线自动退出活动/躲猫猫、释放座位和电话
      players.delete(me.id);
      broadcast({ type: 'player_left', id: me.id, online: players.size,
        peak: peak.count, peakAt: peak.at });
      broadcastActs();
    }
  });
});

initStore().then(async () => {
  const n = await loadNotes();
  await loadCheckins(); await loadAnnounce(); await loadPeak(); await loadMemoirCreators();
  return n;
}).then(n => {
  notesCache = n;
  server.listen(PORT, () => console.log(`[campus] http://localhost:${PORT}  留言 ${n.length} 条`));
}).catch(e => { console.error('启动失败', e); process.exit(1); });
