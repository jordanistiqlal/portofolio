// Server tiruan API publik untuk pengembangan UI saat API asli belum siap (migrasi belum diterapkan, dll).
// DATA DI SINI FIKTIF dan hanya hidup di mesin dev; tidak ikut build. Jalankan: `npm run dev:mock`.
import http from 'node:http'
import { fileURLToPath } from 'node:url'

const PORT = Number(process.env.MOCK_API_PORT || 3998)

const photo = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="480"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#93c5fd"/><stop offset="1" stop-color="#1e3a8a"/></linearGradient></defs><rect width="360" height="480" fill="url(#g)"/><circle cx="180" cy="190" r="70" fill="#fff" opacity=".85"/><rect x="90" y="280" width="180" height="200" rx="60" fill="#fff" opacity=".85"/></svg>`

const tr = (lang, en, id) => (lang === 'id' ? id : en)

function profile(lang, origin) {
  return {
    full_name: 'Nama Contoh Pengembang',
    headline: tr(lang, 'Backend Developer · Fullstack Developer', 'Pengembang Backend · Fullstack'),
    summary: tr(lang,
      'Contoh ringkasan profil untuk pengembangan UI. Data ini fiktif dan berasal dari server tiruan, bukan dari API asli.',
      'Contoh ringkasan profil untuk pengembangan UI. Data ini fiktif dan berasal dari server tiruan, bukan dari API asli.'),
    availability: 'open_to_work',
    photo_url: `${origin}/img/p.svg`,
    email: 'contoh@example.test',
    socials: { linkedin: 'https://example.test/in', github: 'https://example.test/gh', twitter: 'https://example.test/x', facebook: 'https://example.test/fb', instagram: 'https://example.test/ig' },
    cv_url: 'https://example.test/cv.pdf',
  }
}

const stats = { years_experience: 3.9, total_projects: 34, total_technologies: 25, research_count: 2 }

// Kategori Journey seperti di API asli. `teaching`, `research`, dan `others` tidak tercentang di awal -> jadi sub "Lainnya".
const JCAT = (lang) => ({
  dev: { slug: 'software-developer', label: 'Software Developer', color: '#2563eb', sort_order: 1, default_on: true },
  edu: { slug: 'education', label: tr(lang, 'Education', 'Pendidikan'), color: '#f59e0b', sort_order: 2, default_on: true },
  teach: { slug: 'teaching', label: tr(lang, 'Teaching', 'Pengajaran'), color: '#d946ef', sort_order: 4, default_on: false },
  research: { slug: 'research', label: tr(lang, 'Research', 'Riset'), color: '#10b981', sort_order: 5, default_on: false },
  others: { slug: 'others', label: tr(lang, 'Others', 'Lainnya'), color: '#64748b', sort_order: 99, default_on: false },
})

function experiences(lang) {
  const C = JCAT(lang)
  return [
    {
      id: 1, type: 'work', category: C.dev, organization: 'Perusahaan Contoh A', logo_url: null, location: 'Malang, Indonesia', website_url: null,
      start_date: '2022-05-01', end_date: null, is_current: true, duration_months: 43,
      summary: tr(lang, 'Contoh ringkasan peran untuk menguji tampilan kartu yang diperluas.', 'Contoh ringkasan peran untuk menguji tampilan kartu yang diperluas.'),
      degree_or_major: null,
      highlights: tr(lang,
        ['Contoh pencapaian pertama dengan hasil yang terukur.', 'Contoh pencapaian kedua yang lebih panjang agar terlihat membungkus ke beberapa baris pada layar sempit.', 'Contoh pencapaian ketiga.'],
        ['Contoh pencapaian pertama dengan hasil terukur.', 'Contoh pencapaian kedua yang lebih panjang agar terlihat membungkus ke beberapa baris pada layar sempit.', 'Contoh pencapaian ketiga.']),
      positions: [
        { title: tr(lang, 'Lead Engineer', 'Lead Engineer'), start_date: '2023-06-01', end_date: null },
        { title: tr(lang, 'Backend Developer', 'Pengembang Backend'), start_date: '2022-05-01', end_date: '2023-05-31' },
      ],
      technologies: [{ name: 'Laravel', slug: 'laravel' }, { name: 'RabbitMQ', slug: 'rabbitmq' }, { name: 'Vue.js', slug: 'vue-js' }, { name: 'MySQL', slug: 'mysql' }],
      related_projects: [{ slug: 'proyek-contoh-satu', title: 'Proyek Contoh Satu' }, { slug: 'proyek-contoh-dua', title: 'Proyek Contoh Dua' }],
    },
    {
      id: 2, type: 'education', category: C.edu, organization: 'Institut Contoh', logo_url: null, location: 'Surabaya, Indonesia', website_url: null,
      start_date: '2023-08-01', end_date: '2025-07-31', is_current: false, duration_months: 24,
      summary: null, degree_or_major: tr(lang, 'Informatics Engineering (M.Kom)', 'Teknik Informatika (M.Kom)'),
      highlights: tr(lang, ['Contoh fokus riset pendidikan.', 'Contoh publikasi.'], ['Contoh fokus riset pendidikan.', 'Contoh publikasi.']),
      positions: [], technologies: [{ name: 'Python', slug: 'python' }, { name: 'PyTorch', slug: 'pytorch' }], related_projects: [],
    },
    {
      id: 3, type: 'others', category: C.others, organization: 'Perusahaan Contoh B', logo_url: null, location: null, website_url: null,
      start_date: '2021-12-01', end_date: '2022-02-28', is_current: false, duration_months: 3,
      summary: null, degree_or_major: null, highlights: [],
      positions: [{ title: tr(lang, 'Backend Intern', 'Magang Backend'), start_date: '2021-12-01', end_date: '2022-02-28' }],
      technologies: [], related_projects: [],
    },
    {
      id: 4, type: 'work', category: C.teach, organization: 'Sekolah Contoh', logo_url: null, location: 'Malang, Indonesia', website_url: null,
      start_date: '2022-01-01', end_date: '2022-06-30', is_current: false, duration_months: 6,
      summary: null, degree_or_major: null, highlights: [],
      positions: [{ title: tr(lang, 'Teaching Assistant', 'Asisten Pengajar'), start_date: '2022-01-01', end_date: '2022-06-30' }],
      technologies: [], related_projects: [],
    },
    {
      id: 5, type: 'others', category: C.research, organization: 'Lab Riset Contoh', logo_url: null, location: null, website_url: null,
      start_date: '2020-01-01', end_date: '2020-12-31', is_current: false, duration_months: 12,
      summary: null, degree_or_major: null, highlights: [],
      positions: [{ title: tr(lang, 'Research Assistant', 'Asisten Riset'), start_date: '2020-01-01', end_date: '2020-12-31' }],
      technologies: [], related_projects: [],
    },
  ]
}

const skills = [
  { category: 'backend', technologies: [{ name: 'Laravel', slug: 'laravel', icon: null, project_count: 12 }, { name: 'Flask', slug: 'flask', icon: null, project_count: 7 }, { name: 'RabbitMQ', slug: 'rabbitmq', icon: null, project_count: 3 }, { name: 'MySQL', slug: 'mysql', icon: null, project_count: 11 }] },
  { category: 'frontend', technologies: [{ name: 'Vue.js', slug: 'vue-js', icon: null, project_count: 5 }, { name: 'React', slug: 'react', icon: null, project_count: 6 }, { name: 'Tailwind CSS', slug: 'tailwind-css', icon: null, project_count: 8 }] },
  { category: 'mobile', technologies: [{ name: 'Flutter', slug: 'flutter', icon: null, project_count: 1 }, { name: 'Kotlin', slug: 'kotlin', icon: null, project_count: 1 }] },
  { category: 'ai_ml', technologies: [{ name: 'Python', slug: 'python', icon: null, project_count: 9 }, { name: 'PyTorch', slug: 'pytorch', icon: null, project_count: 2 }, { name: 'BERT', slug: 'bert', icon: null, project_count: 1 }] },
  { category: 'devops', technologies: [{ name: 'Docker', slug: 'docker', icon: null, project_count: 4 }, { name: 'Nginx', slug: 'nginx', icon: null, project_count: 0 }] },
  { category: 'method', technologies: [] },
]

// 23 proyek fiktif: kategori, teknologi, dan tahun bergantian agar filter/urutan/halaman bisa dicoba.
const TECH = [['Laravel', 'laravel'], ['Flask', 'flask'], ['Vue.js', 'vue-js'], ['React', 'react'], ['MySQL', 'mysql'], ['Python', 'python'], ['Flutter', 'flutter'], ['Docker', 'docker']]
const CATS = ['website', 'android', 'ai', 'research', 'decision_system', 'data_analyst']
const STATUSES = ['live', 'private', 'research', 'archived']
const projectsAll = Array.from({ length: 23 }, (_, i) => {
  const techs = [0, 1, 2, 3, 4].slice(0, 2 + (i % 4)).map((k) => TECH[(i + k) % TECH.length])
  const y = 2026 - (i % 5)
  return {
    slug: `proyek-contoh-${i + 1}`,
    title: i === 4 ? 'Proyek Contoh dengan Judul yang Sangat Panjang untuk Menguji Pembungkusan Baris pada Kartu' : `Proyek Contoh ${String(i + 1).padStart(2, '0')}`,
    summary: i % 7 === 3 ? null : `Ringkasan singkat proyek fiktif nomor ${i + 1} untuk menguji tampilan kartu dan pemotongan teks.`,
    role: 'Developer', category: i % 5 === 0 ? [CATS[i % 6], CATS[(i + 2) % 6]] : [CATS[i % 6]], status: STATUSES[i % 4],
    period: { start: `${y}-03-01`, end: i % 3 === 0 ? `${y + 1}-01-01` : null },
    cover: i % 6 === 5 ? null : '/img/p.svg',
    technologies: techs.map(([name, slug]) => ({ name, slug })), members: i % 7 === 3 ? [{ name: 'Tim Contoh' }] : [], is_featured: i < 3,
  }
})

const card = (origin) => (p) => ({ ...p, cover: p.cover ? origin + p.cover : null })

const langs = [
  { code: 'id', name: 'Indonesian', level: 'native', cefr: null, score_1_5: 5 },
  { code: 'en', name: 'English', level: 'professional', cefr: 'B2', score_1_5: 4 },
  { code: 'ar', name: 'Arabic', level: 'intermediate', cefr: null, score_1_5: 3 },
  { code: 'xx', name: 'Bahasa Tanpa Nilai', level: null, cefr: null, score_1_5: null },
]
const certsAll = (origin) => [
  { id: 1, category: 'language', name: 'EFL Test', issuer: 'Language Center Contoh', score: 493, score_max: 677, score_percent: 72.8, issued_at: '2025-06-10', expires_at: '2027-06-10', credential_id: 'EFL-0001', verify_url: 'https://example.test/verify/1', file_url: origin + '/files/cert.pdf', language_skill_id: 2 },
  { id: 2, category: 'language', name: 'English Proficiency', issuer: 'Pusat Bahasa Contoh', score: 507, score_max: 677, score_percent: null, issued_at: '2023-06-01', expires_at: '2024-06-01', credential_id: null, verify_url: null, file_url: origin + '/img/p.svg', language_skill_id: 2 },
  { id: 3, category: 'course', name: 'Sertifikat Kursus Tanpa Skor', issuer: 'Akademi Contoh', score: null, score_max: null, score_percent: null, issued_at: '2022-01-15', expires_at: null, credential_id: null, verify_url: 'https://example.test/verify/3', file_url: 'https://drive.google.com/file/d/contoh/view?usp=sharing', language_skill_id: null },
  { id: 4, category: 'kategori_baru', name: 'Sertifikat Tanpa Berkas dengan Nama yang Sangat Panjang untuk Menguji Pembungkusan Teks pada Kartu', issuer: null, score: 88, score_max: 100, score_percent: 88, issued_at: null, expires_at: null, credential_id: null, verify_url: 'javascript:alert(1)', file_url: null, language_skill_id: null },
]
const PDF = '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 200]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n4 0 obj<</Length 56>>stream\nBT /F1 18 Tf 40 100 Td (Sertifikat Contoh) Tj ET\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF'

const send = (res, status, body, type = 'application/json') => {
  res.writeHead(status, { 'Content-Type': type, 'Access-Control-Allow-Origin': '*' })
  res.end(typeof body === 'string' ? body : JSON.stringify(body))
}

// Skenario untuk menguji kondisi tak biasa tanpa mengubah kode: GET /__scenario?name=full|empty|error|morefail
// (empty: semua daftar kosong; error: semua endpoint gagal 500; morefail: halaman proyek >1 gagal).
let scenario = 'full'

export function startMockApi(port = PORT) {
  const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x')
    const lang = u.searchParams.get('lang') === 'id' ? 'id' : 'en'
    const meta = { lang, fallback_used: false, missing_locales: [] }
    const origin = `http://${req.headers.host}`
    const delay = (fn) => setTimeout(fn, 150) // cukup terlihat sebagai skeleton

    if (u.pathname === '/__scenario') {
      scenario = ['empty', 'error', 'morefail'].includes(u.searchParams.get('name')) ? u.searchParams.get('name') : 'full'
      return send(res, 200, { scenario })
    }
    if (scenario === 'error' && u.pathname !== '/__scenario') return delay(() => send(res, 500, { error: { code: 'INTERNAL' } }))
    if (u.pathname === '/img/p.svg') return send(res, 200, photo, 'image/svg+xml')
    if (u.pathname === '/profile') return delay(() => send(res, 200, { data: profile(lang, origin), meta }))
    if (u.pathname === '/stats') return delay(() => send(res, 200, { data: stats, meta }))
    if (u.pathname === '/technologies') return delay(() => send(res, 200, { data: scenario === 'empty' ? [] : skills, meta }))
    if (u.pathname === '/experiences') {
      const types = (u.searchParams.get('type') || '').split(',').filter(Boolean)
      const data = (scenario === 'empty' ? [] : experiences(lang)).filter((e) => !types.length || types.includes(e.type))
      return delay(() => send(res, 200, { data, meta }))
    }
    if (u.pathname === '/projects/featured') return delay(() => send(res, 200, { data: scenario === 'empty' ? [] : projectsAll.filter((p) => p.is_featured).map(card(origin)), meta }))
    if (u.pathname === '/files/cert.pdf') return send(res, 200, PDF, 'application/pdf')
    if (u.pathname === '/languages') return delay(() => send(res, 200, { data: scenario === 'empty' ? [] : langs, meta }))
    if (u.pathname === '/certifications') return delay(() => send(res, 200, { data: scenario === 'empty' ? [] : certsAll(origin), meta }))
    if (u.pathname === '/projects') {
      const cats = (u.searchParams.get('category') || '').split(',').filter(Boolean)
      const techs = (u.searchParams.get('tech') || '').split(',').filter(Boolean)
      const q = (u.searchParams.get('q') || '').toLowerCase()
      const sort = u.searchParams.get('sort') || 'newest'
      const perPage = Math.min(Number(u.searchParams.get('per_page')) || 12, 50)
      const page = Math.max(Number(u.searchParams.get('page')) || 1, 1)
      const base = (p) =>
        (!techs.length || p.technologies.some((t) => techs.includes(t.slug))) &&
        (!q || p.title.toLowerCase().includes(q) || (p.summary || '').toLowerCase().includes(q))
      const counts = Object.fromEntries(['website', 'android', 'ai', 'research', 'decision_system', 'data_analyst'].map((c) => [c, scenario === 'empty' ? 0 : projectsAll.filter((p) => base(p) && p.category.includes(c)).length]))
      let rows = scenario === 'empty' ? [] : projectsAll.filter((p) => base(p) && (!cats.length || p.category.some((c) => cats.includes(c))))
      rows = [...rows].sort((a, b) => sort === 'title' ? a.title.localeCompare(b.title) : sort === 'oldest' ? a.period.start.localeCompare(b.period.start) : b.period.start.localeCompare(a.period.start) || a.slug.localeCompare(b.slug))
      const total = rows.length
      if (scenario === 'morefail' && page > 1) return delay(() => send(res, 500, { error: { code: 'INTERNAL' } }))
      return delay(() => send(res, 200, { data: rows.slice((page - 1) * perPage, page * perPage).map(card(origin)), meta: { ...meta, page, per_page: perPage, total, total_pages: Math.ceil(total / perPage), category_counts: counts } }))
    }
    const detail = /^\/projects\/([^/]+)$/.exec(u.pathname)
    if (detail && scenario !== 'empty') {
      const i = projectsAll.findIndex((p) => p.slug === decodeURIComponent(detail[1]))
      if (i < 0) return delay(() => send(res, 404, { error: { code: 'NOT_FOUND' } }))
      const p = card(origin)(projectsAll[i])
      const nav = (n) => (n ? { slug: n.slug, title: n.title } : null)
      const base = { ...p, problem: null, solution: null, flow_html: null, lessons: null, role_points: null, metrics: [], media: [], links: { demo: null, repo: null, paper: null }, prev: nav(projectsAll[i - 1]), next: nav(projectsAll[i + 1]), related: [] }
      // 1 = lengkap; 2 = hanya pendekatan (bagian lain kosong); 3 = isi berbahaya + data kotor; lainnya = hanya ringkasan
      if (i === 0) Object.assign(base, {
        problem: '<p>Pencatatan dilakukan di <strong>spreadsheet</strong> terpisah, sehingga data sering <em>tidak sinkron</em>.</p><ul><li>Rekap manual tiap akhir bulan</li><li>Tidak ada riwayat perubahan</li></ul>',
        solution: '<h3>Struktur</h3><p>Aplikasi dipecah per modul agar tiap tim bisa dirilis sendiri.</p><p>Lihat <a href="https://example.test/docs">dokumentasi</a>.</p>',
        flow_html: '<ol><li>Input data</li><li>Validasi</li><li>Laporan otomatis</li></ol>',
        role_points: '<ul><li>Merancang skema database</li><li>Membangun API dan antarmuka</li></ul>',
        lessons: '<p>Mulai dari <strong>data</strong>, bukan dari tampilan.</p>',
        metrics: [{ value: '40%', label: 'Waktu input data lebih singkat' }, { value: '3x', label: 'Laporan lebih cepat selesai' }, { value: '0', label: 'Selisih data antar-bagian' }],
        media: [{ type: 'cover', url: origin + '/img/p.svg', caption: null }, { type: 'gallery', url: origin + '/img/p.svg', caption: 'Halaman dasbor' }, { type: 'gallery', url: 'javascript:alert(1)', caption: 'Dibuang' }],
        links: { demo: 'https://example.test/demo', repo: 'https://example.test/repo', paper: null },
        members: [{ name: 'Jordan' }, { name: 'Rekan Contoh' }], related: projectsAll.slice(5, 7).map(card(origin)),
      })
      else if (i === 1) Object.assign(base, { solution: '<p>Hanya bagian pendekatan yang diisi; bagian lain tidak boleh tampil.</p>' })
      else if (i === 2) Object.assign(base, {
        problem: '<p onclick="alert(1)">Aman?</p><script>alert(2)</script><img src=x onerror=alert(3)><a href="javascript:alert(4)">tautan buruk</a>',
        solution: '<p> </p>', links: { demo: 'javascript:alert(5)', repo: 'https://example.test/repo', paper: null },
      })
      return delay(() => send(res, 200, { data: base, meta }))
    }
    return send(res, 404, { error: { code: 'NOT_FOUND' } })
  })
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server)))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await startMockApi()
  console.log(`[mock-api] http://127.0.0.1:${PORT}  (data fiktif; set VITE_API_URL ke alamat ini)`)
}
