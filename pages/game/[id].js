import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Navbar from '../../components/Navbar'
import SnakeGame from '../../components/SnakeGame'
import ReflexGame from '../../components/ReflexGame'
import MemoryGame from '../../components/MemoryGame'
import { supabase } from '../../lib/supabase'

const GAMES = {
  snake:  { name: 'Snake',  emoji: '🐍', color: '#10b981' },
  reflex: { name: 'Reflex', emoji: '⚡', color: '#f59e0b' },
  memory: { name: 'Memory', emoji: '🧠', color: '#7c3aed' },
}

export default function GamePage() {
  const router = useRouter()
  const { id } = router.query
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [finished, setFinished] = useState(false)
  const [finalScore, setFinalScore] = useState(0)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session?.user) { router.push('/login'); return }
      setUser(session.user)
      fetchProfile(session.user.id)
    })
  }, [])

  const fetchProfile = async (uid) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', uid).single()
    if (data) setProfile(data)
  }

  const onScore = async (pts) => {
    if (!user) return
    setFinalScore(pts)
    setFinished(true)

    // Save score
    await supabase.from('scores').insert({ user_id: user.id, game: id, score: pts })

    // Update profile points + streak
    const today = new Date().toDateString()
    const lastPlayed = profile?.last_played_at
    const newStreak = lastPlayed === today
      ? profile.streak
      : (lastPlayed === new Date(Date.now() - 86400000).toDateString()
          ? (profile.streak || 0) + 1
          : 1)

    await supabase.from('profiles').update({
      total_points: (profile?.total_points || 0) + pts,
      streak: newStreak,
      last_played_at: today
    }).eq('id', user.id)

    // Daily challenge check
    if (id === 'snake' && pts >= 30) {
      const lastDaily = localStorage.getItem('gg_daily')
      if (lastDaily !== today) {
        localStorage.setItem('gg_daily', today)
        await supabase.from('profiles').update({
          total_points: (profile?.total_points || 0) + pts + 500
        }).eq('id', user.id)
      }
    }

    fetchProfile(user.id)
  }

  const game = GAMES[id]
  if (!game) return null

  return (
    <>
      <Navbar user={user} profile={profile} />

      <main style={{ maxWidth: 900, margin: '0 auto', padding: '24px 16px' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
          <button
            onClick={() => router.push('/')}
            style={{
              background: 'var(--card)',
              border: '1px solid var(--border)',
              color: 'var(--text)',
              padding: '8px 16px', borderRadius: 8, fontSize: 14
            }}
          >
            ← Retour
          </button>
          <span style={{ fontSize: 22 }}>{game.emoji}</span>
          <span style={{ fontWeight: 700, fontSize: 20 }}>{game.name}</span>
        </div>

        {/* Game area */}
        {!finished && (
          <div style={{ display: 'flex', justifyContent: 'center' }} className="fade-in">
            {id === 'snake'  && <SnakeGame  onScore={onScore} />}
            {id === 'reflex' && <ReflexGame onScore={onScore} />}
            {id === 'memory' && <MemoryGame onScore={onScore} />}
          </div>
        )}

        {/* Game over screen */}
        {finished && (
          <div style={{
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', gap: 20,
            padding: '40px 0', animation: 'fadeIn 0.4s ease'
          }}>
            <div style={{ fontSize: 64 }}>🏆</div>
            <h2 style={{ fontSize: 26, fontWeight: 800 }}>Partie terminée !</h2>
            <div style={{
              background: 'var(--card)',
              border: `2px solid ${game.color}`,
              borderRadius: 16, padding: '20px 40px',
              textAlign: 'center'
            }}>
              <div style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 4 }}>SCORE</div>
              <div style={{ color: game.color, fontSize: 48, fontWeight: 800 }}>{finalScore}</div>
            </div>
            <div style={{
              color: 'var(--green)', fontSize: 16, fontWeight: 600,
              background: '#10b98122', border: '1px solid #10b98144',
              borderRadius: 8, padding: '8px 20px'
            }}>
              +{finalScore} pts ajoutés à ton profil ✓
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={() => { setFinished(false); router.reload() }}
                style={{
                  background: game.color,
                  border: 'none', color: '#fff',
                  padding: '12px 24px', borderRadius: 10,
                  fontWeight: 700, fontSize: 15
                }}
              >
                Rejouer
              </button>
              <button
                onClick={() => router.push('/')}
                style={{
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  color: 'var(--text)',
                  padding: '12px 24px', borderRadius: 10,
                  fontWeight: 700, fontSize: 15
                }}
              >
                Accueil
              </button>
            </div>
          </div>
        )}

        {/* Ad banner bottom */}
        <div style={{
          background: 'var(--card)',
          border: '1px dashed var(--border)',
          borderRadius: 10, padding: 14,
          textAlign: 'center', color: 'var(--muted)',
          fontSize: 13, marginTop: 32, marginBottom: 8
        }}>
          {/* REMPLACE PAR TON CODE ADSENSE 728×90 */}
          📣 Bannière AdSense 728×90 — insère ton code ici
        </div>

      </main>
    </>
  )
}
