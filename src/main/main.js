const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode');

let mainWindow = null;
let whatsappClient = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    icon: path.join(__dirname, '../../assets/icon.png'),
    title: 'WhatsApp Marketing - WAsender Clone',
  });

  if (process.env.NODE_ENV === 'development' || !app.isPackaged) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  initWhatsAppClient();
}

function initWhatsAppClient() {
  whatsappClient = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--single-process',
        '--disable-gpu'
      ]
    }
  });

  whatsappClient.on('qr', async (qr) => {
    console.log('QR Code received');
    try {
      const qrDataUrl = await qrcode.toDataURL(qr, {
        width: 256,
        margin: 2,
        color: {
          dark: '#128C7E',
          light: '#FFFFFF'
        }
      });
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('qr-code', qrDataUrl);
        mainWindow.webContents.send('connection-status', 'waiting_scan');
      }
    } catch (err) {
      console.error('Error generating QR code:', err);
    }
  });

  whatsappClient.on('loading_screen', (percent, message) => {
    console.log('Loading:', percent, message);
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('connection-status', `loading_${percent}`);
    }
  });

  whatsappClient.on('authenticated', () => {
    console.log('WhatsApp authenticated');
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('connection-status', 'authenticated');
    }
  });

  whatsappClient.on('auth_failure', (message) => {
    console.error('Authentication failure:', message);
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('auth-failure', message);
      mainWindow.webContents.send('connection-status', 'auth_failed');
    }
  });

  whatsappClient.on('ready', () => {
    console.log('WhatsApp client is ready');
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('ready');
      mainWindow.webContents.send('connection-status', 'connected');
    }
  });

  whatsappClient.on('disconnected', (reason) => {
    console.log('WhatsApp disconnected:', reason);
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('connection-status', 'disconnected');
    }
  });

  whatsappClient.initialize().catch((err) => {
    console.error('Failed to initialize WhatsApp client:', err);
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('connection-status', 'error');
      mainWindow.webContents.send('auth-failure', err.message);
    }
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (whatsappClient) {
    whatsappClient.destroy();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  if (whatsappClient) {
    whatsappClient.destroy();
  }
});
