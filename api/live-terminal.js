// Public Live Demo terminal — REAL InstaBox machine, strict allowlist.
// API key lives ONLY in Vercel server env (INSTABOX_API_KEY), never client.
import crypto from 'node:crypto'

const ALLOWED = 'help, whoami, hostname, uname -a, date, pwd, ls, echo <text>, cat demo/<file>, id, uptime, df -h, free -h, ps aux, env, history, clear, nmap --version, python3 --version, node --version, git --version, curl --version, base64 <text>, base64 -d <text>, md5sum <text>, sha256sum <text>'
const reject = () => ({ error: `⛔ এই কমান্ডটা পাবলিক লাইভ ডেমোতে চলবে না। শুধু এই নিরাপদ কমান্ডগুলো চলবে: ${ALLOWED}` })
const sq = (s) => `'${s.replace(/'/g, `'\\''`)}'`

export function validateCommand(raw) {
  if (typeof raw !== 'string') return reject()
  const cmd = raw.trim().replace(/\s+/g, ' ')
  if (!cmd || cmd.length > 200) return reject()
  if (/[;|&$`><\\\n\r]/.test(cmd)) return reject()
  const [head, ...rest] = cmd.split(' ')
  const arg = rest.join(' ')
  const noArg = (shell) => (rest.length ? reject() : { shell })
  switch (head) {
    case 'help': return rest.length ? reject() : { local: `🟢 আসল মেশিনে চলছে — নিরাপদ কমান্ড:\n${ALLOWED.split(', ').join('\n')}` }
    case 'clear': return rest.length ? reject() : { local: '', clear: true }
    case 'history': return rest.length ? reject() : { local: '1  whoami\n2  uname -a\n3  ls\n4  nmap --version\n(ডেমো হিস্ট্রি — নিজের কমান্ড উপরে টাইপ করো)' }
    case 'whoami': case 'hostname': case 'date': case 'pwd': case 'id': case 'uptime':
      return noArg(head)
    case 'uname': return (!rest.length || arg === '-a' || arg === '-s' || arg === '-r' || arg === '-m') ? { shell: `uname ${arg}`.trim() } : reject()
    case 'df': return arg === '-h' ? { shell: 'df -h' } : reject()
    case 'free': return arg === '-h' ? { shell: 'free -h' } : reject()
    case 'ps': return arg === 'aux' ? { shell: 'ps aux | head -30' } : reject()
    case 'env': return rest.length ? reject() : { shell: "env | grep -viE 'key|token|secret|password|auth' | sort" }
    case 'ls': {
      if (!rest.length) return { shell: 'ls -la /data/home' }
      if (arg === '-la' || arg === '-l' || arg === '-a') return { shell: `ls ${arg} /data/home` }
      const p = arg.replace(/^-la |^-l |^-a /, '')
      if (!/^[A-Za-z0-9._/-]+$/.test(p) || p.includes('..') || p.startsWith('/')) return reject()
      return { shell: `ls -la ${sq('/data/home/' + p)}` }
    }
    case 'cat': {
      if (!/^demo\/[A-Za-z0-9._-]+$/.test(arg) || arg.includes('..')) return reject()
      return { shell: `cat ${sq('/data/home/' + arg)}` }
    }
    case 'echo': return arg && /^[A-Za-z0-9 .,!?@#%+:=\-_/()'"\u0980-\u09FF]+$/.test(arg) ? { shell: `echo ${sq(arg)}` } : reject()
    case 'nmap': case 'python3': case 'node': case 'git': case 'curl':
      return (arg === '--version' || arg === '--help' || arg === '-V') ? { shell: `${head} ${arg} 2>&1 | head -20` } : reject()
    case 'base64': {
      if (rest[0] === '-d') { const t = rest.slice(1).join(' '); return /^[A-Za-z0-9+/=]+$/.test(t) ? { local: Buffer.from(t, 'base64').toString('utf8').slice(0, 2000) } : reject() }
      return arg ? { local: Buffer.from(arg, 'utf8').toString('base64') } : reject()
    }
    case 'md5sum': return arg ? { local: `${crypto.createHash('md5').update(arg).digest('hex')}  -` } : reject()
    case 'sha256sum': return arg ? { local: `${crypto.createHash('sha256').update(arg).digest('hex')}  -` } : reject()
    default: return reject()
  }
}

const hits = new Map()
function rateLimited(ip) {
  const now = Date.now(); const arr = (hits.get(ip) || []).filter((t) => now - t < 60000)
  arr.push(now); hits.set(ip, arr); return arr.length > 30
}

export default async function handler(req, res) {
  const origin = req.headers.origin
  if (origin) { try { if (new URL(origin).host !== req.headers.host) return res.status(403).json({ error: 'Cross-origin not allowed' }) } catch { return res.status(403).json({ error: 'Bad origin' }) } }
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' })
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown'
  if (rateLimited(ip)) return res.status(429).json({ error: '⏳ একটু ধীরে — মিনিটে সর্বোচ্চ ৩০টা কমান্ড। এক মিনিট পর আবার চেষ্টা করো।' })
  let body = req.body
  if (typeof body === 'string') { try { body = JSON.parse(body) } catch { body = {} } }
  const v = validateCommand(body?.cmd)
  if (v.error) return res.status(400).json(v)
  if (v.local !== undefined) return res.status(200).json({ output: v.local, clear: !!v.clear, live: true })
  const key = process.env.INSTABOX_API_KEY, mid = process.env.INSTABOX_MACHINE_ID
  if (!key || !mid) return res.status(503).json({ error: '⚙️ লাইভ মেশিন এখনো সেটআপ হয়নি — সাইট মালিককে Vercel-এ INSTABOX_API_KEY ও INSTABOX_MACHINE_ID env বসাতে হবে। ততক্ষণ সিমুলেটর মোড ব্যবহার করো।', setup: true })
  try {
    const r = await fetch(`https://api.instabox.sh/v1/machines/${encodeURIComponent(mid)}/exec`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-API-Key': key },
      body: JSON.stringify({ cmd: v.shell }), signal: AbortSignal.timeout(10000),
    })
    const data = await r.json().catch(() => ({}))
    if (!r.ok) return res.status(502).json({ error: `মেশিনে কমান্ড চলেনি (${r.status}) — মেশিন ঘুমিয়ে থাকলে একটু পর আবার চেষ্টা করো।` })
    const out = [data.stdout || '', data.stderr || ''].filter(Boolean).join('\n').slice(0, 6000)
    return res.status(200).json({ output: out || '(কোনো আউটপুট নেই)', live: true })
  } catch { return res.status(504).json({ error: '⏱️ মেশিন সাড়া দেয়নি (10s timeout) — আবার চেষ্টা করো।' }) }
}
