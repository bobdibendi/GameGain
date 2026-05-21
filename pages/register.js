import { useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { supabase } from '../lib/supabase'

export default function Register() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const register = async () => {
    setLoading(true); setError('')
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) setError(error.message)
    else router.push('/')
    setLoading(false)
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      padding: 16
    }}>
      <div style={{
        background: 'var(--card)',
        border: '1px solid var(--border)',
        borderRadius: 16, padding: '2rem',
        width: '100%', maxWidth: 400
      }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>🏆</div>
          <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Créer un compte</h1>
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>Rejoins le classement mondial</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            style={inputStyle}
          />
          <input
            type="password"
            placeholder="Mot de passe (min. 6 caractères)"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && register()}
            style={inputStyle}
          />
          {error && <div style={{ color: 'var(--red)', fontSize: 13 }}>{error}</div>}
          <button onClick={register} disabled={loading} style={btnStyle}>
            {loading ? 'Création...' : 'Créer mon compte →'}
          </button>
        </div>

        <div style={{ textAlign: 'center', marginTop: 20, color: 'var(--muted)', fontSize: 14 }}>
          Déjà un compte ?{' '}
          <Link href="/login" style={{ color: 'var(--neon)', fontWeight: 600 }}>Se connecter</Link>
        </div>
      </div>
    </div>
  )
}

const inputStyle = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: 8, padding: '11px 14px',
  color: 'var(--text)', fontSize: 15, width: '100%',
  outline: 'none'
}

const btnStyle = {
  background: 'var(--accent)',
  border: 'none', color: '#fff',
  padding: '12px', borderRadius: 8,
  fontWeight: 700, fontSize: 15, width: '100%'
}
