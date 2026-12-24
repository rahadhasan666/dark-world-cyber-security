import { useEffect, useMemo, useRef, useState } from 'react'
import { useLang } from '../i18n.jsx'
import { THEME } from '../theme.js'
import { confettiBurst, playSfx } from './Fx.jsx'

// Typing speed test (2026-12-24): terminal-style, Bangla + English
// passages, WPM + accuracy, score image auto-downloads on finish.

const PASSAGES = {
  bn: [
    'সাইবার সিকিউরিটি শেখা মানে নিজেকে আর অন্যদের নিরাপদ রাখা শেখা। শক্তিশালী পাসওয়ার্ড আর দুই ধাপের যাচাই চালু রাখলেই বেশিরভাগ আক্রমণ ঠেকানো যায়।',
    'কালি লিনাক্সে টার্মিনাল খুলে এনম্যাপ দিয়ে নিজের নেটওয়ার্ক স্ক্যান করে দেখো কোন কোন পোর্ট খোলা আছে। অনুমতি ছাড়া অন্যের সিস্টেমে কখনো টেস্ট করবে না।',
    'ফিশিং মেসেজ চেনার সবচেয়ে সহজ উপায় হলো লিংকটা যাচাই করা। তাড়াহুড়া করে ক্লিক না করে সেন্ডারের ঠিকানা আর ওয়েবসাইটের নাম মিলিয়ে দেখো।',
    'ভালো হ্যাকার হওয়ার প্রথম শর্ত হলো কৌতূহল আর ধৈর্য। প্রতিদিন একটু একটু করে শিখলে একদিন তুমিও সাইবার নিরাপত্তার বিশেষজ্ঞ হতে পারবে।',
  ],
  en: [
    'sudo apt update && sudo apt upgrade -y && nmap -sV 192.168.1.1 && echo scan complete && whoami && pwd && ls -la',
    'cyber security is not only about tools and commands. it is about thinking like an attacker so you can defend like a professional every single day.',
    'a strong password and two factor authentication can stop most attacks. never share your otp with anyone, not even someone who claims to be from your bank.',
    'the terminal is the hackers best friend. learn the basic commands first, then practice in your own lab before you touch any real network.',
  ],
}
const DURATION = 60

function downloadTypingImage({ L, wpm, acc }) {
  const c = document.createElement('canvas')
  c.width = 1080; c.height = 1080
  const x = c.getContext('2d')
  const g = x.createLinearGradient(0, 0, 1080, 1080)
  g.addColorStop(0, '#0b0b0b'); g.addColorStop(1, '#1a1a1a')
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1080)
  const tg = x.createLinearGradient(0, 0, 1080, 0)
  tg.addColorStop(0, THEME.a); tg.addColorStop(0.5, THEME.b); tg.addColorStop(1, THEME.c)
  x.fillStyle = tg; x.fillRect(0, 0, 1080, 18); x.fillRect(0, 1062, 1080, 18)
  x.textAlign = 'center'
  x.fillStyle = THEME.b; x.font = '900 64px system-ui, sans-serif'
  x.fillText('DARK WORLD', 540, 170)
  x.fillStyle = '#fff'; x.font = '700 34px system-ui, sans-serif'
  x.fillText('CYBER SECURITY', 540, 225)
  x.font = '800 52px system-ui, sans-serif'
  x.fillText(L('⌨️ টাইপিং স্পিড', '⌨️ Typing Speed'), 540, 380)
  x.fillStyle = THEME.b; x.font = '900 200px system-ui, sans-serif'
  x.fillText(String(wpm), 540, 620)
  x.fillStyle = '#ccc'; x.font = '700 40px system-ui, sans-serif'
  x.fillText(`WPM • ${L('নির্ভুলতা', 'Accuracy')} ${acc}%`, 540, 695)
  x.fillStyle = '#fff'; x.font = '800 56px system-ui, sans-serif'
  x.fillText(wpm >= 60 ? L('🔥 কীবোর্ড মাস্টার', '🔥 Keyboard Master')
    : wpm >= 40 ? L('⚔️ দ্রুত টাইপিস্ট', '⚔️ Fast Typist')
    : wpm >= 25 ? L('🌱 ভালো শুরু', '🌱 Good Start') : L('👶 অনুশীলন করো', '👶 Keep Practising'), 540, 815)
  x.fillStyle = THEME.b; x.font = '800 42px system-ui, sans-serif'
  x.fillText('www.darkworld.cv/typing', 540, 985)
  const a = document.createElement('a')
  a.download = 'dark-world-typing-score.png'
  a.href = c.toDataURL('image/png')
  a.click()
}

export default function Typing() {
  const { L, lang } = useLang()
  const [seed, setSeed] = useState(0)
  const passage = useMemo(() => {
    const list = PASSAGES[lang] || PASSAGES.en
    return list[Math.floor(Math.random() * list.length)]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, seed])
  const [typed, setTyped] = useState('')
  const [startedAt, setStartedAt] = useState(null)
  const [now, setNow] = useState(Date.now())
  const [finished, setFinished] = useState(false)
  const inputRef = useRef(null)
  const doneRef = useRef(false)

  const elapsed = startedAt ? Math.min(DURATION, (now - startedAt) / 1000) : 0
  const left = Math.max(0, Math.ceil(DURATION - elapsed))
  let correct = 0
  for (let i = 0; i < typed.length; i++) if (typed[i] === passage[i]) correct++
  const acc = typed.length ? Math.round((correct / typed.length) * 100) : 100
  const wpm = elapsed > 2 ? Math.round((correct / 5) / (elapsed / 60)) : 0

  useEffect(() => {
    if (!startedAt || finished) return undefined
    const t = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(t)
  }, [startedAt, finished])

  useEffect(() => {
    const done = startedAt && (typed.length >= passage.length || elapsed >= DURATION)
    if (done && !doneRef.current) {
      doneRef.current = true
      setFinished(true)
      playSfx('success')
      if (wpm >= 40) confettiBurst(true)
      downloadTypingImage({ L, wpm, acc })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typed, elapsed])

  function reset() {
    setSeed((s) => s + 1); setTyped(''); setStartedAt(null); setFinished(false); doneRef.current = false
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  function onChange(e) {
    if (finished) return
    const v = e.target.value.slice(0, passage.length)
    if (!startedAt && v.length) { setStartedAt(Date.now()); setNow(Date.now()) }
    if (v.length > typed.length) playSfx('key')
    setTyped(v)
  }

  return (
    <div className="learn-page">
      <header className="learn-hero">
        <span className="badge">⌨️ TYPING TEST • {L('বাংলা + English', 'Bangla + English')}</span>
        <h1>{L('টাইপিং স্পিড টেস্ট', 'Typing Speed Test')}</h1>
        <p className="learn-sub">{L('টার্মিনালে ক্লিক করে টাইপ শুরু করো — ৬০ সেকেন্ডে কত WPM তুলতে পারো দেখো! শেষ হলেই স্কোরের ছবি অটোমেটিক ডাউনলোড হবে।',
          'Click the terminal and start typing — see how many WPM you can hit in 60 seconds! Your score image downloads automatically at the end.')}</p>
      </header>
      <section className="section learn-section">
        <div className="typing-stats">
          <span>⏱️ {left}s</span>
          <span>⚡ {wpm} WPM</span>
          <span>🎯 {acc}%</span>
          <button type="button" className="chip" onClick={reset}>🔀 {L('নতুন লেখা', 'New text')}</button>
        </div>
        <div className="typing-term" onClick={() => inputRef.current?.focus()}>
          <div className="trap-term-bar"><span /><span /><span /><em>rahad@darkworld: ~/typing</em></div>
          <p className="typing-passage" aria-hidden="true">
            {[...passage].map((ch, i) => (
              <span key={i} className={i < typed.length ? (typed[i] === ch ? 'tp-ok' : 'tp-err') : i === typed.length ? 'tp-cur' : 'tp-todo'}>{ch}</span>
            ))}
          </p>
          <textarea ref={inputRef} className="typing-input" value={typed} onChange={onChange}
            onPaste={(e) => e.preventDefault()} rows={3} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
            placeholder={L('এখানে টাইপ করো…', 'Type here…')} aria-label={L('টাইপিং ইনপুট', 'Typing input')} />
          {finished && (
            <div className="typing-result">
              <strong>🏁 {wpm} WPM • {L('নির্ভুলতা', 'Accuracy')} {acc}%</strong>
              <p>{L('স্কোরের ছবি ডাউনলোড হয়ে গেছে — শেয়ার করে বন্ধুদের চ্যালেঞ্জ করো!', 'Your score image has downloaded — share it and challenge your friends!')}</p>
              <button type="button" className="btn btn-primary" onClick={() => downloadTypingImage({ L, wpm, acc })}>📸 {L('ছবি আবার ডাউনলোড', 'Download image again')}</button>
              <button type="button" className="btn btn-ghost" onClick={reset}>↺ {L('আবার খেলো', 'Play again')}</button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
