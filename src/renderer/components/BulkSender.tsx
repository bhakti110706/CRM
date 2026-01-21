import { useState, useEffect, useRef } from 'react'
import Papa from 'papaparse'
import * as XLSX from 'xlsx'

interface SendLog {
  phoneNumber: string
  success: boolean
  error?: string
  timestamp: Date
}

interface BulkSenderProps {
  connectionStatus: string
}

function BulkSender({ connectionStatus }: BulkSenderProps) {
  const [phoneNumbers, setPhoneNumbers] = useState<string[]>([])
  const [message, setMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [progress, setProgress] = useState({ current: 0, total: 0 })
  const [waitingInfo, setWaitingInfo] = useState<{ delay: number; nextNumber: string } | null>(null)
  const [sendLogs, setSendLogs] = useState<SendLog[]>([])
  const [fileName, setFileName] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const logsEndRef = useRef<HTMLDivElement>(null)

  const isConnected = connectionStatus === 'connected'

  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.onBulkSendProgress((data) => {
        setProgress({ current: data.current, total: data.total })
        setSendLogs(prev => [...prev, {
          phoneNumber: data.phoneNumber,
          success: data.success,
          error: data.error,
          timestamp: new Date()
        }])
        setWaitingInfo(null)
      })

      window.electronAPI.onBulkSendWaiting((data) => {
        setWaitingInfo(data)
      })

      window.electronAPI.onBulkSendComplete(() => {
        setIsSending(false)
        setWaitingInfo(null)
      })

      window.electronAPI.onBulkSendStopped(() => {
        setIsSending(false)
        setWaitingInfo(null)
      })
    }
  }, [])

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [sendLogs])

  const parseCSV = (file: File): Promise<string[]> => {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        complete: (results) => {
          const numbers: string[] = []
          results.data.forEach((row: unknown) => {
            if (Array.isArray(row)) {
              row.forEach((cell) => {
                const cellStr = String(cell).trim()
                if (cellStr && /^\+?[0-9\s-]+$/.test(cellStr)) {
                  numbers.push(cellStr.replace(/[\s-]/g, ''))
                }
              })
            }
          })
          resolve(numbers)
        },
        error: (err) => reject(err)
      })
    })
  }

  const parseExcel = (file: File): Promise<string[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const data = e.target?.result
          const workbook = XLSX.read(data, { type: 'binary' })
          const numbers: string[] = []
          
          workbook.SheetNames.forEach((sheetName) => {
            const sheet = workbook.Sheets[sheetName]
            const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 })
            
            jsonData.forEach((row: unknown) => {
              if (Array.isArray(row)) {
                row.forEach((cell) => {
                  const cellStr = String(cell).trim()
                  if (cellStr && /^\+?[0-9\s-]+$/.test(cellStr)) {
                    numbers.push(cellStr.replace(/[\s-]/g, ''))
                  }
                })
              }
            })
          })
          
          resolve(numbers)
        } catch (err) {
          reject(err)
        }
      }
      reader.onerror = () => reject(new Error('Failed to read file'))
      reader.readAsBinaryString(file)
    })
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setError(null)
    setFileName(file.name)

    try {
      let numbers: string[] = []
      
      if (file.name.endsWith('.csv')) {
        numbers = await parseCSV(file)
      } else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        numbers = await parseExcel(file)
      } else {
        setError('Please upload a CSV or Excel file')
        return
      }

      const uniqueNumbers = [...new Set(numbers)]
      setPhoneNumbers(uniqueNumbers)
      
      if (uniqueNumbers.length === 0) {
        setError('No valid phone numbers found in the file')
      }
    } catch (err) {
      setError('Failed to parse file. Please check the format.')
      console.error('File parse error:', err)
    }
  }

  const handleStartSending = async () => {
    if (!window.electronAPI || phoneNumbers.length === 0 || !message.trim()) {
      return
    }

    setIsSending(true)
    setSendLogs([])
    setProgress({ current: 0, total: phoneNumbers.length })
    setError(null)

    try {
      const result = await window.electronAPI.sendBulkMessages(phoneNumbers, message)
      if (!result.success) {
        setError(result.error || 'Failed to send messages')
      }
    } catch (err) {
      setError('An error occurred while sending messages')
      console.error('Bulk send error:', err)
    }

    setIsSending(false)
  }

  const handleStopSending = async () => {
    if (window.electronAPI) {
      await window.electronAPI.stopBulkSend()
    }
  }

  const handleClearNumbers = () => {
    setPhoneNumbers([])
    setFileName(null)
    setSendLogs([])
    setProgress({ current: 0, total: 0 })
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const successCount = sendLogs.filter(log => log.success).length
  const failCount = sendLogs.filter(log => !log.success).length

  return (
    <div className="space-y-6">
      {!isConnected && (
        <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <svg className="w-5 h-5 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p className="text-yellow-400">Please connect to WhatsApp first before sending bulk messages.</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-xl shadow-xl border border-gray-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-700 bg-gray-800/50">
            <h2 className="text-lg font-semibold text-white flex items-center space-x-2">
              <svg className="w-5 h-5 text-whatsapp-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>Phone Numbers</span>
            </h2>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Upload CSV or Excel File
              </label>
              <div className="flex items-center space-x-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                  disabled={isSending}
                />
                <label
                  htmlFor="file-upload"
                  className={`flex-1 flex items-center justify-center px-4 py-3 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                    isSending 
                      ? 'border-gray-600 bg-gray-700/50 cursor-not-allowed' 
                      : 'border-gray-600 hover:border-whatsapp-green bg-gray-700/30 hover:bg-gray-700/50'
                  }`}
                >
                  <svg className="w-6 h-6 text-gray-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <span className="text-gray-300">
                    {fileName || 'Choose a file or drag it here'}
                  </span>
                </label>
              </div>
              <p className="mt-2 text-xs text-gray-500">
                Supported formats: CSV, XLSX, XLS. The file should contain phone numbers with country code.
              </p>
            </div>

            {phoneNumbers.length > 0 && (
              <div className="bg-gray-700/30 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-gray-300">
                    Loaded Numbers: <span className="text-whatsapp-green">{phoneNumbers.length}</span>
                  </span>
                  <button
                    onClick={handleClearNumbers}
                    disabled={isSending}
                    className="text-sm text-red-400 hover:text-red-300 disabled:opacity-50"
                  >
                    Clear All
                  </button>
                </div>
                <div className="max-h-32 overflow-y-auto space-y-1">
                  {phoneNumbers.slice(0, 10).map((num, idx) => (
                    <div key={idx} className="text-sm text-gray-400 font-mono">
                      {num}
                    </div>
                  ))}
                  {phoneNumbers.length > 10 && (
                    <div className="text-sm text-gray-500">
                      ... and {phoneNumbers.length - 10} more
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-gray-800 rounded-xl shadow-xl border border-gray-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-700 bg-gray-800/50">
            <h2 className="text-lg font-semibold text-white flex items-center space-x-2">
              <svg className="w-5 h-5 text-whatsapp-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
              <span>Message Content</span>
            </h2>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Your Message
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message here..."
                rows={6}
                disabled={isSending}
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-whatsapp-green focus:border-transparent resize-none disabled:opacity-50"
              />
              <p className="mt-2 text-xs text-gray-500">
                Characters: {message.length}
              </p>
            </div>

            <div className="flex space-x-3">
              {!isSending ? (
                <button
                  onClick={handleStartSending}
                  disabled={!isConnected || phoneNumbers.length === 0 || !message.trim()}
                  className="flex-1 flex items-center justify-center px-6 py-3 bg-whatsapp-green hover:bg-whatsapp-dark text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                  Start Sending
                </button>
              ) : (
                <button
                  onClick={handleStopSending}
                  className="flex-1 flex items-center justify-center px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
                  </svg>
                  Stop Sending
                </button>
              )}
            </div>

            {error && (
              <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-3">
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {(isSending || sendLogs.length > 0) && (
        <div className="bg-gray-800 rounded-xl shadow-xl border border-gray-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-700 bg-gray-800/50">
            <h2 className="text-lg font-semibold text-white flex items-center space-x-2">
              <svg className="w-5 h-5 text-whatsapp-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
              <span>Sending Progress</span>
            </h2>
          </div>

          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-400">
                Progress: <span className="text-white font-medium">{progress.current}</span> / {progress.total}
              </span>
              <div className="flex space-x-4">
                <span className="text-green-400">Sent: {successCount}</span>
                <span className="text-red-400">Failed: {failCount}</span>
              </div>
            </div>

            <div className="w-full bg-gray-700 rounded-full h-3">
              <div
                className="bg-whatsapp-green h-3 rounded-full transition-all duration-300"
                style={{ width: `${progress.total > 0 ? (progress.current / progress.total) * 100 : 0}%` }}
              />
            </div>

            {waitingInfo && (
              <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-3">
                <div className="flex items-center space-x-2">
                  <svg className="w-5 h-5 text-blue-400 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span className="text-blue-400">
                    Waiting {waitingInfo.delay}s before sending to {waitingInfo.nextNumber}...
                  </span>
                </div>
              </div>
            )}

            <div className="bg-gray-700/30 rounded-lg p-4 max-h-48 overflow-y-auto">
              <div className="space-y-2">
                {sendLogs.map((log, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center justify-between text-sm p-2 rounded ${
                      log.success ? 'bg-green-900/20' : 'bg-red-900/20'
                    }`}
                  >
                    <span className="font-mono text-gray-300">{log.phoneNumber}</span>
                    <span className={log.success ? 'text-green-400' : 'text-red-400'}>
                      {log.success ? 'Sent' : log.error || 'Failed'}
                    </span>
                  </div>
                ))}
                <div ref={logsEndRef} />
              </div>
              {sendLogs.length === 0 && (
                <p className="text-gray-500 text-center py-4">No messages sent yet</p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="bg-gray-800 rounded-xl shadow-xl border border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-700 bg-gray-800/50">
          <h2 className="text-lg font-semibold text-white">Safety Information</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-700/30 rounded-lg p-4">
              <div className="flex items-center space-x-3 mb-2">
                <svg className="w-6 h-6 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="font-medium text-white">Random Delays</span>
              </div>
              <p className="text-sm text-gray-400">
                5-10 second random delay between each message to prevent blocking.
              </p>
            </div>
            <div className="bg-gray-700/30 rounded-lg p-4">
              <div className="flex items-center space-x-3 mb-2">
                <svg className="w-6 h-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span className="font-medium text-white">Safe Sending</span>
              </div>
              <p className="text-sm text-gray-400">
                Messages are sent one at a time to mimic human behavior.
              </p>
            </div>
            <div className="bg-gray-700/30 rounded-lg p-4">
              <div className="flex items-center space-x-3 mb-2">
                <svg className="w-6 h-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                </svg>
                <span className="font-medium text-white">Stop Anytime</span>
              </div>
              <p className="text-sm text-gray-400">
                You can stop the bulk sending process at any time.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BulkSender
