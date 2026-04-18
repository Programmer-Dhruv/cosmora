import { useState, useEffect, useCallback } from 'react'
import gsap from 'gsap'
import './Walkthrough.css'

const TOUR_STEPS = [
  {
    id: 'welcome',
    title: 'Welcome to COSMORA! 👋',
    description: 'This is your personal portfolio universe. Let me show you around!',
    duration: 4000
  },
  {
    id: 'planets',
    title: 'Explore the Planets 🪐',
    description: 'Each planet represents a section. Click on any planet to visit it!',
    duration: 5000
  },
  {
    id: 'navigation',
    title: 'Quick Navigation 📍',
    description: 'Use the navigation bar on the right to quickly jump between sections.',
    duration: 4000
  },
  {
    id: 'ai-assistant',
    title: 'Meet PUDONG 🤖',
    description: 'Click the AI button below to chat with PUDONG. Ask anything or navigate by voice!',
    duration: 5000
  },
  {
    id: 'complete',
    title: "You're Ready! 🚀",
    description: 'Start exploring! Click planets, try the AI assistant, and enjoy the universe!',
    duration: 3000
  }
]

export default function Walkthrough({ onComplete }) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isVisible, setIsVisible] = useState(true)
  const [isClosing, setIsClosing] = useState(false)

  const handleNext = useCallback(() => {
    if (currentStep < TOUR_STEPS.length - 1) {
      setCurrentStep(prev => prev + 1)
    } else {
      handleComplete()
    }
  }, [currentStep])

  const handleSkip = useCallback(() => {
    handleComplete()
  }, [])

  const handleComplete = useCallback(() => {
    setIsClosing(true)
    setTimeout(() => {
      setIsVisible(false)
      onComplete?.()
    }, 500)
  }, [onComplete])

  useEffect(() => {
    if (isVisible && !isClosing) {
      const timer = setTimeout(() => {
        if (currentStep < TOUR_STEPS.length - 1) {
          setCurrentStep(prev => prev + 1)
        } else {
          handleComplete()
        }
      }, TOUR_STEPS[currentStep].duration)

      return () => clearTimeout(timer)
    }
  }, [currentStep, isVisible, isClosing, handleComplete])

  if (!isVisible) return null

  const step = TOUR_STEPS[currentStep]
  const progress = ((currentStep + 1) / TOUR_STEPS.length) * 100

  return (
    <div className={`walkthrough-overlay ${isClosing ? 'closing' : ''}`}>
      <div className="walkthrough-card">
        <div className="walkthrough-progress">
          <div className="progress-bar" style={{ width: `${progress}%` }} />
        </div>
        
        <div className="walkthrough-content">
          <div className="walkthrough-step-indicator">
            {currentStep + 1} / {TOUR_STEPS.length}
          </div>
          
          <h2 className="walkthrough-title">{step.title}</h2>
          <p className="walkthrough-description">{step.description}</p>
          
          <div className="walkthrough-dots">
            {TOUR_STEPS.map((_, i) => (
              <span 
                key={i} 
                className={`dot ${i === currentStep ? 'active' : ''} ${i < currentStep ? 'completed' : ''}`}
              />
            ))}
          </div>
        </div>
        
        <div className="walkthrough-actions">
          <button className="skip-btn" onClick={handleSkip}>
            Skip Tour
          </button>
          <button className="next-btn" onClick={handleNext}>
            {currentStep === TOUR_STEPS.length - 1 ? 'Start Exploring!' : 'Next →'}
          </button>
        </div>
      </div>
      
      <div className="walkthrough-hint">
        Press <kbd>Space</kbd> or <kbd>Enter</kbd> to continue
      </div>
    </div>
  )
}
