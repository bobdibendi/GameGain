import { useState, useEffect, useCallback } from 'react'

const SIZE = 4

function emptyGrid() {
  return Array(SIZE).fill(null).map(() => Array(SIZE).fill(0))
}

function addRandom(grid) {
  const empty = []
  grid.forEach((row, r) => row.forEach((v, c) => { if (!v) empty.push([r, c]) }))
  if (!empty.length) return grid
  const [r, c] = empty[Math.floor(Math.random() * empty.length)]
  const next = grid.map(row => [...row])
  next[r][c] = Math.random() < 0.9 ? 2 : 4
  return next
}

function initGrid() {
  let g = emptyGrid()
  g = addRandom(g)
  g = addRandom(g)
  return g
}

function slideRow(row) {
  let arr = row.filter(v => v)
  let score = 0
  for (let i = 0; i < arr.length - 1; i++) {
    if (arr[i] === arr[i + 1]) {
      arr[i] *= 2
      score += arr[i]
      arr.splice(i + 1, 1)
    }
  }
  while (arr.length < SIZE) arr.push(0)
  return { row: arr, score }
}

function move(grid, dir) {
  let totalScore = 0
  let next = grid.map(r => [...r])

  const rotate = (g) => g[0].map((_, i) => g.map(r => r[i]).reverse())
  const rotateCCW = (g) => g[0].map((_, i) => g.map(r => r[r.length - 1 - i]))

  if (dir === 'up')    next = rotateCCW(next)
  if (dir === 'right') next = next.map(r => [...r].reverse())
  if (dir === 'down')  next = rotate(next)

  next = next.map(row => {
    const { row: r, score } = slideRow(row)
    totalScore += score
    return r
  })

  if (dir === 'up')    next = rotate(next)
  if (dir === 'right') next = next.map(r => [...r].reverse())
  if (dir === 'down')  next = rotateCCW(next)

  const changed = next.some((row, r) => row.some((v, c) => v !== grid[r][c]))
  return { grid: changed ? addRandom(next) : next, score: totalScore, changed }
}

function isDead(grid) {
  for (let r = 0; r < SIZE; r++)
    for (let c = 0; c < SIZE; c++) {
      if (!grid[r][c]) return false
      if (c < SIZE - 1 && grid[r][c] === grid[r][c + 1]) return false
      if (r < SIZE - 1 && grid[r][c] === grid[r + 1][c]) return false
    }
  return true
}

const TILE_COLORS = {
  0: ['#1a1a24', '#555'],
  2: ['#3730a3', '#c7d2fe'],
  4: ['#4338ca', '#e0e7ff'],
  8: ['#7c3aed', '#ddd6fe'],
  16: ['#9333ea', '#f3e8ff'],
  32: ['#c026d3', '#fae8ff'],
  64: ['#db2777', '#fce7f3'],
  128: ['#f59e0b', '#1a1a24'],
  256: ['#f97316', '#1a1a24'],
  512: ['#ef4444', '#fff'],
  1024: ['#10b981', '#fff'],
  2048: ['#fbbf24', '#1a1a24'],
}

export default function Game2048({ onScore }) {
  const [grid, setGrid] = useState(initGrid)
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(0)
  const [dead, setDead] = useState(false)
  const [won, setWon] = useState(false)
  const touchStart = { x: null, y: null }

  const doMove = useCallback((dir) => {
    if (dead) return
    setGrid(g => {
      const { grid: next, score: pts, changed } = move(g, dir)
      if (!changed) return g
      setScore(s => {
        const ns = s + pts
        setBest(b => Math.max(b, ns))
        return ns
      })
      if (next.some(row => row.includes(2048)) && !won) {
        setWon(true)
        setTimeout(() => onScore(score + pts + 2048), 600)
      }
      if (isDead(next)) {
        setDead(true)
        setTimeout(() => onScore(score + pts), 800)
      }
      return next
    })
  }, [dead, won, score, onScore])

  useEffect(() => {
    const handler = e => {
      const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }
      if (map[e.key]) { e.preventDefault(); doMove(map[e.key]) }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [doMove])

  // Touch swipe
  let tx = null, ty = null
  const onTouchStart = e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY }
  const onTouchEnd = e => {
    if (tx === null) return
    const dx = e.changedTouches[0].clientX - tx
    const dy = e.changedTouches[0].clientY - ty
    if (Math.abs(dx) > Math.abs(dy)) doMove(dx > 0 ? 'right' : 'left')
    else doMove(dy > 0 ? 'down' : 'up')
    tx = ty = null
  }

  const reset = () => { setGrid(initGrid()); setScore(0); setDead(false); setWon(false) }

  const tileSize = 86

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <div style={{ display: 'flex', gap: 16 }}>
        {[['SCORE', score, 'var(--gold)'], ['BEST', best, 'var(--neon)']].map(([label, val, color]) => (
          <div key={label} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 20px', textAlign: 'center', minWidth: 90 }}>
            <div style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: 1 }}>{label}</div>
            <div style={{ color, fontSize: 22, fontWeight: 800 }}>{val.toLocaleString()}</div>
          </div>
        ))}
        <button onClick={reset} style={{ background: 'var(--card)', border: '1px solid var(--border)', color: 'var(--muted)', borderRadius: 10, padding: '8px 16px', fontSize: 18 }}>↺</button>
      </div>

      <div
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        style={{ background: '#0d0d18', borderRadius: 12, padding: 8, display: 'grid', gridTemplateColumns: `repeat(${SIZE}, ${tileSize}px)`, gap: 8, border: '1px solid var(--border)', userSelect: 'none' }}
      >
        {grid.flat().map((v, i) => {
          const [bg, fg] = TILE_COLORS[Math.min(v, 2048)] || ['#7c3aed', '#fff']
          return (
            <div key={i} style={{
              width: tileSize, height: tileSize,
              background: bg,
              borderRadius: 8,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: v >= 1000 ? 20 : v >= 100 ? 24 : 30,
              fontWeight: 800,
              color: fg,
              transition: 'background 0.1s',
              border: v ? `1px solid ${bg}88` : '1px solid #2a2a3a'
            }}>
              {v || ''}
            </div>
          )
        })}
      </div>

      <div style={{ color: 'var(--muted)', fontSize: 12, textAlign: 'center' }}>
        Flèches clavier ou swipe · Atteins 2048 !
      </div>
      {dead && <div style={{ color: 'var(--red)', fontWeight: 700 }}>Plus de mouvements ! Score : {score}</div>}
      {won && <div style={{ color: 'var(--gold)', fontWeight: 700, fontSize: 18 }}>2048 ! Tu as gagné ! 🏆</div>}
    </div>
  )
}
