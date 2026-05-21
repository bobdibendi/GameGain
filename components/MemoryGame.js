import { useState } from 'react'

const EMOJIS = ['🎮', '🏆', '⚡', '🔥', '💎', '🎯', '🚀', '🌟']

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5)
}

export default function MemoryGame({ onScore }) {
  const [cards, setCards] = useState(() =>
    shuffle([...EMOJIS, ...EMOJIS]).map((e, i) => ({
      id: i, emoji: e, flipped: false, matched: false
    }))
  )
  const [selected, setSelected] = useState([])
  const [score, setScore] = useState(0)
  const [moves, setMoves] = useState(0)
  const [locked, setLocked] = useState(false)
  const [done, setDone] = useState(false)

  const flip = (id) => {
    if (locked || selected.length === 2 || cards[id].flipped || cards[id].matched) return
    const newCards = cards.map(c => c.id === id ? { ...c, flipped: true } : c)
    const newSel = [...selected, id]
    setCards(newCards)
    setSelected(newSel)

    if (newSel.length === 2) {
      setLocked(true)
      setMoves(m => m + 1)
      const [a, b] = newSel
      if (newCards[a].emoji === newCards[b].emoji) {
        setTimeout(() => {
          const matched = newCards.map(c =>
            newSel.includes(c.id) ? { ...c, matched: true } : c
          )
          const pts = score + Math.max(10, 60 - moves * 3)
          setCards(matched)
          setSelected([])
          setScore(pts)
          setLocked(false)
          if (matched.every(c => c.matched)) {
            setDone(true)
            setTimeout(() => onScore(pts), 800)
          }
        }, 400)
      } else {
        setTimeout(() => {
          setCards(newCards.map(c =>
            newSel.includes(c.id) ? { ...c, flipped: false } : c
          ))
          setSelected([])
          setLocked(false)
        }, 900)
      }
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <div style={{ display: 'flex', gap: 32 }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: 'var(--muted)', fontSize: 12 }}>SCORE</div>
          <div style={{ color: 'var(--gold)', fontSize: 26, fontWeight: 700 }}>{score}</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: 'var(--muted)', fontSize: 12 }}>MOUVEMENTS</div>
          <div style={{ color: 'var(--neon)', fontSize: 26, fontWeight: 700 }}>{moves}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 80px)', gap: 10 }}>
        {cards.map(c => (
          <button
            key={c.id}
            onClick={() => flip(c.id)}
            style={{
              width: 80, height: 80,
              borderRadius: 10,
              border: `2px solid ${c.matched ? 'var(--green)' : c.flipped ? 'var(--accent)' : 'var(--border)'}`,
              background: c.flipped || c.matched ? 'var(--card)' : 'var(--surface)',
              fontSize: 28,
              cursor: c.matched ? 'default' : 'pointer',
              transition: 'all 0.2s',
              opacity: c.matched ? 0.45 : 1
            }}
          >
            {c.flipped || c.matched ? c.emoji : '❓'}
          </button>
        ))}
      </div>

      {done && (
        <div style={{ color: 'var(--green)', fontWeight: 700, fontSize: 18 }}>
          Parfait ! Score : {score} 🎉
        </div>
      )}
    </div>
  )
}
