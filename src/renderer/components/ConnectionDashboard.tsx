interface ConnectionDashboardProps {
  qrCode: string | null
  connectionStatus: string
  errorMessage: string | null
}

function ConnectionDashboard({ qrCode, connectionStatus, errorMessage }: ConnectionDashboardProps) {
  const getStatusInfo = () => {
    switch (connectionStatus) {
      case 'initializing':
        return {
          text: 'Initializing WhatsApp...',
          color: 'text-yellow-400',
          bgColor: 'bg-yellow-400/10',
          borderColor: 'border-yellow-400/30',
          icon: (
            <svg className="w-6 h-6 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          )
        }
      case 'waiting_scan':
        return {
          text: 'Scan QR Code with WhatsApp',
          color: 'text-blue-400',
          bgColor: 'bg-blue-400/10',
          borderColor: 'border-blue-400/30',
          icon: (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
            </svg>
          )
        }
      case 'authenticated':
        return {
          text: 'Authenticated! Loading session...',
          color: 'text-green-400',
          bgColor: 'bg-green-400/10',
          borderColor: 'border-green-400/30',
          icon: (
            <svg className="w-6 h-6 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )
        }
      case 'connected':
        return {
          text: 'Connected to WhatsApp',
          color: 'text-green-400',
          bgColor: 'bg-green-400/10',
          borderColor: 'border-green-400/30',
          icon: (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          )
        }
      case 'disconnected':
        return {
          text: 'Disconnected from WhatsApp',
          color: 'text-orange-400',
          bgColor: 'bg-orange-400/10',
          borderColor: 'border-orange-400/30',
          icon: (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
            </svg>
          )
        }
      case 'auth_failed':
      case 'error':
        return {
          text: 'Connection Error',
          color: 'text-red-400',
          bgColor: 'bg-red-400/10',
          borderColor: 'border-red-400/30',
          icon: (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )
        }
      default:
        if (connectionStatus.startsWith('loading_')) {
          const percent = connectionStatus.split('_')[1]
          return {
            text: `Loading WhatsApp... ${percent}%`,
            color: 'text-blue-400',
            bgColor: 'bg-blue-400/10',
            borderColor: 'border-blue-400/30',
            icon: (
              <svg className="w-6 h-6 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            )
          }
        }
        return {
          text: 'Unknown Status',
          color: 'text-gray-400',
          bgColor: 'bg-gray-400/10',
          borderColor: 'border-gray-400/30',
          icon: (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )
        }
    }
  }

  const statusInfo = getStatusInfo()

  return (
    <div className="space-y-6">
      <div className="bg-gray-800 rounded-xl shadow-xl border border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-700 bg-gray-800/50">
          <h2 className="text-lg font-semibold text-white flex items-center space-x-2">
            <svg className="w-5 h-5 text-whatsapp-green" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            <span>WhatsApp Connection Status</span>
          </h2>
        </div>

        <div className="p-6">
          <div className={`flex items-center space-x-3 p-4 rounded-lg ${statusInfo.bgColor} border ${statusInfo.borderColor}`}>
            <div className={statusInfo.color}>
              {statusInfo.icon}
            </div>
            <div>
              <p className={`font-medium ${statusInfo.color}`}>{statusInfo.text}</p>
              {errorMessage && (
                <p className="text-sm text-red-300 mt-1">{errorMessage}</p>
              )}
            </div>
          </div>

          {connectionStatus === 'connected' && (
            <div className="mt-6 p-6 bg-green-900/20 rounded-lg border border-green-500/30">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center">
                  <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-green-400">Successfully Connected!</h3>
                  <p className="text-green-300 mt-1">Your WhatsApp account is now linked to this application.</p>
                  <p className="text-green-200/70 text-sm mt-2">You can now use the marketing features to send messages.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {(connectionStatus === 'waiting_scan' || connectionStatus === 'initializing') && (
        <div className="bg-gray-800 rounded-xl shadow-xl border border-gray-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-700 bg-gray-800/50">
            <h2 className="text-lg font-semibold text-white">Scan QR Code</h2>
          </div>

          <div className="p-8">
            <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8">
              <div className="flex-shrink-0">
                {qrCode ? (
                  <div className="bg-white p-4 rounded-xl shadow-lg">
                    <img 
                      src={qrCode} 
                      alt="WhatsApp QR Code" 
                      className="w-64 h-64"
                    />
                  </div>
                ) : (
                  <div className="w-72 h-72 bg-gray-700 rounded-xl flex items-center justify-center">
                    <div className="text-center">
                      <svg className="w-12 h-12 text-gray-500 mx-auto animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <p className="text-gray-400 mt-4">Generating QR Code...</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">How to connect:</h3>
                  <ol className="space-y-4">
                    <li className="flex items-start space-x-3">
                      <span className="flex-shrink-0 w-8 h-8 bg-whatsapp-green rounded-full flex items-center justify-center text-white font-bold text-sm">1</span>
                      <div>
                        <p className="text-gray-200">Open WhatsApp on your phone</p>
                        <p className="text-gray-400 text-sm">Make sure you have the latest version installed</p>
                      </div>
                    </li>
                    <li className="flex items-start space-x-3">
                      <span className="flex-shrink-0 w-8 h-8 bg-whatsapp-green rounded-full flex items-center justify-center text-white font-bold text-sm">2</span>
                      <div>
                        <p className="text-gray-200">Go to Settings &gt; Linked Devices</p>
                        <p className="text-gray-400 text-sm">Tap on the three dots menu on Android or Settings on iPhone</p>
                      </div>
                    </li>
                    <li className="flex items-start space-x-3">
                      <span className="flex-shrink-0 w-8 h-8 bg-whatsapp-green rounded-full flex items-center justify-center text-white font-bold text-sm">3</span>
                      <div>
                        <p className="text-gray-200">Tap "Link a Device"</p>
                        <p className="text-gray-400 text-sm">You may need to authenticate with biometrics</p>
                      </div>
                    </li>
                    <li className="flex items-start space-x-3">
                      <span className="flex-shrink-0 w-8 h-8 bg-whatsapp-green rounded-full flex items-center justify-center text-white font-bold text-sm">4</span>
                      <div>
                        <p className="text-gray-200">Point your phone at this QR code</p>
                        <p className="text-gray-400 text-sm">The connection will be established automatically</p>
                      </div>
                    </li>
                  </ol>
                </div>

                <div className="p-4 bg-yellow-900/20 rounded-lg border border-yellow-500/30">
                  <div className="flex items-start space-x-3">
                    <svg className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <div>
                      <p className="text-yellow-400 font-medium">Important Note</p>
                      <p className="text-yellow-200/70 text-sm mt-1">
                        Keep your phone connected to the internet while using this application. 
                        The QR code will refresh automatically if it expires.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ConnectionDashboard
