const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("aboba", {
  openVideo: () => ipcRenderer.invoke("app:open-video"),
  saveVideo: name => ipcRenderer.invoke("app:save-video", name),
  tempPreview: () => ipcRenderer.invoke("app:temp-preview"),
  probe: file => ipcRenderer.invoke("app:probe", file),
  enhance: opts => ipcRenderer.invoke("app:enhance", opts),
  onProgress: callback => {
    const listener = (_, data) => callback(data);
    ipcRenderer.on("app:progress", listener);
    return () => ipcRenderer.removeListener("app:progress", listener);
  },
  updateStatus: () => ipcRenderer.invoke("app:update-status"),
  setUpdateFeed: url => ipcRenderer.invoke("app:set-update-feed", url),
  setAutoUpdate: enabled => ipcRenderer.invoke("app:set-auto-update", enabled),
  uninstallApp: () => ipcRenderer.invoke("app:uninstall"),
  checkUpdates: () => ipcRenderer.invoke("app:check-updates"),
  downloadUpdate: () => ipcRenderer.invoke("app:download-update"),
  installUpdate: () => ipcRenderer.invoke("app:install-update"),
  onUpdateStatus: callback => {
    const listener = (_, data) => callback(data);
    ipcRenderer.on("app:update-status", listener);
    return () => ipcRenderer.removeListener("app:update-status", listener);
  },
  platform: process.platform
});
