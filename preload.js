const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  kickChatroom: (slug) => ipcRenderer.invoke('kick-chatroom', slug),
  showSystemNotification: (title, body, platform) => ipcRenderer.send(
    'show-system-notification',
    platform ? `${title} · ${platform}` : title,
    body
  )
});
