import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { applyTheme } from './theme.js'

applyTheme()

// Hologram Mode: apply the persisted choice before first paint so a
// returning hologram visitor never sees a flash of the normal design.
try {
  if (window.localStorage.getItem('dw-hologram') === '1') {
    document.documentElement.classList.add('hologram')
  }
} catch { /* ignore */ }

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// PWA (2026-12-24): service worker for installability + offline shell.
// Registered after load so it never competes with first paint or ads.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => { /* ignore */ })
  })
}
