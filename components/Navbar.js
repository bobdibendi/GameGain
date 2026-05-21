import Link from 'next/link'
import { useRouter } from 'next/router'
import { supabase } from '../lib/supabase'

export default function Navbar({ user, profile }) {
  const router = useRouter()

  const logout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <nav style={{
      borderBottom: '1px solid var(--border)',
      background: 'var(--surface)',
      position: 'sticky', top: 0, zIndex: 50
    }}>
      <div style={{
        maxWidth: 900, margin: '0 auto',
        padding: '0 16px',
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between',
        height: 60
      }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 24 }}>🎮</span>
          <span style={{
            fontSize: 20, fontWeight: 800,
            background: 'linear-gradient(135deg, var(--neon), var(--gold))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>GameGain</span>
        </Link>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          {user && profile ? (
            <>
              <div style={{
                background: 'var(--card)',
                border: '1px solid var(--border)',
                borderRadius: 20,
                padding: '5px 14px',
                fontSize: 13,
                display: 'flex', gap: 6, alignItems: 'center'
              }}>
                <span style={{ color: 'var(--gold)' }}>🏆</span>
                <span style={{ fontWeight: 700 }}>{(profile.total_points || 0).toLocaleString()} pts</span>
              </div>
              <div style={{
                background: 'var(--card)',
                border: '1px solid var(--border)',
                borderRadius: 20,
                padding: '5px 14px',
                fontSize: 13,
                display: 'flex', gap: 6, alignItems: 'center'
              }}>
                <span>🔥</span>
                <span style={{ fontWeight: 700 }}>{profile.streak || 0} jours</span>
              </div>
              <button
                onClick={logout}
                style={{
                  background: 'transparent',
                  border: '1px solid var(--border)',
                  color: 'var(--muted)',
                  padding: '6px 14px',
                  borderRadius: 8,
                  fontSize: 13
                }}
              >
                Déco
              </button>
            </>
          ) : (
            <>
              <Link href="/login">
                <button style={{
                  background: 'transparent',
                  border: '1px solid var(--border)',
                  color: 'var(--text)',
                  padding: '7px 16px',
                  borderRadius: 8,
                  fontSize: 14
                }}>
                  Connexion
                </button>
              </Link>
              <Link href="/register">
                <button style={{
                  background: 'var(--accent)',
                  border: 'none',
                  color: '#fff',
                  padding: '7px 16px',
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: 600
                }}>
                  S'inscrire
                </button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
