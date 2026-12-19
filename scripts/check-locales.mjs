// Memastikan en.json dan id.json punya kunci yang sama dan tidak ada nilai kosong.
import { readFileSync } from 'node:fs'

const load = (f) => JSON.parse(readFileSync(new URL(`../src/locales/${f}.json`, import.meta.url), 'utf8'))
const flat = (o, p = '') =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? flat(v, `${p}${k}.`) : [[`${p}${k}`, v]]))

const en = new Map(flat(load('en')))
const id = new Map(flat(load('id')))
const problems = []
for (const k of en.keys()) if (!id.has(k)) problems.push(`id kehilangan kunci: ${k}`)
for (const k of id.keys()) if (!en.has(k)) problems.push(`en kehilangan kunci: ${k}`)
for (const [name, m] of [['en', en], ['id', id]])
  for (const [k, v] of m) if (typeof v !== 'string' || !v.trim()) problems.push(`${name}.${k} kosong`)

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log(`Locale OK: ${en.size} kunci, en dan id sama.`)
