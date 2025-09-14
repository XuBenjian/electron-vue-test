const { contextBridge, ipcRenderer } = require('electron');

// 暴露安全的API给渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  // 文件管理
  file: {
    read: (filePath) => ipcRenderer.invoke('file:read', filePath),
    write: (filePath, content) => ipcRenderer.invoke('file:write', filePath, content),
    list: (dirPath) => ipcRenderer.invoke('file:list', dirPath),
    select: () => ipcRenderer.invoke('file:select'),
    selectDirectory: () => ipcRenderer.invoke('file:selectDirectory')
  },
  
  // 系统信息
  system: {
    getInfo: () => ipcRenderer.invoke('system:getInfo')
  },
  
  // 数据管理
  data: {
    save: (data) => ipcRenderer.invoke('data:save', data),
    load: () => ipcRenderer.invoke('data:load')
  },
  
  // 其他功能
  openExternal: (url) => ipcRenderer.invoke('open:external', url)
});
