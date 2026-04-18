import { useEffect, useState, useRef } from 'react'
import useStore from '../store/useStore'
import './IdleEffects.css'

const IDLE_TIMEOUT = 45000
const MESSAGES = [
  { text: "The universe awaits your exploration...", icon: "✦" },
  { text: "Try clicking a planet to discover more", icon: "◈" },
  { text: "Ask NOVA for a guided tour", icon: "⟐" },
  { text: "Every star tells a story...", icon: "★" },
  { text: "Say 'show projects' to see my work", icon: "🎤" },
  { text: "Scroll to zoom into the cosmos", icon: "⊕" }
]

const SHOOTING_STAR_INTERVAL = 25000

export default function IdleEffects() {
  const [idleMessage, setIdleMessage] = useState(null)
  const [shootingStar, setShootingStar] = useState(null)
  const timerRef = useRef(null)
  const shootingRef = useRef(null)
  const msgIndexRef = useRef(0)
  const activeSection = useStore((s) => s.activeSection)

  useEffect(() => {
    const resetIdle = () => {
      setIdleMessage(null)

      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        const msg = MESSAGES[msgIndexRef.current % MESSAGES.length]
        msgIndexRef.current++
        setIdleMessage(msg)

        setTimeout(() => setIdleMessage(null), 6000)
      }, IDLE_TIMEOUT)
    }

    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart']
    events.forEach(e => window.addEventListener(e, resetIdle, { passive: true }))
    resetIdle()

    return () => {
      events.forEach(e => window.removeEventListener(e, resetIdle))
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  useEffect(() => {
    const spawnShootingStar = () => {
      const startX = -10 + Math.random() * 80
      const startY = 5 + Math.random() * 30
      const angle = 20 + Math.random() * 30

      setShootingStar({
        id: Date.now(),
        startX,
        startY,
        angle,
        duration: 0.8 + Math.random() * 0.6
      })

      setTimeout(() => setShootingStar(null), 2000)
    }

    shootingRef.current = setInterval(spawnShootingStar, SHOOTING_STAR_INTERVAL)
    return () => clearInterval(shootingRef.current)
  }, [])

  return (
    <>
      {idleMessage && (
        <div className="idle-message" key={idleMessage.text}>
          <span className="idle-icon">{idleMessage.icon}</span>
          <span className="idle-text">{idleMessage.text}</span>
        </div>
      )}

      {shootingStar && (
        <div
          className="shooting-star"
          key={shootingStar.id}
          style={{
            left: `${shootingStar.startX}%`,
            top: `${shootingStar.startY}%`,
            '--angle': `${shootingStar.angle}deg`,
            '--duration': `${shootingStar.duration}s`
          }}
        />
      )}
    </>
  )
}
