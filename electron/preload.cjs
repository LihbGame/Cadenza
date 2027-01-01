const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('cadenzaDesktop', {
  isDesktop: true,
  platform: process.platform,
  minimize: () => ipcRenderer.invoke('cadenza:minimize'),
  toggleMaximize: () => ipcRenderer.invoke('cadenza:toggleMaximize'),
  isMaximized: () => ipcRenderer.invoke('cadenza:isMaximized'),
  close: () => ipcRenderer.invoke('cadenza:close'),
  toggleFullscreen: () => ipcRenderer.invoke('cadenza:toggleFullscreen'),
  setBgColor: (hex) => ipcRenderer.invoke('cadenza:setBgColor', hex),
  openScoreDialog: () => ipcRenderer.invoke('cadenza:openScoreDialog'),
  saveFileDialog: (options) => ipcRenderer.invoke('cadenza:saveFileDialog', options),
  getAppInfo: () => ipcRenderer.invoke('cadenza:getAppInfo'),
  readSample: (relPath) => ipcRenderer.invoke('cadenza:readSample', relPath),
  onMaximizeChanged: (callback) => {
    const handler = (_event, isMax) => callback(Boolean(isMax));
    ipcRenderer.on('cadenza:maximizeChanged', handler);
    return () => ipcRenderer.removeListener('cadenza:maximizeChanged', handler);
  },
  onOpenedFile: (callback) => {
    const handler = (_event, payload) => callback(payload);
    ipcRenderer.on('cadenza:openedFile', handler);
    return () => ipcRenderer.removeListener('cadenza:openedFile', handler);
  },
  onTriggerOpenDialog: (callback) => {
    const handler = () => callback();
    ipcRenderer.on('cadenza:triggerOpenDialog', handler);
    return () => ipcRenderer.removeListener('cadenza:triggerOpenDialog', handler);
  },
});
