'use client'

import { useEffect, useState } from 'react'
import useVoiceChat from '../hooks/useVoiceChat'

export default function VoiceChat() {
  const {
    isListening,
    isSpeaking,
    transcript,
    response,
    error,
    isSupported,
    isManualMode,
    startVoiceChat,
    stopVoiceChat,
    handleManualSubmit,
    resetToVoiceMode,
    clearError
  } = useVoiceChat()

  const [manualInput, setManualInput] = useState('')

  useEffect(() => {
    return () => {
      stopVoiceChat()
    }
  }, [stopVoiceChat])

  const handleManualFormSubmit = (e) => {
    e.preventDefault()
    if (manualInput.trim()) {
      handleManualSubmit(manualInput)
      setManualInput('')
    }
  }

  const getStatusText = () => {
    if (error) return `❌ ${error}`
    if (isListening) return '🎤 Listening... Speak now! (auto-stops in 5s)'
    if (isSpeaking) return '🔊 AI is speaking...'
    if (isManualMode) return '⌨️ Manual mode - type your message below'
    if (!isSupported) return '⚠️ Voice features not supported'
    return '✅ Ready for voice chat'
  }

  const getStatusClasses = () => {
    const baseClasses = 'text-center my-4 p-2 rounded-md min-h-6'
    if (error) return `${baseClasses} bg-red-50 text-red-800`
    if (isListening) return `${baseClasses} bg-green-50 text-green-800`
    if (isSpeaking) return `${baseClasses} bg-blue-50 text-blue-800`
    if (isManualMode) return `${baseClasses} bg-orange-50 text-orange-800`
    return `${baseClasses} bg-gray-100 text-gray-600`
  }

  return (
    <div className="text-center">
      <div className={getStatusClasses()}>
        {getStatusText()}
      </div>

      {!isManualMode ? (
        <div className="my-8">
          {!isListening && !isSpeaking ? (
            <button
              onClick={startVoiceChat}
              className={`px-8 py-4 text-xl border-none rounded-full transition-all duration-300 min-w-[200px] font-bold text-white ${
                isSupported && !isManualMode
                  ? 'bg-green-500 cursor-pointer hover:bg-green-600'
                  : 'bg-gray-400 cursor-not-allowed'
              }`}
              disabled={!isSupported || isManualMode}
            >
              Start Voice Chat
            </button>
          ) : (
            <button
              onClick={stopVoiceChat}
              className="px-8 py-4 text-xl border-none rounded-full transition-all duration-300 min-w-[200px] font-bold bg-red-500 text-white cursor-pointer hover:bg-red-600"
            >
              Stop Voice Chat
            </button>
          )}
        </div>
      ) : (
        <div className="my-8">
          <form onSubmit={handleManualFormSubmit} className="flex gap-2.5 justify-center items-center">
            <input
              type="text"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder="Type your message here..."
              className="px-3 py-3 text-base border-2 border-gray-300 rounded-full min-w-[300px] outline-none focus:border-green-500"
            />
            <button
              type="submit"
              disabled={!manualInput.trim() || isSpeaking}
              className={`px-8 py-4 text-xl border-none rounded-full transition-all duration-300 min-w-[120px] font-bold text-white ${
                manualInput.trim() && !isSpeaking
                  ? 'bg-green-500 cursor-pointer hover:bg-green-600'
                  : 'bg-gray-400 cursor-not-allowed'
              }`}
            >
              Send
            </button>
          </form>
          
          <button
            onClick={resetToVoiceMode}
            className="mt-4 px-4 py-2 text-sm bg-transparent border border-green-500 text-green-500 rounded-2xl cursor-pointer hover:bg-green-50 transition-colors"
          >
            Try Voice Mode Again
          </button>
        </div>
      )}

      {transcript && (
        <div className="bg-slate-800 text-white p-4 rounded-lg my-4 border border-slate-700">
          <h3 className="m-0 mb-2 text-blue-300 font-semibold">You said:</h3>
          <p className="m-0 italic text-blue-500">{transcript}</p>
        </div>
      )}

      {response && (
        <div className="bg-gray-800 text-white p-4 rounded-lg my-4 border border-gray-700">
          <h3 className="m-0 mb-2 text-gray-300 font-semibold">AI Response:</h3>
          <p className="m-0 text-green-500">{response}</p>
        </div>
      )}

      <div className="text-sm text-gray-600 mt-8 p-4 bg-gray-50 rounded-md">
        <p className="my-2">
          <strong>Features:</strong>
        </p>
        <p className="my-2">
          • Voice recognition with automatic fallback to manual mode
        </p>
        <p className="my-2">
          • Text-to-speech for AI responses (works in all browsers)
        </p>
        <p className="my-2">
          • Automatic retry for network issues
        </p>
        <p className="my-2">
          • Manual text input as backup
        </p>
      </div>
    </div>
  )
}