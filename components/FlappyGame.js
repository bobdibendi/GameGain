import { useEffect, useRef, useState, useCallback } from 'react'

const W = 400, H = 400
const BIRD_X = 80, BIRD_R = 16
const GRAVITY = 0.45, JUMP = -8
const PIPE_W = 52, GAP = 130, PIPE_SPEED = 2.8

export default function FlappyGame({ onScore }) {
  const canvasRef = useRef(null)
  const state = useRef({
    birdY: H / 2, vel: 0,
    pipes: [{ x: W + 80, gapY: 160 + Math.random() * 120 }],
    score: 0, running: false, dead: false, started: false
  })
  const raf = useRef(null)
  const [display, setDisplay] = useState({ score: 0, dead: false, started: false })

  const jump = useCallback(() => {
    const s = state.current
    if (s.dead) return
    if (!s.started) { s.started = true; s.running = true; setDisplay(d => ({ ...d, started: true })) }
    s.vel = JUMP
  }, [])

  const draw = useCallback(() => {
    const canvas = canvasRef.current; if (!canvas) return
    const ctx = canvas.getContext('2d')
    const s = state.current

    // Sky
    ctx.fillStyle = '#0a0f18'
    ctx.fillRect(0, 0, W, H)

    // Stars
    ctx.fillStyle = '#ffffff22'
    for (let i = 0; i < 40; i++) {
      ctx.beginPath()
      ctx.arc((i * 137.5) % W, (i * 97.3) % (H * 0.7), 1, 0, Math.PI * 2)
      ctx.fill()
    }

    // Pipes
    s.pipes.forEach(p => {
      const topH = p.gapY - GAP / 2
      const botY = p.gapY + GAP / 2

      // pipe body gradient
      ctx.fillStyle = '#10b981'
      ctx.fillRect(p.x, 0, PIPE_W, topH)
      ctx.fillRect(p.x, botY, PIPE_W, H - botY)

      // pipe caps
      ctx.fillStyle = '#059669'
      ctx.fillRect(p.x - 4, topH - 18, PIPE_W + 8, 18)
      ctx.fillRect(p.x - 4, botY, PIPE_W + 8, 18)

      // pipe shine
      ctx.fillStyle = '#34d39944'
      ctx.fillRect(p.x + 6, 0, 8, topH - 18)
      ctx.fillRect(p.x + 6, botY + 18, 8, H - botY - 18)
    })

    // Ground
    ctx.fillStyle = '#1a2a1a'
    ctx.fillRect(0, H - 20, W, 20)
    ctx.fillStyle = '#10b98133'
    ctx.fillRect(0, H - 20, W, 4)

    // Bird
    const bx = BIRD_X, by = s.birdY
    const angle = Math.min(Math.max(s.vel * 3, -30), 70) * Math.PI / 180

    ctx.save()
    ctx.translate(bx, by)
    ctx.rotate(angle)

    // body
    ctx.fillStyle = '#f59e0b'
    ctx.beginPath(); ctx.ellipse(0, 0, BIRD_R, BIRD_R - 3, 0, 0, Math.PI * 2); ctx.fill()

    // wing
    ctx.fillStyle = '#d97706'
    ctx.beginPath(); ctx.ellipse(-4, 3, 9, 5, -0.3, 0, Math.PI * 2); ctx.fill()

    // eye
    ctx.fillStyle = '#fff'
    ctx.beginPath(); ctx.arc(6, -5, 5, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#1a1a24'
    ctx.beginPath(); ctx.arc(7, -5, 2.5, 0, Math.PI * 2); ctx.fill()

    // beak
    ctx.fillStyle = '#ef4444'
    ctx.beginPath(); ctx.moveTo(12, -1); ctx.lineTo(20, 2); ctx.lineTo(12, 5); ctx.closePath(); ctx.fill()

    ctx.restore()

    // Score
    ctx.fillStyle = '#fff'
    ctx.font = 'bold 32px system-ui'
    ctx.textAlign = 'center'
    ctx.fillText(s.score, W / 2, 50)

    // Start hint
    if (!s.started) {
      ctx.fillStyle = '#ffffff88'
      ctx.font = '18px system-ui'
      ctx.fillText('Appuie ou clique pour commencer', W / 2, H / 2 + 60)
      ctx.font = '36px system-ui'
      ctx.fillText('🐤', W / 2 - 10, H / 2 - 30)
    }
  }, [])

  const loop = useCallback(() => {
    const s = state.current
    if (!s.running) { draw(); raf.current = requestAnimationFrame(loop); return }

    // Physics
    s.vel += GRAVITY
    s.birdY += s.vel

    // Pipes
    s.pipes.forEach(p => { p.x -= PIPE_SPEED })
    if (s.pipes[s.pipes.length - 1].x < W - 220) {
      s.pipes.push({ x: W + 20, gapY: 120 + Math.random() * 160 })
    }
    s.pipes = s.pipes.filter(p => p.x > -PIPE_W - 10)

    // Score
    s.pipes.forEach(p => {
      if (!p.scored && p.x + PIPE_W < BIRD_X) {
        p.scored = true; s.score++
        setDisplay(d => ({ ...d, score: s.score }))
      }
    })

    // Collision
    const hitGround = s.birdY + BIRD_R > H - 20
    const hitCeil = s.birdY - BIRD_R < 0
    const hitPipe = s.pipes.some(p => {
      const inX = BIRD_X + BIRD_R - 4 > p.x && BIRD_X - BIRD_R + 4 < p.x + PIPE_W
      const inGap = s.birdY > p.gapY - GAP / 2 && s.birdY < p.gapY + GAP / 2
      return inX && !inGap
    })

    if (hitGround || hitCeil || hitPipe) {
      s.running = false; s.dead = true
      setDisplay(d => ({ ...d, dead: true }))
      cancelAnimationFrame(raf.current)
      setTimeout(() => onScore(s.score * 10), 600)
      draw(); return
    }

    draw()
    raf.current = requestAnimationFrame(loop)
  }, [draw, onScore])

  useEffect(() => {
    raf.current = requestAnimationFrame(loop)
    const handler = e => { if (e.code === 'Space') { e.preventDefault(); jump() } }
    window.addEventListener('keydown', handler)
    return () => { cancelAnimationFrame(raf.current); window.removeEventListener('keydown', handler) }
  }, [loop, jump])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <canvas
        ref={canvasRef}
        width={W} height={H}
        onClick={jump}
        style={{ borderRadius: 12, border: '1px solid var(--border)', cursor: 'pointer', maxWidth: '100%' }}
      />
      <div style={{ color: 'var(--muted)', fontSize: 13 }}>
        Espace / Clic / Tap pour voler
      </div>
      {display.dead && (
        <div style={{ color: 'var(--red)', fontWeight: 700, fontSize: 18 }}>
          Crash ! Score : {display.score} ({display.score * 10} pts)
        </div>
      )}
    </div>
  )
}
