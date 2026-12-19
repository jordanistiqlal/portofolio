import { i18n } from './index'
import * as core from './format-core.js'

// Pembungkus: memakai `t` global bila tidak diberikan.
export const formatMonthYear = core.formatMonthYear
export const formatYearsExperience = core.formatYearsExperience
export const formatPeriod = (start, end, lang, t = i18n.global.t) => core.formatPeriod(start, end, lang, t)
export const formatDuration = (months, t = i18n.global.t) => core.formatDuration(months, t)
export const formatYearRange = (start, end, t = i18n.global.t) => core.formatYearRange(start, end, t)
