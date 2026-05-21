import { useEffect, useState } from 'react'

export default function AdBanner({ onDone, seconds = 8 }) {
  const [left, setLeft] = useState(seconds)

  useEffect(() => {
    if (left <= 0) { onDone(); return }
    const t = setTimeout(() => setLeft(l => l - 1), 1000)
    return () => clearTimeout(t)
  }, [left, onDone])

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.92)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      zIndex: 100
    }}>
      <div style={{
        background: 'var(--card)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: '2rem',
        maxWidth: 480, width: '90%',
        textAlign: 'center'
      }}>
        <div style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: 2, marginBottom: 16, textTransform: 'uppercase' }}>
          Publicité
        </div>

        {/* ====================================================
            REMPLACE CE BLOC PAR TON CODE ADSENSE RÉEL
            Exemple :
            <ins className="adsbygoogle"
              style={{ display: 'block', width: '100%', height: 200 }}
              data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
              data-ad-slot="XXXXXXXXXX"
              data-ad-format="auto"
            />
            ==================================================== */}
        <div style={{
          background: '#111827',
          borderRadius: 8,
          height: 200,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 20,
          border: '1px dashed var(--border)'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>📦</div>
            <div style={{ color: 'var(--muted)', fontSize: 14 }}>Votre pub Google AdSense ici</div>
            <div style={{ color: 'var(--muted)', fontSize: 12, marginTop: 4 }}>300×250</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--muted)', fontSize: 13 }}>Fermeture dans...</span>
          <div style={{
            background: left > 3 ? 'var(--accent)' : 'var(--green)',
            color: '#fff',
            borderRadius: 20,
            padding: '6px 18px',
            fontWeight: 700,
            fontSize: 18,
            transition: 'background 0.3s',
            minWidth: 48,
            textAlign: 'center'
          }}>
            {left > 0 ? left : '✓'}
          </div>
        </div>
      </div>
    </div>
  )
}
