import test from 'node:test'
import assert from 'node:assert/strict'
import { availableTypes, filterEntries, hasDetails, showStepper, stepperPositions, subline } from '../src/utils/journey.js'

const e = (o) => ({ type: 'work', positions: [], highlights: [], related_projects: [], ...o })

test('availableTypes: urutan tetap, hanya yang ada', () => {
  assert.deepEqual(availableTypes([e({ type: 'others' }), e({ type: 'work' })]), ['work', 'others'])
  assert.deepEqual(availableTypes([]), [])
  assert.deepEqual(availableTypes(null), [])
})

test('filterEntries', () => {
  const data = [e({ id: 1 }), e({ id: 2, type: 'education' })]
  assert.equal(filterEntries(data, 'all').length, 2)
  assert.deepEqual(filterEntries(data, 'education').map((x) => x.id), [2])
  assert.deepEqual(filterEntries(data, 'others'), [])
})

test('stepperPositions: kronologis, buang posisi kosong', () => {
  const entry = e({ positions: [
    { title: 'Lead', start_date: '2023-06-01', end_date: null },
    { title: null, start_date: null, end_date: null },
    { title: 'Dev', start_date: '2022-05-01', end_date: '2023-05-31' },
  ] })
  assert.deepEqual(stepperPositions(entry).map((p) => p.title), ['Dev', 'Lead'])
  assert.deepEqual(stepperPositions(null), [])
})

test('showStepper: pendidikan butuh >1 posisi, kerja cukup 1', () => {
  const pos = (n) => Array.from({ length: n }, (_, i) => ({ title: 'T' + i, start_date: `202${i}-01-01` }))
  assert.equal(showStepper(e({ positions: pos(1) })), true)
  assert.equal(showStepper(e({ positions: [] })), false)
  assert.equal(showStepper(e({ type: 'education', positions: pos(1) })), false)
  assert.equal(showStepper(e({ type: 'education', positions: pos(2) })), true)
})

test('hasDetails & subline', () => {
  assert.equal(hasDetails(e({})), false)
  assert.equal(hasDetails(e({ summary: 'x' })), true)
  assert.equal(hasDetails(e({ highlights: ['a'] })), true)
  assert.equal(hasDetails(e({ related_projects: [{ slug: 's', title: 't' }] })), true)
  assert.equal(subline(e({ type: 'education', degree_or_major: 'Informatika', location: 'Surabaya' })), 'Informatika · Surabaya')
  assert.equal(subline(e({ type: 'work', degree_or_major: 'abaikan', location: 'Malang' })), 'Malang')
  assert.equal(subline(e({ type: 'education', degree_or_major: null, location: null })), '')
})

import { filterByTypes, sortTimeline } from '../src/utils/journey.js'

test('sortTimeline: berjalan dulu, lalu tanggal selesai terbaru', () => {
  const data = [
    { id: 'a', start_date: '2021-01-01', end_date: '2022-12-31' },
    { id: 'b', start_date: '2023-01-01', end_date: null },
    { id: 'c', start_date: '2022-05-01', end_date: '2023-08-01' },
  ]
  assert.deepEqual(sortTimeline(data).map((x) => x.id), ['b', 'c', 'a'])
  assert.deepEqual(sortTimeline(null), [])
})

test('filterByTypes: hanya jenis yang dicentang', () => {
  const data = [{ id: 1, type: 'work' }, { id: 2, type: 'education' }, { id: 3, type: 'others' }]
  assert.deepEqual(filterByTypes(data, ['work', 'others']).map((x) => x.id), [1, 3])
  assert.deepEqual(filterByTypes(data, []), [])
})

import { categoriesOf, filterByCategories } from '../src/utils/journey.js'

test('categoriesOf: unik, urut sort_order, tanpa kategori = others', () => {
  const k = (slug, sort_order) => ({ slug, label: slug.toUpperCase(), color: '#111111', sort_order })
  const data = [{ category: k('others', 3) }, { category: k('education', 2) }, { category: k('software-developer', 1) }, { category: k('education', 2) }, {}]
  assert.deepEqual(categoriesOf(data, 'Lainnya').map((c) => c.slug), ['software-developer', 'education', 'others'])
  assert.equal(categoriesOf([{}], 'Lainnya')[0].label, 'Lainnya')
  assert.deepEqual(categoriesOf(null), [])
})

test('filterByCategories: entri tanpa kategori dihitung others', () => {
  const data = [{ id: 1, category: { slug: 'education' } }, { id: 2 }, { id: 3, category: { slug: 'software-developer' } }]
  assert.deepEqual(filterByCategories(data, ['others']).map((x) => x.id), [2])
  assert.deepEqual(filterByCategories(data, ['education', 'software-developer']).map((x) => x.id), [1, 3])
})

import { groupCategories, isDefaultOff } from '../src/utils/journey.js'
const cat = (slug, default_on) => ({ slug, label: slug, ...(default_on === undefined ? {} : { default_on }) })

test('isDefaultOff: default_on false = nonaktif; API lama tanpa field -> hanya others', () => {
  assert.equal(isDefaultOff(cat('teaching', false)), true)
  assert.equal(isDefaultOff(cat('education', true)), false)
  assert.equal(isDefaultOff(cat('others')), true)
  assert.equal(isDefaultOff(cat('education')), false)
  assert.equal(isDefaultOff(cat('others', true)), false)
})

test('groupCategories: nonaktif selain others -> dikelompokkan di bawah Lainnya', () => {
  const g = groupCategories([cat('sd', true), cat('edu', true), cat('teaching', false), cat('others', false)])
  assert.deepEqual(g.main.map((c) => c.slug), ['sd', 'edu'])
  assert.deepEqual(g.extra.map((c) => c.slug), ['teaching', 'others'])
  assert.equal(g.grouped, true)
  assert.deepEqual(g.defaults, ['sd', 'edu'])
})

test('groupCategories: hanya others nonaktif -> checkbox biasa, tanpa grup', () => {
  const g = groupCategories([cat('sd', true), cat('others', false)])
  assert.deepEqual(g.main.map((c) => c.slug), ['sd', 'others'])
  assert.deepEqual(g.extra, [])
  assert.equal(g.grouped, false)
  assert.deepEqual(g.defaults, ['sd'])
})

test('groupCategories: semua nonaktif -> semuanya tampil (jangan kosongkan section)', () => {
  const g = groupCategories([cat('teaching', false), cat('others', false)])
  assert.equal(g.main.length, 2)
  assert.equal(g.grouped, false)
  assert.deepEqual(g.defaults, ['teaching', 'others'])
  assert.deepEqual(groupCategories(null).main, [])
})
