import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button, Input, StatusBanner } from '@/components/ui'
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

  return <main style={{ maxWidth: 520, margin: 'auto', padding: '3rem 1.25rem', lineHeight: 1.6 }}>
    <h1>Delete your Vitals account</h1>
    <p>Confirming ends your access immediately. After 24 hours, Vitals begins removing your account and personal care record. Records belonging to other people stay with them. Billing and access records may be retained.</p>
    {error && <StatusBanner type="error" message={error} />}
    {message ? <StatusBanner type="success" message={message} /> : <form onSubmit={submit} style={{ display: 'grid', gap: 16 }}>
      {!token && <Input label="Vitals account email" type="email" required autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} />}
      <Button type="submit" disabled={busy} variant={token ? 'danger' : 'primary'}>{busy ? 'Please wait...' : token ? 'Confirm account deletion' : 'Email me a confirmation link'}</Button>
    </form>}
    <p><Link to="/login">Sign in</Link> &middot; <Link to="/signup">Register a new account</Link></p>
  </main>
}
