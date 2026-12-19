import test from 'node:test'
import assert from 'node:assert/strict'
import { caseStudySections, galleryItems, projectLinks, sanitizeHtml, textOf, validMetrics } from '../src/utils/caseStudy.js'

test('textOf: tag, spasi, entitas kosong', () => {
  assert.equal(textOf('<p> Halo <b>dunia</b></p>'), 'Halo dunia')
  assert.equal(textOf('<p>&nbsp;</p><br>'), '')
  assert.equal(textOf(null), '')
})

test('caseStudySections: urutan bercerita dan bagian kosong dibuang', () => {
  const full = { problem: '<p>a</p>', solution: '<p>b</p>', flow_html: '<p>c</p>', role_points: '<ul><li>d</li></ul>', lessons: '<p>f</p>', metrics: [{ value: '1', label: 'x' }] }
  assert.deepEqual(caseStudySections(full).map((s) => s.key), ['problem', 'solution', 'architecture', 'role', 'results', 'lessons'])
  assert.deepEqual(caseStudySections({ solution: '<p>b</p>', problem: '<p> </p>', lessons: null, metrics: [] }).map((s) => s.key), ['solution'])
  assert.deepEqual(caseStudySections({}), [])
  assert.deepEqual(caseStudySections(null), [])
  assert.equal(caseStudySections({ metrics: [{ value: '', label: 'x' }, { value: '2', label: ' ' }] }).length, 0)
})

test('validMetrics: butuh nilai dan keterangan', () => {
  assert.deepEqual(validMetrics([{ value: '40%', label: 'Cepat' }, { value: '', label: 'x' }, null, { value: 3, label: 'ok' }]), [{ value: '40%', label: 'Cepat' }, { value: 3, label: 'ok' }])
  assert.deepEqual(validMetrics(undefined), [])
})

test('galleryItems: cover dibuang, URL tak aman dibuang', () => {
  const out = galleryItems([{ type: 'cover', url: 'https://a/c.png' }, { type: 'gallery', url: 'https://a/1.png', caption: ' Satu ' }, { type: 'gallery', url: 'javascript:alert(1)' }, null])
  assert.deepEqual(out, [{ url: 'https://a/1.png', caption: 'Satu' }])
})

test('projectLinks: hanya http(s), urutan tetap', () => {
  assert.deepEqual(projectLinks({ repo: 'https://r', demo: 'http://d', paper: 'javascript:x' }).map((l) => l.key), ['demo', 'repo'])
  assert.deepEqual(projectLinks(null), [])
})

test('sanitizeHtml tanpa DOM: semuanya di-escape (aman)', () => {
  assert.equal(sanitizeHtml('<img src=x onerror=alert(1)>'), '&lt;img src=x onerror=alert(1)&gt;')
  assert.equal(sanitizeHtml(''), '')
  assert.equal(sanitizeHtml(undefined), '')
})
