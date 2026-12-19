import test from 'node:test'
import assert from 'node:assert/strict'
import { mailtoHref, safeHttpUrl } from '../src/utils/url.js'
import { brandName } from '../src/utils/name.js'

test('safeHttpUrl: hanya http(s)', () => {
  assert.equal(safeHttpUrl('https://github.com/x'), 'https://github.com/x')
  assert.equal(safeHttpUrl(' http://a.test/p?q=1 '), 'http://a.test/p?q=1')
  for (const bad of ['javascript:alert(1)', 'data:text/html,x', 'ftp://a.test', '//a.test', 'a.test', '', '   ', null, undefined, 5, {}]) {
    assert.equal(safeHttpUrl(bad), null, String(bad))
  }
})

test('mailtoHref: validasi sederhana dan aman', () => {
  assert.equal(mailtoHref('a@b.co'), 'mailto:a@b.co')
  assert.equal(mailtoHref('  a.b+c@d.example.id '), 'mailto:a.b+c@d.example.id')
  for (const bad of ['a@b', 'a b@c.d', 'a@b.c,d@e.f', 'a@b.c?subject=x y', '', null, 'x@y.z"onload=1']) {
    assert.equal(mailtoHref(bad), null, String(bad))
  }
})

test('brandName: dua kata pertama', () => {
  assert.equal(brandName('Jordan Istiqlal Qalbi Adiba'), 'Jordan Istiqlal')
  assert.equal(brandName('  Satu  '), 'Satu')
  assert.equal(brandName('Dua Kata'), 'Dua Kata')
  assert.equal(brandName(''), '')
  assert.equal(brandName(null), '')
})
