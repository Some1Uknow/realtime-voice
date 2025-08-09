'use client'

import { useEffect, useState } from 'react'
import { X, Mic, MicOff } from 'lucide-react'

interface VoiceUIProps {
  isListening: boolean
  isSpeaking: boolean
  onClose: () => void
  onToggleListen: () => void
  error?: string
}

export default function VoiceUI({
  isListening,
  isSpeaking,
  onClose,
  onToggleListen,
  error
}: VoiceUIProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden'
    
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [])

  if (!mounted) return null

  const getStatusText = () => {
    if (error) return error
    if (isListening) return "Listening... Speak now!"
    if (isSpeaking) return "AI is speaking..."
    return "Tap the microphone to start"
  }

  const getOrbClasses = () => {
    let baseClasses = "w-48 h-48 md:w-64 md:h-64 rounded-full transition-all duration-500 relative overflow-hidden"
    
    if (isListening) {
      return `${baseClasses} bg-gradient-to-br from-green-400 via-green-500 to-green-600 shadow-[0_0_60px_rgba(34,197,94,0.8)] animate-pulse`
    }
    if (isSpeaking) {
      return `${baseClasses} bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 shadow-[0_0_60px_rgba(59,130,246,0.8)]`
    }
    return `${baseClasses} bg-gradient-to-br from-cyan-400 via-cyan-500 to-cyan-600 shadow-[0_0_40px_rgba(34,211,238,0.6)]`
  }

  const getTextClasses = () => {
    if (error) return "text-red-400"
    if (isListening) return "text-green-400"
    if (isSpeaking) return "text-blue-400"
    return "text-cyan-400"
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center">
      {/* Background animated particles */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-cyan-400/20 rounded-full animate-pulse"
          />
        ))}
      </div>

      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-6 right-6 text-white/70 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10"
        aria-label="Close voice chat"
      >
        <X className="h-8 w-8" />
      </button>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 max-w-2xl mx-auto">
        {/* Voice orb */}
        <div className="relative mb-8">
          <div className={getOrbClasses()}>
            {/* Inner animated rings for listening */}
            {isListening && (
              <div className="absolute inset-0 rounded-full">
                <div className="absolute inset-0 rounded-full border-2 border-white/30 animate-ping" />
                <div className="absolute inset-0 rounded-full border-2 border-white/20 animate-ping animation-delay-500" />
                <div className="absolute inset-0 rounded-full border-2 border-white/10 animate-ping animation-delay-1000" />
              </div>
            )}
            
            {/* Speaking wave animation */}
            {isSpeaking && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-2 h-4 bg-white/60 rounded-full mx-1 animate-bounce" />
                <div className="w-2 h-8 bg-white/60 rounded-full mx-1 animate-bounce animation-delay-100" />
                <div className="w-2 h-12 bg-white/60 rounded-full mx-1 animate-bounce animation-delay-200" />
                <div className="w-2 h-8 bg-white/60 rounded-full mx-1 animate-bounce animation-delay-300" />
                <div className="w-2 h-4 bg-white/60 rounded-full mx-1 animate-bounce animation-delay-400" />
              </div>
            )}

            {/* Microphone icon when idle */}
            {!isListening && !isSpeaking && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Mic className="h-20 w-20 md:h-24 md:w-24 text-white/80" />
              </div>
            )}
          </div>
        </div>

        {/* Status text */}
        <div className={`text-2xl md:text-3xl font-semibold mb-12 ${getTextClasses()}`}>
          {getStatusText()}
        </div>

        {/* Control button */}
        <button
          onClick={onToggleListen}
          disabled={isSpeaking}
          className={`
            px-8 py-4 rounded-full text-lg font-semibold transition-all duration-300
            ${isListening 
              ? 'bg-red-500 hover:bg-red-600 text-white' 
              : 'bg-cyan-500 hover:bg-cyan-600 text-white'
            }
            ${isSpeaking ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-lg'}
          `}
        >
          {isListening ? (
            <>
              <MicOff className="h-5 w-5 mr-2 inline" />
              Stop Listening
            </>
          ) : (
            <>
              <Mic className="h-5 w-5 mr-2 inline" />
              {isSpeaking ? 'AI Speaking...' : 'Start Listening'}
            </>
          )}
        </button>

        {/* Instructions */}
        <p className="text-white/60 text-sm mt-6 max-w-md">
          {isListening 
            ? "Speak clearly into your microphone. Your message will appear in the chat below."
            : "Click the microphone button and speak your message. The conversation will continue in the chat."
          }
        </p>
      </div>
    </div>
  )
}
