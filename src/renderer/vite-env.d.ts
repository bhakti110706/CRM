/// <reference types="vite/client" />

interface BulkSendProgress {
  current: number;
  total: number;
  phoneNumber: string;
  success: boolean;
  error?: string;
}

interface BulkSendWaiting {
  delay: number;
  nextNumber: string;
}

interface BulkSendComplete {
  total: number;
  successful: number;
  failed: number;
}

interface BulkSendResult {
  success: boolean;
  error?: string;
  results?: Array<{ phoneNumber: string; success: boolean; error?: string }>;
}

interface Window {
  electronAPI: {
    onQRCode: (callback: (qrCode: string) => void) => void;
    onConnectionStatus: (callback: (status: string) => void) => void;
    onReady: (callback: () => void) => void;
    onAuthFailure: (callback: (message: string) => void) => void;
    sendBulkMessages: (phoneNumbers: string[], message: string) => Promise<BulkSendResult>;
    stopBulkSend: () => Promise<{ success: boolean }>;
    getBulkSendStatus: () => Promise<{ isSending: boolean }>;
    onBulkSendProgress: (callback: (data: BulkSendProgress) => void) => void;
    onBulkSendWaiting: (callback: (data: BulkSendWaiting) => void) => void;
    onBulkSendComplete: (callback: (data: BulkSendComplete) => void) => void;
    onBulkSendStopped: (callback: () => void) => void;
  };
}
