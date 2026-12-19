import { reactive } from 'vue'

// Section yang tidak dirender karena datanya kosong harus hilang juga dari navigasi (tanpa tautan mati).
// Section memanggil `setSectionHidden(key, true)` saat kosong; header membaca `isSectionHidden`.
const hidden = reactive({})

export const setSectionHidden = (key, value) => { hidden[key] = Boolean(value) }
export const isSectionHidden = (key) => hidden[key] === true
