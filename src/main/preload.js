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
  sendBulkMessages: (phoneNumbers, message) => {
    return ipcRenderer.invoke('send-bulk-messages', { phoneNumbers, message });
  },
  stopBulkSend: () => {
    return ipcRenderer.invoke('stop-bulk-send');
  },
  getBulkSendStatus: () => {
    return ipcRenderer.invoke('get-bulk-send-status');
  },
  onBulkSendProgress: (callback) => {
    ipcRenderer.on('bulk-send-progress', (_event, data) => callback(data));
  },
  onBulkSendWaiting: (callback) => {
    ipcRenderer.on('bulk-send-waiting', (_event, data) => callback(data));
  },
  onBulkSendComplete: (callback) => {
    ipcRenderer.on('bulk-send-complete', (_event, data) => callback(data));
  },
  onBulkSendStopped: (callback) => {
    ipcRenderer.on('bulk-send-stopped', () => callback());
  },
});
