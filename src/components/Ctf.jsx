import { useEffect, useMemo, useRef, useState } from 'react'
import { useLang } from '../i18n.jsx'
import { THEME } from '../theme.js'

// CTF + Quiz (2026-12-24): beginner challenges + cyber MCQ, playable in
// Bangla and English. Progress in localStorage. Score share = downloadable
// PNG image generated on a canvas (no server, no account).

const CHALLENGES = [
  { id: 'b64', pts: 50, title: ['Base64 রহস্য', 'Base64 Mystery'], flag: 'DW{base64_master}',
    desc: ['নিচের লেখাটা Base64 এনকোড করা। ডিকোড করলেই ফ্ল্যাগ পাবে। ইউটিলিটি পেজের Base64 টুলও ব্যবহার করতে পারো!',
           'This text is Base64-encoded. Decode it to get the flag. The Base64 tool on the Utilities page can help!'],
    data: 'RFd7YmFzZTY0X21hc3Rlcn0=',
    hint: ['Base64 লেখা সাধারণত = দিয়ে শেষ হয়।', 'Base64 text usually ends with =.'] },
  { id: 'caesar', pts: 60, title: ['সিজার সাইফার', 'Caesar Cipher'], flag: 'DW{caesar_salad}',
    desc: ['প্রতিটা অক্ষর ৩ ঘর এগিয়ে সরানো হয়েছে। আসল ফ্ল্যাগের ভেতরের অংশটা বের করো: DW{...}',
           'Every letter is shifted 3 places forward. Recover the inside of the flag: DW{...}'],
    data: 'fdhvdu_vdodg',
    hint: ['f → c, d → a … ৩ ঘর পেছনে যাও।', 'f → c, d → a … shift 3 back.'] },
  { id: 'hex', pts: 70, title: ['Hex শিকারি', 'Hex Hunter'], flag: 'DW{hex_hunter}',
    desc: ['এটা হেক্সাডেসিমালে লেখা ফ্ল্যাগ। প্রতিটা জোড়া একটা করে অক্ষর।',
           'This is the flag written in hexadecimal. Each pair is one character.'],
    data: '44577b6865785f68756e7465727d',
    hint: ['44 = D, 57 = W, 7b = { …', '44 = D, 57 = W, 7b = { …'] },
  { id: 'hidden', pts: 80, title: ['লুকানো লেখা', 'Hidden Text'], flag: 'DW{hidden_in_plain_sight}',
    desc: ['ফ্ল্যাগটা এই কার্ডেই কোথাও লুকিয়ে আছে — চোখের সামনেই, কিন্তু দেখা যাচ্ছে না। লেখাটা সিলেক্ট করে দেখো!',
           'The flag is hidden somewhere in this card — in plain sight, but invisible. Try selecting the text!'],
    data: '', hidden: 'DW{hidden_in_plain_sight}',
    hint: ['মাউস দিয়ে কার্ডের লেখা সিলেক্ট/হাইলাইট করো।', 'Select/highlight the text in this card with your mouse.'] },
  { id: 'reverse', pts: 50, title: ['উল্টো দুনিয়া', 'Reverse World'], flag: 'DW{reverse_engineer}',
    desc: ['ফ্ল্যাগটা উল্টো করে লেখা আছে। সোজা করলেই পেয়ে যাবে।',
           'The flag is written backwards. Flip it around.'],
    data: '}reenigne_esrever{WD',
    hint: ['শেষ থেকে পড়া শুরু করো।', 'Start reading from the end.'] },
  { id: 'rot13', pts: 60, title: ['ROT13', 'ROT13'], flag: 'DW{rot13_rookie}',
    desc: ['প্রতিটা অক্ষর ১৩ ঘর সরানো (ROT13)। ডিকোড করো!',
           'Every letter is rotated by 13 (ROT13). Decode it!'],
    data: 'QJ{ebg13_ebbxvr}',
    hint: ['Q → D, J → W। ROT13 দুইবার করলে আসলটা ফিরে আসে।', 'Q → D, J → W. Applying ROT13 twice returns the original.'] },
  { id: 'binary', pts: 90, title: ['বাইনারি বস', 'Binary Boss'], flag: 'DW{binary_boss}',
    desc: ['কম্পিউটারের ভাষায় (বাইনারি) লেখা ফ্ল্যাগ। প্রতিটা ৮ বিট = একটা অক্ষর।',
           'The flag in computer language (binary). Every 8 bits = one character.'],
    data: '01000100 01010111 01111011 01100010 01101001 01101110 01100001 01110010 01111001 01011111 01100010 01101111 01110011 01110011 01111101',
    hint: ['01000100 = 68 = D', '01000100 = 68 = D'] },
  { id: 'morse', pts: 90, title: ['মোর্স কোড', 'Morse Code'], flag: 'DW{morse_code_hero}',
    desc: ['মোর্স কোডে ফ্ল্যাগের ভেতরের অংশ: DW{...}। ডট-ড্যাশ ডিকোড করো।',
           'The inside of the flag in Morse code: DW{...}. Decode the dots and dashes.'],
    data: '-- --- .-. ... . ..--.- -.-. --- -.. . ..--.- .... . .-. ---',
    hint: ['-- = m, --- = o, .-. = r …', '-- = m, --- = o, .-. = r …'] },
  { id: 'url', pts: 50, title: ['URL এনকোডিং', 'URL Encoding'], flag: 'DW{url_decoder}',
    desc: ['URL-এ যেভাবে বিশেষ চিহ্ন লেখা হয়, সেভাবে ফ্ল্যাগটা লেখা। %7B মানে কী?',
           'The flag is written the way special characters appear in URLs. What does %7B mean?'],
    data: 'DW%7Burl_decoder%7D',
    hint: ['%7B = { আর %7D = }', '%7B = { and %7D = }'] },
  { id: 'xor', pts: 120, title: ['XOR চ্যালেঞ্জ', 'XOR Challenge'], flag: 'DW{xor_explorer}',
    desc: ['সবচেয়ে কঠিনটা! ফ্ল্যাগের প্রতিটা বাইটের সঙ্গে 0x2A দিয়ে XOR করে হেক্সে লেখা হয়েছে। আবার XOR করলেই ফ্ল্যাগ ফিরবে।',
           'The hardest one! Each flag byte was XORed with 0x2A and written as hex. XOR again to get the flag back.'],
    data: '6e7d51524558754f525a4645584f5857',
    hint: ['0x6e XOR 0x2A = 0x44 = D', '0x6e XOR 0x2A = 0x44 = D'] },
]

const QUIZ = [
  [['ফিশিং কী?', 'What is phishing?'], ['ভুয়া মেসেজ/সাইট দিয়ে তথ্য চুরি', 'Stealing info with fake messages/sites'], ['মাছ ধরা', 'Catching fish'], ['ভাইরাসের নাম', 'A virus name'], ['ওয়াই-ফাই হ্যাক', 'Wi-Fi hacking'], 0],
  [['শক্তিশালী পাসওয়ার্ড কোনটা?', 'Which is a strong password?'], ['123456', '123456'], ['rahad123', 'rahad123'], ['Tr0ub4dor&3!xK', 'Tr0ub4dor&3!xK'], ['password', 'password'], 2],
  [['2FA মানে কী?', 'What does 2FA mean?'], ['দুইটা ফোন', 'Two phones'], ['দুই ধাপের যাচাই', 'Two-factor authentication'], ['দুইটা পাসওয়ার্ড', 'Two passwords'], ['ফ্রি অ্যাকাউন্ট', 'Free account'], 1],
  [['Nmap দিয়ে কী করা হয়?', 'What is Nmap used for?'], ['ভিডিও এডিট', 'Video editing'], ['নেটওয়ার্ক স্ক্যান', 'Network scanning'], ['পাসওয়ার্ড ক্র্যাক', 'Password cracking'], ['ছবি আঁকা', 'Drawing'], 1],
  [['HTTPS-এ S মানে?', 'In HTTPS, S means?'], ['Speed', 'Speed'], ['Secure', 'Secure'], ['Server', 'Server'], ['Super', 'Super'], 1],
  [['ম্যালওয়্যার কী?', 'What is malware?'], ['ভালো সফটওয়্যার', 'Good software'], ['ক্ষতিকর সফটওয়্যার', 'Malicious software'], ['গেম', 'A game'], ['অ্যান্টিভাইরাস', 'Antivirus'], 1],
  [['VPN কী করে?', 'What does a VPN do?'], ['ইন্টারনেট ফ্রি করে', 'Makes internet free'], ['কানেকশন এনক্রিপ্ট করে IP লুকায়', 'Encrypts connection, hides IP'], ['ফোন চার্জ দেয়', 'Charges phone'], ['ভাইরাস মারে', 'Kills viruses'], 1],
  [['SQL Injection কোথায় হয়?', 'Where does SQL Injection happen?'], ['ডেটাবেস ইনপুটে', 'Database input'], ['মনিটরে', 'Monitor'], ['কীবোর্ডে', 'Keyboard'], ['প্রিন্টারে', 'Printer'], 0],
  [['Kali Linux কীসের জন্য বিখ্যাত?', 'Kali Linux is famous for?'], ['গেমিং', 'Gaming'], ['পেনিট্রেশন টেস্টিং টুলস', 'Penetration testing tools'], ['ভিডিও এডিটিং', 'Video editing'], ['অফিস কাজ', 'Office work'], 1],
  [['OTP কাকে দেওয়া উচিত?', 'Who should you give your OTP to?'], ['ব্যাংকের ফোন করা লোককে', 'Bank caller'], ['কাউকেই না', 'Nobody'], ['বন্ধুকে', 'Friend'], ['ডেলিভারি ম্যানকে', 'Delivery man'], 1],
  [['Firewall-এর কাজ?', 'What does a firewall do?'], ['আগুন নেভানো', 'Puts out fire'], ['অনুমোদনহীন ট্র্যাফিক আটকানো', 'Blocks unauthorized traffic'], ['স্পিড বাড়ানো', 'Speeds up'], ['ব্যাকআপ রাখা', 'Backup'], 1],
  [['Base64 কি এনক্রিপশন?', 'Is Base64 encryption?'], ['হ্যাঁ', 'Yes'], ['না, শুধু এনকোডিং', 'No, just encoding'], ['মাঝে মাঝে', 'Sometimes'], ['শুধু ছবিতে', 'Only images'], 1],
  [['Ransomware কী করে?', 'What does ransomware do?'], ['ফাইল লক করে মুক্তিপণ চায়', 'Locks files, demands ransom'], ['ফ্রি টাকা দেয়', 'Gives free money'], ['স্পিড বাড়ায়', 'Speeds up'], ['ব্যাকআপ নেয়', 'Backs up'], 0],
  [['পাবলিক Wi-Fi-তে সবচেয়ে নিরাপদ?', 'Safest on public Wi-Fi?'], ['ব্যাংকিং করা', 'Banking'], ['VPN ব্যবহার করা', 'Using a VPN'], ['পাসওয়ার্ড শেয়ার', 'Sharing password'], ['সব খোলা রাখা', 'Leaving everything open'], 1],
  [['Ethical hacking মানে?', 'Ethical hacking means?'], ['অনুমতি ছাড়া হ্যাক', 'Hacking without permission'], ['অনুমতি নিয়ে নিরাপত্তা টেস্ট', 'Security testing with permission'], ['ফ্রি ইন্টারনেট', 'Free internet'], ['গেম হ্যাক', 'Game hacks'], 1],
]

const TOTAL_PTS = CHALLENGES.reduce((s, c) => s + c.pts, 0)

function rankFor(pct, L) {
  if (pct >= 100) return L('🏆 CTF লেজেন্ড', '🏆 CTF Legend')
  if (pct >= 75) return L('🔥 হ্যাকার প্রো', '🔥 Hacker Pro')
  if (pct >= 50) return L('⚔️ সাইবার যোদ্ধা', '⚔️ Cyber Warrior')
  if (pct >= 25) return L('🌱 সাইবার শিক্ষানবিশ', '🌱 Cyber Rookie')
  return L('👶 নতুন শুরু', '👶 Just Starting')
}

// Downloadable score image (canvas PNG) — user shares it as an image.
function downloadScoreImage({ L, title, score, total, pct }) {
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
  x.fillStyle = THEME.b
  x.font = '900 64px system-ui, sans-serif'
  x.fillText('DARK WORLD', 540, 170)
  x.fillStyle = '#ffffff'
  x.font = '700 34px system-ui, sans-serif'
  x.fillText('CYBER SECURITY', 540, 225)
  x.font = '800 52px system-ui, sans-serif'
  x.fillText(title, 540, 380)
  x.fillStyle = THEME.b
  x.font = '900 200px system-ui, sans-serif'
  x.fillText(String(score), 540, 620)
  x.fillStyle = '#cccccc'
  x.font = '700 40px system-ui, sans-serif'
  x.fillText(`/ ${total} ${L('পয়েন্ট', 'points')} • ${pct}%`, 540, 695)
  x.fillStyle = '#ffffff'
  x.font = '800 56px system-ui, sans-serif'
  x.fillText(rankFor(pct, L), 540, 815)
  // progress bar
  x.fillStyle = '#333'; x.beginPath(); x.roundRect(190, 860, 700, 26, 13); x.fill()
  x.fillStyle = tg; x.beginPath(); x.roundRect(190, 860, Math.max(26, 700 * pct / 100), 26, 13); x.fill()
  x.fillStyle = THEME.b
  x.font = '800 42px system-ui, sans-serif'
  x.fillText('www.darkworld.cv/ctf', 540, 985)
  const a = document.createElement('a')
  a.download = 'dark-world-score.png'
  a.href = c.toDataURL('image/png')
  a.click()
}

function load(key, fallback) {
  try { return JSON.parse(window.localStorage.getItem(key)) ?? fallback } catch { return fallback }
}

export default function Ctf() {
  const { L, lang } = useLang()
  const [tab, setTab] = useState('ctf')
  const [solved, setSolved] = useState(() => load('dw-ctf-solved', []))
  const [inputs, setInputs] = useState({})
  const [msg, setMsg] = useState({})
  const [hints, setHints] = useState({})
  const [answers, setAnswers] = useState(() => load('dw-quiz-answers', {}))

  useEffect(() => { try { window.localStorage.setItem('dw-ctf-solved', JSON.stringify(solved)) } catch { /* ignore */ } }, [solved])
  useEffect(() => { try { window.localStorage.setItem('dw-quiz-answers', JSON.stringify(answers)) } catch { /* ignore */ } }, [answers])

  const ctfScore = useMemo(() => CHALLENGES.filter((c) => solved.includes(c.id)).reduce((s, c) => s + c.pts, 0), [solved])
  const quizDone = Object.keys(answers).length
  const quizScore = QUIZ.reduce((s, q, i) => s + (answers[i] === q[5] ? 10 : 0), 0)

  // Auto-download score image the moment quiz/CTF is finished in this
  // session (Rahad, 2026-12-24). Baseline = saved progress on mount, so
  // revisiting an already-finished game does NOT re-download. Manual
  // button remains as fallback. Play-again resets, so refinish re-triggers.
  const prevDone = useRef(null)
  useEffect(() => {
    const now = { quiz: quizDone, ctf: solved.length }
    if (prevDone.current === null) { prevDone.current = now; return }
    const prev = prevDone.current
    prevDone.current = now
    if (prev.quiz < QUIZ.length && now.quiz === QUIZ.length) {
      downloadScoreImage({ L, title: L('🧠 কুইজ স্কোর', '🧠 Quiz Score'), score: quizScore, total: QUIZ.length * 10, pct: Math.round(quizScore / (QUIZ.length * 10) * 100) })
    }
    if (prev.ctf < CHALLENGES.length && now.ctf === CHALLENGES.length) {
      downloadScoreImage({ L, title: L('🏴 CTF স্কোর', '🏴 CTF Score'), score: ctfScore, total: TOTAL_PTS, pct: Math.round(ctfScore / TOTAL_PTS * 100) })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizDone, solved.length])

  function submit(ch) {
    const val = (inputs[ch.id] || '').trim()
    if (val === ch.flag) {
      if (!solved.includes(ch.id)) setSolved([...solved, ch.id])
      setMsg({ ...msg, [ch.id]: ['ok', L(`🎉 সঠিক! +${ch.pts} পয়েন্ট`, `🎉 Correct! +${ch.pts} points`)] })
    } else {
      setMsg({ ...msg, [ch.id]: ['err', L('❌ ভুল ফ্ল্যাগ, আবার চেষ্টা করো', '❌ Wrong flag, try again')] })
    }
  }

  return (
    <div className="learn-page">
      <header className="learn-hero">
        <span className="badge">🏴 CTF • QUIZ • {L('বাংলা + English', 'Bangla + English')}</span>
        <h1>{L('CTF খেলো — ফ্ল্যাগ ধরো!', 'Play CTF — Capture the Flag!')}</h1>
        <p className="learn-sub">{L('১০টা বিগিনার চ্যালেঞ্জ আর ১৫টা কুইজ প্রশ্ন। ফ্ল্যাগের ফরম্যাট DW{...} — স্কোর জমাও, শেষে স্কোরের ছবি ডাউনলোড করে শেয়ার করো!',
          '10 beginner challenges and 15 quiz questions. Flag format DW{...} — earn points, then download your score image and share it!')}</p>
        <div className="chip-row ctf-tabs">
          <button type="button" className={`chip${tab === 'ctf' ? ' active' : ''}`} onClick={() => setTab('ctf')}>🏴 CTF ({ctfScore}/{TOTAL_PTS})</button>
          <button type="button" className={`chip${tab === 'quiz' ? ' active' : ''}`} onClick={() => setTab('quiz')}>🧠 {L('কুইজ', 'Quiz')} ({quizScore}/{QUIZ.length * 10})</button>
        </div>
      </header>

      {tab === 'ctf' ? (
        <section className="section learn-section">
          <div className="ctf-scorebar">
            <strong>{L('তোমার স্কোর', 'Your score')}: {ctfScore} / {TOTAL_PTS} • {solved.length}/{CHALLENGES.length} {L('সমাধান', 'solved')}</strong>
            <div className="strength-bar"><span style={{ width: `${Math.round(ctfScore / TOTAL_PTS * 100)}%` }} /></div>
            <p>{rankFor(Math.round(ctfScore / TOTAL_PTS * 100), L)}</p>
            {solved.length > 0 && (
              <button type="button" className="btn btn-primary" onClick={() => downloadScoreImage({ L, title: L('🏴 CTF স্কোর', '🏴 CTF Score'), score: ctfScore, total: TOTAL_PTS, pct: Math.round(ctfScore / TOTAL_PTS * 100) })}>
                📸 {L('স্কোরের ছবি ডাউনলোড করে শেয়ার করো', 'Download score image & share')}
              </button>
            )}
          </div>
          <div className="tools-grid">
            {CHALLENGES.map((ch, i) => {
              const done = solved.includes(ch.id)
              return (
                <article key={ch.id} className={`tool-card util-card ctf-card${done ? ' solved' : ''}`}>
                  <h3>{done ? '✅' : '🏴'} {i + 1}. {L(ch.title[0], ch.title[1])} <span className="ctf-pts">{ch.pts} {L('পয়েন্ট', 'pts')}</span></h3>
                  <p>{L(ch.desc[0], ch.desc[1])}</p>
                  {ch.data && <div className="util-line"><code className="ctf-data">{ch.data}</code></div>}
                  {ch.hidden && <p className="ctf-hidden" aria-hidden="true">{ch.hidden}</p>}
                  {done ? (
                    <p className="ctf-done">🎉 {L('সমাধান হয়েছে!', 'Solved!')} <code>{ch.flag}</code></p>
                  ) : (
                    <>
                      <div className="util-row">
                        <input type="text" value={inputs[ch.id] || ''} placeholder="DW{...}" aria-label="flag"
                          onChange={(e) => setInputs({ ...inputs, [ch.id]: e.target.value })}
                          onKeyDown={(e) => e.key === 'Enter' && submit(ch)} />
                        <button type="button" className="btn btn-primary" onClick={() => submit(ch)}>{L('জমা দাও', 'Submit')}</button>
                      </div>
                      <button type="button" className="ctf-hint-btn" onClick={() => setHints({ ...hints, [ch.id]: !hints[ch.id] })}>
                        💡 {L('হিন্ট', 'Hint')}
                      </button>
                      {hints[ch.id] && <p className="ctf-hint">{L(ch.hint[0], ch.hint[1])}</p>}
                      {msg[ch.id] && <p className={msg[ch.id][0] === 'ok' ? 'ctf-ok' : 'util-error'}>{msg[ch.id][1]}</p>}
                    </>
                  )}
                </article>
              )
            })}
          </div>
        </section>
      ) : (
        <section className="section learn-section">
          <div className="ctf-scorebar">
            <strong>{L('কুইজ স্কোর', 'Quiz score')}: {quizScore} / {QUIZ.length * 10} • {quizDone}/{QUIZ.length} {L('উত্তর দিয়েছো', 'answered')}</strong>
            <div className="strength-bar"><span style={{ width: `${Math.round(quizScore / (QUIZ.length * 10) * 100)}%` }} /></div>
            <p>{rankFor(Math.round(quizScore / (QUIZ.length * 10) * 100), L)}</p>
            {quizDone === QUIZ.length && (
              <button type="button" className="btn btn-primary" onClick={() => downloadScoreImage({ L, title: L('🧠 কুইজ স্কোর', '🧠 Quiz Score'), score: quizScore, total: QUIZ.length * 10, pct: Math.round(quizScore / (QUIZ.length * 10) * 100) })}>
                📸 {L('স্কোরের ছবি ডাউনলোড করে শেয়ার করো', 'Download score image & share')}
              </button>
            )}
            {quizDone > 0 && (
              <button type="button" className="btn btn-ghost" onClick={() => setAnswers({})}>↺ {L('আবার খেলো', 'Play again')}</button>
            )}
          </div>
          <div className="tools-grid">
            {QUIZ.map((q, i) => {
              const picked = answers[i]
              return (
                <article key={i} className="tool-card util-card quiz-card">
                  <h3>{i + 1}. {L(q[0][0], q[0][1])}</h3>
                  <div className="quiz-opts">
                    {[1, 2, 3, 4].map((oi) => {
                      const idx = oi - 1
                      const state = picked === undefined ? '' : idx === q[5] ? ' correct' : picked === idx ? ' wrong' : ''
                      return (
                        <button key={oi} type="button" className={`quiz-opt${state}`} disabled={picked !== undefined}
                          onClick={() => setAnswers({ ...answers, [i]: idx })}>
                          {['ক', 'খ', 'গ', 'ঘ'][idx] === undefined ? '' : lang === 'en' ? ['A', 'B', 'C', 'D'][idx] : ['ক', 'খ', 'গ', 'ঘ'][idx]}. {L(q[oi][0], q[oi][1])}
                          {state === ' correct' ? ' ✅' : state === ' wrong' ? ' ❌' : ''}
                        </button>
                      )
                    })}
                  </div>
                  {picked !== undefined && (
                    <p className={picked === q[5] ? 'ctf-ok' : 'util-error'}>
                      {picked === q[5] ? L('🎉 সঠিক! +১০ পয়েন্ট', '🎉 Correct! +10 points') : L('❌ ভুল — সঠিক উত্তর সবুজে দেখানো হয়েছে', '❌ Wrong — correct answer is marked green')}
                    </p>
                  )}
                </article>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
