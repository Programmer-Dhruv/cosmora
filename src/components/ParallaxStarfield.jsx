/**
 * ParallaxStarfield.jsx
 * ADDITIVE ONLY — separate from Starfield.jsx.
 * Near/far dual star layers for parallax depth effect.
 */
import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const NEAR_COUNT = 600
const FAR_COUNT  = 400

function StarLayer({ count, radiusMin, radiusMax, sizeRange, driftSpeed, color }) {
  const meshRef = useRef()

  const { positions, sizes } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const sizes     = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      const i3     = i * 3
      const radius = radiusMin + Math.random() * (radiusMax - radiusMin)
      const theta  = Math.random() * Math.PI * 2
      const phi    = Math.acos(2 * Math.random() - 1)

      positions[i3]     = radius * Math.sin(phi) * Math.cos(theta)
      positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
      positions[i3 + 2] = radius * Math.cos(phi)

      sizes[i] = sizeRange[0] + Math.random() * (sizeRange[1] - sizeRange[0])
    }
    return { positions, sizes }
  }, [count, radiusMin, radiusMax, sizeRange])

  const shaderData = useMemo(() => ({
    uniforms: {
      uTime:       { value: 0 },
      uColor:      { value: new THREE.Color(color) },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) }
    },
    vertexShader: `
      attribute float aSize;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vAlpha;

      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        float twinkle = sin(uTime * 1.2 + position.z * 5.0 + position.x * 3.0) * 0.4 + 0.6;
        vAlpha = twinkle;
        gl_Position  = projectionMatrix * mvPos;
        gl_PointSize = aSize * uPixelRatio * (80.0 / -mvPos.z);
        gl_PointSize = clamp(gl_PointSize, 0.3, 3.5);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      varying float vAlpha;

      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float glow = 1.0 - smoothstep(0.0, 0.5, d);
        glow = pow(glow, 2.5);
        gl_FragColor = vec4(uColor, glow * vAlpha);
      }
    `
  }), [color])

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.material.uniforms.uTime.value = state.clock.elapsedTime * 0.25
      meshRef.current.rotation.y  = state.clock.elapsedTime * driftSpeed
      meshRef.current.rotation.x  = Math.sin(state.clock.elapsedTime * 0.03) * 0.04
    }
  })

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-aSize"    count={count} array={sizes}     itemSize={1} />
      </bufferGeometry>
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={shaderData.uniforms}
        vertexShader={shaderData.vertexShader}
        fragmentShader={shaderData.fragmentShader}
      />
    </points>
  )
}

export default function ParallaxStarfield() {
  return (
    <group name="parallax-stars">
      <StarLayer
        count={NEAR_COUNT}
        radiusMin={18}
        radiusMax={35}
        sizeRange={[0.25, 0.9]}
        driftSpeed={0.009}
        color="#d4e0ff"
      />
      <StarLayer
        count={FAR_COUNT}
        radiusMin={90}
        radiusMax={160}
        sizeRange={[0.1, 0.45]}
        driftSpeed={0.002}
        color="#8090cc"
      />
    </group>
  )
}
