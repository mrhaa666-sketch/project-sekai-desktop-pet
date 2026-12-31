const { contextBridge, ipcRenderer } = require('electron');

// 模型加载期间窗口也可能被隐藏，保留最后一次通知。
let petVisible = true, visibilityListener;
ipcRenderer.on('pet-visible', (_event, visible) => {
  petVisible = visible;
  if (visibilityListener) visibilityListener(visible);
});

contextBridge.exposeInMainWorld('petAPI', {
  onPetVisible: (cb) => { visibilityListener = cb; cb(petVisible); },
  getSettings: () => ipcRenderer.invoke('get-settings'),
  renderHealth: (state) => ipcRenderer.send('render-health', state),
  recordSpeech: (entry) => ipcRenderer.send('pet-spoken', entry),
  startSpeech: (token) => ipcRenderer.invoke('team-speech-start', token),
  endSpeech: (token) => ipcRenderer.send('team-speech-end', token),
  onSpeechStop: (cb) => ipcRenderer.on('team-speech-stop', () => cb()),
  setIgnoreMouse: (v) => ipcRenderer.send('set-ignore', v),
  dragStart: () => ipcRenderer.send('drag-start'),
  dragMove: () => ipcRenderer.send('drag-move'),
  dragEnd: () => ipcRenderer.send('drag-end'),
  showMenu: () => ipcRenderer.send('show-menu'),
  chat: (payload) => ipcRenderer.invoke('chat', payload),
  chatImage: (payload) => ipcRenderer.invoke('chat-image', payload),
  focus: () => ipcRenderer.send('focus'),
  bubbleSpace: (px) => ipcRenderer.send('bubble-space', px),
  onExtra: (cb) => ipcRenderer.on('extra', (_e, v) => cb(v)),
  speak: (payload) => ipcRenderer.invoke('speak', payload),
  callAsr: (wav, key) => ipcRenderer.invoke('call-asr', { wav, key }),
  callTurn: (payload) => ipcRenderer.invoke('call-turn', payload),
  callTts: (payload) => ipcRenderer.invoke('call-tts', payload),
  callCancel: (key) => ipcRenderer.send('call-cancel', key),
  callInterrupted: (p) => ipcRenderer.invoke('call-interrupted', p),
  callTiming: (line) => ipcRenderer.send('call-timing', line),
  callDebug: (line) => ipcRenderer.send('call-debug', line),
  onCallStream: (cb) => ipcRenderer.on('call-stream', (_e, m) => cb(m)),
  onCursor: (cb) => ipcRenderer.on('cursor', (_e, p) => cb(p)),
  onRemind: (cb) => ipcRenderer.on('remind', (_e, t) => cb(t)),
  onSettings: (cb) => ipcRenderer.on('settings', (_e, s) => cb(s)),
  onOutfit: (cb) => ipcRenderer.on('outfit', (_e, o) => cb(o)),
  outfitResult: (v) => ipcRenderer.send('outfit-result', v),
  onAiSay: (cb) => ipcRenderer.on('ai-say', (_e, v) => cb(v)),
  onLingering: (cb) => ipcRenderer.on('lingering', (_e, v) => cb(v)),
  proactiveDone: (v) => ipcRenderer.send('proactive-done', v),
  onProactive: (cb) => ipcRenderer.on('proactive', (_e, v) => cb(v)),
  onGrabFrame: (cb) => ipcRenderer.on('grab-frame', (_e, v) => cb(v)),
  onGrabFrameCancel: (cb) => ipcRenderer.on('grab-frame-cancel', (_e, v) => cb(v)),
  grabFrameResult: (v) => ipcRenderer.send('grab-frame-result', v),
  onSay: (cb) => ipcRenderer.on('say', (_e, k) => cb(k)),
  onSingPlay: (cb) => ipcRenderer.on('sing-play', (_e, v) => cb(v)),
  onSingStop: (cb) => ipcRenderer.on('sing-stop', () => cb()),
  // 插件页面脚本（src/plugin-host.js 使用）
  onPluginRenderer: (cb) => ipcRenderer.on('plugin-renderer', (_e, m) => cb(m)),
  pluginSend: (id, data) => ipcRenderer.send('plugin-renderer-msg', { id, data }),
});
// 桌宠团：头像模式用
contextBridge.exposeInMainWorld('teamAPI', {
  avatar: () => ipcRenderer.invoke('team-avatar'),
  saveAvatar: (v) => ipcRenderer.send('team-avatar-save', v),
  onAvatarChanged: (cb) => ipcRenderer.on('team-avatar-changed', () => cb()),
});
