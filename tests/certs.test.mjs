import test from 'node:test'
import assert from 'node:assert/strict'
import { fileKind, isExpired, languageScore, scoreInfo } from '../src/utils/certs.js'

test('fileKind: dari path, query diabaikan', () => {
  assert.equal(fileKind('https://x.test/a/cert.pdf'), 'pdf')
  assert.equal(fileKind('https://x.test/a/CERT.PDF?X-Amz-Signature=abc.png'), 'pdf')
  assert.equal(fileKind('https://x.test/a/foto.jpeg?sig=1'), 'image')
  assert.equal(fileKind('https://x.test/a/foto.webp'), 'image')
  assert.equal(fileKind('https://drive.google.com/file/d/abc/view?usp=sharing'), 'other')
  assert.equal(fileKind('bukan url'), 'other')
  assert.equal(fileKind(''), 'other')
})

test('scoreInfo: valid, persen dari API atau dihitung, tidak valid -> null', () => {
  assert.deepEqual(scoreInfo({ score: 493, score_max: 677, score_percent: 72.8 }), { score: 493, max: 677, text: '493 / 677', percent: 73 })
  assert.equal(scoreInfo({ score: '7.5', score_max: '9' }).text, '7.5 / 9')
  assert.equal(scoreInfo({ score: 7.5, score_max: 9 }).percent, 83)
  assert.equal(scoreInfo({ score: 120, score_max: 100 }).percent, 100)
  assert.equal(scoreInfo({ score: null, score_max: 677 }), null)
  assert.equal(scoreInfo({ score: 5, score_max: 0 }), null)
  assert.equal(scoreInfo({ score: 5 }), null)
  assert.equal(scoreInfo({ score: -1, score_max: 10 }), null)
  assert.equal(scoreInfo(null), null)
})

test('isExpired & languageScore', () => {
  const now = new Date('2026-06-01')
  assert.equal(isExpired({ expires_at: '2025-01-01' }, now), true)
  assert.equal(isExpired({ expires_at: '2027-01-01' }, now), false)
  assert.equal(isExpired({ expires_at: null }, now), false)
  assert.equal(isExpired({ expires_at: 'rusak' }, now), false)
  assert.equal(languageScore({ score_1_5: 4 }), 4)
  assert.equal(languageScore({ score_1_5: '3' }), 3)
  assert.equal(languageScore({ score_1_5: 7 }), null)
  assert.equal(languageScore({}), null)
})
