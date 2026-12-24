import { useEffect, useRef } from 'react'

// Adsterra ad units supplied by Rahad on 2026-12-24.
// Popunder + Social Bar scripts live in index.html (site-wide).
// Native banner + iframe banners + Smartlink are placed here.

export const SMARTLINK_URL =
  'https://araplhn.org/4/544c0897a33dd569397b344d05922678'

const NATIVE_SRC =
  'https://bauval.org/21/d8c2747b555cd18a36d06d6a17324139'
const NATIVE_CONTAINER_ID =
  'container-d8c2747b555cd18a36d06d6a17324139'

export function NativeAd() {
  const ref = useRef(null)

  useEffect(() => {
    const host = ref.current
    if (!host || host.dataset.loaded) return
    host.dataset.loaded = '1'
    const script = document.createElement('script')
    script.async = true
    script.setAttribute('fetchpriority', 'high')
    script.setAttribute('data-cfasync', 'false')
    script.src = NATIVE_SRC
    host.appendChild(script)
  }, [])

  return (
    <section className="section ad-section" aria-label="বিজ্ঞাপন">
      <span className="ad-label">বিজ্ঞাপন • Sponsored</span>
      <div ref={ref} className="ad-native">
        <div id={NATIVE_CONTAINER_ID} />
      </div>
    </section>
  )
}

// Each iframe banner runs inside its own srcDoc iframe so the
// multiple atOptions globals never collide with each other.
export function BannerAd({ adKey, width, height, className = '' }) {
  const srcDoc = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}</style></head><body><script>atOptions={'key':'${adKey}','format':'iframe','height':${height},'width':${width},'params':{}};<\/script><script data-cfasync="false" src="https://bauval.org/22/${adKey}"><\/script></body></html>`
  return (
    <div
      className={`ad-banner ${className}`}
      style={{ width, height, maxWidth: '100%' }}
      aria-label="বিজ্ঞাপন"
    >
      <iframe
        title={`বিজ্ঞাপন ${width}x${height}`}
        srcDoc={srcDoc}
        width={width}
        height={height}
        scrolling="no"
        frameBorder="0"
        style={{ border: 0, display: 'block', maxWidth: '100%' }}
      />
    </div>
  )
}

export function LeaderboardAd() {
  return (
    <section className="section ad-section" aria-label="বিজ্ঞাপন">
      <span className="ad-label">বিজ্ঞাপন • Sponsored</span>
      <BannerAd
        adKey="beaf8b8b8337b5fd339f6ed4c5de2db6"
        width={728}
        height={90}
        className="ad-desktop-only"
      />
      <BannerAd
        adKey="7b75bb063e529154a2732025ee5fc698"
        width={320}
        height={50}
        className="ad-mobile-only"
      />
    </section>
  )
}

export function MidPageAds() {
  return (
    <section className="section ad-section" aria-label="বিজ্ঞাপন">
      <span className="ad-label">বিজ্ঞাপন • Sponsored</span>
      <div className="ad-row">
        <BannerAd adKey="799e0b00349356955c0244318597cc11" width={300} height={250} />
        <BannerAd adKey="58a75f07ad0ee4bce4b697bfe1554a92" width={468} height={60} />
      </div>
    </section>
  )
}

export function SideAds() {
  return (
    <section className="section ad-section" aria-label="বিজ্ঞাপন">
      <span className="ad-label">বিজ্ঞাপন • Sponsored</span>
      <div className="ad-row">
        <BannerAd
          adKey="02dc9e7a42f3268c0773e9e19cda34f6"
          width={160}
          height={600}
          className="ad-desktop-only"
        />
        <BannerAd adKey="7543d6df51e332b407882febf7d97d91" width={160} height={300} />
        <a
          className="ad-smartlink"
          href={SMARTLINK_URL}
          target="_blank"
          rel="noopener noreferrer sponsored"
        >
          <span className="kicker">SPONSORED</span>
          <strong>স্পনসরড অফার দেখুন</strong>
          <span>বিজ্ঞাপনদাতার পেজে যেতে ক্লিক করুন →</span>
        </a>
      </div>
    </section>
  )
}
