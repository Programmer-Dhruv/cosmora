import { useState, useEffect } from 'react'
import useStore from '../store/useStore'
import './HUD.css'

export default function HUD() {
  const { sections, activeSection, setActiveSection, isTransitioning } = useStore()
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const formatTime = (d) => {
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
  }

  return (
    <div className="hud">
      <div className="hud-top">
        <div className="hud-logo">
          <div className="hud-logo-icon">◈</div>
          <span className="hud-logo-text">COSMORA</span>
          <span className="hud-logo-version">v1.0</span>
        </div>
        <div className="hud-status">
          <span className="hud-status-dot" />
          <span className="hud-time">{formatTime(time)}</span>
        </div>
      </div>

      <nav className="hud-nav" id="main-navigation">
        {sections.map((section) => (
          <button
            key={section.id}
            id={`nav-${section.id}`}
            className={`hud-nav-item ${activeSection === section.id ? 'active' : ''}`}
            onClick={() => !isTransitioning && setActiveSection(section.id)}
            disabled={isTransitioning}
            style={{ '--accent': section.color }}
          >
            <span className="hud-nav-indicator" />
            <span className="hud-nav-label">{section.label}</span>
          </button>
        ))}
      </nav>

      <div className="hud-bottom">
        <div className="hud-hint">
          <kbd>Scroll</kbd> to zoom &middot; <kbd>Click</kbd> planets to explore
        </div>
      </div>
    </div>
  )
}
