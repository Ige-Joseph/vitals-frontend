export function Brand({ inverse = false, compact = false }: { inverse?: boolean; compact?: boolean }) {
  return <span className="vitals-brand" style={{ color: inverse ? '#fff' : 'var(--on-surface)', fontSize: compact ? 23 : 28 }}><img src="/brand/vitals-app-icon.svg" width={compact ? 32 : 38} height={compact ? 32 : 38} alt="" /><span>Vitals</span></span>
}
