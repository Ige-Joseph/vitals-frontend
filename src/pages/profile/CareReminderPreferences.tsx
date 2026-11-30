import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { Button, StatusBanner } from '@/components/ui'

type Preferences = { channel: 'PUSH' | 'EMAIL'; emailAvailable: boolean }
const path = '/api/v1/users/reminder-preferences'

export function CareReminderPreferences() {
  const [preferences, setPreferences] = useState<Preferences | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function load() {
    setError('')
    try { setPreferences(await api.get<Preferences>(path)) }
    catch { setError('Could not load reminder preferences. Please try again.') }
  }
  useEffect(() => { void load() }, [])
  async function select(channel: Preferences['channel']) {
    setBusy(true)
    setError('')
    try { setPreferences(await api.patch<Preferences>(path, { channel })) }
    catch { setError('Could not save your choice. Please try again.') }
    finally { setBusy(false) }
  }
  return <div style={{ marginTop: '1rem', display: 'grid', gap: '0.75rem' }}>
    <p style={{ fontFamily: 'var(--font-headline)', fontWeight: 700 }}>Care reminder delivery</p>
    <p style={{ fontSize: '0.8125rem', color: 'var(--on-surface-variant)' }}>
      Push is the default. We only send care reminders by email if you choose Email with an active Premium plan. We do not email you when push fails.
    </p>
    {preferences ? <div role="group" aria-label="Care reminder delivery" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
      <Button variant={preferences.channel === 'PUSH' ? 'primary' : 'secondary'} size="sm" disabled={busy} aria-pressed={preferences.channel === 'PUSH'} onClick={() => void select('PUSH')}>Push notifications</Button>
      <Button variant={preferences.channel === 'EMAIL' ? 'primary' : 'secondary'} size="sm" disabled={busy || !preferences.emailAvailable} aria-pressed={preferences.channel === 'EMAIL'} onClick={() => void select('EMAIL')}>Email - Premium</Button>
    </div> : <Button variant="secondary" size="sm" onClick={() => void load()}>Load preferences</Button>}
    {preferences && !preferences.emailAvailable ? <p style={{ fontSize: '0.8125rem' }}>Email reminders require an active Premium plan.</p> : null}
    <p style={{ fontSize: '0.75rem', color: 'var(--on-surface-variant)' }}>Account verification, password resets and care invitations still use email. If Premium ends, care reminders return to push.</p>
    {error ? <StatusBanner type="error" message={error} /> : null}
  </div>
}
