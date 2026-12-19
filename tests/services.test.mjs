import test from 'node:test'
import assert from 'node:assert/strict'
import { effectScope, nextTick, ref } from 'vue'
import { ApiError, buildQuery, createApiClient } from '../src/services/api.js'
import { createEndpoints } from '../src/services/endpoints.js'
import { useResource } from '../src/composables/useResource.js'

const json = (body, status = 200) => ({ ok: status >= 200 && status < 300, status, json: async () => body })
const tick = (ms = 10) => new Promise((r) => setTimeout(r, ms))

function client(fetchImpl, extra = {}) {
  return createApiClient({ baseUrl: 'http://api.test/', fetchImpl, retryDelayMs: 1, ...extra })
}

test('buildQuery: array digabung koma, boolean 1/0, nilai kosong dibuang', () => {
  assert.equal(buildQuery({ tech: ['laravel', 'vue'], featured: true, q: '', page: 2, x: null, y: undefined, off: false }), '?tech=laravel%2Cvue&featured=1&page=2&off=0')
  assert.equal(buildQuery({}), '')
  assert.equal(buildQuery({ tech: [] }), '')
})

test('get: membentuk URL dengan lang dan query, mengembalikan data+meta', async () => {
  let seen
  const c = client(async (url, init) => { seen = { url, init }; return json({ data: [1], meta: { lang: 'id' } }) })
  const res = await createEndpoints(c).getProjects({ tech: ['a', 'b'], sort: 'title', perPage: 12 }, { lang: 'id' })
  assert.deepEqual(res, { data: [1], meta: { lang: 'id' } })
  assert.equal(seen.url, 'http://api.test/projects?tech=a%2Cb&sort=title&per_page=12&lang=id')
  assert.equal(seen.init.credentials, 'omit')
})

test('endpoint: nama parameter sesuai kontrak (in_skills, type, slug di-encode)', async () => {
  const urls = []
  const e = createEndpoints(client(async (u) => { urls.push(u); return json({ data: [], meta: {} }) }))
  await e.getTechnologies({ group: 'category', inSkills: true }, { lang: 'en' })
  await e.getExperiences({ type: ['work', 'education'] }, { lang: 'en' })
  await e.getProject('a b/c', { lang: 'en' })
  assert.equal(urls[0], 'http://api.test/technologies?group=category&in_skills=1&lang=en')
  assert.equal(urls[1], 'http://api.test/experiences?type=work%2Ceducation&lang=en')
  assert.equal(urls[2], 'http://api.test/projects/a%20b%2Fc?lang=en')
})

test('404 -> ApiError http, notFound true, kode dari body', async () => {
  const c = client(async () => json({ error: { code: 'NOT_FOUND' } }, 404))
  await assert.rejects(c.get('/projects/x'), (e) => e instanceof ApiError && e.kind === 'http' && e.status === 404 && e.notFound && e.code === 'NOT_FOUND')
})

test('400 membawa fields; tidak dicoba ulang', async () => {
  let calls = 0
  const c = client(async () => { calls++; return json({ error: { code: 'VALIDATION', fields: { sort: 'x' } } }, 400) })
  await assert.rejects(c.get('/projects'), (e) => e.fields?.sort === 'x' && !e.retryable)
  assert.equal(calls, 1)
})

test('5xx sementara dicoba ulang sekali lalu berhasil', async () => {
  let calls = 0
  const c = client(async () => (++calls === 1 ? json({ error: { code: 'INTERNAL' } }, 503) : json({ data: 'ok', meta: {} })))
  assert.equal((await c.get('/stats')).data, 'ok')
  assert.equal(calls, 2)
})

test('500 tidak dicoba ulang', async () => {
  let calls = 0
  const c = client(async () => { calls++; return json({ error: { code: 'INTERNAL' } }, 500) })
  await assert.rejects(c.get('/stats'), (e) => e.status === 500)
  assert.equal(calls, 1)
})

test('gagal jaringan -> kind network setelah retry habis', async () => {
  let calls = 0
  const c = client(async () => { calls++; throw new TypeError('fetch failed') })
  await assert.rejects(c.get('/stats'), (e) => e.kind === 'network')
  assert.equal(calls, 2)
})

test('timeout -> kind timeout', async () => {
  const c = client((url, { signal }) => new Promise((_, rej) => signal.addEventListener('abort', () => rej(Object.assign(new Error('x'), { name: 'AbortError' })))), { timeoutMs: 20, retries: 0 })
  await assert.rejects(c.get('/stats'), (e) => e.kind === 'timeout')
})

test('abort oleh pemanggil -> kind aborted', async () => {
  const ctrl = new AbortController()
  const c = client((url, { signal }) => new Promise((_, rej) => signal.addEventListener('abort', () => rej(Object.assign(new Error('x'), { name: 'AbortError' })))), { retries: 0 })
  const p = c.get('/stats', { signal: ctrl.signal })
  ctrl.abort()
  await assert.rejects(p, (e) => e.kind === 'aborted')
})

test('respons 200 tanpa `data` atau bukan JSON -> parse', async () => {
  await assert.rejects(client(async () => json({ foo: 1 })).get('/x'), (e) => e.kind === 'parse')
  await assert.rejects(client(async () => ({ ok: true, status: 200, json: async () => { throw new SyntaxError('bad') } })).get('/x'), (e) => e.kind === 'parse')
})

test('baseUrl kosong -> config', async () => {
  await assert.rejects(createApiClient({ baseUrl: '' }).get('/x'), (e) => e.kind === 'config')
})

// ---- useResource
function run(fn) {
  const scope = effectScope()
  const out = scope.run(fn)
  return { out, stop: () => scope.stop() }
}

test('useResource: loading -> ready, isEmpty untuk array kosong', async () => {
  const { out: r, stop } = run(() => useResource(async () => ({ data: [], meta: { lang: 'en' } }), { lang: ref('en') }))
  assert.equal(r.status.value, 'loading')
  await tick()
  assert.equal(r.status.value, 'ready')
  assert.equal(r.isEmpty.value, true)
  assert.deepEqual(r.meta.value, { lang: 'en' })
  stop()
})

test('useResource: error lalu reload berhasil', async () => {
  let n = 0
  const { out: r, stop } = run(() => useResource(async () => {
    if (++n === 1) throw new ApiError('http', { status: 500, code: 'INTERNAL' })
    return { data: { a: 1 }, meta: {} }
  }, { lang: ref('en') }))
  await tick()
  assert.equal(r.status.value, 'error')
  assert.equal(r.error.value.status, 500)
  assert.equal(r.isEmpty.value, false)
  await r.reload()
  assert.equal(r.status.value, 'ready')
  assert.equal(r.error.value, null)
  stop()
})

test('useResource: ganti bahasa memuat ulang, data lama tetap tampil (refreshing)', async () => {
  const lang = ref('en')
  const { out: r, stop } = run(() => useResource(async ({ lang: l }) => { await tick(20); return { data: 'isi-' + l, meta: {} } }, { lang }))
  await tick(40)
  assert.equal(r.data.value, 'isi-en')
  lang.value = 'id'
  await nextTick()
  assert.equal(r.status.value, 'ready')
  assert.equal(r.refreshing.value, true)
  assert.equal(r.data.value, 'isi-en')
  await tick(40)
  assert.equal(r.data.value, 'isi-id')
  assert.equal(r.refreshing.value, false)
  stop()
})

test('useResource: jawaban basi diabaikan (permintaan lama selesai belakangan)', async () => {
  const lang = ref('en')
  const delays = { en: 60, id: 5 }
  const { out: r, stop } = run(() => useResource(async ({ lang: l }) => { await tick(delays[l]); return { data: l, meta: {} } }, { lang }))
  await tick(1)
  lang.value = 'id'
  await tick(100)
  assert.equal(r.data.value, 'id')
  stop()
})

test('useResource: stop scope membatalkan permintaan berjalan', async () => {
  let aborted = false
  const { stop } = run(() => useResource(({ signal }) => new Promise(() => signal.addEventListener('abort', () => { aborted = true })), { lang: ref('en') }))
  await tick(1)
  stop()
  assert.equal(aborted, true)
})

test('useResource: satu resource gagal tidak memengaruhi resource lain', async () => {
  const { out, stop } = run(() => ({
    bad: useResource(async () => { throw new ApiError('network') }, { lang: ref('en') }),
    good: useResource(async () => ({ data: [1], meta: {} }), { lang: ref('en') }),
  }))
  await tick()
  assert.equal(out.bad.status.value, 'error')
  assert.equal(out.good.status.value, 'ready')
  stop()
})
