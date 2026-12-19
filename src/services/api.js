// Klien HTTP untuk API publik. Tanpa dependensi framework agar mudah diuji dengan fetch palsu.
//
// Kontrak respons (PRD-api §4): sukses `{ data, meta }`; gagal `{ error: { code, fields? } }`.

export class ApiError extends Error {
  /**
   * kind: 'config' | 'network' | 'timeout' | 'aborted' | 'http' | 'parse'
   */
  constructor(kind, { status = null, code = null, fields = null, cause = null } = {}) {
    super(code || kind)
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
    this.code = code
    this.fields = fields
    this.cause = cause
  }

  get notFound() {
    return this.kind === 'http' && this.status === 404
  }

  // Layak dicoba ulang: gangguan jaringan, timeout, atau 5xx sementara.
  get retryable() {
    return this.kind === 'network' || this.kind === 'timeout' || [502, 503, 504].includes(this.status)
  }
}

// Array digabung dengan koma, boolean jadi 1/0, nilai kosong dibuang.
export function buildQuery(params = {}) {
  const sp = new URLSearchParams()
  for (const [key, raw] of Object.entries(params)) {
    if (raw === undefined || raw === null || raw === '') continue
    const value = Array.isArray(raw) ? raw.filter((v) => v !== '' && v != null).join(',') : raw
    if (value === '') continue
    sp.set(key, typeof value === 'boolean' ? (value ? '1' : '0') : String(value))
  }
  const s = sp.toString()
  return s ? `?${s}` : ''
}

const sleep = (ms, signal) =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new ApiError('aborted'))
    const t = setTimeout(resolve, ms)
    signal?.addEventListener('abort', () => { clearTimeout(t); reject(new ApiError('aborted')) }, { once: true })
  })

export function createApiClient({
  baseUrl,
  fetchImpl = (...args) => fetch(...args),
  timeoutMs = 15000,
  retries = 1,
  retryDelayMs = 300,
} = {}) {
  const root = String(baseUrl || '').trim().replace(/\/+$/, '')

  async function attempt(url, signal) {
    // Gabungkan sinyal pemanggil dengan timeout sendiri (tanpa AbortSignal.any agar luas dukungannya).
    const ctrl = new AbortController()
    let timedOut = false
    const timer = setTimeout(() => { timedOut = true; ctrl.abort() }, timeoutMs)
    const onAbort = () => ctrl.abort()
    if (signal) {
      if (signal.aborted) ctrl.abort()
      else signal.addEventListener('abort', onAbort, { once: true })
    }
    try {
      let res
      try {
        res = await fetchImpl(url, { signal: ctrl.signal, headers: { Accept: 'application/json' }, credentials: 'omit' })
      } catch (e) {
        if (timedOut) throw new ApiError('timeout', { cause: e })
        if (signal?.aborted || e?.name === 'AbortError') throw new ApiError('aborted', { cause: e })
        throw new ApiError('network', { cause: e })
      }

      let body = null
      try {
        body = await res.json()
      } catch (e) {
        if (timedOut) throw new ApiError('timeout', { cause: e })
        if (signal?.aborted) throw new ApiError('aborted', { cause: e })
        if (res.ok) throw new ApiError('parse', { status: res.status, cause: e })
      }

      if (!res.ok) {
        const err = body && typeof body === 'object' ? body.error : null
        throw new ApiError('http', { status: res.status, code: err?.code || null, fields: err?.fields || null })
      }
      if (!body || typeof body !== 'object' || !('data' in body)) throw new ApiError('parse', { status: res.status })
      return { data: body.data, meta: body.meta || {} }
    } finally {
      clearTimeout(timer)
      signal?.removeEventListener('abort', onAbort)
    }
  }

  async function get(path, { lang, query, signal } = {}) {
    if (!root) throw new ApiError('config', { code: 'API_URL_MISSING' })
    const url = `${root}${path}${buildQuery({ ...query, lang })}`
    let lastError
    for (let i = 0; i <= retries; i++) {
      try {
        return await attempt(url, signal)
      } catch (e) {
        lastError = e
        if (!(e instanceof ApiError) || !e.retryable || i === retries) throw e
        await sleep(retryDelayMs, signal)
      }
    }
    throw lastError
  }

  return { get }
}
