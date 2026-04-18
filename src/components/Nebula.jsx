import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const NEBULA_COUNT = 400

export default function Nebula() {
  const meshRef = useRef()

  const { positions, colors, sizes } = useMemo(() => {
    const positions = new Float32Array(NEBULA_COUNT * 3)
    const colors = new Float32Array(NEBULA_COUNT * 3)
    const sizes = new Float32Array(NEBULA_COUNT)

    const nebulaColors = [
      new THREE.Color('#6c63ff').multiplyScalar(0.3),
      new THREE.Color('#00d4ff').multiplyScalar(0.2),
      new THREE.Color('#ff6fd8').multiplyScalar(0.15),
      new THREE.Color('#4a44cc').multiplyScalar(0.2)
    ]

    for (let i = 0; i < NEBULA_COUNT; i++) {
      const i3 = i * 3
      const angle = Math.random() * Math.PI * 2
      const radius = 8 + Math.random() * 40
      const height = (Math.random() - 0.5) * 20

      positions[i3] = Math.cos(angle) * radius + (Math.random() - 0.5) * 10
      positions[i3 + 1] = height
      positions[i3 + 2] = Math.sin(angle) * radius + (Math.random() - 0.5) * 10

      const color = nebulaColors[Math.floor(Math.random() * nebulaColors.length)]
      colors[i3] = color.r
      colors[i3 + 1] = color.g
      colors[i3 + 2] = color.b

      sizes[i] = 2 + Math.random() * 5
    }

    return { positions, colors, sizes }
  }, [])

  const shaderData = useMemo(() => ({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) }
    },
    vertexShader: `
      attribute float aSize;
      uniform float uTime;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vColor = color;
        vec4 modelPosition = modelMatrix * vec4(position, 1.0);
        modelPosition.y += sin(uTime * 0.15 + position.x * 0.5) * 0.5;
        vec4 viewPosition = viewMatrix * modelPosition;
        vec4 projectedPosition = projectionMatrix * viewPosition;
        gl_Position = projectedPosition;

        vAlpha = 0.15 + sin(uTime * 0.3 + position.z) * 0.08;

        gl_PointSize = aSize * uPixelRatio * (100.0 / -viewPosition.z);
        gl_PointSize = max(gl_PointSize, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        float alpha = smoothstep(0.5, 0.0, dist);
        alpha = pow(alpha, 3.0);

        gl_FragColor = vec4(vColor, alpha * vAlpha);
      }
    `
  }), [])

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.material.uniforms.uTime.value = state.clock.elapsedTime
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.003
    }
  })

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={NEBULA_COUNT} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={NEBULA_COUNT} array={colors} itemSize={3} />
        <bufferAttribute attach="attributes-aSize" count={NEBULA_COUNT} array={sizes} itemSize={1} />
      </bufferGeometry>
      <shaderMaterial
        vertexColors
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
