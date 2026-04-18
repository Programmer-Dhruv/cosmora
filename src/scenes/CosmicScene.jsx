import Starfield from '../components/Starfield'
import CosmicCore from '../components/CosmicCore'
import Planets from '../components/Planets'
import Nebula from '../components/Nebula'
import CameraController from '../components/CameraController'
import PostProcessing from '../components/PostProcessing'
// ── ADDITIVE ENHANCEMENTS ──────────────────────────────────────────────────────
import PlanetEnhancements from '../components/PlanetEnhancements'
import ParallaxStarfield  from '../components/ParallaxStarfield'

export default function CosmicScene() {
  return (
    <>
      <ambientLight intensity={0.15} />
      <directionalLight position={[10, 10, 5]} intensity={0.3} color="#aab8ff" />

      <Starfield />
      <Nebula />
      <CosmicCore />
      <Planets />
      <CameraController />
      <PostProcessing />
      {/* ── Additive visual layers ── */}
      <PlanetEnhancements />
      <ParallaxStarfield  />
    </>
  )
}
