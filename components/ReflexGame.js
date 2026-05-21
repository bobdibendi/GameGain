import { useState, useEffect, useRef, useCallback } from 'react'

export default function ReflexGame({ onScore }) {
  const [phase, setPhase] = useState('wait')
  const [score, setScore] = useState(0)
  const [msg, setMsg] = useState('Prêt ? Attends le vert...')
  const [lastRT, setLastRT] = useState(null)
  const timerRef = useRef(null)
  const startRef = useRef(0)
  const rounds = useRef(0)
  const TOTAL = 5

  const next = useCallback(() => {
    setPhase('wait')
    setMsg('Attends...')
    const delay = 1500 + Math.random() * 2500
    timerRef.current = setTimeout(() => {
      setPhase('go')
      setMsg('CLIQUE !')
      startRef.current = Date.now()
    }, delay)
  }, [])

  useEffect(() => {
    next()
    return () => clearTimeout(timerRef.current)
  }, [next])

  const handleClick = () => {
    if (phase === 'wait') {
      clearTimeout(timerRef.current)
      setMsg('Trop tôt ! 😅 -50 pts')
      setPhase('fail')
      const newScore = Math.max(0, score - 50)
      setScore(newScore)
      rounds.current++
      if (rounds.current >= TOTAL) { setTimeout(() => onScore(newScore), 900); return }
      setTimeout(next, 1200)
      return
    }
    if (phase === 'go') {
      const rt = Date.now() - startRef.current
      const pts = Math.max(0, Math.round(1000 - rt))
      const newScore = score + pts
      setScore(newScore)
      setLastRT(rt)
      setMsg(`${rt}ms ! +${pts} pts`)
      setPhase('done')
      rounds.current++
      if (rounds.current >= TOTAL) { setTimeout(() => onScore(newScore), 900); return }
      setTimeout(next, 1100)
    }
  }

  const bgColor = { wait: 'var(--accent)', go: 'var(--green)', done: 'var(--gold)', fail: 'var(--red)' }[phase] || 'var(--accent)'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, paddingBottom: 16 }}>
      <div style={{ display: 'flex', gap: 32 }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: 'var(--muted)', fontSize: 12, marginBottom: 4 }}>SCORE</div>
          <div style={{ color: 'var(--gold)', fontSize: 28, fontWeight: 700 }}>{score}</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: 'var(--muted)', fontSize: 12, marginBottom: 4 }}>ROUNDS</div>
          <div style={{ color: 'var(--neon)', fontSize: 28, fontWeight: 700 }}>{rounds.current}/{TOTAL}</div>
        </div>
        {lastRT && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: 'var(--muted)', fontSize: 12, marginBottom: 4 }}>DERNIER</div>
            <div style={{ color: 'var(--green)', fontSize: 28, fontWeight: 700 }}>{lastRT}ms</div>
          </div>
        )}
      </div>

      <button
        onClick={handleClick}
        style={{
          width: 260, height: 260,
          borderRadius: '50%',
          border: 'none',
          background: bgColor,
          fontSize: phase === 'go' ? 32 : 22,
          fontWeight: 800,
          color: '#fff',
          transition: 'all 0.15s',
          transform: phase === 'go' ? 'scale(1.06)' : 'scale(1)',
          boxShadow: phase === 'go' ? `0 0 40px var(--green)` : 'none'
        }}
      >
        {msg}
      </button>

      <div style={{ color: 'var(--muted)', fontSize: 13, textAlign: 'center' }}>
        Clique quand c'est VERT · {TOTAL} rounds
      </div>
    </div>
  )
}
