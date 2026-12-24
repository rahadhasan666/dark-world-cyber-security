import { createContext, useContext } from 'react'

export const LangContext = createContext('bn')

// useLang() -> { lang, L, lp }
// L(bangla, english) picks text for the active language.
// lp('/learn') prefixes internal paths with /en on English pages.
export function useLang() {
  const lang = useContext(LangContext)
  const L = (bn, en) => (lang === 'en' ? en : bn)
  const lp = (path) => {
    if (lang !== 'en') return path
    if (path === '/') return '/en'
    return path.startsWith('/en') ? path : `/en${path}`
  }
  return { lang, L, lp }
}

export function langFromPath(pathname) {
  return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'bn'
}

export function stripLang(pathname) {
  if (pathname === '/en') return '/'
  if (pathname.startsWith('/en/')) return pathname.slice(3)
  return pathname
}
