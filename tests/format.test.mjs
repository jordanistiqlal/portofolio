import test from 'node:test'
import assert from 'node:assert/strict'
import { createI18n } from 'vue-i18n'
import en from '../src/locales/en.json' with { type: 'json' }
import id from '../src/locales/id.json' with { type: 'json' }
import { formatDuration, formatMonthYear, formatPeriod, formatYearsExperience } from '../src/i18n/format-core.js'

const mk = (locale) => createI18n({ legacy: false, locale, messages: { en, id } }).global.t

test('formatDuration EN/ID', () => {
  const te = mk('en'), ti = mk('id')
  assert.equal(formatDuration(15, te), '1 yr 3 mos')
  assert.equal(formatDuration(15, ti), '1 thn 3 bln')
  assert.equal(formatDuration(12, te), '1 yr')
  assert.equal(formatDuration(24, te), '2 yrs')
  assert.equal(formatDuration(1, te), '1 mo')
  assert.equal(formatDuration(5, te), '5 mos')
  assert.equal(formatDuration(0, te), '< 1 mo')
  assert.equal(formatDuration(-1, te), '')
  assert.equal(formatDuration(null, te), '')
})

test('formatMonthYear / formatPeriod', () => {
  assert.equal(formatMonthYear('2023-06-01', 'en'), 'Jun 2023')
  assert.equal(formatMonthYear('2023-06', 'en'), 'Jun 2023')
  assert.equal(formatMonthYear('', 'en'), '')
  assert.equal(formatMonthYear('bukan-tanggal', 'en'), '')
  assert.equal(formatPeriod('2023-06-01', '2024-09-01', 'en', mk('en')), 'Jun 2023 – Sep 2024')
  assert.equal(formatPeriod('2023-06-01', null, 'en', mk('en')), 'Jun 2023 – Present')
  assert.equal(formatPeriod('2023-06-01', null, 'id', mk('id')), 'Jun 2023 – Sekarang')
})

test('formatYearsExperience', () => {
  assert.equal(formatYearsExperience(1.4, 'en'), '1+')
  assert.equal(formatYearsExperience(3.9, 'en'), '3+')
  assert.equal(formatYearsExperience(0.87, 'en'), '0.8')
  assert.equal(formatYearsExperience(0.87, 'id'), '0,8')
  assert.equal(formatYearsExperience(0, 'en'), '')
  assert.equal(formatYearsExperience(null, 'en'), '')
})

import { formatYearRange } from '../src/i18n/format-core.js'
test('formatYearRange', () => {
  const t = mk('en')
  assert.equal(formatYearRange('2023-08-01', '2025-07-31', t), '2023 – 2025')
  assert.equal(formatYearRange('2023-01-01', '2023-12-01', t), '2023')
  assert.equal(formatYearRange('2023-08-01', null, t), '2023 – Present')
  assert.equal(formatYearRange(null, '2025-01-01', t), '')
  assert.equal(formatYearRange('rusak', null, t), '')
})
