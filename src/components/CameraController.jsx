import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import useStore from '../store/useStore'
import { playNavigation } from '../utils/audioFeedback'

export default function CameraController() {
  const { camera } = useThree()
  const targetPos = useRef({ x: 0, y: 0, z: 12 })
  const targetLookAt = useRef({ x: 0, y: 0, z: 0 })
  const currentLookAt = useRef({ x: 0, y: 0, z: 0 })
  const isAnimating = useRef(false)
  const shakeIntensity = useRef(0)
  const driftOffset = useRef({ x: 0, y: 0 })
  const breatheOffset = useRef(0)
  const smoothVelocity = useRef({ x: 0, y: 0 })

  const activeSection = useStore((s) => s.activeSection)
  const sections = useStore((s) => s.sections)
  const finishTransition = useStore((s) => s.finishTransition)
  const isTransitioning = useStore((s) => s.isTransitioning)

  useEffect(() => {
    camera.position.set(0, 0, 12)
    camera.lookAt(0, 0, 0)
  }, [camera])

  useEffect(() => {
    const section = sections.find(s => s.id === activeSection)
    if (!section) return

    const ct = section.cameraTarget
    const pos = section.position

    isAnimating.current = true
    shakeIntensity.current = 0.05
    playNavigation()

    // Enhanced easing with elastic overshoot for smoother feel
    gsap.to(targetPos.current, {
      x: ct[0],
      y: ct[1],
      z: ct[2],
      duration: 2.2,
      ease: 'power3.inOut',
      onComplete: () => {
        isAnimating.current = false
        finishTransition()
      }
    })

    gsap.to(targetLookAt.current, {
      x: pos[0],
      y: pos[1],
      z: pos[2],
      duration: 2.0,
      ease: 'power2.inOut'
    })
  }, [activeSection, sections, finishTransition])

  useFrame((state) => {
    const t = state.clock.elapsedTime

    // Subtle idle drift with smooth velocity tracking
    if (!isAnimating.current) {
      // Enhanced drift with multiple frequency components for organic feel
      driftOffset.current.x = Math.sin(t * 0.12) * 0.05 + Math.sin(t * 0.07) * 0.03
      driftOffset.current.y = Math.cos(t * 0.1) * 0.04 + Math.cos(t * 0.05) * 0.02
      
      // Smooth velocity for look-at interpolation
      smoothVelocity.current.x = Math.cos(t * 0.15) * 0.001
      smoothVelocity.current.y = Math.sin(t * 0.12) * 0.001
      
      // Breathing effect - subtle camera Z oscillation
      breatheOffset.current = Math.sin(t * 0.3) * 0.08
    } else {
      // Quick settle during transitions
      driftOffset.current.x *= 0.85
      driftOffset.current.y *= 0.85
      smoothVelocity.current.x *= 0.9
      smoothVelocity.current.y *= 0.9
      breatheOffset.current *= 0.9
    }

    // Micro-shake decay with reduced intensity for smoothness
    shakeIntensity.current *= 0.94
    const shakeX = (Math.random() - 0.5) * shakeIntensity.current
    const shakeY = (Math.random() - 0.5) * shakeIntensity.current

    // Smooth position interpolation with lerp factor adjustment
    const lerpFactor = isAnimating.current ? 0.04 : 0.025
    camera.position.lerp(
      {
        x: targetPos.current.x + driftOffset.current.x + shakeX,
        y: targetPos.current.y + driftOffset.current.y + shakeY,
        z: targetPos.current.z + breatheOffset.current
      },
      lerpFactor
    )

    // Smooth look-at interpolation
    const lookLerpFactor = isAnimating.current ? 0.035 : 0.02
    currentLookAt.current.x += (targetLookAt.current.x - currentLookAt.current.x) * lookLerpFactor
    currentLookAt.current.y += (targetLookAt.current.y - currentLookAt.current.y) * lookLerpFactor
    currentLookAt.current.z += (targetLookAt.current.z - currentLookAt.current.z) * lookLerpFactor
    
    camera.lookAt(
      currentLookAt.current.x + smoothVelocity.current.x,
      currentLookAt.current.y + smoothVelocity.current.y,
      currentLookAt.current.z
    )
  })

  useEffect(() => {
    const handleWheel = (e) => {
      if (isAnimating.current) return

      // Smooth zoom with easing
      const zoomSpeed = 0.012
      const newZ = targetPos.current.z + e.deltaY * zoomSpeed
      targetPos.current.z = Math.max(5, Math.min(18, newZ))
    }

    window.addEventListener('wheel', handleWheel, { passive: true })
    return () => window.removeEventListener('wheel', handleWheel)
  }, [])

  return null
}
