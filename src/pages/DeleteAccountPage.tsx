import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button, Input, StatusBanner } from '@/components/ui'
import { Brand } from '@/components/Brand'
import { api } from '@/lib/api'

export default function DeleteAccountPage() {
  const [token] = useState(() => window.location.hash.slice(1))
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy || message) return
    setBusy(true)
    setError('')
    try {
      if (token) {
        const result = await api.post<{ due: string }>('/api/v1/auth/deletion/confirm', { token })
        window.history.replaceState(null, '', '/delete-account')
        setMessage('Access is closed. Your account is scheduled for deletion after ' + new Date(result.due).toLocaleString() + '. You can register again once deletion finishes.')
      } else {
        await api.post('/api/v1/auth/deletion/request', { email })
        setMessage('If this address has an active account, check your inbox. The confirmation link expires in 15 minutes.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The request could not be completed. Please try again.')
    } finally { setBusy(false) }
  }

  return (
    <main style={{ minHeight: '100dvh', background: 'var(--surface)', color: 'var(--on-surface)', padding: 'clamp(1.25rem, 6vw, 4rem) 1rem', lineHeight: 1.6 }}>
      <div style={{ maxWidth: 520, marginInline: 'auto' }}>
        <Brand />
        <section style={{ display: 'grid', gap: '1.25rem', marginTop: 24, padding: 'clamp(1.25rem, 5vw, 2.25rem)', background: 'var(--surface-container-lowest)', border: '1px solid var(--outline-variant)', borderRadius: 24 }}>
          <div>
            <h1 style={{ fontSize: 'clamp(1.65rem, 5vw, 2.25rem)', lineHeight: 1.2, margin: '0 0 .75rem' }}>{token ? 'Confirm account deletion' : 'Delete your Vitals account'}</h1>
            {!message && <p>{token ? 'Confirm only if you want to close your account.' : 'Enter your Vitals email to receive a confirmation link.'}</p>}
          </div>
          {!message && <div style={{ padding: '1rem', borderRadius: 14, background: 'var(--surface-container-low)' }}>
            <strong>After you confirm</strong>
            <p>Access ends immediately. After 24 hours, Vitals begins removing your account and personal care record. Records belonging to other people stay with them. Billing and access records may be retained.</p>
          </div>}
          {error && <StatusBanner type="error" message={error} />}
          {message ? <StatusBanner type="success" message={message} /> : <form onSubmit={submit} style={{ display: 'grid', gap: 16 }}>
            {!token && <Input label="Vitals account email" type="email" required autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} />}
            <Button type="submit" disabled={busy} variant={token ? 'danger' : 'primary'}>{busy ? 'Please wait...' : token ? 'Confirm account deletion' : 'Email me a confirmation link'}</Button>
          </form>}
        </section>
        <nav aria-label="Account links" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1rem', marginTop: 20, fontSize: '0.875rem' }}>
          <Link to="/login">Sign in</Link>
          <Link to="/signup">Register a new account</Link>
          <a href="https://joinvitals.loamlyntech.com/privacy">Privacy policy</a>
        </nav>
      </div>
    </main>
  )
}
