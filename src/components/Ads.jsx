import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n.jsx'

// Google AdSense ad units (2026-12-24). The loader script lives once in
// index.html <head>; each placement here renders one <ins> and pushes
// exactly once per mount. SPA route changes remount via the page-transition
// key in App.jsx, so a fresh <ins> gets a fresh push; the dataset guard
// prevents duplicate pushes (e.g. React StrictMode double-effects), which
// AdSense otherwise errors on ("already have ads in them").
// Units: Display slot 2434174642 (format auto, full-width responsive),
// Multiplex slot 5729733466 (format autorelaxed).
//
// Empty-slot collapse (2026-12-24): until AdSense approves/fills, an <ins>
// stays empty — the wrapper must not leave a labelled blank gap. The slot
// starts "pending" (in the DOM at full width so AdSense can measure/fill
// it, but with no label, margin or reserved height). We watch for
// data-ad-status / an inserted iframe: "filled" shows label + spacing,
// "unfilled" (or still empty after a grace period, e.g. ad blocker)
// hides the whole wrapper. The observer stays alive after hiding, so if
// AdSense fills late — e.g. right after approval — the slot reappears
// on its own with no code change.
export default function AdSenseAd({ placement = 'default', format = 'auto', slot = '2434174642' }) {
  const { L } = useLang()
  const insRef = useRef(null)
  const [state, setState] = useState('pending') // pending | filled | hidden
  const multiplex = format === 'autorelaxed'

  useEffect(() => {
    const ins = insRef.current
    if (!ins) return undefined

    if (!ins.dataset.dwPushed) {
      ins.dataset.dwPushed = '1'
      try {
        ;(window.adsbygoogle = window.adsbygoogle || []).push({})
      } catch {
        // Ad blocker / script not loaded yet: the empty check below
        // collapses the slot quietly.
      }
    }

    let settled = false
    const check = () => {
      const status = ins.getAttribute('data-ad-status')
      const iframe = ins.querySelector('iframe')
      const height = Math.max(ins.offsetHeight || 0, iframe ? iframe.offsetHeight || 0 : 0)
      if (status === 'filled' || (iframe && height > 10)) {
        settled = true
        setState('filled')
        return true
      }
      if (status === 'unfilled') {
        settled = true
        setState('hidden')
        return true
      }
      return false
    }

    // AdSense sets data-ad-status and inserts an iframe asynchronously.
    const observer = new MutationObserver(check)
    observer.observe(ins, {
      attributes: true,
      attributeFilter: ['data-ad-status', 'data-adsbygoogle-status', 'style'],
      childList: true,
      subtree: true,
    })

    // Poll as a backstop (status/height can change without a mutation we
    // see), then collapse if still empty after ~8s. The observer above
    // remains active so a late fill can still resurrect the slot.
    let ticks = 0
    const timer = window.setInterval(() => {
      ticks += 1
      if (check() || ticks >= 16) {
        window.clearInterval(timer)
        if (!settled) setState('hidden')
      }
    }, 500)
    check()

    return () => {
      observer.disconnect()
      window.clearInterval(timer)
    }
  }, [])

  return (
    <div
      className={`adsense-wrap adsense-${state}${multiplex ? ' adsense-multiplex' : ''}`}
      data-placement={placement}
      aria-label={L('বিজ্ঞাপন', 'Advertisement')}
      aria-hidden={state !== 'filled'}
    >
      {state === 'filled' && (
        <span className="adsense-label">{L('বিজ্ঞাপন • স্পন্সরড', 'Advertisement • Sponsored')}</span>
      )}
      <ins
        ref={insRef}
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client="ca-pub-9557288697545375"
        data-ad-slot={slot}
        data-ad-format={format}
        {...(multiplex ? {} : { 'data-full-width-responsive': 'true' })}
      />
    </div>
  )
}
