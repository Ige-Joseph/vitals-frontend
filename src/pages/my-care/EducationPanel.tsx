import { ContextPhoto } from '@/components/ui/ContextPhoto'
import { guides, notice } from './education'

export function EducationPanel({ kind }: { kind: keyof typeof guides }) {
  return <section style={{ display: 'grid', gap: 14, lineHeight: 1.55, color: 'var(--on-surface)' }}>
    <ContextPhoto
      src={kind === 'symptoms' ? '/images/contextual/symptom-journal.webp' : '/images/contextual/drug-package-context.webp'}
      width={640} height={160} alt="" objectFit="cover"
      style={{ width: '100%', height: 'clamp(125px, 24vw, 165px)', borderRadius: 'var(--radius-xl)' }}
    />
    <h2>{kind === 'symptoms' ? 'Understanding symptoms' : 'Medicine information'}</h2>
    <p style={{ color: 'var(--on-surface-variant)' }}>{notice}</p>
    {kind === 'medicines' && <p>Photo scans are paused. Ask a pharmacist to identify an unfamiliar medicine.</p>}
    {guides[kind].map(([title, text, path]) => (
      <a key={path} href={'https://www.nhs.uk/' + path} target="_blank" rel="noopener noreferrer"
        style={{ background: 'var(--surface-container-lowest)', padding: 20, borderRadius: 'var(--radius-xl)', color: 'inherit', textDecoration: 'none', boxShadow: 'var(--shadow-sm)' }}>
        <strong>{title}</strong>
        <p style={{ margin: '6px 0', color: 'var(--on-surface-variant)' }}>{text}</p>
        <span style={{ color: 'var(--primary)' }}>Read on NHS.uk &rarr;</span>
      </a>
    ))}
  </section>
}
