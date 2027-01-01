const { app, BrowserWindow, ipcMain, dialog, Menu, session, screen, shell } = require('electron');
const path = require('path');
const fs = require('fs');

const isDev = Boolean(process.env.VITE_DEV_SERVER_URL);
let mainWindow = null;

// Prevent Chromium/Electron from throttling Web Audio lookahead timers when unfocused or busy
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

// Single-instance lock so double-clicking the app focuses the existing window
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', (_event, argv) => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
      const scoreArg = findScorePathInArgs(argv);
      if (scoreArg) sendFileToRenderer(scoreArg);
    }
  });
}

function findScorePathInArgs(argv) {
  const exts = ['.mid', '.midi', '.musicxml', '.xml', '.abc', '.json'];
  for (const arg of argv.slice(1)) {
    if (!arg || arg.startsWith('-')) continue;
    const lower = arg.toLowerCase();
    if (exts.some((ext) => lower.endsWith(ext)) && fs.existsSync(arg)) {
      return arg;
    }
  }
  return null;
}

function readScoreFilePayload(filePath) {
  const fileName = path.basename(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const isBinary = ext === '.mid' || ext === '.midi';
  const buf = fs.readFileSync(filePath);
  return {
    fileName,
    filePath,
    isBinary,
    data: isBinary ? buf.toString('base64') : buf.toString('utf8'),
  };
}

function sendFileToRenderer(filePath) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  try {
    const payload = readScoreFilePayload(filePath);
    mainWindow.webContents.send('cadenza:openedFile', payload);
  } catch (err) {
    console.error('Failed to read opened score file:', err);
  }
}

function createWindow() {
  const workArea = screen.getPrimaryDisplay().workAreaSize;
  const width = Math.min(1460, Math.max(1120, Math.round(workArea.width * 0.88)));
  const height = Math.min(920, Math.max(740, Math.round(workArea.height * 0.90)));

  const iconPath = path.join(__dirname, '..', 'build', 'icon.ico');
  const pngIconPath = path.join(__dirname, '..', 'build', 'icon.png');
  const resolvedIcon = fs.existsSync(iconPath)
    ? iconPath
    : fs.existsSync(pngIconPath)
      ? pngIconPath
      : undefined;

  mainWindow = new BrowserWindow({
    width,
    height,
    minWidth: 1024,
    minHeight: 680,
    title: 'Cadenza · 灵动钢琴练习与乐谱美学工作室',
    icon: resolvedIcon,
    frame: false,
    backgroundColor: '#F4EFE6',
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      backgroundThrottling: false,
    },
  });

  Menu.setApplicationMenu(null);

  mainWindow.once('ready-to-show', () => {
    if (!mainWindow) return;
    mainWindow.show();
    const cliFile = findScorePathInArgs(process.argv);
    if (cliFile) {
      setTimeout(() => sendFileToRenderer(cliFile), 400);
    }
  });

  mainWindow.on('maximize', () => {
    mainWindow?.webContents.send('cadenza:maximizeChanged', true);
  });
  mainWindow.on('unmaximize', () => {
    mainWindow?.webContents.send('cadenza:maximizeChanged', false);
  });

  // Open any external HTTP links cleanly in the system browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  // Keyboard shortcuts: F11 fullscreen, Ctrl+O native score open
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      event.preventDefault();
      mainWindow?.setFullScreen(!mainWindow.isFullScreen());
    } else if (input.type === 'keyDown' && (input.control || input.meta) && input.key.toLowerCase() === 'o') {
      event.preventDefault();
      mainWindow?.webContents.send('cadenza:triggerOpenDialog');
    }
  });

  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  // Auto-grant Web MIDI API permissions so USB / Bluetooth MIDI keyboards work seamlessly
  session.defaultSession.setPermissionCheckHandler((_webContents, permission) => {
    if (permission === 'midi' || permission === 'midiSysex') return true;
    return true;
  });
  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    if (permission === 'midi' || permission === 'midiSysex') {
      callback(true);
      return;
    }
    callback(true);
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// ---------- Window Control IPC ----------
ipcMain.handle('cadenza:minimize', () => {
  mainWindow?.minimize();
});

ipcMain.handle('cadenza:toggleMaximize', () => {
  if (!mainWindow) return false;
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
    return false;
  }
  mainWindow.maximize();
  return true;
});

ipcMain.handle('cadenza:isMaximized', () => {
  return mainWindow?.isMaximized() ?? false;
});

ipcMain.handle('cadenza:close', () => {
  mainWindow?.close();
});

ipcMain.handle('cadenza:toggleFullscreen', () => {
  if (!mainWindow) return false;
  const next = !mainWindow.isFullScreen();
  mainWindow.setFullScreen(next);
  return next;
});

ipcMain.handle('cadenza:setBgColor', (_event, hex) => {
  if (mainWindow && typeof hex === 'string' && /^#[0-9a-fA-F]{6}$/.test(hex)) {
    mainWindow.setBackgroundColor(hex);
  }
});

// ---------- Native File Open / Save Dialogs ----------
ipcMain.handle('cadenza:openScoreDialog', async () => {
  if (!mainWindow) return null;
  const res = await dialog.showOpenDialog(mainWindow, {
    title: '导入钢琴乐谱 · Cadenza',
    properties: ['openFile'],
    filters: [
      { name: '所有支持的乐谱文件', extensions: ['mid', 'midi', 'musicxml', 'xml', 'abc', 'json'] },
      { name: 'MIDI 乐谱', extensions: ['mid', 'midi'] },
      { name: 'MusicXML 乐谱', extensions: ['musicxml', 'xml'] },
      { name: 'ABC / Cadenza JSON', extensions: ['abc', 'json'] },
    ],
  });
  if (res.canceled || !res.filePaths[0]) return null;
  return readScoreFilePayload(res.filePaths[0]);
});

ipcMain.handle('cadenza:saveFileDialog', async (_event, options) => {
  if (!mainWindow) return { saved: false };
  const { defaultName, content, filters } = options || {};
  const res = await dialog.showSaveDialog(mainWindow, {
    title: '导出美化乐谱 · Cadenza',
    defaultPath: defaultName || 'cadenza-score.svg',
    filters: filters || [
      { name: 'SVG 矢量乐谱', extensions: ['svg'] },
      { name: 'Cadenza JSON 乐谱', extensions: ['json'] },
    ],
  });
  if (res.canceled || !res.filePath) return { saved: false };
  fs.writeFileSync(res.filePath, content, 'utf8');
  return { saved: true, filePath: res.filePath };
});

ipcMain.handle('cadenza:getAppInfo', () => ({
  version: app.getVersion(),
  platform: process.platform,
  isDesktop: true,
}));

// ---------- Local Bundled Acoustic Piano Sample Loader (zero file:// fetch CORS issues!) ----------
ipcMain.handle('cadenza:readSample', (_event, relPath) => {
  if (typeof relPath !== 'string' || !/^[a-zA-Z0-9_\-\/]+\.(mp3|ogg|wav)$/.test(relPath) || relPath.includes('..')) {
    return null;
  }
  const baseDir = isDev
    ? path.join(__dirname, '..', 'public', 'samples')
    : path.join(__dirname, '..', 'dist', 'samples');
  const fullPath = path.join(baseDir, relPath);
  if (!fs.existsSync(fullPath)) return null;
  const buf = fs.readFileSync(fullPath);
  return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
});
