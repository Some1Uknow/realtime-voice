I'll create a complete prototype for a basic Next.js voice chat app with OpenRouter integration. Let me build this step by step with maximum correctness.

## Project Structure

```
voice-chat-app/
├── package.json
├── next.config.js
├── .env.local
├── src/
│   ├── app/
│   │   ├── layout.js
│   │   ├── page.js
│   │   └── api/
│   │       └── chat/
│   │           └── route.js
│   ├── components/
│   │   └── VoiceChat.js
│   └── hooks/
│       └── useVoiceChat.js
```

## 1. Package.json

```json
{
  "name": "voice-chat-app",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.0.0",
    "react-dom": "^18.0.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@types/react": "^18.0.0",
    "@types/react-dom": "^18.0.0",
    "eslint": "^8.0.0",
    "eslint-config-next": "^14.0.0"
  }
}
```

## 2. Environment Variables (.env.local)

```env
OPENROUTER_API_KEY=your_openrouter_api_key_here
```

## 3. Next.js Configuration (next.config.js)

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
}

module.exports = nextConfig
```

## 4. Main App Layout (src/app/layout.js)

```javascript
export const metadata = {
  title: 'Voice Chat AI',
  description: 'Realtime voice chat with AI using OpenRouter',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

## 5. Main Page (src/app/page.js)

```javascript
'use client'

import VoiceChat from '@/components/VoiceChat'

export default function Home() {
  return (
    <main style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      backgroundColor: '#f0f0f0',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '2rem',
        borderRadius: '10px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        maxWidth: '600px',
        width: '100%'
      }}>
        <h1 style={{ 
          textAlign: 'center', 
          marginBottom: '2rem',
          color: '#333'
        }}>
          Voice Chat AI
        </h1>
        <VoiceChat />
      </div>
    </main>
  )
}
```

## 6. API Route (src/app/api/chat/route.js)

```javascript
import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    const { message } = await request.json()

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.SITE_URL || 'http://localhost:3000',
        'X-Title': 'Voice Chat App'
      },
      body: JSON.stringify({
        model: 'anthropic/claude-3.5-sonnet',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful AI assistant. Keep responses concise and conversational for voice chat.'
          },
          {
            role: 'user',
            content: message
          }
        ],
        max_tokens: 150,
        temperature: 0.7
      })
    })

    if (!response.ok) {
      const errorData = await response.text()
      console.error('OpenRouter API error:', errorData)
      return NextResponse.json(
        { error: 'Failed to get AI response' },
        { status: 500 }
      )
    }

    const data = await response.json()
    
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      return NextResponse.json(
        { error: 'Invalid response from AI' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: data.choices[0].message.content
    })

  } catch (error) {
    console.error('API route error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
```

## 7. Voice Chat Hook (src/hooks/useVoiceChat.js)

```javascript
'use client'

import { useState, useRef, useCallback } from 'react'

export default function useVoiceChat() {
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [response, setResponse] = useState('')
  const [error, setError] = useState('')
  
  const recognitionRef = useRef(null)
  const speechSynthRef = useRef(null)

  // Initialize speech recognition
  const initializeSpeechRecognition = useCallback(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setError('Speech recognition not supported in this browser')
      return false
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    recognitionRef.current = new SpeechRecognition()
    
    recognitionRef.current.continuous = false
    recognitionRef.current.interimResults = true
    recognitionRef.current.lang = 'en-US'

    recognitionRef.current.onstart = () => {
      setIsListening(true)
      setError('')
      setTranscript('')
    }

    recognitionRef.current.onresult = (event) => {
      let finalTranscript = ''
      let interimTranscript = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscript += transcript
        } else {
          interimTranscript += transcript
        }
      }

      setTranscript(finalTranscript || interimTranscript)

      if (finalTranscript) {
        handleSendMessage(finalTranscript)
      }
    }

    recognitionRef.current.onerror = (event) => {
      setError(`Speech recognition error: ${event.error}`)
      setIsListening(false)
    }

    recognitionRef.current.onend = () => {
      setIsListening(false)
    }

    return true
  }, [])

  // Handle sending message to AI
  const handleSendMessage = async (message) => {
    try {
      setError('')
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message }),
      })

      if (!response.ok) {
        throw new Error('Failed to get response')
      }

      const data = await response.json()
      
      if (data.error) {
        throw new Error(data.error)
      }

      setResponse(data.message)
      speakResponse(data.message)

    } catch (error) {
      console.error('Error:', error)
      setError(error.message)
    }
  }

  // Text-to-speech
  const speakResponse = (text) => {
    if (!('speechSynthesis' in window)) {
      setError('Speech synthesis not supported in this browser')
      return
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 1
    utterance.pitch = 1
    utterance.volume = 1

    utterance.onstart = () => {
      setIsSpeaking(true)
    }

    utterance.onend = () => {
      setIsSpeaking(false)
    }

    utterance.onerror = (event) => {
      setError(`Speech synthesis error: ${event.error}`)
      setIsSpeaking(false)
    }

    speechSynthRef.current = utterance
    window.speechSynthesis.speak(utterance)
  }

  // Start voice chat
  const startVoiceChat = useCallback(() => {
    if (!recognitionRef.current && !initializeSpeechRecognition()) {
      return
    }

    try {
      recognitionRef.current.start()
    } catch (error) {
      setError('Failed to start speech recognition')
      console.error(error)
    }
  }, [initializeSpeechRecognition])

  // Stop voice chat
  const stopVoiceChat = useCallback(() => {
    // Stop speech recognition
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }

    // Stop speech synthesis
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel()
    }

    setIsListening(false)
    setIsSpeaking(false)
    setTranscript('')
    setResponse('')
    setError('')
  }, [])

  return {
    isListening,
    isSpeaking,
    transcript,
    response,
    error,
    startVoiceChat,
    stopVoiceChat
  }
}
```

## 8. Voice Chat Component (src/components/VoiceChat.js)

```javascript
'use client'

import { useEffect } from 'react'
import useVoiceChat from '@/hooks/useVoiceChat'

export default function VoiceChat() {
  const {
    isListening,
    isSpeaking,
    transcript,
    response,
    error,
    startVoiceChat,
    stopVoiceChat
  } = useVoiceChat()

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopVoiceChat()
    }
  }, [stopVoiceChat])

  const buttonStyle = {
    padding: '1rem 2rem',
    fontSize: '1.2rem',
    border: 'none',
    borderRadius: '25px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    minWidth: '200px',
    fontWeight: 'bold'
  }

  const startButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#4CAF50',
    color: 'white',
  }

  const stopButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#f44336',
    color: 'white',
  }

  const statusStyle = {
    textAlign: 'center',
    margin: '1rem 0',
    padding: '0.5rem',
    borderRadius: '5px',
    minHeight: '24px'
  }

  const getStatusStyle = () => {
    if (error) {
      return { ...statusStyle, backgroundColor: '#ffebee', color: '#c62828' }
    }
    if (isListening) {
      return { ...statusStyle, backgroundColor: '#e8f5e8', color: '#2e7d32' }
    }
    if (isSpeaking) {
      return { ...statusStyle, backgroundColor: '#e3f2fd', color: '#1976d2' }
    }
    return { ...statusStyle, backgroundColor: '#f5f5f5', color: '#666' }
  }

  const getStatusText = () => {
    if (error) return `Error: ${error}`
    if (isListening) return '🎤 Listening... Speak now!'
    if (isSpeaking) return '🔊 AI is speaking...'
    return 'Ready to start voice chat'
  }

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={getStatusStyle()}>
        {getStatusText()}
      </div>

      <div style={{ margin: '2rem 0' }}>
        {!isListening && !isSpeaking ? (
          <button
            onClick={startVoiceChat}
            style={startButtonStyle}
            onMouseOver={(e) => e.target.style.backgroundColor = '#45a049'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#4CAF50'}
          >
            Start Voice Chat
          </button>
        ) : (
          <button
            onClick={stopVoiceChat}
            style={stopButtonStyle}
            onMouseOver={(e) => e.target.style.backgroundColor = '#da190b'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#f44336'}
          >
            Stop Voice Chat
          </button>
        )}
      </div>

      {transcript && (
        <div style={{
          backgroundColor: '#f0f8ff',
          padding: '1rem',
          borderRadius: '10px',
          margin: '1rem 0',
          border: '1px solid #b0d4f1'
        }}>
          <h3 style={{ margin: '0 0 0.5rem 0', color: '#1976d2' }}>You said:</h3>
          <p style={{ margin: 0, fontStyle: 'italic' }}>{transcript}</p>
        </div>
      )}

      {response && (
        <div style={{
          backgroundColor: '#f8f9fa',
          padding: '1rem',
          borderRadius: '10px',
          margin: '1rem 0',
          border: '1px solid #dee2e6'
        }}>
          <h3 style={{ margin: '0 0 0.5rem 0', color: '#495057' }}>AI Response:</h3>
          <p style={{ margin: 0 }}>{response}</p>
        </div>
      )}

      <div style={{
        fontSize: '0.9rem',
        color: '#666',
        marginTop: '2rem',
        padding: '1rem',
        backgroundColor: '#f9f9f9',
        borderRadius: '5px'
      }}>
        <p style={{ margin: '0.5rem 0' }}>
          <strong>How to use:</strong>
        </p>
        <p style={{ margin: '0.5rem 0' }}>
          1. Click "Start Voice Chat" and allow microphone access
        </p>
        <p style={{ margin: '0.5rem 0' }}>
          2. Speak your question or message
        </p>
        <p style={{ margin: '0.5rem 0' }}>
          3. Listen to the AI response
        </p>
        <p style={{ margin: '0.5rem 0' }}>
          4. Click "Stop Voice Chat" to end the session
        </p>
      </div>
    </div>
  )
}
```

## Setup Instructions

1. **Create the project:**
```bash
npx create-next-app@latest voice-chat-app
cd voice-chat-app
```

2. **Install dependencies** (already included in package.json above)

3. **Create the file structure** as shown above

4. **Add your OpenRouter API key** to `.env.local`

5. **Run the development server:**
```bash
npm run dev
```

6. **Open** http://localhost:3000 in your browser

## Key Features

- **Browser-native speech recognition** (no external APIs needed for ASR)
- **OpenRouter integration** with Claude 3.5 Sonnet
- **Browser-native text-to-speech** (no external APIs needed for TTS)
- **Error handling** for all components
- **Clean UI** with status indicators
- **Proper cleanup** on component unmount

## Important Notes

1. **HTTPS Required**: Speech recognition requires HTTPS in production
2. **Browser Support**: Works best in Chrome/Edge, limited in Firefox/Safari
3. **API Key Security**: Never expose your OpenRouter API key in client-side code
4. **Rate Limits**: Consider implementing rate limiting for production use

This prototype provides a solid foundation that you can expand upon. The architecture is clean, properly handles errors, and uses modern React patterns with Next.js App Router.