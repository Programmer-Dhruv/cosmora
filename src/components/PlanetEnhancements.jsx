/**
 * PlanetEnhancements.jsx
 * ADDITIVE ONLY — does not modify Planets.jsx.
 * Renders texture overlay + atmosphere glow + axial tilt per planet.
 */
import { useRef, useMemo } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import { TextureLoader } from 'three'
import useStore from '../store/useStore'

const PLANET_TEXTURE_MAP = {
  projects: '/textures/planets/earth.jpg',
  skills:   '/textures/planets/gas.jpg',
  about:    '/textures/planets/lava.jpg',
  contact:  '/textures/planets/ice.jpg'
}

const ATMO_CONFIG = {
  projects: { color: '#00d4ff', opacity: 0.13 },
  skills:   { color: '#ff6fd8', opacity: 0.12 },
  about:    { color: '#ffab40', opacity: 0.14 },
  contact:  { color: '#4cff91', opacity: 0.11 }
}

const ROTATION_CONFIG = {
  projects: { tilt: 0.41, speed: 0.18 },
  skills:   { tilt: 0.09, speed: 0.12 },
  about:    { tilt: 0.11, speed: 0.22 },
  contact:  { tilt: 0.69, speed: 0.08 }
}

const PLANET_SIZES = {
  projects: 0.7,
  skills:   0.6,
  about:    0.65,
  contact:  0.55
}

function AtmosphereLayer({ sectionId, size }) {
  const atmo = ATMO_CONFIG[sectionId]
  if (!atmo) return null
  return (
    <mesh>
      <sphereGeometry args={[size * 1.18, 32, 32]} />
      <meshBasicMaterial
        color={atmo.color}
        transparent
        opacity={atmo.opacity}
        side={THREE.FrontSide}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  )
}

function AtmosphereRim({ sectionId, size }) {
  const atmo = ATMO_CONFIG[sectionId]
  if (!atmo) return null
  return (
    <mesh>
      <sphereGeometry args={[size * 1.12, 32, 32]} />
      <meshBasicMaterial
        color={atmo.color}
        transparent
        opacity={atmo.opacity * 0.55}
        side={THREE.BackSide}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  )
}

function TexturedPlanetOverlay({ section }) {
  const groupRef = useRef()
  const meshRef  = useRef()

  const texturePath = PLANET_TEXTURE_MAP[section.id]
  const rotCfg = ROTATION_CONFIG[section.id]
  const size   = PLANET_SIZES[section.id]

  const texture = useLoader(TextureLoader, texturePath)

  const material = useMemo(() => {
    if (!texture) return null
    return new THREE.MeshStandardMaterial({
      map: texture,
      transparent: true,
      opacity: 0.55,
      roughness: 0.72,
      metalness: 0.1,
      blending: THREE.NormalBlending,
      depthWrite: false
    })
  }, [texture])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (groupRef.current) {
      groupRef.current.position.y = section.position[1] + Math.sin(t * 0.5 + section.position[0]) * 0.15
    }
    if (meshRef.current && rotCfg) {
      meshRef.current.rotation.y = t * rotCfg.speed
    }
  })

  if (!material) return null

  return (
    <group ref={groupRef} position={section.position}>
      <group rotation={[rotCfg.tilt, 0, 0]}>
        <mesh ref={meshRef} material={material} renderOrder={1}>
          <sphereGeometry args={[size * 1.002, 48, 48]} />
        </mesh>
      </group>
      <AtmosphereLayer sectionId={section.id} size={size} />
      <AtmosphereRim   sectionId={section.id} size={size} />
    </group>
  )
}

export default function PlanetEnhancements() {
  const sections = useStore((s) => s.sections)
  const planetSections = sections.filter((s) => s.id !== 'home' && PLANET_TEXTURE_MAP[s.id])

  return (
    <group name="planet-enhancements">
      {planetSections.map((section) => (
        <TexturedPlanetOverlay key={section.id} section={section} />
      ))}
    </group>
  )
}
