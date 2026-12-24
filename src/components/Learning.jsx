import { useState } from 'react'
import { BookIcon, CheckIcon, PlayIcon, ShieldIcon, TerminalIcon } from './icons.jsx'
import { COMMAND_GROUPS, KALI_CLASS_VIDEO, LEARNING_PATH, TOOLS } from '../data/learning.js'

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }
  return (
    <button type="button" className={`copy-btn${copied ? ' copied' : ''}`} onClick={copy}>
      {copied ? (
        <>
          <CheckIcon /> কপি হয়েছে
        </>
      ) : (
        'কপি'
      )}
    </button>
  )
}

function CommandRow({ cmd, desc }) {
  return (
    <tr>
      <td>
        <code>{cmd}</code>
      </td>
      <td>{desc}</td>
      <td className="copy-cell">
        <CopyButton text={cmd} />
      </td>
    </tr>
  )
}

export default function Learning() {
  return (
    <div className="learn-page">
      <header className="learn-hero">
        <span className="badge">BEGINNER FRIENDLY • বাংলায়</span>
        <h1>Cyber Security Learning</h1>
        <p className="learn-sub">
          একদম শুরু থেকে সাইবার সিকিউরিটি শেখো — Kali Linux-এর বেসিক কমান্ড থেকে গুরুত্বপূর্ণ
          টুলগুলোর ব্যবহার পর্যন্ত। প্রতিটা কমান্ড কপি করে নিজের ল্যাবে প্র্যাকটিস করতে পারবে।
        </p>
        <div className="btn-row">
          <a className="btn btn-primary" href="#commands">
            <TerminalIcon /> কমান্ড শেখো
          </a>
          <a className="btn btn-ghost" href="#tools">
            <ShieldIcon /> টুলগুলো দেখো
          </a>
        </div>
      </header>

      <section className="section learn-section">
        <div className="section-head">
          <span className="kicker">ROADMAP</span>
          <h2>শেখার ধাপ — কোথা থেকে শুরু করবে?</h2>
          <p>একটার পর একটা ধাপ পার করো, তাড়াহুড়ো কোরো না।</p>
        </div>
        <div className="path-grid">
          {LEARNING_PATH.map((s) => (
            <article key={s.step} className="path-card">
              <span className="path-num">{s.step}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section learn-section" id="commands">
        <div className="section-head">
          <span className="kicker">KALI LINUX BASICS</span>
          <h2>বেসিক কমান্ড গাইড</h2>
          <p>
            Kali Linux-এর সবচেয়ে দরকারি কমান্ডগুলো — কী করে, বাংলায় বুঝিয়ে দেওয়া। ভিডিওতে
            দেখতে চাইলে Class 01 দেখো।
          </p>
        </div>
        <div className="center" style={{ marginTop: 0, marginBottom: 36 }}>
          <a
            className="btn btn-ghost"
            href={`https://www.youtube.com/watch?v=${KALI_CLASS_VIDEO.id}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <PlayIcon /> {KALI_CLASS_VIDEO.title}
          </a>
        </div>
        {COMMAND_GROUPS.map((g) => (
          <div key={g.id} className="cmd-group">
            <h3>
              <span className="cmd-group-icon">
                <TerminalIcon />
              </span>
              {g.title}
            </h3>
            <div className="table-wrap">
              <table className="cmd-table">
                <thead>
                  <tr>
                    <th>কমান্ড</th>
                    <th>কী করে</th>
                    <th aria-label="কপি" />
                  </tr>
                </thead>
                <tbody>
                  {g.commands.map((c) => (
                    <CommandRow key={c.cmd} cmd={c.cmd} desc={c.desc} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </section>

      <section className="section learn-section" id="tools">
        <div className="section-head">
          <span className="kicker">IMPORTANT TOOLS</span>
          <h2>গুরুত্বপূর্ণ টুল ও তাদের কমান্ড</h2>
          <p>বিগিনার হিসেবে এই টুলগুলো দিয়েই শুরু করো — প্রতিটার কাজ আর বেসিক কমান্ড দেওয়া আছে।</p>
        </div>
        <div className="tools-grid">
          {TOOLS.map((t) => (
            <article key={t.name} className="tool-card">
              {t.img && (
                <img
                  className="tool-img"
                  src={t.img}
                  alt={`${t.name} logo`}
                  loading="lazy"
                />
              )}
              <div className="tool-head">
                <div>
                  <h3>{t.name}</h3>
                  <span className="tool-tag">{t.tag}</span>
                </div>
                <span className="icon-chip tool-icon">
                  <ShieldIcon />
                </span>
              </div>
              <p>{t.desc}</p>
              <div className="install-line">
                <span>ইনস্টল:</span>
                <code>{t.install}</code>
                <CopyButton text={t.install} />
              </div>
              <ul className="tool-cmds">
                {t.commands.map((c) => (
                  <li key={c.cmd}>
                    <div className="tool-cmd-row">
                      <code>{c.cmd}</code>
                      <CopyButton text={c.cmd} />
                    </div>
                    <span>{c.desc}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="section learn-section">
        <div className="warning">
          <span className="warning-icon">
            <ShieldIcon />
          </span>
          <div>
            <strong>মনে রাখবে — শুধু নিজের ল্যাবে</strong>
            <p>
              এখানকার প্রতিটা কমান্ড আর টুল শেখার জন্য — নিজের কম্পিউটার, নিজের VM, নিজের টেস্ট
              সাইট (localhost) ছাড়া আর কোথাও ব্যবহার করবে না। অন্যের অনুমতি ছাড়া কারো সিস্টেম,
              অ্যাকাউন্ট বা নেটওয়ার্কে এগুলো চালানো আইনত দণ্ডনীয়। শেখো, নিজেকে সুরক্ষিত রাখো।
            </p>
          </div>
        </div>
        <div className="center" style={{ marginTop: 40 }}>
          <a className="btn btn-primary" href="/">
            <BookIcon /> হোমে ফিরে ভিডিও দেখো
          </a>
        </div>
      </section>
    </div>
  )
}
