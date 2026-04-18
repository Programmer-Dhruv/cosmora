import { useState, useRef, useEffect, useCallback } from 'react'
import useStore from '../store/useStore'
import './AIAssistant.css'
// ── ADDITIVE: enhanced voice layer ────────────────────────────────────────────
import { premiumSpeak } from '../utils/voiceEnhancer'

const AI_RESPONSES = {
  greeting: [
    "Welcome to COSMORA. I'm Pudong, your AI guide through this universe. How can I help you explore?",
    "Hello, explorer. I'm Pudong, your personal guide through this cosmic portfolio. Where shall we journey?",
    "Greetings! I'm Pudong, your COSMORA assistant. Ask me anything about this universe or navigate to any section.",
    "Welcome aboard, traveler. The COSMORA universe awaits. What would you like to discover? I'm Pudong, here to guide you."
  ],
  projects: [
    "Navigating to the Projects sector. Here you'll discover ASTA.IS, COSMORA, and other world-class projects — each built with cutting-edge technology and meticulous attention to detail.",
    "Heading to the Projects constellation. Explore my featured work including ASTA.IS (AI workflow automation) and COSMORA (this very portfolio). Every project is a unique world of innovation.",
    "Traveling to the Projects nebula. You'll find my latest creations — from AI platforms to immersive web experiences. Click any project to learn more."
  ],
  skills: [
    "Setting course for the Skills constellation. This is where my technical expertise lives — spanning frontend frameworks like React and Three.js, to AI systems with TensorFlow and LLMs, to backend technologies like Node.js and Rust.",
    "Navigating to the Skills domain. Explore my proficiency across React, Three.js, Python, and AI/ML technologies. Each skill represents years of dedicated practice.",
    "Arriving at the Skills sector. From WebGL rendering to LLM integration, discover the technologies that power my work."
  ],
  about: [
    "Traveling to the About nebula. Let me share my story — I'm a principal-level full-stack engineer with 10+ years crafting immersive digital experiences at the intersection of design, engineering, and AI.",
    "Opening the About section. Here you'll discover my journey, philosophy, and passion for building invisible software that feels like magic.",
    "Descending into the About universe. Learn about my background as a creative technologist who believes the best code creates the best experiences."
  ],
  contact: [
    "Opening the Contact gateway. Whether it's collaboration, opportunity, or just a conversation about technology — I'm always reachable. Let's create something extraordinary together.",
    "Establishing connection to the Contact sector. Feel free to reach out for freelance projects, collaborations, or just to say hello.",
    "Activating the Contact transmission. Every great project starts with a conversation. How can we work together?"
  ],
  home: [
    "Returning to the cosmic core. The heart of the COSMORA universe pulses with possibility.",
    "Coming home to the center of everything. The cosmic core awaits your exploration.",
    "Drifting back to the origin point. From here, you can explore any corner of this universe."
  ],
  help: "I can help you navigate this portfolio universe. Try saying:\n• 'Show projects' or 'Go to projects' — Explore ASTA.IS, COSMORA, and more\n• 'Tell me about skills' — View my technical expertise\n• 'Open about' — Learn about my journey\n• 'Go to contact' — Get in touch\n• 'Go home' — Return to the cosmic core\n\nYou can also click any planet or use the navigation on the right.",
  unknown: [
    "I'm not sure I understood that. Try asking about projects, skills, about, or contact sections.",
    "Could you rephrase? I can navigate you to any section or tell you about what's here.",
    "Hmm, I didn't catch that. Try 'show projects' or 'go to skills'.",
    "My sensors didn't pick that up. Try asking about the different sections of this universe."
  ]
}

const COMMAND_MAP = {
  projects: ['project', 'projects', 'work', 'portfolio', 'show projects', 'go to projects'],
  skills: ['skill', 'skills', 'tech', 'technologies', 'expertise', 'go to skills', 'show skills'],
  about: ['about', 'about me', 'who', 'story', 'bio', 'background', 'tell me about'],
  contact: ['contact', 'email', 'reach', 'connect', 'hire', 'open contact', 'get in touch'],
  home: ['home', 'start', 'center', 'core', 'go home', 'go back', 'return'],
  help: ['help', 'what can you do', 'commands', 'how', 'guide']
}

function parseCommand(input) {
  const lower = input.toLowerCase().trim()

  for (const [section, keywords] of Object.entries(COMMAND_MAP)) {
    for (const keyword of keywords) {
      if (lower.includes(keyword)) {
        return section
      }
    }
  }
  return null
}

function getResponse(key) {
  const resp = AI_RESPONSES[key]
  if (Array.isArray(resp)) {
    return resp[Math.floor(Math.random() * resp.length)]
  }
  return resp
}

export default function AIAssistant() {
  const { isAssistantOpen, toggleAssistant, setActiveSection } = useStore()
  const [messages, setMessages] = useState([
    { role: 'assistant', text: getResponse('greeting') }
  ])
  const [input, setInput] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isIdle, setIsIdle] = useState(true)

  const chatEndRef = useRef()
  const recognitionRef = useRef(null)
  const idleTimeoutRef = useRef(null)
  const orbRef = useRef(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Idle animation - show idle state after inactivity
  useEffect(() => {
    const resetIdle = () => {
      setIsIdle(true)
      if (idleTimeoutRef.current) {
        clearTimeout(idleTimeoutRef.current)
      }
      idleTimeoutRef.current = setTimeout(() => {
        if (!isListening && !isSpeaking) {
          setIsIdle(true)
        }
      }, 5000)
    }

    if (isAssistantOpen) {
      resetIdle()
    }

    window.addEventListener('mousemove', resetIdle)
    return () => {
      window.removeEventListener('mousemove', resetIdle)
      if (idleTimeoutRef.current) {
        clearTimeout(idleTimeoutRef.current)
      }
    }
  }, [isAssistantOpen, isListening, isSpeaking])

  const speak = useCallback((text) => {
    // ── ADDITIVE enhancement: route through premiumSpeak (ElevenLabs → Web Speech)
    // Keeps original onstart/onend state wiring via callbacks.
    premiumSpeak(text, {
      rate:    0.88,
      pitch:   1.0,
      volume:  0.85,
      onStart: () => setIsSpeaking(true),
      onEnd:   () => setIsSpeaking(false)
    })
  }, [])

  const processInput = useCallback((text) => {
    setMessages((prev) => [...prev, { role: 'user', text }])

    const command = parseCommand(text)

    setTimeout(() => {
      let response
      if (command && command !== 'help') {
        response = getResponse(command)
        setActiveSection(command)
      } else if (command === 'help') {
        response = getResponse('help')
      } else {
        response = getResponse('unknown')
      }

      setMessages((prev) => [...prev, { role: 'assistant', text: response }])
      setIsIdle(false)
      speak(response)
    }, 500)
  }, [setActiveSection, speak])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!input.trim()) return
    processInput(input.trim())
    setInput('')
  }

  const toggleVoice = useCallback(() => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      setMessages((prev) => [...prev, {
        role: 'assistant',
        text: 'Voice recognition is not supported in your browser. Try Chrome for the best experience.'
      }])
      return
    }

    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
      return
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = 'en-US'

    recognition.onstart = () => setIsListening(true)
    recognition.onend = () => setIsListening(false)

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      processInput(transcript)
    }

    recognition.onerror = () => {
      setIsListening(false)
    }

    recognitionRef.current = recognition
    recognition.start()
  }, [isListening, processInput])

  return (
    <>
      <button
        ref={orbRef}
        className={`assistant-orb ${isAssistantOpen ? 'active' : ''} ${isSpeaking ? 'speaking' : ''} ${isIdle ? 'idle' : ''}`}
        id="assistant-toggle"
        onClick={toggleAssistant}
        aria-label="Toggle AI Assistant"
      >
        <div className="orb-core" />
        <div className="orb-ring" />
        <div className="orb-ring ring-2" />
        <span className="orb-label">PUDONG</span>
      </button>

      {isAssistantOpen && (
        <div className="assistant-panel" id="assistant-panel">
          <div className="assistant-header">
            <div className="assistant-avatar">
              <div className="avatar-core" />
            </div>
            <div>
              <h3 className="assistant-name">PUDONG</h3>
              <span className="assistant-subtitle">AI Navigation Assistant</span>
            </div>
            <button className="assistant-close" onClick={toggleAssistant}>✕</button>
          </div>

          <div className="assistant-chat" id="assistant-chat">
            {messages.map((msg, i) => (
              <div key={i} className={`chat-message ${msg.role}`}>
                {msg.role === 'assistant' && <div className="msg-avatar">◈</div>}
                <div className="msg-bubble">
                  {msg.text.split('\n').map((line, li) => (
                    <span key={li}>{line}<br /></span>
                  ))}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <form className="assistant-input" onSubmit={handleSubmit}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Chat with Pudong..."
              id="assistant-text-input"
              autoComplete="off"
            />
            <button
              type="button"
              className={`voice-btn ${isListening ? 'listening' : ''}`}
              onClick={toggleVoice}
              id="voice-toggle"
              aria-label="Toggle voice input"
            >
              {isListening ? '⏹' : '🎤'}
            </button>
            <button type="submit" className="send-btn" id="assistant-send" aria-label="Send message">
              ➤
            </button>
          </form>
        </div>
      )}
    </>
  )
}
