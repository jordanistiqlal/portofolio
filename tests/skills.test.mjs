import test from 'node:test'
import assert from 'node:assert/strict'
import { activeTech, categoryIcon, findTech, isFilterable, nextTechQuery, normalizeGroups } from '../src/utils/skills.js'

test('categoryIcon: kata kunci, urutan, dan fallback', () => {
  assert.equal(categoryIcon('Backend'), 'server')
  assert.equal(categoryIcon('Frontend'), 'layout-template')
  assert.equal(categoryIcon('Mobile'), 'smartphone')
  assert.equal(categoryIcon('AI / Machine Learning'), 'brain-circuit')
  assert.equal(categoryIcon('DevOps & Infra'), 'container')
  assert.equal(categoryIcon('Methods & Algorithms'), 'cpu')
  // enum asli dari API
  for (const [k, v] of Object.entries({ backend: 'server', frontend: 'layout-template', mobile: 'smartphone', ai_ml: 'brain-circuit', devops: 'container', method: 'cpu' })) assert.equal(categoryIcon(k), v, k)
  assert.equal(categoryIcon('Sesuatu Baru'), 'layers')
  assert.equal(categoryIcon(null), 'layers')
})

test('normalizeGroups: buang item rusak dan kategori kosong', () => {
  const g = normalizeGroups([
    { category: 'Backend', technologies: [{ name: 'Laravel', slug: 'laravel', project_count: 12 }, { name: '', slug: 'x' }, { name: 'NoSlug' }, null] },
    { category: 'Kosong', technologies: [] },
    { category: 'Tanpa daftar' },
    { category: 'UI', technologies: [{ name: 'Vue', slug: 'vue', project_count: 'abc' }] },
  ])
  assert.deepEqual(g.map((x) => x.category), ['Backend', 'UI'])
  assert.deepEqual(g[0].technologies, [{ name: 'Laravel', slug: 'laravel', icon: null, count: 12 }])
  assert.equal(g[1].technologies[0].count, null)
  assert.deepEqual(normalizeGroups(null), [])
  assert.deepEqual(normalizeGroups({}), [])
})

test('isFilterable: 0 proyek tidak bisa difilter, tidak diketahui boleh', () => {
  assert.equal(isFilterable({ count: 0 }), false)
  assert.equal(isFilterable({ count: 3 }), true)
  assert.equal(isFilterable({ count: null }), true)
})

test('nextTechQuery: set, ganti, hapus, pertahankan query lain, reset page', () => {
  assert.deepEqual(nextTechQuery({}, 'laravel'), { tech: 'laravel' })
  assert.deepEqual(nextTechQuery({ tech: 'laravel' }, 'vue'), { tech: 'vue' })
  assert.deepEqual(nextTechQuery({ tech: 'vue', q: 'erp', page: '3' }, 'vue'), { q: 'erp' })
  assert.deepEqual(nextTechQuery({ q: 'erp', page: '2' }, 'vue'), { q: 'erp', tech: 'vue' })
  const orig = { tech: 'a' }
  nextTechQuery(orig, 'b')
  assert.deepEqual(orig, { tech: 'a' })
})

test('activeTech & findTech', () => {
  assert.equal(activeTech({ tech: 'vue' }), 'vue')
  assert.equal(activeTech({ tech: ['a', 'b'] }), '')
  assert.equal(activeTech({}), '')
  const groups = normalizeGroups([{ category: 'A', technologies: [{ name: 'Vue', slug: 'vue' }] }])
  assert.equal(findTech(groups, 'vue').name, 'Vue')
  assert.equal(findTech(groups, 'nope'), null)
})
