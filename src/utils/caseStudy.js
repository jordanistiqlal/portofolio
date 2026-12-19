// Logika murni halaman case study: bagian mana yang tampil, metrik, galeri, tautan, dan sanitasi HTML dari API.
import { safeHttpUrl } from './url.js'

const ALLOWED = new Set(['P', 'BR', 'STRONG', 'EM', 'U', 'UL', 'OL', 'LI', 'A', 'BLOCKQUOTE', 'H2', 'H3', 'H4', 'CODE', 'PRE'])
const RENAME = { B: 'STRONG', I: 'EM', DIV: 'P', H1: 'H2', H5: 'H4', H6: 'H4' }
const DROP = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'NOSCRIPT', 'TEMPLATE', 'SVG', 'MATH', 'FORM', 'TEXTAREA', 'SELECT', 'BUTTON', 'HEAD', 'TITLE', 'LINK', 'META'])

const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

function copyAllowed(src, dst, doc) {
  for (const n of src.childNodes) {
    if (n.nodeType === 3) { dst.appendChild(doc.createTextNode(n.nodeValue)); continue }
    if (n.nodeType !== 1 || DROP.has(n.tagName)) continue
    const tag = RENAME[n.tagName] || n.tagName
    if (!ALLOWED.has(tag)) { copyAllowed(n, dst, doc); continue }
    const el = doc.createElement(tag)
    if (tag === 'A') {
      const href = safeHttpUrl(n.getAttribute('href')) || (/^mailto:[^\s]+$/i.test(n.getAttribute('href') || '') ? n.getAttribute('href') : null)
      if (!href) { copyAllowed(n, dst, doc); continue }
      el.setAttribute('href', href)
      el.setAttribute('rel', 'noopener noreferrer')
      el.setAttribute('target', '_blank')
    }
    copyAllowed(n, el, doc)
    dst.appendChild(el)
  }
}

// HTML dari API = data tak tepercaya (server sudah membersihkannya, ini lapis kedua). Allowlist tag, tanpa atribut selain href.
// Tanpa DOM (mis. dijalankan di Node) semuanya di-escape menjadi teks.
export function sanitizeHtml(html) {
  const src = typeof html === 'string' ? html.trim() : ''
  if (!src) return ''
  if (typeof DOMParser === 'undefined') return escapeHtml(src)
  const doc = new DOMParser().parseFromString(`<body>${src}</body>`, 'text/html')
  const box = doc.createElement('div')
  copyAllowed(doc.body, box, doc)
  return box.innerHTML
}

// Teks polos dari HTML (untuk menentukan apakah sebuah bagian kosong).
export const textOf = (html) => (typeof html === 'string' ? html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ').trim() : '')

export function validMetrics(list) {
  return (Array.isArray(list) ? list : []).filter((m) => m && String(m.value ?? '').trim() && String(m.label ?? '').trim())
}

// Urutan bercerita; bagian kosong tidak ada sama sekali (tidak ada judul tanpa isi). `label` = kunci i18n di caseStudy.*
export function caseStudySections(p) {
  const out = []
  const html = (key, label, v) => { if (textOf(v)) out.push({ key, label, type: 'html', html: v }) }
  html('problem', 'problem', p?.problem)
  html('solution', 'solution', p?.solution)
  html('architecture', 'architecture', p?.flow_html)
  html('role', 'myRole', p?.role_points)
  const metrics = validMetrics(p?.metrics)
  if (metrics.length) out.push({ key: 'results', label: 'results', type: 'metrics', metrics })
  html('lessons', 'lessons', p?.lessons)
  return out
}

// Gambar tambahan (selain cover) dengan URL aman.
export function galleryItems(media) {
  return (Array.isArray(media) ? media : [])
    .filter((m) => m && m.type !== 'cover')
    .map((m) => ({ url: safeHttpUrl(m.url), caption: typeof m.caption === 'string' ? m.caption.trim() : '' }))
    .filter((m) => m.url)
}

// Tautan eksternal proyek yang aman, dengan urutan tetap.
export function projectLinks(links) {
  return ['demo', 'repo', 'paper'].map((key) => ({ key, href: safeHttpUrl(links?.[key]) })).filter((l) => l.href)
}
