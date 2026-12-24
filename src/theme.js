// Site-wide colour theme (2026-12-24): one of 6 premium themes is
// picked at random on every page load (never the same twice in a row)
// and applied to the whole site via CSS variables, so hero + navbar +
// buttons + cards + cursor all match. Picked once per load at module
// init, so it stays consistent across SPA navigation; a refresh
// re-rolls it.
export const THEMES = [
  { name: 'lime', a: '#e4fb7a', b: '#c6f135', c: '#7fb80a', deep: '#5c8a06', glow: 'rgba(198,241,53,.55)', glowSoft: 'rgba(198,241,53,.28)', ring: 'rgba(156,203,29,.55)', soft: '#f2f9d8' },
  { name: 'cyan', a: '#a5f3fc', b: '#22d3ee', c: '#0369a1', deep: '#075985', glow: 'rgba(34,211,238,.5)', glowSoft: 'rgba(34,211,238,.26)', ring: 'rgba(8,145,178,.55)', soft: '#e0f7fd' },
  { name: 'violet', a: '#ddd6fe', b: '#a78bfa', c: '#6d28d9', deep: '#5b21b6', glow: 'rgba(167,139,250,.55)', glowSoft: 'rgba(167,139,250,.28)', ring: 'rgba(124,58,237,.5)', soft: '#efe9fe' },
  { name: 'orange', a: '#fed7aa', b: '#fb923c', c: '#c2410c', deep: '#9a3412', glow: 'rgba(251,146,60,.5)', glowSoft: 'rgba(251,146,60,.26)', ring: 'rgba(234,88,12,.5)', soft: '#fff1e2' },
  { name: 'pink', a: '#fbcfe8', b: '#f472b6', c: '#be185d', deep: '#9d174d', glow: 'rgba(244,114,182,.5)', glowSoft: 'rgba(244,114,182,.26)', ring: 'rgba(219,39,119,.5)', soft: '#fde7f1' },
  { name: 'gold', a: '#fde68a', b: '#fbbf24', c: '#b45309', deep: '#92400e', glow: 'rgba(251,191,36,.55)', glowSoft: 'rgba(251,191,36,.28)', ring: 'rgba(217,119,6,.55)', soft: '#fef3d8' },
]

function pickTheme() {
  try {
    const last = Number(window.sessionStorage.getItem('dw-site-theme'))
    let idx = Math.floor(Math.random() * THEMES.length)
    if (Number.isInteger(last) && THEMES.length > 1) {
      while (idx === last) idx = Math.floor(Math.random() * THEMES.length)
    }
    window.sessionStorage.setItem('dw-site-theme', String(idx))
    return THEMES[idx]
  } catch {
    return THEMES[Math.floor(Math.random() * THEMES.length)]
  }
}

export const THEME = pickTheme()

export function applyTheme() {
  const r = document.documentElement
  const t = THEME
  r.dataset.siteTheme = t.name
  // --lime* are the site's long-standing accent variables (75+ uses:
  // buttons, badges, kickers, cards, navbar, progress bar…), so
  // remapping them themes the whole site in one move.
  r.style.setProperty('--lime', t.b)
  r.style.setProperty('--lime-deep', t.c)
  r.style.setProperty('--lime-soft', t.soft)
  r.style.setProperty('--accent-a', t.a)
  r.style.setProperty('--accent-b', t.b)
  r.style.setProperty('--accent-c', t.c)
  r.style.setProperty('--accent-deep', t.deep)
  r.style.setProperty('--accent-glow', t.glow)
  r.style.setProperty('--accent-glow-soft', t.glowSoft)
  r.style.setProperty('--accent-ring', t.ring)
  r.style.setProperty('--accent-soft', t.soft)
}
