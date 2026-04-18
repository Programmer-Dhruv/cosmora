import { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'
import './LoadingScreen.css'

export default function LoadingScreen({ onComplete }) {
  const [progress, setProgress] = useState(0)
  const containerRef = useRef()
  const progressRef = useRef(0)

  useEffect(() => {
    const interval = setInterval(() => {
      progressRef.current += Math.random() * 8 + 2
      if (progressRef.current >= 100) {
        progressRef.current = 100
        clearInterval(interval)

        setTimeout(() => {
          if (containerRef.current) {
            gsap.to(containerRef.current, {
              opacity: 0,
              scale: 1.05,
              duration: 0.8,
              ease: 'power2.inOut',
              onComplete
            })
          }
        }, 600)
      }
      setProgress(Math.min(100, Math.floor(progressRef.current)))
    }, 80)

    return () => clearInterval(interval)
  }, [onComplete])

  return (
    <div className="loading-screen" ref={containerRef}>
      <div className="loading-content">
        <div className="loading-orb">
          <div className="loading-orb-core" />
          <div className="loading-orb-ring" />
          <div className="loading-orb-ring ring-2" />
          <div className="loading-orb-ring ring-3" />
        </div>

        <h1 className="loading-title">COSMORA</h1>
        <p className="loading-subtitle">Initializing Universe</p>

        <div className="loading-bar-container">
          <div className="loading-bar">
            <div className="loading-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="loading-percent">{progress}%</span>
        </div>

        <div className="loading-status">
          {progress < 30 && 'Loading stellar data...'}
          {progress >= 30 && progress < 60 && 'Rendering nebulae...'}
          {progress >= 60 && progress < 90 && 'Calibrating navigation...'}
          {progress >= 90 && 'Launch sequence ready'}
        </div>
      </div>
    </div>
  )
}
