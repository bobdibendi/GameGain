import { useRef, useEffect, useState, useCallback } from 'react'

const SIZE = 20, COLS = 20, ROWS = 20

export default function SnakeGame({ onScore }) {
  const canvasRef = useRef(null)
  const gameRef = useRef({
    snake: [{ x: 10, y: 10 }],
    dir: { x: 1, y: 0 },
    food: { x: 15, y: 15 },
    score: 0,
    running: true,
    interval: null
  })
  const [score, setScore] = useState(0)
  const [dead, setDead] = useState(false)

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#0a0f0a'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    const g = gameRef.current

    // Grid
    ctx.strokeStyle = '#1a2a1a'
    ctx.lineWidth = 0.5
    for (let i = 0; i <= COLS; i++) {
      ctx.beginPath(); ctx.moveTo(i * SIZE, 0); ctx.lineTo(i * SIZE, ROWS * SIZE); ctx.stroke()
    }
    for (let j = 0; j <= ROWS; j++) {
      ctx.beginPath(); ctx.moveTo(0, j * SIZE); ctx.lineTo(COLS * SIZE, j * SIZE); ctx.stroke()
    }

    // Food
    ctx.fillStyle = '#f59e0b'
    ctx.beginPath()
    ctx.arc(g.food.x * SIZE + 10, g.food.y * SIZE + 10, 8, 0, Math.PI * 2)
    ctx.fill()

    // Snake
    g.snake.forEach((s, i) => {
      ctx.fillStyle = i === 0 ? '#10b981' : `hsl(${140 + i * 3}, 65%, ${45 - i * 0.5}%)`
      ctx.beginPath()
      ctx.roundRect(s.x * SIZE + 1, s.y * SIZE + 1, SIZE - 2, SIZE - 2, 4)
      ctx.fill()
    })
  }, [])

  const step = useCallback(() => {
    const g = gameRef.current
    if (!g.running) return
    const head = { x: g.snake[0].x + g.dir.x, y: g.snake[0].y + g.dir.y }
    if (
      head.x < 0 || head.x >= COLS ||
      head.y < 0 || head.y >= ROWS ||
      g.snake.some(s => s.x === head.x && s.y === head.y)
    ) {
      g.running = false
      clearInterval(g.interval)
      setDead(true)
      onScore(g.score)
      return
    }
    g.snake.unshift(head)
    if (head.x === g.food.x && head.y === g.food.y) {
      g.score++
      setScore(g.score)
      g.food = {
        x: Math.floor(Math.random() * COLS),
        y: Math.floor(Math.random() * ROWS)
      }
    } else {
      g.snake.pop()
    }
    draw()
  }, [draw, onScore])

  useEffect(() => {
    const g = gameRef.current
    g.interval = setInterval(step, 120)
    draw()

    const handler = e => {
      const map = {
        ArrowUp: { x: 0, y: -1 },
        ArrowDown: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 }
      }
      if (map[e.key]) {
        e.preventDefault()
        const d = map[e.key]
        if (d.x !== -g.dir.x || d.y !== -g.dir.y) g.dir = d
      }
    }
    window.addEventListener('keydown', handler)
    return () => {
      clearInterval(g.interval)
      window.removeEventListener('keydown', handler)
    }
  }, [step, draw])

  const setDir = (d) => {
    const g = gameRef.current
    if (d.x !== -g.dir.x || d.y !== -g.dir.y) g.dir = d
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--gold)' }}>Score : {score}</div>
      <canvas
        ref={canvasRef}
        width={400} height={400}
        style={{ borderRadius: 8, border: '1px solid var(--border)', maxWidth: '100%' }}
      />
      {/* Mobile controls */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 52px)', gap: 6 }}>
        {[
          [null, { label: '↑', d: { x: 0, y: -1 } }, null],
          [{ label: '←', d: { x: -1, y: 0 } }, { label: '↓', d: { x: 0, y: 1 } }, { label: '→', d: { x: 1, y: 0 } }]
        ].flat().map((item, i) => (
          <button
            key={i}
            onClick={() => item && setDir(item.d)}
            style={{
              height: 52, borderRadius: 8,
              border: '1px solid var(--border)',
              background: item ? 'var(--card)' : 'transparent',
              color: 'var(--text)', fontSize: 20,
              cursor: item ? 'pointer' : 'default'
            }}
          >
            {item?.label}
          </button>
        ))}
      </div>
      {dead && (
        <div style={{ color: 'var(--red)', fontWeight: 700, fontSize: 18 }}>
          Game Over ! Score final : {score}
        </div>
      )}
    </div>
  )
}
