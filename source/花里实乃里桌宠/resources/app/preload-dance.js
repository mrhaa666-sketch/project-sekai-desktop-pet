// 3D 舞台窗口：只能读舞台需要的几个文件（物理引擎、模型、导入的 vmd），收发舞台命令
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('danceAPI', {
  readFile: (key) => ipcRenderer.invoke('dance-read', key),
  config: () => ipcRenderer.invoke('dance-config'),
  event: (ev) => ipcRenderer.send('dance-event', ev),
  onCmd: (cb) => ipcRenderer.on('dance-cmd', (_e, v) => cb(v)),
});
