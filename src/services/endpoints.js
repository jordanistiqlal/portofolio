// Satu fungsi per endpoint publik. Mengembalikan `{ data, meta }`.
// Semua menerima `{ lang, signal }` sebagai argumen terakhir.

export function createEndpoints(client) {
  const get = (path, query, opts = {}) => client.get(path, { lang: opts.lang, signal: opts.signal, query })

  return {
    getProfile: (opts) => get('/profile', {}, opts),
    getStats: (opts) => get('/stats', {}, opts),

    // type: array dari 'work' | 'education' | 'others' (kosong = semua)
    getExperiences: ({ type } = {}, opts) => get('/experiences', { type }, opts),

    getLanguages: (opts) => get('/languages', {}, opts),

    // category: 'language' | 'technical' | 'course'
    getCertifications: ({ category } = {}, opts) => get('/certifications', { category }, opts),

    // group: 'category' -> [{ category, technologies: [...] }]; tanpa group -> daftar datar
    getTechnologies: ({ group, inSkills } = {}, opts) => get('/technologies', { group, in_skills: inSkills }, opts),

    getFeaturedProjects: (opts) => get('/projects/featured', {}, opts),

    // category/tech: array; sort: newest | oldest | title; perPage maks 50 (dikunci server)
    getProjects: ({ category, tech, year, q, featured, sort, page, perPage } = {}, opts) =>
      get('/projects', { category, tech, year, q, featured, sort, page, per_page: perPage }, opts),

    getProject: (slug, opts) => get(`/projects/${encodeURIComponent(slug)}`, {}, opts),
  }
}
