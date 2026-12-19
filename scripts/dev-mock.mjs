// `npm run dev:mock`: menjalankan server tiruan API + Vite yang diarahkan ke sana.
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { startMockApi } from './mock-api.mjs'

const port = Number(process.env.MOCK_API_PORT || 3998)
const server = await startMockApi(port)
console.log(`[dev:mock] API tiruan di http://127.0.0.1:${port} (data fiktif)`)

// `exports` milik vite tidak membuka bin/, jadi cari lewat package.json.
const vite = join(dirname(createRequire(import.meta.url).resolve('vite/package.json')), 'bin', 'vite.js')
const child = spawn(process.execPath, [vite, '--bypass-lock', ...process.argv.slice(2)], {
  stdio: 'inherit',
  env: { ...process.env, VITE_API_URL: `http://127.0.0.1:${port}` },
})
const stop = () => { child.kill(); server.close() }
child.on('exit', (code) => { server.close(); process.exit(code ?? 0) })
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
