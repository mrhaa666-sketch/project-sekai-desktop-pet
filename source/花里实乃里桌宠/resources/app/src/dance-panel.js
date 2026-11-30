'use strict';
// 编舞面板
const api = window.panelAPI;
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let cat = { moves: [], faces: [] }, plan = { title: '', bpm: 120, items: [] }, music = null, vmds = [], playingIdx = -1, total = 0;
const FACE_ZH = { neutral: '平常', smile: '微笑', happy: '开心', closed_happy: '眯眼笑', wink: '眨左眼', wink_r: '眨右眼', cool: '认真', shy: '害羞', surprised: '惊讶' };
const HAND_ZH = { down: '垂下', hip: '叉腰', chest: '胸前', clap: '拍手', heart: '比心', up: '举高', side: '平举', front: '前伸', cheek: '脸旁', heart_chest: '按胸口' };
const IDEAS = ['活泼的偶像舞，要比心', '慢慢的、温柔的舞', '帅气一点、有力量的舞', '跳着打招呼，最后鞠躬'];

function setMsg(id, t, cls = '') { const el = $(id); el.textContent = t || ''; el.className = 'msg' + (cls ? ' ' + cls : ''); }
const moveDesc = (n) => (cat.moves.find((m) => m.name === n) || {}).desc || n;
const shortDesc = (n) => moveDesc(n).split(/[（，,(]/)[0];
const spb = () => 60 / (+plan.bpm || 120);

function itemLabel(it) {
  if (it.vmd) return `动作文件「${esc(it.vmd)}」${it.from || it.to ? `（${(+it.from || 0).toFixed(1)}–${it.to !== undefined ? (+it.to).toFixed(1) : '结尾'} 秒）` : ''}`;
  if (it.pose) {
    const p = it.pose, parts = [];
    if (p.left_hand) parts.push('左手' + (HAND_ZH[p.left_hand] || '自定'));
    if (p.right_hand) parts.push('右手' + (HAND_ZH[p.right_hand] || '自定'));
    if (p.bend) parts.push('前倾'); if (p.lean) parts.push('侧歪'); if (p.turn) parts.push('转身');
    return '自定义姿势：' + (parts.join('、') || '站好');
  }
  return esc(shortDesc(it.move)) + (it.mirror ? '（反向）' : '');
}
function itemDur(it) {
  if (it.vmd) { const v = vmds.find((x) => x.id === it.vmd); const d = v && v.duration ? Math.min(v.duration, it.to ?? v.duration) - (it.from || 0) : 0; return d / (it.speed || 1); }
  return (it.beats || 4) * spb();
}
function render() {
  const ol = $('seq');
  if (!plan.items.length) { ol.innerHTML = '<div class="empty">舞单是空的。在上面说一句想看什么舞，或者从这里一个个加舞步。</div>'; }
  else {
    ol.innerHTML = plan.items.map((it, i) => `<li class="${i === playingIdx ? 'on' : ''}"><span class="n">${i + 1}</span><span class="what" title="${esc(it.move ? moveDesc(it.move) : '')}">${itemLabel(it)}</span>`
      + `<span class="meta">${it.vmd ? itemDur(it).toFixed(1) + ' 秒' : it.beats + ' 拍'}${it.face ? ' · ' + (FACE_ZH[it.face] || it.face) : ''}${it.sing ? ' · 唱' : ''}</span>`
      + `<button data-a="up" data-i="${i}" title="上移">↑</button><button data-a="down" data-i="${i}" title="下移">↓</button><button data-a="del" data-i="${i}" title="删掉">×</button></li>`).join('');
  }
  total = plan.items.reduce((s, it) => s + itemDur(it), 0);
  $('total').textContent = plan.items.length ? `${plan.items.length} 段 · 约 ${Math.round(total)} 秒${plan.title ? ' · 《' + plan.title + '》' : ''}` : '';
  $('bpm').value = plan.bpm || 120;
}
$('seq').onclick = (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const i = +b.dataset.i, a = b.dataset.a, L = plan.items;
  if (a === 'del') L.splice(i, 1);
  if (a === 'up' && i > 0) [L[i - 1], L[i]] = [L[i], L[i - 1]];
  if (a === 'down' && i < L.length - 1) [L[i + 1], L[i]] = [L[i], L[i + 1]];
  render();
};

function fillMoves() {
  const sel = $('addMove');
  sel.innerHTML = cat.moves.map((m) => `<option value="m:${m.name}">${esc(shortDesc(m.name))}（${m.beats} 拍）</option>`).join('')
    + vmds.map((v) => `<option value="v:${esc(v.id)}">动作文件：${esc(v.id)}</option>`).join('');
  sel.onchange = () => { const v = sel.value; if (v.startsWith('m:')) { const m = cat.moves.find((x) => x.name === v.slice(2)); $('beats').value = m ? m.beats * 2 : 4; } };
}
$('add').onclick = () => {
  const v = $('addMove').value; if (!v) return;
  if (v.startsWith('v:')) plan.items.push({ vmd: v.slice(2) });
  else plan.items.push({ move: v.slice(2), beats: Math.max(1, Math.min(32, +$('beats').value || 4)), ...($('mirror').checked ? { mirror: true } : {}) });
  render();
};
$('bpm').onchange = () => { plan.bpm = Math.max(60, Math.min(200, +$('bpm').value || 120)); render(); };
$('clear').onclick = () => { plan.items = []; plan.title = ''; render(); };

function play() {
  if (!plan.items.length) { setMsg('playMsg', '舞单是空的', 'err'); return; }
  api.send({ type: 'play', plan: { ...plan, withMusic: !!music }, useMusic: !!music });
  setMsg('playMsg', music ? `跟着《${music.name}》跳……` : '开始跳！');
}
$('play').onclick = play;
$('stop').onclick = () => api.send({ type: 'stop' });

/* ---------- 让她编舞 ---------- */
let busy = false;
async function choreo(text, autoPlay = true) {
  if (busy) return;
  busy = true; $('go').disabled = true; setMsg('goMsg', '她在想怎么跳……');
  const r = await api.choreo(text);
  busy = false; $('go').disabled = false;
  if (r.error) { setMsg('goMsg', r.error, 'err'); return; }
  plan = { ...r.plan, items: r.plan.items };
  render();
  setMsg('goMsg', (r.fallback ? '（没接聊天模型，用的是内置的一套）\n' : '') + `编好了${plan.title ? '《' + plan.title + '》' : ''}：${plan.items.length} 段，BPM ${plan.bpm}`, 'ok');
  if (r.reply) api.say({ t: r.reply, ja: r.ja, m: 'excited', a: 'cheer' });
  if (autoPlay) setTimeout(play, r.reply ? 1800 : 200);
}
$('go').onclick = () => choreo($('want').value.trim());
$('want').addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) choreo($('want').value.trim()); });
$('ideas').innerHTML = IDEAS.map((t) => `<span class="chip">${esc(t)}</span>`).join('');
$('ideas').onclick = (e) => { const c = e.target.closest('.chip'); if (c) { $('want').value = c.textContent; } };
api.onRequest(({ text, auto }) => { $('want').value = text || ''; if (text) choreo(text, auto !== false); });

/* ---------- 音乐 ---------- */
$('music').onclick = async () => {
  const r = await api.musicPick();
  if (r.error) { $('musicInfo').textContent = r.error; return; }
  if (r.ok) $('musicInfo').textContent = `正在分析《${r.name}》……`;
};
$('musicClear').onclick = () => api.musicClear();

/* ---------- vmd ---------- */
function renderVmds() {
  $('vmds').innerHTML = vmds.length ? vmds.map((v) => `<div><span>${esc(v.id)}</span><span class="sub" style="flex:none">${v.duration ? v.duration.toFixed(1) + ' 秒' : (v.error ? '读不了' : '…')}</span><button class="small" data-add="${esc(v.id)}">加到舞单</button><button class="small" data-del="${esc(v.id)}">删除</button></div>`).join('') : '<div class="sub">还没有导入。</div>';
  fillMoves();
}
$('vmds').onclick = async (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.add) { plan.items.push({ vmd: b.dataset.add }); render(); }
  if (b.dataset.del) { const r = await api.vmdRemove(b.dataset.del); vmds = mergeInfo(r.list); plan.items = plan.items.filter((it) => it.vmd !== b.dataset.del); renderVmds(); render(); }
};
const mergeInfo = (list) => list.map((v) => ({ ...v, duration: v.duration || (vmds.find((x) => x.id === v.id) || {}).duration || null }));
$('vmdAdd').onclick = async () => {
  const r = await api.vmdImport();
  if (r.canceled) return;
  if (r.error) return;
  vmds = mergeInfo(r.list); renderVmds();
  if (r.bad && r.bad.length) setMsg('playMsg', '没导入：' + r.bad.join('、'), 'err');
};

/* ---------- 舞台的消息 ---------- */
api.onEvent((ev) => {
  if (ev.type === 'status') { playingIdx = ev.index; render(); $('prog').style.width = (100 * Math.min(1, ev.t / (ev.total || 1))) + '%'; }
  if (ev.type === 'playing') { playingIdx = -1; render(); }
  if (ev.type === 'done' || ev.type === 'stopped' || ev.type === 'closed') { playingIdx = -1; render(); $('prog').style.width = ev.type === 'done' ? '100%' : '0'; if (ev.type === 'done') setMsg('playMsg', '跳完了！', 'ok'); }
  if (ev.type === 'music-info') {
    if (ev.error) { $('musicInfo').textContent = ev.error; music = null; }
    else if (ev.cleared) { music = null; $('musicInfo').textContent = '没有音乐（按下面的 BPM 跳）'; }
    else { music = ev; plan.bpm = ev.bpm; $('musicInfo').textContent = `《${ev.name}》 ${Math.floor(ev.duration / 60)}:${String(Math.round(ev.duration % 60)).padStart(2, '0')} · BPM ${ev.bpm}`; render(); }
    $('musicClear').hidden = !music;
  }
  if (ev.type === 'vmd-info') { const v = vmds.find((x) => x.id === ev.id); if (v) { v.duration = ev.duration || null; v.error = ev.error; } else vmds.push({ id: ev.id, duration: ev.duration, error: ev.error }); renderVmds(); render(); }
  if (ev.type === 'error') setMsg('playMsg', '舞台出错：' + ev.error, 'err');
});

/* ---------- 舞台设置 ---------- */
$('openStage').onclick = () => api.openStage();
$('clip').onchange = () => api.send({ type: 'clipfix', on: $('clip').checked });
$('zoom').oninput = () => api.send({ type: 'zoom', value: +$('zoom').value });

/* ---------- 保存的舞单 ---------- */
async function loadPlans(o) {
  o = o || await api.plans();
  $('plans').innerHTML = '<option value="">保存过的舞单…</option>' + Object.keys(o).map((n) => `<option>${esc(n)}</option>`).join('');
  $('plans').onchange = () => { const n = $('plans').value; if (n && o[n]) { plan = JSON.parse(JSON.stringify(o[n])); render(); } };
}
$('save').onclick = async () => {
  if (!plan.items.length) { setMsg('playMsg', '舞单是空的', 'err'); return; }
  const name = (plan.title || '').trim() || prompt2();
  const r = await api.planSave(name, plan);
  if (r.ok) { setMsg('playMsg', `已保存《${name}》`, 'ok'); loadPlans(r.plans); }
};
const prompt2 = () => '我的舞 ' + new Date().toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
$('del').onclick = async () => { const n = $('plans').value; if (!n) return; const r = await api.planRemove(n); loadPlans(r.plans); };

(async () => {
  cat = await api.catalog();
  vmds = cat.vmds || [];
  music = cat.music;
  if (music) { $('musicInfo').textContent = `《${music.name}》 · BPM ${music.bpm}`; $('musicClear').hidden = false; plan.bpm = music.bpm; }
  $('api').textContent = cat.hasChat ? '聊天模型已连接' : '没接聊天模型（会用内置舞单）';
  $('api').className = 'pill' + (cat.hasChat ? ' ok' : '');
  renderVmds(); render(); loadPlans();
})();
