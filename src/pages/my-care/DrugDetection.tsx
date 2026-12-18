import { EducationPanel } from './EducationPanel'
import { Icon } from '@/components/ui/Icon'
import { useCallback, useEffect, useState } from 'react'
import { Button, EmptyState, Skeleton } from '@/components/ui'
import { api, ApiError } from '@/lib/api'
import type { DrugEntry, Pagination } from './my-care.types'

const CONFIDENCE_STYLES: Record<string, { color: string; background: string }> = {
  high: { color: '#16a34a', background: '#dcfce7' },
  moderate: { color: 'var(--tertiary)', background: 'var(--tertiary-fixed)' },
  low: { color: 'var(--error)', background: 'var(--error-container)' },
  unable_to_identify: { color: 'var(--outline)', background: 'var(--surface-container-high)' },
}

function DrugHistory() {
  const [entries, setEntries] = useState<DrugEntry[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [expanded, setExpanded] = useState<string | null>(null)

  const load = useCallback(async (requestedPage: number) => {
    setLoading(true)
    setLoadError('')
    try {
      const response = await api.get<{ entries: DrugEntry[]; pagination: Pagination }>(
        `/api/v1/drug-detection/history?page=${requestedPage}&limit=10`,
      )
      setEntries(response.entries)
      setPagination(response.pagination)
    } catch (requestError) {
      setLoadError(requestError instanceof ApiError ? requestError.message : 'Could not load drug information history. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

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
    return <EmptyState icon="wifi_off" title="Couldn't load drug information history" description={loadError} action={<Button icon="refresh" onClick={() => void load(page)}>Try again</Button>} />
  }

  if (entries.length === 0) {
    return <EmptyState icon="history" title="No drug information yet" description="Your previous medication information results will appear here." />
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
      {entries.map(entry => {
        const result = entry.aiResponse
        const isExpanded = expanded === entry.id
        const isFallback = result?._fallback === true
        const drugName = result?.drugName ?? entry.detectedDrug ?? 'Unknown'
        const confidenceStyle = CONFIDENCE_STYLES[result?.confidence ?? 'unable_to_identify']

        return (
          <div key={entry.id} style={{
            background: 'var(--surface-container-lowest)', borderRadius: 'var(--radius-xl)',
            overflow: 'hidden', boxShadow: 'var(--shadow-sm)',
          }}>
            <button
              type="button"
              aria-expanded={isExpanded}
              onClick={() => setExpanded(isExpanded ? null : entry.id)}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '1rem 1.125rem', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
            >
              <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-md)', background: 'var(--surface-container)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon name="biotech" className="material-symbols-outlined icon-sm" style={{ color: 'var(--primary)' }} aria-hidden="true" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontFamily: 'var(--font-headline)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--on-surface)', marginBottom: '0.25rem' }}>{drugName}</p>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  {!isFallback && result?.confidence ? (
                    <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: confidenceStyle.color, background: confidenceStyle.background, padding: '0.125rem 0.5rem', borderRadius: 'var(--radius-full)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {result.confidence.replace('_', ' ')}
                    </span>
                  ) : null}
                  {isFallback ? (
                    <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--outline)', background: 'var(--surface-container-high)', padding: '0.125rem 0.5rem', borderRadius: 'var(--radius-full)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Image unclear
                    </span>
                  ) : null}
                  <span style={{ fontSize: '0.75rem', color: 'var(--outline)' }}>
                    {new Date(entry.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
              </div>
              <Icon name="expand_more" className="material-symbols-outlined icon-sm" aria-hidden="true" style={{ color: 'var(--outline)', flexShrink: 0, transition: 'transform 0.2s', transform: isExpanded ? 'rotate(180deg)' : 'none' }} />
            </button>

            {isExpanded && result && !isFallback ? (
              <div style={{ padding: '0 1.125rem 1rem', borderTop: '1px solid var(--outline-variant)' }}>
                <div style={{ paddingTop: '0.875rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div>
                    <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.375rem' }}>Common usage</p>
                    <p style={{ fontSize: '0.875rem', color: 'var(--on-surface)', lineHeight: 1.6 }}>{result.commonUsage}</p>
                  </div>
                  {result.sideEffects.length > 0 ? (
                    <div>
                      <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Side effects</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                        {result.sideEffects.map((effect, index) => (
                          <span key={`${effect}-${index}`} style={{ padding: '0.25rem 0.625rem', background: 'var(--surface-container)', borderRadius: 'var(--radius-full)', fontSize: '0.8125rem', color: 'var(--on-surface-variant)' }}>{effect}</span>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  {result.caution ? (
                    <div style={{ padding: '0.75rem', background: 'var(--error-container)', borderRadius: 'var(--radius-lg)' }}>
                      <p style={{ fontSize: '0.8125rem', color: 'var(--on-error-container)', lineHeight: 1.5 }}>⚠️ {result.caution}</p>
                    </div>
                  ) : null}
                  <p style={{ fontSize: '0.75rem', color: 'var(--outline)', lineHeight: 1.5, borderTop: '1px solid var(--outline-variant)', paddingTop: '0.625rem' }}>{result.disclaimer}</p>
                </div>
              </div>
            ) : null}

            {isExpanded && isFallback ? (
              <div style={{ padding: '0 1.125rem 1rem', borderTop: '1px solid var(--outline-variant)' }}>
                <p style={{ paddingTop: '0.875rem', fontSize: '0.875rem', color: 'var(--on-surface-variant)', lineHeight: 1.6 }}>
                  {result?.disclaimer ?? 'The image could not be analysed clearly. Please try again with a clearer photo showing the medication label.'}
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

export function DrugDetection() {
  const [history, setHistory] = useState(false)
  return <div style={{ display: 'grid', gap: 16 }}>
    <div role="group" aria-label="Medicine information" style={{ display: 'flex', gap: 8 }}>
      <Button aria-pressed={!history} variant={history ? 'ghost' : 'primary'} onClick={() => setHistory(false)}>Learn</Button>
      <Button aria-pressed={history} variant={history ? 'primary' : 'ghost'} onClick={() => setHistory(true)}>History</Button>
    </div>
    {history ? <DrugHistory /> : <EducationPanel kind="medicines" />}
  </div>
}
