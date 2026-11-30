// 编舞面板：舞单、音乐、vmd 动作文件、让她编舞（密钥不会传到页面）
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('panelAPI', {
  catalog: () => ipcRenderer.invoke('dance-catalog'),
  choreo: (text) => ipcRenderer.invoke('dance-choreo', { text }),
  send: (msg) => ipcRenderer.send('dance-send', msg),
  openStage: () => ipcRenderer.send('dance-open-stage'),
  say: (v) => ipcRenderer.send('dance-say', v),
  vmdList: () => ipcRenderer.invoke('dance-vmd-list'),
  vmdImport: () => ipcRenderer.invoke('dance-vmd-import'),
  vmdRemove: (id) => ipcRenderer.invoke('dance-vmd-remove', id),
  musicPick: () => ipcRenderer.invoke('dance-music-pick'),
  musicClear: () => ipcRenderer.send('dance-music-clear'),
  plans: () => ipcRenderer.invoke('dance-plans'),
  planSave: (name, plan) => ipcRenderer.invoke('dance-plan-save', { name, plan }),
  planRemove: (name) => ipcRenderer.invoke('dance-plan-remove', name),
  onEvent: (cb) => ipcRenderer.on('dance-event', (_e, v) => cb(v)),
  onRequest: (cb) => ipcRenderer.on('dance-request', (_e, v) => cb(v)),
});
