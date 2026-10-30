import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import './visual-system.css'
import { clearLegacySensitiveCaches } from '@/lib/browser-security'
import { PwaUpdatePrompt } from '@/components/PwaUpdatePrompt'

// The public app uses local vector icons. Load the legacy font only when a
// legacy surface (including admin) actually renders a font icon.
let legacyIconFontRequested = false
const loadLegacyIcons = () => {
  if (legacyIconFontRequested || !document.querySelector('.material-symbols-outlined')) return
  legacyIconFontRequested = true
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = 'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap'
  link.onload = () => { void document.fonts.load('24px "Material Symbols Outlined"', 'mail').then(faces => { if (faces.length) document.documentElement.dataset.materialSymbols = 'ready' }).catch(() => undefined) }
  document.head.appendChild(link)
  legacyIconObserver.disconnect()
}
const legacyIconObserver = new MutationObserver(loadLegacyIcons)
legacyIconObserver.observe(document.body, { childList: true, subtree: true })
loadLegacyIcons()

// Older releases cached authenticated API responses. Purge those entries as
// early as possible; the current service worker no longer caches API traffic.
void clearLegacySensitiveCaches()

// StrictMode is removed for production-like stability in development.
// It causes every useEffect to run twice (mount → unmount → mount), which:
//   - doubles every API call on page load
//   - causes visible flicker as loading states fire twice
//   - makes fetch-loop bugs harder to diagnose
// Re-enable StrictMode only in dedicated testing environments.
ReactDOM.createRoot(document.getElementById('root')!).render(
  <>
    <PwaUpdatePrompt />
    <App />
  </>,
)
