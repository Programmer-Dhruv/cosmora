import { useEffect, useRef } from 'react'

const MAX_PARTICLES = 50
const PARTICLE_LIFETIME = 1200

export default function CursorParticles() {
  const canvasRef = useRef()
  const particlesRef = useRef([])
  const mouseRef = useRef({ x: -100, y: -100 })
  const rafRef = useRef()
  const lastSpawnRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let width = window.innerWidth
    let height = window.innerHeight

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * window.devicePixelRatio
      canvas.height = height * window.devicePixelRatio
      canvas.style.width = width + 'px'
      canvas.style.height = height + 'px'
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio)
    }
    resize()

    const colors = [
      [108, 99, 255],
      [0, 212, 255],
      [255, 111, 216],
      [76, 255, 145]
    ]

    const onMove = (e) => {
      mouseRef.current.x = e.clientX
      mouseRef.current.y = e.clientY

      const now = Date.now()
      if (now - lastSpawnRef.current > 30 && particlesRef.current.length < MAX_PARTICLES) {
        lastSpawnRef.current = now
        const color = colors[Math.floor(Math.random() * colors.length)]
        particlesRef.current.push({
          x: e.clientX,
          y: e.clientY,
          vx: (Math.random() - 0.5) * 1.5,
          vy: (Math.random() - 0.5) * 1.5,
          size: 1.5 + Math.random() * 2.5,
          color,
          born: now,
          life: PARTICLE_LIFETIME * (0.6 + Math.random() * 0.4)
        })
      }
    }

    const onClick = (e) => {
      const burstCount = 12
      for (let i = 0; i < burstCount; i++) {
        const angle = (Math.PI * 2 / burstCount) * i + Math.random() * 0.3
        const speed = 2 + Math.random() * 3
        const color = colors[Math.floor(Math.random() * colors.length)]
        particlesRef.current.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2 + Math.random() * 3,
          color,
          born: Date.now(),
          life: PARTICLE_LIFETIME * 0.8
        })
      }
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height)
      const now = Date.now()
      const alive = []

      for (const p of particlesRef.current) {
        const age = now - p.born
        if (age > p.life) continue

        const progress = age / p.life
        const alpha = 1 - progress
        const scale = 1 - progress * 0.5

        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.97
        p.vy *= 0.97

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * scale, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${p.color[0]}, ${p.color[1]}, ${p.color[2]}, ${alpha * 0.6})`
        ctx.fill()

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * scale * 2.5, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${p.color[0]}, ${p.color[1]}, ${p.color[2]}, ${alpha * 0.1})`
        ctx.fill()

        alive.push(p)
      }
      particlesRef.current = alive

      rafRef.current = requestAnimationFrame(render)
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('click', onClick)
    window.addEventListener('resize', resize)
    rafRef.current = requestAnimationFrame(render)

    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('click', onClick)
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(rafRef.current)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        pointerEvents: 'none'
      }}
    />
  )
}
