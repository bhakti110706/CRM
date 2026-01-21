import { useState, useEffect } from 'react'
import ConnectionDashboard from './components/ConnectionDashboard'
import BulkSender from './components/BulkSender'

type TabType = 'connection' | 'bulk-sender'

function App() {
  const [qrCode, setQrCode] = useState<string | null>(null)
  const [connectionStatus, setConnectionStatus] = useState<string>('initializing')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<TabType>('connection')

  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.onQRCode((qr: string) => {
        setQrCode(qr)
        setErrorMessage(null)
      })

      window.electronAPI.onConnectionStatus((status: string) => {
        setConnectionStatus(status)
        if (status === 'connected') {
          setQrCode(null)
        }
      })

      window.electronAPI.onReady(() => {
        setConnectionStatus('connected')
        setQrCode(null)
      })

      window.electronAPI.onAuthFailure((message: string) => {
        setErrorMessage(message)
        setConnectionStatus('auth_failed')
      })
    }
  }, [])

  const isConnected = connectionStatus === 'connected'

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex">
      <aside className="w-64 bg-gray-900 border-r border-gray-700 flex flex-col">
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-whatsapp-green rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">WA Marketing</h1>
              <p className="text-xs text-gray-400">WAsender Clone</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => setActiveTab('connection')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === 'connection'
                ? 'bg-whatsapp-green/20 text-whatsapp-green border border-whatsapp-green/30'
                : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            }`}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
            <span className="font-medium">Connection</span>
            <span className={`ml-auto w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-yellow-500'}`} />
          </button>

          <button
            onClick={() => setActiveTab('bulk-sender')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === 'bulk-sender'
                ? 'bg-whatsapp-green/20 text-whatsapp-green border border-whatsapp-green/30'
                : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            }`}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
            <span className="font-medium">Bulk Sender</span>
          </button>
        </nav>

        <div className="p-4 border-t border-gray-700">
          <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg ${
            isConnected ? 'bg-green-900/20' : 'bg-yellow-900/20'
          }`}>
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`} />
            <span className={`text-sm ${isConnected ? 'text-green-400' : 'text-yellow-400'}`}>
              {isConnected ? 'Connected' : 'Not Connected'}
            </span>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
          <h2 className="text-xl font-semibold text-white">
            {activeTab === 'connection' ? 'WhatsApp Connection' : 'Bulk Message Sender'}
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            {activeTab === 'connection' 
              ? 'Connect your WhatsApp account to start sending messages' 
              : 'Send bulk messages to multiple contacts from CSV/Excel files'}
          </p>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          {activeTab === 'connection' ? (
            <ConnectionDashboard 
              qrCode={qrCode}
              connectionStatus={connectionStatus}
              errorMessage={errorMessage}
            />
          ) : (
            <BulkSender connectionStatus={connectionStatus} />
          )}
        </main>

        <footer className="bg-gray-900 border-t border-gray-700 py-3 px-6">
          <div className="text-center text-gray-500 text-sm">
            WhatsApp Marketing Application - Built with Electron + React + whatsapp-web.js
          </div>
        </footer>
      </div>
    </div>
  )
}

export default App
