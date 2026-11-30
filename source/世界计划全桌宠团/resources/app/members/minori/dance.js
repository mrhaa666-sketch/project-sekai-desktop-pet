// 3D 舞台：打开一个透明的窗口，让 3D 的实乃里在桌面上跳舞；另开一个“编舞”面板。
// 输入一句话（想看什么样的舞），聊天模型把它编成舞单（手写舞步 + 自定义姿势 + 导入的 vmd 动作），舞台按拍子跳出来。
// 动作衔接、防穿模、头发和裙子的物理都在舞台页面里算（src/lib3d/stage3d.bundle.js，源码在 src/stage3d-src/）。
const { BrowserWindow, ipcMain, dialog, screen } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const MAX_VMD = 40 * 1024 * 1024, MAX_MUSIC = 120 * 1024 * 1024;

module.exports = function setupDance({ getSettings, icon, appDir, userData, sayLine, llm, note }) {
  let stageWin = null, panelWin = null, stageReady = false, queue = [];
  const danceDir = path.join(userData, 'dances');
  const plansFile = path.join(userData, 'dance-plans.json');
  const boundsFile = path.join(userData, 'dance-window.json');
  const catalog = JSON.parse(fs.readFileSync(path.join(appDir, 'src', 'lib3d', 'moves.json'), 'utf8'));
  const MOVE_NAMES = new Set(catalog.moves.map((m) => m.name));
  const FACES = new Set(catalog.faces);
  let music = null;          // { name, duration, bpm }
  let vmdInfo = {};          // id → 时长（秒），舞台读完 vmd 后告诉我们

  const toPanel = (ch, v) => { if (panelWin && !panelWin.isDestroyed()) panelWin.webContents.send(ch, v); };
  const toStage = (msg) => {
    if (!stageWin || stageWin.isDestroyed()) return;
    if (!stageReady) { queue.push(msg); return; }
    stageWin.webContents.send('dance-cmd', msg);
  };
  const from = (e, w) => w && !w.isDestroyed() && e.sender === w.webContents;

  /* ---------- 窗口 ---------- */
  function openStage() {
    if (stageWin && !stageWin.isDestroyed()) { stageWin.showInactive(); return stageWin; }
    let b = null;
    try { b = JSON.parse(fs.readFileSync(boundsFile, 'utf8')); } catch (e) {}
    const wa = screen.getPrimaryDisplay().workArea;
    const w = 380, h = 620;
    const ok = b && screen.getAllDisplays().some((d) => b.x >= d.workArea.x - 50 && b.y >= d.workArea.y - 50 && b.x + 100 <= d.workArea.x + d.workArea.width && b.y + 100 <= d.workArea.y + d.workArea.height);
    stageWin = new BrowserWindow({
      width: ok ? b.width : w, height: ok ? b.height : h, x: ok ? b.x : wa.x + wa.width - w - 360, y: ok ? b.y : wa.y + wa.height - h,
      minWidth: 220, minHeight: 320, frame: false, transparent: true, backgroundColor: '#00000000', resizable: true, alwaysOnTop: true,
      skipTaskbar: false, hasShadow: false, title: '实乃里 · 3D 舞台', icon,
      webPreferences: { preload: path.join(appDir, 'preload-dance.js'), contextIsolation: true, backgroundThrottling: false },
    });
    stageReady = false;
    stageWin.loadFile(path.join(appDir, 'src', 'dance.html'));
    const saveBounds = () => { try { if (stageWin && !stageWin.isDestroyed()) fs.writeFileSync(boundsFile, JSON.stringify(stageWin.getBounds())); } catch (e) {} };
    stageWin.on('moved', saveBounds); stageWin.on('resized', saveBounds);
    stageWin.on('closed', () => {
      stageWin = null;
      stageReady = false;
      queue = [];
      music = null;
      toPanel('dance-event', { type: 'music-info', cleared: true });
      toPanel('dance-event', { type: 'closed' });
    });
    return stageWin;
  }
  function openPanel() {
    if (panelWin && !panelWin.isDestroyed()) { panelWin.focus(); return panelWin; }
    panelWin = new BrowserWindow({
      width: 560, height: 820, minWidth: 460, minHeight: 600, title: '实乃里桌宠 · 3D 舞台（编舞）', icon,
      autoHideMenuBar: true, backgroundColor: '#fdf8f4',
      webPreferences: { preload: path.join(appDir, 'preload-dance-panel.js'), contextIsolation: true },
    });
    panelWin.loadFile(path.join(appDir, 'src', 'dance-panel.html'));
    panelWin.on('closed', () => { panelWin = null; });
    return panelWin;
  }
  async function open({ text = '', auto = false } = {}) {
    openStage();
    const p = openPanel();
    if (text) {
      const go = () => p.webContents.send('dance-request', { text: String(text).slice(0, 300), auto });
      p.webContents.isLoading() ? p.webContents.once('did-finish-load', go) : go();
    }
  }

  /* ---------- 舞台页面要的文件（file:// 页面里不能用 fetch 读本地文件，由这里读好传过去） ---------- */
  const safeId = (s) => String(s || '').replace(/[\\/:*?"<>|\r\n\t]/g, '_').replace(/^\.+/, '').trim().slice(0, 60);
  const vmdPath = (id) => path.join(danceDir, safeId(id) + '.vmd');
  const listVmd = () => {
    try { return fs.readdirSync(danceDir).filter((f) => f.toLowerCase().endsWith('.vmd')).map((f) => { const id = f.slice(0, -4); return { id, duration: vmdInfo[id] || null }; }); }
    catch (e) { return []; }
  };
  ipcMain.handle('dance-read', (e, key) => {
    if (!from(e, stageWin)) return null;
    let f = null;
    if (key === 'ammo') f = path.join(appDir, 'src', 'lib3d', 'ammo.wasm.wasm');
    else if (key === 'model') f = path.join(appDir, 'models3d', 'minori', 'mnr.pmx');
    else if (typeof key === 'string' && key.startsWith('vmd:')) f = vmdPath(key.slice(4));
    if (!f || !fs.existsSync(f)) return null;
    const b = fs.readFileSync(f);
    return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
  });
  ipcMain.handle('dance-config', (e) => {
    if (!from(e, stageWin)) return null;
    return { modelBase: pathToFileURL(path.join(appDir, 'models3d', 'minori')).href + '/', vmds: listVmd().map((v) => v.id) };
  });
  ipcMain.on('dance-event', (e, ev) => {
    if (!from(e, stageWin) || !ev || typeof ev !== 'object') return;
    if (ev.type === 'ready') { stageReady = true; const q = queue; queue = []; for (const m of q) stageWin.webContents.send('dance-cmd', m); }
    if (ev.type === 'vmd-info' && ev.id) vmdInfo[ev.id] = +ev.duration || null;
    if (ev.type === 'music-info') music = ev.error || ev.cleared ? null : { name: String(ev.name || ''), duration: +ev.duration || 0, bpm: +ev.bpm || 120 };
    if (ev.type === 'done') onDone(ev);
    if (ev.type === 'open-panel') openPanel();
    if (ev.type === 'close') { if (stageWin) stageWin.close(); return; }
    toPanel('dance-event', ev);
  });
  let lastTitle = '';
  function onDone(ev) {
    const name = getSettings().name || '对方';
    if (note) note(`你在 3D 舞台上给${name}跳了一段舞${lastTitle ? '《' + lastTitle + '》' : ''}`);
    if (!ev.stopped) sayLine(...pickDone());
  }
  const DONE_LINES = [
    ['跳完啦！……怎么样，跳得好吗？', '踊りきった！……どうだった？上手にできてた？', 'excited', 'glad'],
    ['呼……好开心！下次再跳给你看！', 'ふう……楽しかった！また踊って見せるね！', 'happy', 'cheer'],
  ];
  const pickDone = () => DONE_LINES[Math.floor(Math.random() * DONE_LINES.length)];

  /* ---------- 面板 → 舞台 ---------- */
  ipcMain.on('dance-send', (e, msg) => {
    if (!from(e, panelWin) || !msg || typeof msg !== 'object') return;
    if (msg.type === 'play' && msg.plan) { lastTitle = String(msg.plan.title || '').slice(0, 20); msg.plan = sanitizePlan(msg.plan); }
    if (!stageWin || stageWin.isDestroyed()) openStage();
    toStage(msg);
  });
  ipcMain.on('dance-open-stage', (e) => { if (from(e, panelWin)) openStage(); });

  /* ---------- vmd 动作文件 ---------- */
  ipcMain.handle('dance-vmd-list', () => listVmd());
  ipcMain.handle('dance-vmd-import', async (e) => {
    if (!from(e, panelWin)) return { error: 'denied' };
    const r = await dialog.showOpenDialog(panelWin, { title: '导入 MMD 动作（vmd）', properties: ['openFile', 'multiSelections'], filters: [{ name: 'MMD 动作', extensions: ['vmd'] }] });
    if (r.canceled) return { canceled: true };
    fs.mkdirSync(danceDir, { recursive: true });
    const added = [], bad = [];
    for (const f of r.filePaths.slice(0, 20)) {
      try {
        const st = fs.statSync(f);
        if (st.size > MAX_VMD) { bad.push(path.basename(f) + '（太大）'); continue; }
        const head = Buffer.alloc(30); const fd = fs.openSync(f, 'r'); fs.readSync(fd, head, 0, 30, 0); fs.closeSync(fd);
        if (!head.toString('latin1').startsWith('Vocaloid Motion Data')) { bad.push(path.basename(f) + '（不是 vmd）'); continue; }
        const id = safeId(path.basename(f, path.extname(f))) || 'dance';
        fs.copyFileSync(f, vmdPath(id));
        added.push(id);
        toStage({ type: 'vmd-load', id });
      } catch (err) { bad.push(path.basename(f)); }
    }
    return { added, bad, list: listVmd() };
  });
  ipcMain.handle('dance-vmd-remove', (e, id) => {
    if (!from(e, panelWin)) return { error: 'denied' };
    try { fs.unlinkSync(vmdPath(id)); } catch (err) {}
    delete vmdInfo[safeId(id)];
    toStage({ type: 'vmd-remove', id: safeId(id) });
    return { list: listVmd() };
  });

  /* ---------- 音乐 ---------- */
  ipcMain.handle('dance-music-pick', async (e) => {
    if (!from(e, panelWin)) return { error: 'denied' };
    const r = await dialog.showOpenDialog(panelWin, { title: '选择音乐', properties: ['openFile'], filters: [{ name: '音频', extensions: ['mp3', 'wav', 'flac', 'ogg', 'm4a', 'aac', 'opus'] }] });
    if (r.canceled || !r.filePaths[0]) return { canceled: true };
    const f = r.filePaths[0];
    if (fs.statSync(f).size > MAX_MUSIC) return { error: '这个文件太大了（超过 120MB）' };
    const b = fs.readFileSync(f);
    openStage();
    toStage({ type: 'music', name: path.basename(f, path.extname(f)).slice(0, 60), data: b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) });
    return { ok: true, name: path.basename(f) };
  });
  ipcMain.on('dance-music-clear', (e) => { if (from(e, panelWin)) { music = null; toStage({ type: 'music-clear' }); } });

  /* ---------- 保存的舞单 ---------- */
  const readPlans = () => { try { return JSON.parse(fs.readFileSync(plansFile, 'utf8')); } catch (e) { return {}; } };
  ipcMain.handle('dance-plans', () => readPlans());
  ipcMain.handle('dance-plan-save', (e, { name, plan }) => {
    if (!from(e, panelWin)) return { error: 'denied' };
    const n = String(name || '').trim().slice(0, 30) || '未命名';
    const o = readPlans(); o[n] = sanitizePlan(plan); o[n].title = n;
    fs.writeFileSync(plansFile, JSON.stringify(o, null, 1));
    return { ok: true, plans: o };
  });
  ipcMain.handle('dance-plan-remove', (e, name) => {
    if (!from(e, panelWin)) return { error: 'denied' };
    const o = readPlans(); delete o[name]; fs.writeFileSync(plansFile, JSON.stringify(o, null, 1)); return { plans: o };
  });

  /* ---------- 编舞（聊天模型） ---------- */
  ipcMain.handle('dance-catalog', () => ({ moves: catalog.moves, faces: catalog.faces, hasChat: llm.hasChatApi(getSettings()), music, vmds: listVmd() }));
  ipcMain.handle('dance-choreo', async (e, { text }) => {
    if (!from(e, panelWin)) return { error: 'denied' };
    const s = getSettings();
    const want = String(text || '').slice(0, 300);
    if (!llm.hasChatApi(s)) {
      const plan = fallbackPlan(want);
      return { plan, reply: '还没连上聊天模型，我先按感觉跳一段！', ja: 'まだお話のモデルにつながってないから、感覚で踊ってみるね！', fallback: true };
    }
    const name = s.name || '你';
    const vmds = listVmd();
    const system = choreoPrompt(name, vmds);
    const info = music ? `音乐：《${music.name}》，时长 ${Math.round(music.duration)} 秒，BPM ${music.bpm}（总拍数大约 ${Math.round(music.duration * music.bpm / 60)} 拍）。` : '没有音乐（只按节拍跳）。';
    try {
      const r = await llm.request(s, { system, messages: [{ role: 'user', content: `${name}的要求：${want || '随便跳一段你喜欢的'}\n${info}` }], maxTokens: 3000, signal: AbortSignal.timeout(90000) });
      if (r.error) return { error: r.error };
      const content = r.data?.choices?.[0]?.message?.content || '';
      const m = content.match(/\{[\s\S]*\}/);
      const o = JSON.parse(m ? m[0] : content);
      const plan = sanitizePlan(o);
      if (!plan.items.length) return { error: '她编的舞单是空的，再试一次吧' };
      return { plan, reply: String(o.reply || '').slice(0, 80), ja: String(o.ja || '').slice(0, 120) };
    } catch (err) { return { error: '编舞失败：' + (err.name === 'TimeoutError' ? '等太久没有回应' : err.message) }; }
  });
  ipcMain.on('dance-say', (e, { t, ja, m, a }) => { if (from(e, panelWin) && t) sayLine(String(t).slice(0, 80), String(ja || '').slice(0, 120), m || 'excited', a || 'cheer'); });

  function choreoPrompt(name, vmds) {
    const ml = catalog.moves.map((m) => `- ${m.name}（${m.beats} 拍一循环）：${m.desc}`).join('\n');
    const vl = vmds.length ? vmds.map((v) => `- "${v.id}"${v.duration ? `：${v.duration.toFixed(1)} 秒` : ''}`).join('\n') : '（没有）';
    return `你是花里实乃里（MORE MORE JUMP! 的成员），要在 3D 舞台上为${name}编一段舞并且自己跳。按${name}的要求（和音乐的信息，如果有）排出舞单。

可用的舞步（名字：说明）：
${ml}

${name}导入的 MMD 动作（vmd，会原样播放，适合整段的舞；可以用 from / to 截取其中几秒）：
${vl}

自定义姿势：舞步里没有、但${name}点名想看的动作才用，写成 {"pose": {...}, "beats": 2}。pose 的字段：
- left_hand / right_hand：down 垂下、hip 叉腰、chest 胸前、clap 拍手、heart 比心、up 举高、side 平举、front 往前伸、cheek 脸旁、heart_chest 手按胸口
- left_fingers / right_fingers：relax、open、fist、point、peace、heart、thumb、cup
- bend 前倾（-15~35 度）、lean 往右歪（-15~15）、turn 往左转（-40~40）、head_tilt（-20~20）、head_turn（-45~45）、look_up（-25~25）
- step：left / right / none；crouch：true / false；bounce：true / false（是否跟着拍子弹动，默认 true）

每一项可以加：
- "beats"：拍数（最好是这个舞步一循环拍数的整数倍）
- "mirror": true：换成左右相反的版本（交替使用，更像真正的编舞）
- "amp"：动作幅度 0.6~1.2
- "face"：表情，从 ${catalog.faces.join('、')} 里选
- "sing": true：这一段边跳边跟着唱（会张嘴）

规则：
- 开头用 stand 或 groove 进入，结尾用 idol_finish 或 bow
- 有音乐时，bpm 用给出的数值，总拍数尽量接近给出的拍数；没有音乐时按风格选 bpm（慢歌 70~90，一般 110~130，激烈 140~170），总长 32~64 拍
- 同一个舞步连续不要超过 8 拍，多换几种；${name}点名的动作一定要放进去
- 只用上面列出的名字，不要编新的舞步名

只输出一个 JSON 对象，不要输出别的：
{"title": "这支舞的名字（中文，2~10 个字）", "bpm": 120, "items": [{"move": "groove", "beats": 4}, {"move": "step_touch", "beats": 8, "face": "happy"}, {"pose": {"right_hand": "up", "right_fingers": "point", "left_hand": "hip"}, "beats": 2}], "reply": "跳之前对${name}说的一句话（像你平时说话，简短）", "ja": "reply 的日语（第一人称「私」，明るく元気）"}`;
  }

  function sanitizePlan(o) {
    const items = [];
    const vids = new Set(listVmd().map((v) => v.id));
    for (const it of (Array.isArray(o && o.items) ? o.items : []).slice(0, 120)) {
      if (!it || typeof it !== 'object') continue;
      const base = {};
      if (FACES.has(it.face)) base.face = it.face;
      if (it.sing === true) base.sing = true;
      if (typeof it.vmd === 'string' && vids.has(safeId(it.vmd))) {
        items.push({ ...base, vmd: safeId(it.vmd), ...(isFinite(+it.from) ? { from: Math.max(0, +it.from) } : {}), ...(isFinite(+it.to) && it.to !== undefined ? { to: Math.max(0, +it.to) } : {}), ...(isFinite(+it.speed) && it.speed ? { speed: Math.min(2, Math.max(0.5, +it.speed)) } : {}) });
      } else if (it.pose && typeof it.pose === 'object') {
        const p = {};
        for (const k of ['left_hand', 'right_hand']) if (typeof it.pose[k] === 'string' || (Array.isArray(it.pose[k]) && it.pose[k].length === 3)) p[k] = it.pose[k];
        for (const k of ['left_fingers', 'right_fingers', 'step', 'face']) if (typeof it.pose[k] === 'string') p[k] = it.pose[k].slice(0, 20);
        for (const k of ['bend', 'lean', 'turn', 'head_tilt', 'head_turn', 'look_up']) if (isFinite(+it.pose[k])) p[k] = +it.pose[k];
        for (const k of ['crouch', 'bounce']) if (typeof it.pose[k] === 'boolean') p[k] = it.pose[k];
        items.push({ ...base, pose: p, beats: clampN(it.beats, 1, 16, 2) });
      } else if (MOVE_NAMES.has(it.move)) {
        const mv = catalog.moves.find((m) => m.name === it.move);
        items.push({ ...base, move: it.move, beats: clampN(it.beats, 1, 32, mv.beats), ...(it.mirror === true ? { mirror: true } : {}), ...(isFinite(+it.amp) && it.amp !== undefined ? { amp: Math.min(1.3, Math.max(0.4, +it.amp)) } : {}) });
      }
    }
    return { title: String((o && o.title) || '').slice(0, 20), bpm: clampN(o && o.bpm, 60, 200, music ? music.bpm : 120), items, withMusic: !(o && o.withMusic === false) };
  }
  const clampN = (v, a, b, d) => { const n = Math.round(+v); return isFinite(n) && v !== undefined && v !== null ? Math.min(b, Math.max(a, n)) : d; };

  // 没接聊天模型时：按关键词挑一套
  function fallbackPlan(text) {
    const slow = /慢|抒情|温柔|安静|轻/.test(text), hype = /激烈|燃|嗨|快|热烈|帅/.test(text);
    const items = slow
      ? [{ move: 'stand', beats: 4 }, { move: 'sway_slow', beats: 8 }, { move: 'sway_slow', beats: 8, mirror: true }, { move: 'heart', beats: 4 }, { move: 'side_reach', beats: 8 }, { move: 'arm_wave', beats: 8 }, { move: 'bow', beats: 4 }]
      : [{ move: 'groove', beats: 4 }, { move: 'step_touch', beats: 8, face: 'happy' }, { move: 'point_up', beats: 8 }, { move: 'point_up', beats: 8, mirror: true }, { move: hype ? 'kick' : 'clap_bounce', beats: 8 }, { move: 'heart', beats: 4 }, { move: 'peace', beats: 4 }, { move: 'spin', beats: 4 }, { move: hype ? 'jump' : 'arm_wave', beats: 4 }, { move: 'idol_finish', beats: 4 }];
    return { title: slow ? '慢慢摇' : '元气满满', bpm: music ? music.bpm : slow ? 80 : hype ? 150 : 124, items, withMusic: true };
  }

  return { open };
};
