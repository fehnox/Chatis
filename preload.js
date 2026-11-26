const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  kickChatroom: (slug) => ipcRenderer.invoke('kick-chatroom', slug)
});
