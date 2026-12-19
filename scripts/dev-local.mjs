// `npm run dev:local`: menjalankan API publik ASLI milik admin PHP (repo ../projects, public-api.php) di atas DB MySQL LOKAL
// `portofolio_dev`, lalu Vite yang diarahkan ke sana. Tidak pernah memakai `.env` admin dan tidak menyentuh DB remote.
// Prasyarat: php di PATH, ../projects sudah `composer install`. DB contoh dibuat dari skema + fixture di ./api (hanya dipakai saat setup DB).
//   npm run dev:local                -> pakai DB lokal yang ada (dibuat otomatis bila belum ada)
//   npm run dev:local -- --reset     -> buat ulang DB lokal (skema lama + migrasi + data contoh milik repo API)
// Data contoh = fixture tes milik repo API (fiktif). Konfigurasi MySQL lokal lewat LOCAL_DB_HOST/PORT/USER/PASSWORD
// (bawaan Laragon: 127.0.0.1:3306, root tanpa password). Host non-lokal ditolak.
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const API = join(ROOT, 'api')
const apiRequire = createRequire(join(API, 'package.json'))

const cfg = {
  host: process.env.LOCAL_DB_HOST || '127.0.0.1',
  port: Number(process.env.LOCAL_DB_PORT || 3306),
  user: process.env.LOCAL_DB_USER || 'root',
  password: process.env.LOCAL_DB_PASSWORD ?? '',
  database: 'portofolio_dev',
}
const PORT = Number(process.env.LOCAL_API_PORT || process.env.LOCAL_V1_PORT || 3999)
const ADMIN = resolve(ROOT, process.env.ADMIN_DIR || '../projects')
const reset = process.argv.includes('--reset')

if (!['127.0.0.1', 'localhost', '::1'].includes(cfg.host)) {
  console.error(`[dev:local] menolak host non-lokal: ${cfg.host}`)
  process.exit(1)
}

let mysql
try {
  mysql = apiRequire('mysql2/promise')
} catch {
  console.error('[dev:local] dependensi API belum terpasang. Jalankan: npm install --prefix api')
  process.exit(1)
}

async function ensureDatabase() {
  let root
  try {
    root = await mysql.createConnection({ host: cfg.host, port: cfg.port, user: cfg.user, password: cfg.password, multipleStatements: true, connectTimeout: 4000 })
  } catch (e) {
    console.error(`[dev:local] MySQL lokal tidak terjangkau di ${cfg.host}:${cfg.port} (${e.code || e.message}). Nyalakan MySQL Laragon dulu.`)
    process.exit(1)
  }
  const [rows] = await root.query('SELECT COUNT(*) AS n FROM information_schema.schemata WHERE schema_name = ?', [cfg.database])
  const exists = rows[0].n > 0
  if (exists && !reset) { await root.end(); return false }

  console.log(`[dev:local] menyiapkan DB lokal ${cfg.database} ...`)
  await root.query(`DROP DATABASE IF EXISTS \`${cfg.database}\`; CREATE DATABASE \`${cfg.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci`)
  await root.end()
  const conn = await mysql.createConnection({ ...cfg, multipleStatements: true, dateStrings: true })
  await conn.query(readFileSync(join(API, 'tests/fixtures/legacy-schema.sql'), 'utf8'))
  const migrate = apiRequire('./scripts/migrate.js')
  await migrate.applyPending(conn, { log: () => {} })
  await apiRequire('./tests/fixtures/v1-data.js').insertV1Fixture(conn)
  await conn.end()
  console.log('[dev:local] DB lokal siap (skema lama + migrasi + data contoh).')
  return true
}

await ensureDatabase()

if (!existsSync(join(ADMIN, 'public-api.php')) || !existsSync(join(ADMIN, 'vendor', 'autoload.php'))) {
  console.error(`[dev:local] admin PHP tidak ditemukan/belum composer install di ${ADMIN} (atur ADMIN_DIR bila lokasinya lain).`)
  process.exit(1)
}
// Router php -S: semua path ke public-api.php. Env DB diteruskan lewat proses (Dotenv createImmutable tidak menimpanya).
const router = join(ROOT, 'scripts', 'php-router.php')
const php = spawn('php', ['-d', 'variables_order=EGPCS', '-S', `127.0.0.1:${PORT}`, '-t', ADMIN, router], {
  stdio: ['ignore', 'inherit', 'inherit'],
  env: { ...process.env, ADMIN_DIR: ADMIN, DB_HOST: cfg.host, DB_PORT: String(cfg.port), DB_USER: cfg.user, DB_PASS: cfg.password, DB_NAME: cfg.database, ASSET_BASE_URL: process.env.ASSET_BASE_URL || 'http://127.0.0.1/assets' },
})
php.on('error', (e) => { console.error('[dev:local] gagal menjalankan php:', e.message); process.exit(1) })
console.log(`[dev:local] API publik admin PHP di http://127.0.0.1:${PORT} (DB lokal ${cfg.database}; data contoh fiktif)`)

const vite = join(dirname(createRequire(import.meta.url).resolve('vite/package.json')), 'bin', 'vite.js')
const child = spawn(process.execPath, [vite, '--bypass-lock', ...process.argv.slice(2).filter((a) => a !== '--reset')], {
  stdio: 'inherit',
  env: { ...process.env, VITE_API_URL: `http://127.0.0.1:${PORT}` },
})
const stop = () => { child.kill(); php.kill() }
child.on('exit', (code) => { php.kill(); process.exit(code ?? 0) })
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
