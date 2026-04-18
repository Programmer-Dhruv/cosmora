import { useRef, useMemo, useState, useCallback } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import useStore from '../store/useStore'
// ── ADDITIVE: micro-interaction audio ─────────────────────────────────────────────
import { playHoverSound, playClickSound } from '../utils/voiceEnhancer'

const PLANET_CONFIGS = {
  projects: {
    size: 0.7,
    segments: 48,
    colors: ['#00d4ff', '#0088cc', '#00ffcc'],
    ringColor: '#00d4ff',
    icon: '⚡'
  },
  skills: {
    size: 0.6,
    segments: 48,
    colors: ['#ff6fd8', '#cc44aa', '#ff88ee'],
    ringColor: '#ff6fd8',
    icon: '🧠'
  },
  about: {
    size: 0.65,
    segments: 48,
    colors: ['#ffab40', '#ff8800', '#ffcc66'],
    ringColor: '#ffab40',
    icon: '👤'
  },
  contact: {
    size: 0.55,
    segments: 48,
    colors: ['#4cff91', '#22cc66', '#88ffbb'],
    ringColor: '#4cff91',
    icon: '✉'
  }
}

function Planet({ section }) {
  const meshRef = useRef()
  const groupRef = useRef()
  const glowRef = useRef()
  const clickPulseRef = useRef()
  const [hovered, setHovered] = useState(false)
  const [clicked, setClicked] = useState(false)

  const { setActiveSection, activeSection, setHoveredPlanet, isTransitioning } = useStore()
  const config = PLANET_CONFIGS[section.id]
  const isActive = activeSection === section.id

  if (!config) return null

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor1: { value: new THREE.Color(config.colors[0]) },
        uColor2: { value: new THREE.Color(config.colors[1]) },
        uColor3: { value: new THREE.Color(config.colors[2]) },
        uHover: { value: 0 },
        uPulse: { value: 0 }
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec2 vUv;
        uniform float uTime;
        uniform float uHover;
        uniform float uPulse;

        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;
          vUv = uv;

          vec3 pos = position;
          float wave = sin(pos.x * 6.0 + uTime * 2.0) * cos(pos.y * 5.0 + uTime * 1.5) * 0.03;
          pos += normal * (wave + uHover * 0.025 + uPulse * 0.04);

          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform vec3 uColor3;
        uniform float uHover;
        uniform float uPulse;
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec2 vUv;

        void main() {
          float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.0);

          float pattern = sin(vPosition.x * 10.0 + uTime) *
                         cos(vPosition.y * 8.0 + uTime * 0.7) * 0.5 + 0.5;

          vec3 color = mix(uColor1, uColor2, pattern);
          color = mix(color, uColor3, fresnel * 0.5);

          float glow = fresnel * 0.6 + 0.5 + uHover * 0.35 + uPulse * 0.2;
          gl_FragColor = vec4(color * glow, 1.0);
        }
      `
    })
  }, [config.colors])

  const handlePointerEnter = useCallback((e) => {
    e.stopPropagation()
    playHoverSound() // ── ADDITIVE
    setHovered(true)
    setHoveredPlanet(section.id)
    document.body.style.cursor = 'pointer'

    if (glowRef.current) {
      gsap.to(glowRef.current.scale, { x: 1.5, y: 1.5, z: 1.5, duration: 0.35, ease: 'power2.out' })
      gsap.to(glowRef.current.material, { opacity: isActive ? 0.18 : 0.1, duration: 0.35 })
    }
    if (meshRef.current) {
      gsap.to(meshRef.current.material.uniforms.uHover, { value: 1, duration: 0.25 })
      gsap.to(meshRef.current.scale, { x: 1.08, y: 1.08, z: 1.08, duration: 0.35, ease: 'back.out(1.2)' })
    }
  }, [section.id, setHoveredPlanet, isActive])

  const handlePointerLeave = useCallback(() => {
    setHovered(false)
    setHoveredPlanet(null)
    document.body.style.cursor = 'default'

    if (glowRef.current) {
      gsap.to(glowRef.current.scale, { x: 1, y: 1, z: 1, duration: 0.35, ease: 'power2.out' })
      gsap.to(glowRef.current.material, { opacity: isActive ? 0.12 : 0.06, duration: 0.35 })
    }
    if (meshRef.current) {
      gsap.to(meshRef.current.material.uniforms.uHover, { value: 0, duration: 0.25 })
      gsap.to(meshRef.current.scale, { x: 1, y: 1, z: 1, duration: 0.35, ease: 'power2.out' })
    }
  }, [setHoveredPlanet, isActive])

  const handleClick = useCallback((e) => {
    e.stopPropagation()
    if (!isTransitioning) {
      playClickSound() // ── ADDITIVE
      setClicked(true)
      
      // Click pulse effect
      if (meshRef.current) {
        gsap.to(meshRef.current.material.uniforms.uPulse, { value: 1, duration: 0.1, yoyo: true, repeat: 1, ease: 'power2.out' })
        gsap.to(meshRef.current.scale, { x: 0.92, y: 0.92, z: 0.92, duration: 0.08, ease: 'power2.out', yoyo: true, repeat: 1 })
      }
      
      setTimeout(() => setClicked(false), 300)
      setActiveSection(section.id)
    }
  }, [section.id, setActiveSection, isTransitioning])

  useFrame((state) => {
    const t = state.clock.elapsedTime

    if (meshRef.current) {
      meshRef.current.material.uniforms.uTime.value = t
      meshRef.current.rotation.y = t * 0.2
    }

    if (groupRef.current) {
      groupRef.current.position.y = section.position[1] + Math.sin(t * 0.5 + section.position[0]) * 0.15
    }
    
    // Pulse decay for click effect
    if (meshRef.current && meshRef.current.material.uniforms.uPulse.value > 0) {
      meshRef.current.material.uniforms.uPulse.value *= 0.92
    }
  })

  return (
    <group
      ref={groupRef}
      position={section.position}
    >
      <mesh
        ref={meshRef}
        material={material}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
      >
        <sphereGeometry args={[config.size, config.segments, config.segments]} />
      </mesh>

      <mesh ref={glowRef}>
        <sphereGeometry args={[config.size * 1.3, 24, 24]} />
        <meshBasicMaterial
          color={config.colors[0]}
          transparent
          opacity={isActive ? 0.12 : 0.06}
          side={THREE.BackSide}
        />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[config.size * 1.6, 0.008, 12, 64]} />
        <meshBasicMaterial color={config.ringColor} transparent opacity={0.3} />
      </mesh>

      {(hovered || isActive) && (
        <Html center distanceFactor={8} style={{ pointerEvents: 'none' }}>
          <div style={{
            background: 'rgba(10, 10, 30, 0.85)',
            backdropFilter: 'blur(16px)',
            border: `1px solid ${section.color}33`,
            borderRadius: '12px',
            padding: '8px 16px',
            whiteSpace: 'nowrap',
            fontFamily: "'Outfit', sans-serif",
            textAlign: 'center',
            transform: 'translateY(-60px)'
          }}>
            <div style={{ fontSize: '11px', fontWeight: 600, color: section.color, letterSpacing: '1px', textTransform: 'uppercase' }}>
              {section.label}
            </div>
            <div style={{ fontSize: '9px', color: '#8890b5', marginTop: '2px' }}>
              {section.description}
            </div>
          </div>
        </Html>
      )}

      <pointLight color={config.colors[0]} intensity={isActive ? 4 : 1.5} distance={6} decay={2} />
    </group>
  )
}

export default function Planets() {
  const sections = useStore((s) => s.sections)

  return (
    <group>
      {sections.filter(s => s.id !== 'home').map((section) => (
        <Planet key={section.id} section={section} />
      ))}
    </group>
  )
}
