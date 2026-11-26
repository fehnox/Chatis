const { app, BrowserWindow, ipcMain, net, Menu } = require('electron');
const path = require('path');

ipcMain.handle('kick-chatroom', async (_e, slug) => {
  const r = await net.fetch('https://kick.com/api/v2/channels/' + encodeURIComponent(slug), {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
      'Accept': 'application/json'
    }
  });
  const j = await r.json();
  return String(j.chatroom.id);
});

function createWindow() {
  const win = new BrowserWindow({
    width: 480,
    height: 760,
    backgroundColor: '#13151b',
    title: 'Chat Único',
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  win.loadFile('index.html');
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'Janela', submenu: [
      { label: 'Sempre no topo', type: 'checkbox', accelerator: 'Ctrl+T', click: (i) => win.setAlwaysOnTop(i.checked) },
      { role: 'reload', label: 'Recarregar' },
      { role: 'toggleDevTools', label: 'Ferramentas de dev' },
      { role: 'quit', label: 'Sair' }
    ]}
  ]));
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
