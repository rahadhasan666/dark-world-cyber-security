import { useEffect, useRef } from 'react'
import { useLang } from '../i18n.jsx'

// Google AdSense Display ad unit (2026-12-24). The loader script lives once
// in index.html <head>; each placement here renders one <ins> and pushes
// exactly once per mount. SPA route changes remount via the page-transition
// key in App.jsx, so a fresh <ins> gets a fresh push; the dataset guard
// prevents duplicate pushes (e.g. React StrictMode double-effects), which
// AdSense otherwise errors on ("already have ads in them").
export default function AdSenseAd({ placement = 'default' }) {
  const { L } = useLang()
  const insRef = useRef(null)

  useEffect(() => {
    const ins = insRef.current
    if (!ins || ins.dataset.dwPushed) return
    ins.dataset.dwPushed = '1'
    try {
      ;(window.adsbygoogle = window.adsbygoogle || []).push({})
    } catch {
      // Ad blocker / script not loaded yet: leave the slot empty quietly.
    }
  }, [])

  return (
    <div className="adsense-wrap" data-placement={placement} aria-label={L('বিজ্ঞাপন', 'Advertisement')}>
      <span className="adsense-label">{L('বিজ্ঞাপন • স্পন্সরড', 'Advertisement • Sponsored')}</span>
      <ins
        ref={insRef}
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client="ca-pub-9557288697545375"
        data-ad-slot="2434174642"
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  )
}
