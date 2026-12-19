import test from 'node:test'
import assert from 'node:assert/strict'
import {
  MAX_PAGES, appendUnique, apiParams, filterKey, hasActiveFilter, hasMore, parseProjectQuery, projectYears, splitTech, techOptions, toRouteQuery, withFilter,
} from '../src/utils/projects.js'

test('parseProjectQuery: bawaan, nilai valid, dan nilai sampah diabaikan', () => {
  assert.deepEqual(parseProjectQuery({}), { category: '', tech: '', q: '', sort: 'newest', page: 1 })
  assert.deepEqual(parseProjectQuery({ category: 'ai', tech: 'vue-js', q: ' erp ', sort: 'title', page: '3' }), { category: 'ai', tech: 'vue-js', q: 'erp', sort: 'title', page: 3 })
  const bad = parseProjectQuery({ category: 'hack', tech: '<script>', sort: 'random', page: '-4' })
  assert.deepEqual(bad, { category: '', tech: '', q: '', sort: 'newest', page: 1 })
  assert.equal(parseProjectQuery({ page: '999' }).page, MAX_PAGES)
  assert.equal(parseProjectQuery({ page: 'abc' }).page, 1)
  assert.equal(parseProjectQuery({ tech: ['a', 'b'] }).tech, 'a')
  assert.equal(parseProjectQuery({ q: 'x'.repeat(200) }).q.length, 80)
})

test('toRouteQuery: nilai bawaan tidak ditulis, kunci lain dipertahankan, round-trip', () => {
  assert.deepEqual(toRouteQuery({ category: '', tech: '', q: '', sort: 'newest', page: 1 }), {})
  assert.deepEqual(toRouteQuery({ category: 'ai', tech: 'vue-js', q: 'erp', sort: 'oldest', page: 2 }), { category: 'ai', tech: 'vue-js', q: 'erp', sort: 'oldest', page: '2' })
  assert.deepEqual(toRouteQuery({ category: '', tech: '', q: '', sort: 'newest', page: 1 }, { foo: 'bar', tech: 'old', page: '4' }), { foo: 'bar' })
  const s = { category: 'website', tech: 'laravel', q: 'abc', sort: 'title', page: 3 }
  assert.deepEqual(parseProjectQuery(toRouteQuery(s)), s)
})

test('withFilter mengembalikan ke halaman 1; hasActiveFilter; filterKey tidak peduli page', () => {
  const s = { category: '', tech: '', q: '', sort: 'newest', page: 4 }
  assert.equal(withFilter(s, { tech: 'x' }).page, 1)
  assert.equal(hasActiveFilter(s), false)
  assert.equal(hasActiveFilter({ ...s, q: 'a' }), true)
  assert.equal(hasActiveFilter({ ...s, sort: 'title' }), false)
  assert.equal(filterKey(s), filterKey({ ...s, page: 1 }))
  assert.notEqual(filterKey(s), filterKey({ ...s, sort: 'title' }))
})

test('apiParams: nilai kosong jadi undefined', () => {
  const p = apiParams({ category: '', tech: 'vue-js', q: '', sort: 'newest', page: 1 }, 2)
  assert.deepEqual(p, { category: undefined, tech: 'vue-js', q: undefined, sort: 'newest', page: 2, perPage: 9 })
})

test('appendUnique & hasMore', () => {
  const a = [{ slug: 'a' }, { slug: 'b' }]
  assert.deepEqual(appendUnique(a, [{ slug: 'b' }, { slug: 'c' }, null, {}]).map((p) => p.slug), ['a', 'b', 'c'])
  assert.equal(hasMore(9, 20), true)
  assert.equal(hasMore(20, 20), false)
  assert.equal(hasMore(5, undefined), false)
})

test('splitTech & projectYears', () => {
  const t = [{ name: 'A' }, { name: 'B' }, { name: 'C' }, { name: 'D' }, { name: '' }]
  assert.deepEqual(splitTech(t, 3).shown.map((x) => x.name), ['A', 'B', 'C'])
  assert.equal(splitTech(t, 3).rest, 1)
  assert.deepEqual(splitTech(null, 3), { shown: [], rest: 0 })
  assert.deepEqual(projectYears({ start: '2023-05-01', end: '2023-09-01' }), { start: 2023, end: 2023, single: true })
  assert.deepEqual(projectYears({ start: '2023-05-01', end: '2025-01-01' }), { start: 2023, end: 2025, single: false })
  assert.deepEqual(projectYears({ start: '2024', end: null }), { start: 2024, end: null, single: false })
  assert.equal(projectYears({ start: null }), null)
  assert.equal(projectYears(undefined), null)
})

test('techOptions: unik, urut, tanpa 0 proyek', () => {
  const groups = [
    { category: 'x', technologies: [{ name: 'Vue', slug: 'vue', count: 5 }, { name: 'Nginx', slug: 'nginx', count: 0 }] },
    { category: 'y', technologies: [{ name: 'Vue', slug: 'vue', count: 5 }, { name: 'Flask', slug: 'flask', count: null }] },
  ]
  assert.deepEqual(techOptions(groups), [{ slug: 'flask', name: 'Flask' }, { slug: 'vue', name: 'Vue' }])
  assert.deepEqual(techOptions(null), [])
})
