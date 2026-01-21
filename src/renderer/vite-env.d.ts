/// <reference types="vite/client" />

interface Window {
  electronAPI: {
    onQRCode: (callback: (qrCode: string) => void) => void;
    onConnectionStatus: (callback: (status: string) => void) => void;
    onReady: (callback: () => void) => void;
    onAuthFailure: (callback: (message: string) => void) => void;
  };
}
