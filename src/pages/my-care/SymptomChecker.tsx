import type { PersonListEntry } from '../family/FamilySection'
import { noteNotice } from './education'
import { EducationPanel } from './EducationPanel'
import { Icon } from '@/components/ui/Icon'
import { useCallback, useEffect, useState } from 'react'
import { Button, EmptyState, Skeleton } from '@/components/ui'
import { api, ApiError } from '@/lib/api'
import type { Pagination, SymptomEntry } from './my-care.types'

const SEVERITY_CONFIG = {
  low: { color: '#16a34a', bg: '#dcfce7', label: 'Low', icon: 'check_circle' },
  moderate: { color: 'var(--tertiary)', bg: 'var(--tertiary-fixed)', label: 'Moderate', icon: 'warning' },
  high: { color: 'var(--error)', bg: 'var(--error-container)', label: 'High', icon: 'error' },
  emergency: { color: '#7f1d1d', bg: '#fee2e2', label: 'Emergency', icon: 'emergency' },
} as const

function SeverityBadge({ severity }: { severity: string }) {
  const config = SEVERITY_CONFIG[severity as keyof typeof SEVERITY_CONFIG]
  if (!config) return null

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
      padding: '0.1875rem 0.625rem', borderRadius: 'var(--radius-full)',
      fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.04em',
      textTransform: 'uppercase', fontFamily: 'var(--font-headline)',
      background: config.bg, color: config.color,
    }}>
      {config.label}
    </span>
  )
}

function SymptomHistory({ personId }: { personId?: string }) {
  const [entries, setEntries] = useState<SymptomEntry[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [expanded, setExpanded] = useState<string | null>(null)

  const load = useCallback(async (requestedPage: number) => {
    setLoading(true)
    setLoadError('')
    try {
      const response = await api.get<{ entries: SymptomEntry[]; pagination: Pagination }>(
        `/api/v1/symptoms/history?page=${requestedPage}&limit=10${personId ? '&personId=' + encodeURIComponent(personId) : ''}`,
      )
      setEntries(response.entries)
      setPagination(response.pagination)
    } catch (requestError) {
      setLoadError(requestError instanceof ApiError ? requestError.message : 'Could not load symptom history. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [personId])

  useEffect(() => {
    void load(page)
  }, [load, page])

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {[1, 2, 3].map(item => <Skeleton key={item} height={80} style={{ borderRadius: 'var(--radius-xl)' }} />)}
      </div>
    )
  }

  if (loadError) {
    return <EmptyState icon="wifi_off" title="Couldn't load symptom history" description={loadError} action={<Button icon="refresh" onClick={() => void load(page)}>Try again</Button>} />
  }

  if (entries.length === 0) {
    return <EmptyState icon="history" title="No symptom notes yet" description="Saved notes and previous checks will appear here." />
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
      {entries.map(entry => {
        const result = entry.aiResponse
        const isExpanded = expanded === entry.id
        const isFallback = result?._fallback === true

        return (
          <div key={entry.id} style={{
            background: 'var(--surface-container-lowest)', borderRadius: 'var(--radius-xl)',
            overflow: 'hidden', boxShadow: 'var(--shadow-sm)',
          }}>
            <button
              type="button"
              aria-expanded={isExpanded}
              onClick={() => setExpanded(isExpanded ? null : entry.id)}
              style={{
                width: '100%', display: 'flex', alignItems: 'flex-start', gap: '0.875rem',
                padding: '1rem 1.125rem', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left',
              }}
            >
              <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-md)', background: 'var(--surface-container)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                <Icon name="psychology" className="material-symbols-outlined icon-sm" style={{ color: 'var(--primary)' }} aria-hidden="true" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontFamily: 'var(--font-headline)', fontWeight: 600, fontSize: '0.875rem', color: 'var(--on-surface)', lineHeight: 1.4, overflowWrap: 'anywhere', whiteSpace: 'pre-wrap', marginBottom: '0.375rem' }}>
                  {isExpanded ? entry.symptomsText : entry.symptomsText.slice(0, 100)}{!isExpanded && entry.symptomsText.length > 100 ? '…' : ''}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {entry.severity && !isFallback ? <SeverityBadge severity={entry.severity} /> : null}
                  {isFallback ? (
                    <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--outline)', background: 'var(--surface-container-high)', padding: '0.1875rem 0.5rem', borderRadius: 'var(--radius-full)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Service unavailable
                    </span>
                  ) : null}
                  <span style={{ fontSize: '0.75rem', color: 'var(--outline)' }}>
                    {new Date(entry.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    {' · '}
                    {new Date(entry.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
              <Icon name="expand_more" className="material-symbols-outlined icon-sm" aria-hidden="true" style={{ color: 'var(--outline)', flexShrink: 0, marginTop: 4, transition: 'transform 0.2s', transform: isExpanded ? 'rotate(180deg)' : 'none' }} />
            </button>

            {isExpanded && result && !isFallback ? (
              <div style={{ padding: '0 1.125rem 1rem', borderTop: '1px solid var(--outline-variant)' }}>
                <div style={{ paddingTop: '0.875rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div>
                    <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.375rem' }}>Guidance</p>
                    <p style={{ fontSize: '0.875rem', color: 'var(--on-surface)', lineHeight: 1.6 }}>{result.guidance}</p>
                  </div>
                  {result.seekCareIf.length > 0 ? (
                    <div>
                      <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--error)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.375rem' }}>Seek care if</p>
                      <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                        {result.seekCareIf.map((condition, index) => (
                          <li key={`${condition}-${index}`} style={{ fontSize: '0.8125rem', color: 'var(--on-surface)', lineHeight: 1.5, display: 'flex', gap: '0.5rem' }}>
                            <span style={{ color: 'var(--error)', fontWeight: 700 }}>•</span>{condition}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  <p style={{ fontSize: '0.75rem', color: 'var(--outline)', lineHeight: 1.5, borderTop: '1px solid var(--outline-variant)', paddingTop: '0.625rem' }}>
                    {result.disclaimer}
                  </p>
                </div>
              </div>
            ) : null}

            {isExpanded && isFallback ? (
              <div style={{ padding: '0 1.125rem 1rem', borderTop: '1px solid var(--outline-variant)' }}>
                <p style={{ paddingTop: '0.875rem', fontSize: '0.875rem', color: 'var(--on-surface-variant)', lineHeight: 1.6 }}>
                  {result?.guidance ?? 'No assessment was saved for this entry. Consult a qualified healthcare professional for personal advice.'}
                </p>
              </div>
            ) : null}
          </div>
        )
      })}

      {pagination && pagination.pages > 1 ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.75rem', paddingTop: '0.5rem' }}>
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(current => current - 1)}>Previous</Button>
          <span style={{ fontSize: '0.875rem', color: 'var(--on-surface-variant)' }}>{page} / {pagination.pages}</span>
          <Button variant="outline" size="sm" disabled={page >= pagination.pages} onClick={() => setPage(current => current + 1)}>Next</Button>
        </div>
      ) : null}
    </div>
  )
}

export function SymptomChecker({ personId }: { personId?: string }) {
  const [view, setView] = useState('Learn')
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [subject, setSubject] = useState<PersonListEntry | null>(null)
  const [accessError, setAccessError] = useState(false)
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    if (!personId) return
    let current = true
    setAccessError(false)
    api.get<PersonListEntry[]>('/api/v1/persons').then(people => {
      if (!current) return
      const match = people.find(person => person.personId === personId)
      if (match) setSubject(match)
      else setAccessError(true)
    }).catch(() => { if (current) setAccessError(true) })
    return () => { current = false }
  }, [personId, retry])
  const canWrite = !personId || (subject?.personId === personId && ['OWNER', 'CAREGIVER'].includes(subject.role))
  async function save() {
    if (!canWrite || !text.trim() || busy) return
    setBusy(true)
    setError('')
    try {
      await api.post('/api/v1/symptoms/notes' + (personId ? '?personId=' + encodeURIComponent(personId) : ''), { symptomsText: text.trim() })
      setText('')
      setView('History')
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not save your note. Please try again.')
    } finally { setBusy(false) }
  }
  return <div style={{ display: 'grid', gap: 16 }}>
    <div role="group" aria-label="Symptoms" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {['Learn','Journal','History'].map(v => <Button key={v} aria-pressed={view === v} disabled={busy} variant={view === v ? 'primary' : 'ghost'} onClick={() => setView(v)}>{v}</Button>)}
    </div>
    {view !== 'Learn' && subject && <p>Care record for <strong>{subject.displayName}</strong></p>}
    {view === 'Learn' ? <EducationPanel kind="symptoms" />
      : personId && accessError ? <EmptyState icon="lock" title="Could not confirm access" description="Check your connection or select the record again." action={<Button onClick={() => setRetry(x => x + 1)}>Try again</Button>} />
      : personId && !subject ? <Skeleton height={100} />
      : view === 'History' ? <SymptomHistory personId={personId} />
      : !canWrite ? <p>This care record is read-only. You can view saved notes in History.</p>
      : <>
      <p>{noteNotice}</p>
      <label>Symptom note
        <textarea rows={5} maxLength={1000} placeholder="What changed and when?" disabled={busy} value={text} onChange={e => setText(e.target.value)}
          style={{ display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 8, padding: 16, borderRadius: 16, background: 'var(--surface-container)', color: 'inherit', font: 'inherit' }} />
      </label>
      {error && <p role="alert">{error}</p>}
      <Button disabled={busy || !text.trim()} onClick={save}>{busy ? 'Saving...' : 'Save note'}</Button>
    </>}
  </div>
}
