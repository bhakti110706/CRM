const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  onQRCode: (callback) => {
    ipcRenderer.on('qr-code', (_event, qrCode) => callback(qrCode));
  },
  onConnectionStatus: (callback) => {
    ipcRenderer.on('connection-status', (_event, status) => callback(status));
  },
  onReady: (callback) => {
    ipcRenderer.on('ready', () => callback());
  },
  onAuthFailure: (callback) => {
    ipcRenderer.on('auth-failure', (_event, message) => callback(message));
  },
});
