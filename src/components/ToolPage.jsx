import { useState } from 'react'
import { BookIcon, CheckIcon, PlayIcon, ShieldIcon } from './icons.jsx'
import { TOOLS as LEARN_TOOLS } from '../data/learning.js'
import { ARTICLES } from '../data/blog.js'
import { CHANNEL, watchUrl } from '../data/videos.js'
import { useLang } from '../i18n.jsx'
import { CMD_DESC_EN, TOOL_DESC_EN, BLOG_EN } from '../data/en.js'
import { TOOL_PAGES, slugOf, toolFaq, toolNameBySlug } from '../data/toolPages.js'
import AdSenseAd from './Ads.jsx'

function CopyButton({ text }) {
  const { L } = useLang()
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
      {copied ? (<><CheckIcon /> {L('কপি হয়েছে', 'Copied')}</>) : L('কপি', 'Copy')}
    </button>
  )
}

export default function ToolPage({ slug, onNavigate }) {
  const { L, lang, lp } = useLang()
  const name = toolNameBySlug(slug)
  const tool = LEARN_TOOLS.find((t) => t.name === name)
  if (!tool) return null
  const page = TOOL_PAGES[tool.name]
  const desc = lang === 'en' ? (TOOL_DESC_EN[tool.name] || tool.desc) : tool.desc
  const related = page.related
    .map((s) => LEARN_TOOLS.find((t) => slugOf(t.name) === s))
    .filter(Boolean)
  const article = ARTICLES.find((a) => a.slug === page.blog)
  const articleTitle = article ? (lang === 'en' && BLOG_EN[article.slug] ? BLOG_EN[article.slug].title : article.title) : null
  const go = (p) => (e) => { e.preventDefault(); onNavigate(p) }

  return (
    <div className="learn-page">
      <header className="learn-hero">
        <span className="badge">{tool.tag.toUpperCase()} • {L('বাংলা গাইড', 'BEGINNER GUIDE')}</span>
        <h1 className="blog-title">
          {lang === 'en'
            ? `What is ${tool.name}? Commands & Beginner Guide`
            : `${tool.name} কী? কীভাবে ব্যবহার করবে — Bangla Guide`}
        </h1>
        <p className="learn-sub">{desc}</p>
        {tool.img && (
          <img className="tool-page-img" src={tool.img} alt={`${tool.name} logo — ${tool.tag}`} width="420" height="210" />
        )}
      </header>

      <section className="section learn-section blog-article">
        <h2>{L(`${tool.name} কী?`, `What is ${tool.name}?`)}</h2>
        <p>{page.intro[lang]}</p>
        <p>{desc}</p>

        <h2>{L(`${tool.name} দিয়ে কী কী করা যায়?`, `What can ${tool.name} do?`)}</h2>
        <ul className="tool-can-list">
          {page.can[lang].map((c) => <li key={c}>{c}</li>)}
        </ul>

        <h2>{L(`${tool.name} ইনস্টল করো (Kali Linux)`, `Install ${tool.name} (Kali Linux)`)}</h2>
        <div className="install-line">
          <span>{L('ইনস্টল:', 'Install:')}</span>
          <code>{tool.install}</code>
          <CopyButton text={tool.install} />
        </div>
        <p>{L('Kali Linux-এ বেশিরভাগ টুল আগে থেকেই ইনস্টল থাকে। না থাকলে আগে sudo apt update চালিয়ে তারপর উপরের কমান্ডটি দাও।', 'Most tools come pre-installed on Kali Linux. If not, run sudo apt update first, then the command above.')}</p>

        <h2>{L(`${tool.name} কমান্ড — উদাহরণসহ`, `${tool.name} Commands — With Examples`)}</h2>
        <div className="table-wrap">
          <table className="cmd-table">
            <thead>
              <tr>
                <th>{L('কমান্ড', 'Command')}</th>
                <th>{L('কী করে', 'What it does')}</th>
                <th aria-label={L('কপি', 'Copy')} />
              </tr>
            </thead>
            <tbody>
              {tool.commands.map((c) => (
                <tr key={c.cmd}>
                  <td><code>{c.cmd}</code></td>
                  <td>{lang === 'en' ? (CMD_DESC_EN[c.cmd] || c.desc) : c.desc}</td>
                  <td className="copy-cell"><CopyButton text={c.cmd} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="warning" style={{ marginTop: 36 }}>
          <span className="warning-icon"><ShieldIcon /></span>
          <div>
            <strong>{L('মনে রাখবে — শুধু নিজের ল্যাবে', 'Remember — Your Own Lab Only')}</strong>
            <p>{L(`${tool.name} শেখার জন্য — নিজের কম্পিউটার, নিজের VM, নিজের টেস্ট সাইট (localhost) বা নিজের নেটওয়ার্ক ছাড়া আর কোথাও ব্যবহার করবে না। অনুমতি ছাড়া অন্যের সিস্টেম, অ্যাকাউন্ট বা নেটওয়ার্কে চালানো আইনত দণ্ডনীয়।`, `${tool.name} is for learning — use it only on your own computer, VM, test site (localhost) or network. Running it on others’ systems, accounts or networks without permission is punishable by law.`)}</p>
          </div>
        </div>

        <h2>{L('সাধারণ প্রশ্ন (FAQ)', 'Frequently Asked Questions')}</h2>
        <div className="faq-list" style={{ margin: 0 }}>
          {toolFaq(tool, lang).map(([q, a]) => (
            <details key={q} className="faq-item">
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>

        <div className="blog-cta">
          {page.videoId ? (
            <a className="btn btn-primary" href={watchUrl(page.videoId)} target="_blank" rel="noopener noreferrer">
              <PlayIcon /> {L('সম্পর্কিত ভিডিও দেখো', 'Watch Related Video')}
            </a>
          ) : (
            <a className="btn btn-primary" href={CHANNEL.url} target="_blank" rel="noopener noreferrer">
              <PlayIcon /> {L('চ্যানেলে ভিডিও দেখো', 'Watch on the Channel')}
            </a>
          )}
          {article && (
            <a className="btn btn-ghost" href={lp(`/blog/${article.slug}`)} onClick={go(`/blog/${article.slug}`)}>
              <BookIcon /> {articleTitle}
            </a>
          )}
          <a className="btn btn-ghost" href={lp('/learn')} onClick={go('/learn')}>
            {L('← সব টুল ও কমান্ড (Learning)', '← All Tools & Commands (Learning)')}
          </a>
        </div>

        <AdSenseAd placement="learn-tool" />

        <h2>{L('সম্পর্কিত টুল — আরও শেখো', 'Related Tools — Keep Learning')}</h2>
        <div className="blog-grid">
          {related.map((t) => (
            <article key={t.name} className="blog-card">
              <span className="tool-tag">{t.tag}</span>
              <h3>{lang === 'en' ? `What is ${t.name}?` : `${t.name} কী?`}</h3>
              <p>{lang === 'en' ? (TOOL_DESC_EN[t.name] || t.desc) : t.desc}</p>
              <a href={lp(`/learn/${slugOf(t.name)}`)} onClick={go(`/learn/${slugOf(t.name)}`)}>
                {L('বিস্তারিত পড়ো →', 'Read guide →')}
              </a>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
