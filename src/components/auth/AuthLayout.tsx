import { useEffect, useState, type ReactNode } from 'react'
import { Brand } from '@/components/Brand'
import { Icon } from '@/components/ui/Icon'

const photos = [
  { src: 'family-home', position: '50% 42%' },
  { src: 'pregnancy-context', position: '50% 40%' },
  { src: 'baby-newborn', position: '50% 46%' },
]

export function AuthLayout({ children, immersive = false }: { children: ReactNode; immersive?: boolean }) {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    if (!immersive || paused || reduced) return
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive(index => (index + 1) % photos.length)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [immersive, paused, reduced])
  return (
    <main className={`auth-layout${immersive ? ' auth-layout--immersive' : ''}`} data-motion-paused={paused}>
      {immersive && <div className="auth-ambient" aria-hidden="true"><i /><i /></div>}
      <div className="auth-layout__brand"><Brand /></div>
      <div className="auth-layout__grid">
        <section className="auth-story" aria-label="Everyday care with Vitals">
          {immersive ? <>
            <div className="auth-story__photos" aria-hidden="true" data-paused={paused || reduced}>
              {photos.map((photo, index) => <img key={photo.src} className={active === index ? 'is-active' : ''} src={`/images/contextual/${photo.src}.webp`} alt="" style={{ objectPosition: photo.position }} decoding="async" />)}
            </div>
            <div className="auth-story__controls" role="group" aria-label="Welcome photos">
              {photos.map((photo, index) => <button type="button" key={photo.src} aria-label={`Show welcome photo ${index + 1}`} aria-pressed={active === index} onClick={() => setActive(index)} className="auth-story__dot" />)}
              {!reduced && <button type="button" className="auth-story__pause" onClick={() => setPaused(value => !value)} aria-label={paused ? 'Play animations' : 'Pause animations'} title={paused ? 'Play animations' : 'Pause animations'}><Icon name={paused ? 'play_arrow' : 'pause'} size={14} /></button>}
            </div>
          </> : <img src="/images/contextual/family-home.webp" alt="" />}
          <div className="auth-story__copy"><span className="auth-story__eyebrow">A little more in order</span><h2>Everyday care,<br />kept together.</h2><p>Your medicines, appointments, and the people you care for. One place to come back to.</p><span className="auth-story__caption"><Icon name="health_and_safety" size={18} />Your health information, thoughtfully organised</span></div>
        </section>
        <section className="auth-layout__form">{children}</section>
      </div>
      <p className="auth-layout__note">Vitals helps you understand and organise your health information.</p>
    </main>
  )
}
