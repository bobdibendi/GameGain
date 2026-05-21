import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Navbar from '../components/Navbar'
import AdBanner from '../components/AdBanner'
import { supabase } from '../lib/supabase'

const GAMES = [
  { id: 'snake',  name: 'Snake',  emoji: '🐍', desc: 'Mange, grandis, survive',       color: '#10b981', daily: true },
  { id: 'reflex', name: 'Reflex', emoji: '⚡', desc: 'Clique quand c\'est vert',       color: '#f59e0b', daily: false },
  { id: 'memory', name: 'Memory', emoji: '🧠', desc: 'Retrouve toutes les paires',     color: '#7c3aed', daily: false },
]

export default function Home() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [leaderboard, setLeaderboard] = useState([])
  const [showAd, setShowAd] = useState(false)
  const [pendingGame, setPendingGame] = useState(null)
  const [notification, setNotification] = useState(null)
  const [dailyDone, setDailyDone] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user)
        fetchProfile(session.user.id)
      }
    })
    fetchLeaderboard()

    // Check daily challenge
    const lastDaily = localStorage.getItem('gg_daily')
    if (lastDaily === new Date().toDateString()) setDailyDone(true)
  }, [])

  const fetchProfile = async (uid) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', uid).single()
    if (data) setProfile(data)
  }

  const fetchLeaderboard = async () => {
    const { data } = await supabase.from('leaderboard').select('*').limit(10)
    if (data) setLeaderboard(data)
  }

  const notify = (msg, color = 'var(--green)') => {
    setNotification({ msg, color })
    setTimeout(() => setNotification(null), 2800)
  }

  const launchGame = (game) => {
    if (!user) { router.push('/login'); return }
    setPendingGame(game)
    setShowAd(true)
  }

  const onAdDone = () => {
    setShowAd(false)
    router.push(`/game/${pendingGame.id}`)
  }

  const streak = profile?.streak || 0
  const streakDays = Array.from({ length: 7 }, (_, i) => i < streak)

  return (
    <>
      {showAd && <AdBanner onDone={onAdDone} />}

      {notification && (
        <div style={{
          position: 'fixed', top: 20, right: 20,
          background: notification.color,
          color: '#fff', padding: '12px 20px',
          borderRadius: 10, fontWeight: 700,
          zIndex: 200, animation: 'slideIn 0.3s ease'
        }}>
          {notification.msg}
        </div>
      )}

      <Navbar user={user} profile={profile} />

      <main style={{ maxWidth: 900, margin: '0 auto', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: 24 }}>

        {/* STREAK */}
        <div style={{
          background: 'var(--card)',
          border: '1px solid var(--border)',
          borderRadius: 14, padding: '16px 20px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontWeight: 700, fontSize: 15 }}>🔥 Streak quotidien</span>
            <span style={{ color: 'var(--gold)', fontSize: 13, fontWeight: 600 }}>{streak}/7 jours</span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {streakDays.map((done, i) => (
              <div key={i} style={{
                flex: 1, height: 36, borderRadius: 8,
                background: done ? 'var(--gold)' : 'var(--surface)',
                border: `1px solid ${done ? 'var(--gold)' : 'var(--border)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16, transition: 'all 0.3s'
              }}>
                {done ? '🔥' : '○'}
              </div>
            ))}
          </div>
        </div>

        {/* DAILY CHALLENGE */}
        <div style={{
          background: 'linear-gradient(135deg, #7c3aed22, var(--card))',
          border: '1px solid #7c3aed44',
          borderRadius: 14, padding: '18px 20px',
          animation: dailyDone ? 'none' : 'glow 2s infinite'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--neon)', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 4 }}>
                ⚡ Défi du jour
              </div>
              <div style={{ fontWeight: 700, fontSize: 17 }}>Score 30+ au Snake</div>
              <div style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>Récompense : +500 pts bonus</div>
            </div>
            <button
              onClick={() => !dailyDone && launchGame(GAMES[0])}
              style={{
                background: dailyDone ? 'var(--surface)' : 'var(--accent)',
                border: `1px solid ${dailyDone ? 'var(--border)' : 'transparent'}`,
                color: dailyDone ? 'var(--muted)' : '#fff',
                padding: '10px 20px', borderRadius: 10,
                fontWeight: 700, fontSize: 14,
                cursor: dailyDone ? 'not-allowed' : 'pointer'
              }}
            >
              {dailyDone ? '✓ Complété' : 'Jouer →'}
            </button>
          </div>
        </div>

        {/* GAMES */}
        <div>
          <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 14 }}>🕹️ Jeux</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
            {GAMES.map(g => (
              <div
                key={g.id}
                style={{
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: 14, padding: 20,
                  cursor: 'pointer', position: 'relative', overflow: 'hidden',
                  transition: 'border-color 0.2s'
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = g.color + '88'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
              >
                <div style={{ position: 'absolute', top: -20, right: -20, fontSize: 80, opacity: 0.06 }}>{g.emoji}</div>
                <div style={{ fontSize: 36, marginBottom: 10 }}>{g.emoji}</div>
                <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 4 }}>{g.name}</div>
                <div style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 16 }}>{g.desc}</div>
                <button
                  onClick={() => launchGame(g)}
                  style={{
                    background: g.color + '22',
                    border: `1px solid ${g.color}44`,
                    color: g.color,
                    padding: '9px 16px', borderRadius: 8,
                    fontWeight: 700, fontSize: 13, width: '100%'
                  }}
                >
                  Jouer · Pub 8s
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* LEADERBOARD */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '16px 20px', marginBottom: 8 }}>
          <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 16 }}>🏆 Classement mondial</div>
          {leaderboard.length === 0 && (
            <div style={{ color: 'var(--muted)', textAlign: 'center', padding: '20px 0' }}>
              Sois le premier à jouer !
            </div>
          )}
          {leaderboard.map((p, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 8px',
              borderBottom: i < leaderboard.length - 1 ? '1px solid var(--border)' : 'none',
              background: p.username === profile?.username ? '#7c3aed11' : 'transparent',
              borderRadius: 8
            }}>
              <span style={{
                color: i === 0 ? 'var(--gold)' : i === 1 ? '#9ca3af' : i === 2 ? '#cd7c4e' : 'var(--muted)',
                fontWeight: 700, fontSize: 15, width: 24, textAlign: 'center'
              }}>
                {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
              </span>
              <div style={{
                width: 34, height: 34, borderRadius: '50%',
                background: '#7c3aed33',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, fontWeight: 700, color: 'var(--neon)'
              }}>
                {p.username?.[0]?.toUpperCase() || '?'}
              </div>
              <span style={{
                flex: 1, fontWeight: p.username === profile?.username ? 700 : 400,
                color: p.username === profile?.username ? 'var(--neon)' : 'var(--text)'
              }}>
                {p.username} {p.username === profile?.username && '← toi'}
              </span>
              <span style={{ color: 'var(--gold)', fontWeight: 700 }}>
                {(p.total_points || 0).toLocaleString()} pts
              </span>
            </div>
          ))}
        </div>

      </main>
    </>
  )
}
