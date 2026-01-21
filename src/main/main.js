const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode');

let mainWindow = null;
let whatsappClient = null;
let isSendingBulk = false;
let shouldStopBulk = false;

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

function getRandomDelay(min, max) {
  return Math.floor(Math.random() * (max - min + 1) + min) * 1000;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

ipcMain.handle('send-bulk-messages', async (event, { phoneNumbers, message }) => {
  if (!whatsappClient) {
    return { success: false, error: 'WhatsApp client not initialized' };
  }

  if (isSendingBulk) {
    return { success: false, error: 'Bulk sending already in progress' };
  }

  isSendingBulk = true;
  shouldStopBulk = false;
  const results = [];
  const totalNumbers = phoneNumbers.length;

  for (let i = 0; i < phoneNumbers.length; i++) {
    if (shouldStopBulk) {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('bulk-send-stopped');
      }
      break;
    }

    const phoneNumber = phoneNumbers[i].toString().trim();
    if (!phoneNumber) continue;

    const formattedNumber = phoneNumber.includes('@c.us') 
      ? phoneNumber 
      : `${phoneNumber.replace(/[^0-9]/g, '')}@c.us`;

    try {
      await whatsappClient.sendMessage(formattedNumber, message);
      results.push({ phoneNumber, success: true });
      
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('bulk-send-progress', {
          current: i + 1,
          total: totalNumbers,
          phoneNumber,
          success: true
        });
      }
    } catch (err) {
      console.error(`Failed to send message to ${phoneNumber}:`, err);
      results.push({ phoneNumber, success: false, error: err.message });
      
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('bulk-send-progress', {
          current: i + 1,
          total: totalNumbers,
          phoneNumber,
          success: false,
          error: err.message
        });
      }
    }

    if (i < phoneNumbers.length - 1 && !shouldStopBulk) {
      const delay = getRandomDelay(5, 10);
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('bulk-send-waiting', {
          delay: delay / 1000,
          nextNumber: phoneNumbers[i + 1]
        });
      }
      await sleep(delay);
    }
  }

  isSendingBulk = false;
  
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('bulk-send-complete', {
      total: totalNumbers,
      successful: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length
    });
  }

  return { success: true, results };
});

ipcMain.handle('stop-bulk-send', async () => {
  shouldStopBulk = true;
  return { success: true };
});

ipcMain.handle('get-bulk-send-status', async () => {
  return { isSending: isSendingBulk };
});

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
