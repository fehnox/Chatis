const { app, BrowserWindow, ipcMain, net, Menu, Tray, Notification, nativeImage } = require('electron');
const path = require('path');

app.setAppUserModelId('com.meu.chatunico');

let mainWindow;
let tray;
let isQuitting = false;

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

ipcMain.on('show-system-notification', (event, title, body) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (!win || (win.isVisible() && win.isFocused() && !win.isMinimized())) return;
  const safeTitle = String(title).slice(0, 120);
  const safeBody = String(body).slice(0, 300);
  if (process.platform === 'win32' && tray) {
    tray.displayBalloon({
      title: safeTitle,
      content: safeBody,
      iconType: 'info',
      noSound: true,
      respectQuietTime: true
    });
    return;
  }
  if (!Notification.isSupported()) return;
  const notification = new Notification({
    title: safeTitle,
    body: safeBody,
    silent: true
  });
  notification.on('click', showWindow);
  notification.show();
});

function showWindow() {
  if (!mainWindow) return;
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
}

function createTray() {
  const image = nativeImage.createFromDataURL('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><rect width="16" height="16" rx="4" fill="#9146ff"/><path d="M3 4h10v7H8l-3 2v-2H3z" fill="#fff"/><circle cx="6" cy="7.5" r=".7" fill="#9146ff"/><circle cx="8" cy="7.5" r=".7" fill="#9146ff"/><circle cx="10" cy="7.5" r=".7" fill="#9146ff"/></svg>'
  ));
  tray = new Tray(image);
  tray.setToolTip('Chat Único — rodando em segundo plano');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Abrir Chat Único', click: showWindow },
    { type: 'separator' },
    { label: 'Sair', click: () => app.quit() }
  ]));
  tray.on('click', showWindow);
  tray.on('balloon-click', showWindow);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 480,
    height: 760,
    backgroundColor: '#13151b',
    title: 'Chat Único',
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  mainWindow.loadFile('index.html');
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'Janela', submenu: [
      { label: 'Sempre no topo', type: 'checkbox', accelerator: 'Ctrl+T', click: (i) => mainWindow.setAlwaysOnTop(i.checked) },
      { role: 'reload', label: 'Recarregar' },
      { role: 'toggleDevTools', label: 'Ferramentas de dev' },
      { role: 'quit', label: 'Sair' }
    ]}
  ]));
  mainWindow.on('close', event => {
    if (isQuitting) return;
    event.preventDefault();
    mainWindow.hide();
  });
  mainWindow.on('closed', () => { mainWindow = null; });
}

app.whenReady().then(() => {
  createTray();
  createWindow();
});
app.on('before-quit', () => {
  isQuitting = true;
  if (tray) {
    tray.destroy();
    tray = null;
  }
});
