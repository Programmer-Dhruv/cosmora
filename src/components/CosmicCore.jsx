import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function CosmicCore() {
  const coreRef = useRef()
  const glowRef = useRef()
  const glow2Ref = useRef()
  const ringsRef = useRef()

  const coreMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor1: { value: new THREE.Color('#6c63ff') },
        uColor2: { value: new THREE.Color('#00d4ff') },
        uColor3: { value: new THREE.Color('#ff6fd8') }
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        uniform float uTime;

        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;

          vec3 pos = position;
          float displacement = sin(pos.x * 4.0 + uTime) * cos(pos.y * 4.0 + uTime * 0.7) * 0.05;
          pos += normal * displacement;

          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform vec3 uColor3;
        varying vec3 vNormal;
        varying vec3 vPosition;

        void main() {
          float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.5);

          float pattern = sin(vPosition.x * 8.0 + uTime * 0.5) *
                          cos(vPosition.y * 6.0 + uTime * 0.3) *
                          sin(vPosition.z * 7.0 + uTime * 0.4);
          pattern = pattern * 0.5 + 0.5;

          vec3 color = mix(uColor1, uColor2, pattern);
          color = mix(color, uColor3, fresnel * 0.6);

          float glow = fresnel * 0.8 + 0.3;
          gl_FragColor = vec4(color * glow, 1.0);
        }
      `,
      transparent: false
    })
  }, [])

  useFrame((state) => {
    const t = state.clock.elapsedTime

    if (coreRef.current) {
      coreMaterial.uniforms.uTime.value = t
      coreRef.current.rotation.y = t * 0.1
      coreRef.current.rotation.x = Math.sin(t * 0.05) * 0.1
    }

    if (glowRef.current) {
      const pulse = 1 + Math.sin(t * 1.5) * 0.1
      glowRef.current.scale.setScalar(pulse)
    }

    if (glow2Ref.current) {
      const pulse2 = 1 + Math.cos(t * 1.2) * 0.08
      glow2Ref.current.scale.setScalar(pulse2)
    }

    if (ringsRef.current) {
      ringsRef.current.rotation.z = t * 0.15
      ringsRef.current.rotation.x = Math.sin(t * 0.1) * 0.3 + 1.2
    }
  })

  return (
    <group>
      <mesh ref={coreRef} material={coreMaterial}>
        <sphereGeometry args={[1.2, 64, 64]} />
      </mesh>

      <mesh ref={glowRef}>
        <sphereGeometry args={[1.55, 32, 32]} />
        <meshBasicMaterial
          color="#6c63ff"
          transparent
          opacity={0.12}
          side={THREE.BackSide}
        />
      </mesh>

      <mesh ref={glow2Ref}>
        <sphereGeometry args={[2.0, 32, 32]} />
        <meshBasicMaterial
          color="#4a44cc"
          transparent
          opacity={0.06}
          side={THREE.BackSide}
        />
      </mesh>

      <mesh>
        <sphereGeometry args={[2.5, 32, 32]} />
        <meshBasicMaterial
          color="#2a28aa"
          transparent
          opacity={0.03}
          side={THREE.BackSide}
        />
      </mesh>

      <group ref={ringsRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.0, 0.018, 16, 100]} />
          <meshBasicMaterial color="#6c63ff" transparent opacity={0.5} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0.3]}>
          <torusGeometry args={[2.4, 0.01, 16, 100]} />
          <meshBasicMaterial color="#00d4ff" transparent opacity={0.35} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, -0.2]}>
          <torusGeometry args={[2.7, 0.006, 16, 100]} />
          <meshBasicMaterial color="#ff6fd8" transparent opacity={0.2} />
        </mesh>
      </group>

      <pointLight color="#6c63ff" intensity={10} distance={18} decay={2} />
      <pointLight color="#00d4ff" intensity={5} distance={14} decay={2} position={[1, 1, 1]} />
      <pointLight color="#ff6fd8" intensity={3} distance={10} decay={2} position={[-1, -1, 0.5]} />
    </group>
  )
}
