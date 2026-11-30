'use strict';
// 舞台页面：连接主进程和 3D 舞台（stage3d.bundle.js）
window.AmmoFactory = window.Ammo;
const api = window.danceAPI;
const $ = (id) => document.getElementById(id);
let tipTimer = null;
const tip = (t, ms = 2600) => { $('tip').textContent = t; $('tip').classList.add('show'); clearTimeout(tipTimer); tipTimer = setTimeout(() => $('tip').classList.remove('show'), ms); };

(async () => {
  const cfg = await api.config();
  const stage = new StageApp.Stage($('c'), {
    readFile: (k) => api.readFile(k), modelBase: cfg.modelBase,
    status: (s) => api.event({ type: 'status', ...s }),
    done: (st) => api.event({ type: 'done', fixes: st.fixes, frames: st.frames }),
  });
  window.__stage = stage;
  try { await stage.init(); }
  catch (e) { $('load').textContent = '舞台没能打开：' + (e && e.message || e); api.event({ type: 'error', error: String(e && e.message || e) }); return; }
  $('load').remove();
  // 之前导入的 vmd
  for (const id of cfg.vmds || []) await loadVmd(id);
  addEventListener('resize', () => stage.resize());
  addEventListener('wheel', (e) => { stage.zoom = Math.min(2.2, Math.max(0.6, stage.zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08))); stage.resize(); }, { passive: true });
  $('panel').onclick = () => api.event({ type: 'open-panel' });
  $('stop').onclick = () => { stage.stop(); api.event({ type: 'stopped' }); };
  $('close').onclick = () => api.event({ type: 'close' });

  async function loadVmd(id) {
    try {
      const buf = await api.readFile('vmd:' + id);
      if (!buf) throw new Error('读不到文件');
      const info = stage.addVmd(id, buf);
      api.event({ type: 'vmd-info', id, duration: info.duration });
    } catch (e) { api.event({ type: 'vmd-info', id, error: String(e.message || e) }); }
  }

  api.onCmd(async (m) => {
    if (!m) return;
    if (m.type === 'play') {
      const r = stage.load(m.plan);
      stage.play(m.useMusic !== false);
      api.event({ type: 'playing', total: r.total, count: r.count });
      tip(m.plan.title ? `《${m.plan.title}》` : '开始跳舞！');
    } else if (m.type === 'stop') { stage.stop(); api.event({ type: 'stopped' }); }
    else if (m.type === 'clipfix') stage.clipFix = !!m.on;
    else if (m.type === 'zoom') { stage.zoom = Math.min(2.2, Math.max(0.6, +m.value || 1)); stage.resize(); }
    else if (m.type === 'vmd-load') await loadVmd(m.id);
    else if (m.type === 'vmd-remove') stage.vmds.delete(m.id);
    else if (m.type === 'music') {
      try { const info = await stage.setMusic(m.data, m.name); api.event({ type: 'music-info', ...info }); tip(`音乐：${m.name}（BPM ${info.bpm}）`); }
      catch (e) { api.event({ type: 'music-info', error: '这个音频读不了：' + (e && e.message || e) }); }
    } else if (m.type === 'music-clear') { stage.clearMusic(); api.event({ type: 'music-info', cleared: true }); }
  });
  api.event({ type: 'ready' });
})();
