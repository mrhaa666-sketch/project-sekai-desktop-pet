'use strict';
/* 小提琴窗口：写简谱 → 用小提琴音色拉出来；内置几首独奏曲；可以保存、导出 WAV / MIDI；拉的时候告诉冬弥 */
const $ = (id) => document.getElementById(id);
const api = window.synthAPI;
const msg = (t, cls = '') => { $('msg').textContent = t; $('msg').className = cls; };

let mineLoaded = false;   // 现在框里是他写的曲子，或内置的独奏曲（由他来拉）
let ac = null, src = null, raf = 0, cache = { text: null, buf: null, score: null };
const ctx = () => (ac || (ac = new AudioContext()));

/* ---------- 预览：把每个音包成一个可以高亮的块 ---------- */
let spans = [];
function buildPreview(text, score) {
  const pv = $('preview');
  pv.textContent = '';
  spans = [];
  if (!score || !score.notes.length) return;
  let pos = 0;
  for (const n of score.notes) {
    const [a, b] = n.src;
    if (a > pos) pv.appendChild(document.createTextNode(text.slice(pos, a)));
    const sp = document.createElement('span');
    sp.className = 'n'; sp.textContent = text.slice(a, b);
    pv.appendChild(sp); spans.push(sp);
    pos = b;
  }
  if (pos < text.length) pv.appendChild(document.createTextNode(text.slice(pos)));
}

function check() {
  const text = $('score').value;
  const score = Jianpu.parse(text);
  if (score.error) {
    msg(`第 ${text.slice(0, score.error.pos).split('\n').length} 行：${score.error.msg}`, 'err');
    buildPreview('', null);
    return null;
  }
  if (!score.notes.length) { msg('还没有写音符'); buildPreview('', null); return null; }
  const sec = score.total * 60 / score.bpm;
  msg(`${score.notes.length} 个音 · 1=${score.key} · ♩=${score.bpm} · 大约 ${sec < 60 ? Math.round(sec) + ' 秒' : Math.floor(sec / 60) + ' 分 ' + Math.round(sec % 60) + ' 秒'}`);
  buildPreview(text, score);
  return score;
}
let checkTimer = 0;
$('score').addEventListener('input', () => { mineLoaded = false; markPiece(null); clearTimeout(checkTimer); checkTimer = setTimeout(check, 250); });

// 定位到出错的地方
$('msg').addEventListener('click', () => {
  const s = Jianpu.parse($('score').value);
  if (s.error) { $('score').focus(); $('score').setSelectionRange(s.error.pos, s.error.pos + 1); }
});

async function getBuffer() {
  const text = $('score').value;
  if (cache.text === text && cache.buf) return cache;
  const score = check();
  if (!score) return null;
  msg('合成中…');
  const buf = await Jianpu.render(score, { instrument: 'violin' });
  cache = { text, buf, score };
  check();
  return cache;
}

/* ---------- 播放 ---------- */
function stop() {
  if (src) { try { src.stop(); } catch (e) {} src = null; }
  cancelAnimationFrame(raf);
  spans.forEach((s) => s.classList.remove('on'));
  $('play').disabled = false; $('stop').disabled = true;
}
$('stop').onclick = stop;
$('play').onclick = async () => {
  stop();
  const c = await getBuffer();
  if (!c) return;
  const a = ctx(); if (a.state === 'suspended') await a.resume();
  src = a.createBufferSource(); src.buffer = c.buf; src.connect(a.destination);
  const t0 = a.currentTime + 0.05;
  src.start(t0);
  src.onended = () => { if (src) stop(); };
  $('play').disabled = true; $('stop').disabled = false;
  if ($('share').checked || mineLoaded) api.played($('title').value.trim(), mineLoaded);
  const spb = 60 / c.score.bpm;
  let cur = -1;
  const tick = () => {
    const beat = (a.currentTime - t0 - 0.05) / spb;
    let k = -1;
    for (let i = 0; i < c.score.notes.length; i++) { const n = c.score.notes[i]; if (beat >= n.t && beat < n.t + n.dur) { k = i; break; } }
    if (k !== cur) {
      if (cur >= 0 && spans[cur]) spans[cur].classList.remove('on');
      if (k >= 0 && spans[k]) { spans[k].classList.add('on'); spans[k].scrollIntoView({ block: 'nearest' }); }
      cur = k;
    }
    raf = requestAnimationFrame(tick);
  };
  tick();
};

/* ---------- 导出 ---------- */
const fname = () => ($('title').value.trim() || '无题').replace(/[\\/:*?"<>|]/g, '_');
$('wav').onclick = async () => {
  const c = await getBuffer(); if (!c) return;
  const r = await api.exportFile({ name: fname() + '.wav', data: Jianpu.toWav(c.buf) });
  if (r && r.path) msg('已导出：' + r.path, 'ok');
};
$('midi').onclick = async () => {
  const score = check(); if (!score) return;
  const r = await api.exportFile({ name: fname() + '.mid', data: Jianpu.toMidi(score, 40) });
  if (r && r.path) msg('已导出：' + r.path, 'ok');
};

/* ---------- 保存的曲子 ---------- */
let saved = {};
async function refreshSaved(select) {
  saved = await api.list();
  const sel = $('saved');
  sel.innerHTML = '<option value="">已保存的曲子…</option>';
  for (const name of Object.keys(saved).sort((a, b) => (saved[b].at || 0) - (saved[a].at || 0))) {
    const o = document.createElement('option'); o.value = name; o.textContent = name; sel.appendChild(o);
  }
  if (select) sel.value = select;
}
$('saved').onchange = () => {
  const name = $('saved').value; if (!name || !saved[name]) return;
  stop();
  $('title').value = name; $('score').value = saved[name].text; mineLoaded = saved[name].by === 'toya'; markPiece(null); check();
};
$('save').onclick = async () => {
  const name = $('title').value.trim();
  if (!name) { msg('先给曲子起个名字', 'err'); $('title').focus(); return; }
  await api.save({ title: name, text: $('score').value });
  await refreshSaved(name);
  msg('已保存', 'ok');
};
$('del').onclick = async () => {
  const name = $('saved').value;
  if (!name) { msg('先在右边选一首要删除的曲子', 'err'); return; }
  await api.remove(name);
  await refreshSaved('');
  msg(`已删除《${name}》`, 'ok');
};

/* ---------- 内置独奏曲 ---------- */
function markPiece(title) {
  document.querySelectorAll('.piece').forEach((el) => el.classList.toggle('on', el.dataset.title === title));
}
function loadPiece(p, play) {
  stop();
  $('title').value = p.title; $('score').value = p.text; mineLoaded = true; $('saved').value = '';
  markPiece(p.title); check();
  if (play) $('play').click();
}
(function buildLibrary() {
  for (const p of window.VIOLIN_PIECES || []) {
    const el = document.createElement('div');
    el.className = 'piece'; el.dataset.title = p.title;
    el.innerHTML = '<div class="t"><b></b><small></small></div><button class="go">▶</button><button class="see">看谱</button>';
    el.querySelector('b').textContent = p.title; el.querySelector('small').textContent = p.note; el.querySelector('small').title = p.note;
    el.querySelector('.go').onclick = () => loadPiece(p, true);
    el.querySelector('.see').onclick = () => loadPiece(p, false);
    $('lib').appendChild(el);
  }
})();

/* ---------- 让他写一段 ---------- */
$('compose').onclick = async () => { stop(); await api.compose(''); };
api.onStatus(({ busy, text, err }) => {
  $('compose').disabled = !!busy;
  msg(text, err ? 'err' : busy ? '' : 'ok');
});
api.onLoad(async ({ title, text, play, mine }) => {
  stop();
  await refreshSaved(title);
  $('title').value = title; $('score').value = text; mineLoaded = !!mine;
  markPiece((window.VIOLIN_PIECES || []).some((p) => p.title === title) ? title : null);
  check();
  if (play) $('play').click();
});

/* ---------- 开始 ---------- */
(async () => {
  await refreshSaved('');
  const names = Object.keys(saved);
  if (!names.length && window.VIOLIN_PIECES) { loadPiece(VIOLIN_PIECES[0], false); return; }
  check();
})();
