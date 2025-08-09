'use client'

import { useState, useRef, useCallback, useEffect } from 'react'

interface UseVoiceChatOptions {
  onTranscript?: (transcript: string) => void
  onResponse?: (response: string) => void
  onError?: (error: string) => void
}

export default function useVoiceChat(options: UseVoiceChatOptions = {}) {
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [response, setResponse] = useState('')
  const [error, setError] = useState('')
  const [isSupported, setIsSupported] = useState(false)
  const [isManualMode, setIsManualMode] = useState(false)
  
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const speechSynthRef = useRef<SpeechSynthesisUtterance | null>(null)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const retryCountRef = useRef(0)

  // Check browser support on mount
  useEffect(() => {
    const checkSupport = () => {
      const hasUserMedia = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
      const hasSpeechRecognition = !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)
      const hasSpeechSynthesis = !!(window.speechSynthesis)
      
      console.log('Browser support check:', {
        hasUserMedia,
        hasSpeechRecognition,
        hasSpeechSynthesis,
        isSecureContext: window.isSecureContext,
        protocol: window.location.protocol,
        userAgent: navigator.userAgent
      })

      if (!hasSpeechSynthesis) {
        setError('Speech synthesis not supported in this browser')
        return false
      }

      // Even if speech recognition isn't available, we can still do text-to-speech
      setIsSupported(true)
      
      if (!hasSpeechRecognition) {
        setIsManualMode(true)
        console.log('Speech recognition not available, enabling manual mode')
      }

      return true
    }

    checkSupport()
  }, [])

  // Initialize speech recognition with retry logic
  const initializeSpeechRecognition = useCallback(() => {
    if (isManualMode || !(window as any).SpeechRecognition && !(window as any).webkitSpeechRecognition) {
      return false
    }

    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      
      const recognition = recognitionRef.current
      if (!recognition) return false
      
      // More conservative settings to avoid network issues
      recognition.continuous = false
      recognition.interimResults = false  // Changed to false for more reliability
      recognition.lang = 'en-US'
      recognition.maxAlternatives = 1

      recognition.onstart = () => {
        console.log('Speech recognition started')
        setIsListening(true)
        setError('')
        retryCountRef.current = 0
        
        // Shorter timeout to avoid network issues
        timeoutRef.current = setTimeout(() => {
          if (recognitionRef.current) {
            recognitionRef.current.stop()
          }
        }, 5000) // Reduced to 5 seconds
      }

      recognition.onresult = (event: any) => {
        console.log('Speech recognition result:', event.results)
        
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current)
        }

        let finalTranscript = ''
        for (let i = 0; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript
          }
        }

        if (finalTranscript.trim()) {
          console.log('Final transcript:', finalTranscript)
          setTranscript(finalTranscript.trim())
          options.onTranscript?.(finalTranscript.trim())
          handleSendMessage(finalTranscript.trim())
        }
      }

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event)
        
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current)
        }

        // Handle network errors with retry or fallback
        if (event.error === 'network') {
          retryCountRef.current += 1
          
          if (retryCountRef.current < 2) {
            setError(`Network issue, retrying... (${retryCountRef.current}/2)`)
            // Try again after a short delay
            setTimeout(() => {
              if (recognitionRef.current && !isListening) {
                startVoiceChat()
              }
            }, 1000)
            return
          } else {
            setError('Speech recognition unavailable. Switching to manual mode.')
            setIsManualMode(true)
            setIsListening(false)
            return
          }
        }

        let errorMessage = 'Speech recognition failed'
        switch (event.error) {
          case 'not-allowed':
            errorMessage = 'Microphone access denied. Please allow microphone access.'
            break
          case 'service-not-allowed':
            errorMessage = 'Speech service not allowed. Please check browser permissions.'
            break
          case 'no-speech':
            errorMessage = 'No speech detected. Please try again.'
            // Auto retry for no-speech
            setTimeout(() => startVoiceChat(), 500)
            return
          case 'audio-capture':
            errorMessage = 'Audio capture failed. Check your microphone.'
            break
          case 'aborted':
            // User stopped, not really an error
            setIsListening(false)
            return
          default:
            errorMessage = `Speech error: ${event.error}. Trying manual mode.`
            setIsManualMode(true)
        }
        
        setError(errorMessage)
        setIsListening(false)
      }

      recognition.onend = () => {
        console.log('Speech recognition ended')
        setIsListening(false)
        
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current)
        }
      }

      return true
    } catch (error) {
      console.error('Failed to initialize speech recognition:', error)
      setError('Speech recognition not available. Using manual mode.')
      setIsManualMode(true)
      return false
    }
  }, [isManualMode, isListening])

  // Handle sending message to AI
  const handleSendMessage = async (message) => {
    if (!message.trim()) return

    try {
      setError('')
      console.log('Sending message to AI:', message)
      
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: message.trim() }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error('API Error:', response.status, errorText)
        throw new Error(`API Error: ${response.status}`)
      }

      const data = await response.json()
      
      if (data.error) {
        throw new Error(data.error)
      }

      console.log('AI response:', data.message)
      setResponse(data.message)
      options.onResponse?.(data.message)
      
      // Always try to speak the response
      if (data.message) {
        speakResponse(data.message)
      }

    } catch (error) {
      console.error('Error sending message:', error)
      const errorMessage = `Failed to get AI response: ${error.message}`
      setError(errorMessage)
      options.onError?.(errorMessage)
    }
  }

  // Text-to-speech with better voice selection
  const speakResponse = (text) => {
    if (!text || !('speechSynthesis' in window)) {
      setError('Speech synthesis not available')
      return
    }

    try {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel()

      const utterance = new SpeechSynthesisUtterance(text)
      
      // Wait for voices to load
      const setVoiceAndSpeak = () => {
        const voices = window.speechSynthesis.getVoices()
        console.log('Available voices:', voices.length)
        
        // Try to find a good English voice
        const preferredVoice = voices.find(voice => 
          voice.lang.includes('en') && 
          (voice.name.includes('Google') || voice.name.includes('Microsoft'))
        ) || voices.find(voice => voice.lang.includes('en')) || voices[0]
        
        if (preferredVoice) {
          utterance.voice = preferredVoice
          console.log('Using voice:', preferredVoice.name)
        }

        utterance.rate = 1.0
        utterance.pitch = 1.0
        utterance.volume = 1.0

        utterance.onstart = () => {
          console.log('Speech synthesis started')
          setIsSpeaking(true)
        }

        utterance.onend = () => {
          console.log('Speech synthesis ended')
          setIsSpeaking(false)
        }

        utterance.onerror = (event) => {
          console.error('Speech synthesis error:', event)
          setIsSpeaking(false)
          // Don't show error for speech synthesis failures
        }

        speechSynthRef.current = utterance
        window.speechSynthesis.speak(utterance)
      }

      // Check if voices are already loaded
      if (window.speechSynthesis.getVoices().length > 0) {
        setVoiceAndSpeak()
      } else {
        // Wait for voices to load
        window.speechSynthesis.addEventListener('voiceschanged', setVoiceAndSpeak, { once: true })
        // Fallback timeout
        setTimeout(setVoiceAndSpeak, 100)
      }
    } catch (error) {
      console.error('Speech synthesis error:', error)
      setIsSpeaking(false)
    }
  }

  // Request microphone permission
  const requestMicrophonePermission = async () => {
    if (isManualMode) return true

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.getTracks().forEach(track => track.stop())
      return true
    } catch (error) {
      console.error('Microphone permission error:', error)
      setError('Microphone access denied. Switching to manual mode.')
      setIsManualMode(true)
      return true // Continue in manual mode
    }
  }

  // Start voice chat
  const startVoiceChat = useCallback(async () => {
    if (!isSupported) {
      setError('Voice features not supported in this browser')
      return
    }

    if (isManualMode) {
      setError('Voice recognition unavailable. Please type your message below.')
      return
    }

    const hasPermission = await requestMicrophonePermission()
    if (!hasPermission) return

    if (!recognitionRef.current && !initializeSpeechRecognition()) {
      return
    }

    try {
      console.log('Starting voice chat...')
      setError('')
      if (recognitionRef.current) {
        recognitionRef.current.start()
      }
    } catch (error) {
      console.error('Failed to start speech recognition:', error)
      
      if (error instanceof Error && error.name === 'InvalidStateError') {
        // Already running, stop and restart
        if (recognitionRef.current) {
          recognitionRef.current.stop()
          setTimeout(() => {
            try {
              if (recognitionRef.current) {
                recognitionRef.current.start()
              }
            } catch (e) {
              setError('Voice recognition failed. Please use manual mode.')
              setIsManualMode(true)
            }
          }, 100)
        }
      } else {
        setError('Voice recognition failed. Please use manual mode.')
        setIsManualMode(true)
      }
    }
  }, [isSupported, isManualMode, initializeSpeechRecognition])

  // Stop voice chat
  const stopVoiceChat = useCallback(() => {
    console.log('Stopping voice chat...')
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch (error) {
        console.error('Error stopping recognition:', error)
      }
    }

    if (window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel()
      } catch (error) {
        console.error('Error stopping synthesis:', error)
      }
    }

    setIsListening(false)
    setIsSpeaking(false)
    setTranscript('')
    setResponse('')
    setError('')
    retryCountRef.current = 0
  }, [])

  // Manual text input handler
  const handleManualSubmit = (text) => {
    if (text.trim()) {
      setTranscript(text.trim())
      options.onTranscript?.(text.trim())
      handleSendMessage(text.trim())
    }
  }

  // Reset to voice mode
  const resetToVoiceMode = () => {
    setIsManualMode(false)
    setError('')
  }

  // Clear error
  const clearError = () => {
    setError('')
  }

  return {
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
  }
}