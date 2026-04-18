import { Suspense, useState, useCallback, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import CosmicScene from './scenes/CosmicScene'
import HUD from './components/HUD'
import SectionPanel from './components/SectionPanel'
import AIAssistant from './components/AIAssistant'
import LoadingScreen from './components/LoadingScreen'
import Walkthrough from './components/Walkthrough'
// ── ADDITIVE: visual polish layer ─────────────────────────────────────────────
import './components/visualEnhancements.css'

export default function App() {
  const [loaded, setLoaded] = useState(false)
  const [showWalkthrough, setShowWalkthrough] = useState(false)

  const handleLoadComplete = useCallback(() => {
    setLoaded(true)
    // Show walkthrough after loading completes
    setTimeout(() => {
      const hasSeenWalkthrough = localStorage.getItem('cosmora_walkthrough_seen')
      if (!hasSeenWalkthrough) {
        setShowWalkthrough(true)
      }
    }, 1000)
  }, [])

  const handleWalkthroughComplete = useCallback(() => {
    setShowWalkthrough(false)
    localStorage.setItem('cosmora_walkthrough_seen', 'true')
  }, [])

  return (
    <>
      {!loaded && <LoadingScreen onComplete={handleLoadComplete} />}

      <Canvas
        id="cosmora-canvas"
        camera={{ fov: 50, near: 0.1, far: 200, position: [0, 0, 12] }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          stencil: false,
          depth: true
        }}
        dpr={[1, 2]}
        style={{ position: 'fixed', inset: 0 }}
      >
        <color attach="background" args={['#050510']} />
        <fog attach="fog" args={['#050510', 30, 100]} />

        <Suspense fallback={null}>
          <CosmicScene />
        </Suspense>
      </Canvas>

      {loaded && (
        <>
          <HUD />
          <SectionPanel />
          <AIAssistant />
          {showWalkthrough && <Walkthrough onComplete={handleWalkthroughComplete} />}
        </>
      )}
    </>
  )
}
