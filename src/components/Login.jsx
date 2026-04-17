import { useState } from 'react'
import { useStore } from '../lib/store.js'

export default function Login() {
  const { signIn, signUp } = useStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [mode, setMode] = useState('login') // login | register

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const result = mode === 'login'
      ? await signIn(email, password)
      : await signUp(email, password)

    setLoading(false)

    if (result.error) {
      setError(result.error.message)
    } else if (mode === 'register') {
      setError('')
      setMode('login')
      alert('Cuenta creada. Ya puedes iniciar sesión.')
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'radial-gradient(800px 400px at 50% 30%, rgba(244,200,40,.06), transparent 60%), var(--bg-0)'
    }}>
      <div style={{ width: 380, padding: 36 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <img src="/axon-brain.png" alt="AXON" style={{ width: 56, height: 56, marginBottom: 14 }} />
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900, letterSpacing: '-0.03em' }}>AXON</h1>
          <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--fg-4)', letterSpacing: '.1em', textTransform: 'uppercase' }}>Hub Interno</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 11, color: 'var(--fg-4)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.05em', display: 'block', marginBottom: 4 }}>Email</label>
            <input
              className="input"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="tu@axonb2b.ai"
              required
              style={{ width: '100%' }}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 11, color: 'var(--fg-4)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.05em', display: 'block', marginBottom: 4 }}>Contraseña</label>
            <input
              className="input"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              style={{ width: '100%' }}
            />
          </div>

          {error && (
            <div style={{ fontSize: 12, color: '#EF4444', marginBottom: 12, padding: '8px 12px', background: 'rgba(239,68,68,.1)', borderRadius: 8 }}>
              {error}
            </div>
          )}

          <button
            className="btn btn-primary"
            type="submit"
            disabled={loading}
            style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: 14 }}
          >
            {loading ? 'Cargando...' : mode === 'login' ? 'Entrar' : 'Crear cuenta'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <button
            onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}
            style={{ background: 'none', border: 'none', color: 'var(--axon)', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
          >
            {mode === 'login' ? 'Crear cuenta nueva' : 'Ya tengo cuenta'}
          </button>
        </div>

        <p style={{ textAlign: 'center', fontSize: 10, color: 'var(--fg-4)', marginTop: 32 }}>
          Tu empresa ya tiene los datos. Solo le falta el cerebro.
        </p>
      </div>
    </div>
  )
}
