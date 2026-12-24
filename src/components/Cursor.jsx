import { useEffect, useRef } from 'react'

// Premium modern sword cursor (2026-12-24): sleek glowing blade in the
// per-refresh theme colour + smooth trailing ring (lerp). States:
//  - default: slim sword, small ring trailing
//  - hover link/button: sword tilts/brighens, ring expands into a
//    glowing pointer halo with a centre dot (finger-pointer morph)
//  - mousedown: press shrink
//  - copy button click: burst of sparks + checkmark pop
// Desktop pointer:fine only; text inputs/terminal keep native text
// cursor (custom cursor hides there); reduced-motion = native cursor.
export default function Cursor() {
  const bladeRef = useRef(null)
  const ringRef = useRef(null)

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const blade = bladeRef.current
    const ring = ringRef.current
    if (!blade || !ring) return undefined
    document.documentElement.classList.add('dw-cursor-on')

    let mx = -100; let my = -100; let rx = -100; let ry = -100
    let raf = 0; let visible = false
    const INTERACTIVE = 'a,button,[role="button"],summary,label,select,.btn,.card,.video-card,.chip'
    const TEXTY = 'input,textarea,[contenteditable="true"],.term-body,.term-input,.nano-body'

    const loop = () => {
      rx += (mx - rx) * 0.18
      ry += (my - ry) * 0.18
      ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`
      if (Math.abs(mx - rx) > 0.1 || Math.abs(my - ry) > 0.1) raf = requestAnimationFrame(loop)
      else raf = 0
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop) }

    const onMove = (e) => {
      mx = e.clientX; my = e.clientY
      blade.style.transform = `translate(${mx}px,${my}px)`
      if (!visible) { visible = true; blade.classList.add('show'); ring.classList.add('show'); rx = mx; ry = my }
      kick()
      const texty = e.target.closest?.(TEXTY)
      blade.classList.toggle('hide', !!texty)
      ring.classList.toggle('hide', !!texty)
      const hot = !texty && e.target.closest?.(INTERACTIVE)
      blade.classList.toggle('hot', !!hot)
      ring.classList.toggle('hot', !!hot)
    }
    const onDown = () => { blade.classList.add('press'); ring.classList.add('press') }
    const onUp = () => { blade.classList.remove('press'); ring.classList.remove('press') }
    const onLeave = () => { visible = false; blade.classList.remove('show'); ring.classList.remove('show') }

    const onClick = (e) => {
      const copyBtn = e.target.closest?.('.copy-btn,.builder-copy')
      if (!copyBtn) return
      // Spark burst + checkmark pop at the click point
      const burst = document.createElement('span')
      burst.className = 'cursor-copy-burst'
      burst.style.left = `${e.clientX}px`
      burst.style.top = `${e.clientY}px`
      burst.innerHTML = '<i class="ccb-check">✓</i>' +
        Array.from({ length: 8 }, (_, i) => `<i class="ccb-spark" style="--ang:${i * 45}deg"></i>`).join('')
      document.body.appendChild(burst)
      window.setTimeout(() => burst.remove(), 850)
      copyBtn.classList.remove('copy-pop')
      void copyBtn.offsetWidth
      copyBtn.classList.add('copy-pop')
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('mousedown', onDown, { passive: true })
    window.addEventListener('mouseup', onUp, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)
    window.addEventListener('click', onClick, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      document.documentElement.classList.remove('dw-cursor-on')
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
      document.documentElement.removeEventListener('mouseleave', onLeave)
      window.removeEventListener('click', onClick)
    }
  }, [])

  return (
    <>
      <div ref={ringRef} className="dw-cursor-ring" aria-hidden="true"><span className="dw-cursor-dot" /></div>
      <div ref={bladeRef} className="dw-cursor" aria-hidden="true">
        <svg width="34" height="34" viewBox="0 0 34 34" fill="none">
          <defs>
            <linearGradient id="dw-blade" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" className="dw-blade-a" />
              <stop offset="55%" className="dw-blade-b" />
              <stop offset="100%" className="dw-blade-c" />
            </linearGradient>
          </defs>
          {/* sleek blade, tip at hotspot (2,2) */}
          <path d="M2 2 L21 12.5 L16.8 16.8 L7 9.5 Z" fill="url(#dw-blade)" stroke="#0b0b0b" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M2.8 2.8 L16.8 16.8" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" opacity=".9" />
          {/* guard */}
          <path d="M14.5 18.5 L19 14 L21.8 16.8 L17.3 21.3 Z" fill="#0b0b0b" />
          {/* grip + pommel gem */}
          <path d="M18.5 20.5 L26 28" stroke="#0b0b0b" strokeWidth="4.2" strokeLinecap="round" />
          <circle cx="28.4" cy="30.4" r="2.7" className="dw-pommel" stroke="#0b0b0b" strokeWidth="1.4" />
        </svg>
      </div>
    </>
  )
}
