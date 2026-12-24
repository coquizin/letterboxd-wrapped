import test from 'node:test'
import assert from 'node:assert/strict'
import { buildWrappedAnalytics } from './analytics.js'

const LOCALES = ['pt-BR', 'en', 'zh-CN', 'ja']
const film = (overrides = {}) => ({
  title: 'Original film title',
  slug: 'original-film',
  year: 2020,
  watchedDate: '2026-03-02',
  rating: 3.5,
  runtime: 120,
  rewatch: false,
  liked: false,
  hasReview: false,
  director: 'Original director name',
  ...overrides,
})
const summary = (entries, locale, options = {}) => buildWrappedAnalytics({ year: 2026, entries, locale, ...options })
const repeated = (count, overrides = {}) => Array.from({ length: count }, () => film(overrides))
const consecutive = (count, overrides = {}) => Array.from({ length: count }, (_, i) => film({
  watchedDate: `2026-03-${String(i + 1).padStart(2, '0')}`,
  ...overrides,
}))

// Compare the complete numeric/boolean structure, not just headline totals.
function numericShape(value) {
  if (Array.isArray(value)) return value.map(numericShape)
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value)
      .filter(([, child]) => typeof child !== 'string')
      .map(([key, child]) => [key, numericShape(child)]))
  }
  return typeof value === 'string' ? undefined : value
}

test('all locales preserve numeric analytics, ordering, source data and heatmap', () => {
  const entries = [
    ...consecutive(10).map((entry, i) => ({
      ...entry,
      title: `Filme 日本語 ${i}`,
      slug: `film-${i % 4}`,
      year: 1970 + i * 5,
      rating: (i + 1) / 2,
      runtime: i % 2 ? 90 + i : null,
      rewatch: i % 3 === 0,
      liked: i % 2 === 0,
      hasReview: i % 4 === 0,
      directors: ['Director A', 'Director B'],
    })),
    film({ watchedDate: '2026-03-07', rating: null }),
    film({ watchedDate: '2025-12-31' }),
  ].reverse()
  const inputSnapshot = structuredClone(entries)
  const options = { source: 'csv', profile: { username: 'example', displayName: 'Original display name' } }
  const baseline = summary(entries, 'pt-BR', options)
  assert.equal(baseline.totals.logs, 11)
  assert.equal(baseline.streaks.longest, 10)
  for (const locale of LOCALES) {
    const result = summary(entries, locale, options)
    assert.deepEqual(numericShape(result), numericShape(baseline), locale)
    for (const key of ['source', 'profile', 'topFilms', 'topRewatches', 'topDirectors', 'oldestFilm', 'newestFilm', 'firstFilm', 'lastFilm', 'heatmap', 'ratingDistribution']) {
      assert.deepEqual(result[key], baseline[key], `${locale}: ${key}`)
    }
    assert.equal(result.personality.accent, baseline.personality.accent)
  }
  assert.deepEqual(entries, inputSnapshot, 'analytics must not mutate diary entries')
})

test('default Portuguese keeps the original labels, copy and date presentation', () => {
  const result = summary([film({ year: 1984, watchedDate: '2026-03-07', rating: 5 })])
  assert.deepEqual(result.monthlyData.map(({ name }) => name), [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
  ])
  assert.deepEqual(result.monthlyData.map(({ short }) => short), ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'])
  assert.deepEqual(result.weekdayData.map(({ name }) => name), ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'])
  assert.deepEqual(result.weekdayData.map(({ short }) => short), ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'])
  assert.equal(result.busiestDay.label, '7 de março')
  assert.equal(result.streaks.startLabel, '7 de março')
  assert.equal(result.streaks.endLabel, '7 de março')
  assert.equal(result.favoriteDecade.label, '1980s')
  assert.deepEqual(result.criticProfile, {
    label: 'Coração Generoso',
    desc: 'Você encontra magia quase em toda tela que se acende.',
  })
  assert.deepEqual(result.personality, {
    title: 'Arqueólogo da Película',
    subtitle: 'Seu radar apontou forte para os 1980s, onde mora o charme clássico.',
    accent: 'blue',
    traits: ['Sessões Selecionadas', 'Viajante do Tempo', 'Nostálgico dos 1980s'],
  })
  assert.equal(result.profile.displayName, 'Cinéfilo')
})

test('calendar, decade and fallback profile labels are localized', () => {
  const expected = {
    en: ['March', 'Mar', 'Saturday', 'Sat', 'March 7', '1980s', 'Film lover'],
    'zh-CN': ['三月', '3月', '星期六', '周六', '3月7日', '1980年代', '影迷'],
    ja: ['3月', '3月', '土曜日', '土', '3月7日', '1980年代', '映画好き'],
  }
  for (const [locale, [month, shortMonth, weekday, shortWeekday, date, decade, displayName]] of Object.entries(expected)) {
    const result = summary([film({ watchedDate: '2026-03-07', year: 1984 })], locale)
    assert.equal(result.mostActiveMonth.name, month, locale)
    assert.equal(result.mostActiveMonth.short, shortMonth, locale)
    assert.equal(result.mostActiveWeekday.name, weekday, locale)
    assert.equal(result.mostActiveWeekday.short, shortWeekday, locale)
    assert.equal(result.busiestDay.label, date, locale)
    assert.equal(result.streaks.startLabel, date, locale)
    assert.equal(result.streaks.endLabel, date, locale)
    assert.equal(result.favoriteDecade.label, decade, locale)
    assert.equal(result.profile.displayName, displayName, locale)
    assert.ok(result.personality.subtitle.includes(decade), locale)
    assert.ok(result.personality.traits.some((trait) => trait.includes(decade)), locale)
  }
})

test('every critic category is translated without changing its threshold', () => {
  const ratings = [
    [null], [4, 4, 4, 4.5, 4.5], [3.5, 3.5, 3.5, 3.5, 4],
    [3, 3, 3, 3, 3.5], [2.5, 2.5, 2.5, 2.5, 3], [2.5],
  ]
  const expectedLabels = {
    'pt-BR': ['Mistério Silencioso', 'Coração Generoso', 'Curador Otimista', 'Crítico Equilibrado', 'Olhar Exigente', 'Rigor de Festival'],
    en: ['Silent Mystery', 'Generous Heart', 'Optimistic Curator', 'Balanced Critic', 'Discerning Eye', 'Festival Standards'],
    'zh-CN': ['沉默的谜', '慷慨之心', '乐观的选片人', '公正的影评人', '挑剔的眼光', '电影节级的严苛'],
    ja: ['静かなミステリー', '寛大な心', '前向きなキュレーター', 'バランス派の批評家', '厳しい審美眼', '映画祭級の厳格さ'],
  }
  for (const [index, values] of ratings.entries()) {
    const entries = values.map((rating) => film({ rating }))
    const baseline = summary(entries)
    for (const locale of LOCALES) {
      const result = summary(entries, locale)
      assert.equal(result.criticProfile.label, expectedLabels[locale][index])
      assert.ok(result.criticProfile.desc.length > 0)
      if (locale !== 'pt-BR') assert.notEqual(result.criticProfile.desc, baseline.criticProfile.desc)
      assert.deepEqual(numericShape(result), numericShape(baseline))
    }
  }
})

test('all personalities preserve rule precedence and translate their title and subtitle', () => {
  const scenarios = [
    [film()],
    repeated(180, { rewatch: true, year: 1980 }),
    [film({ rewatch: true, year: 1980 })],
    consecutive(10, { year: 1980 }),
    consecutive(10, { rating: 2 }),
    [film({ rating: 3, watchedDate: '2026-03-06' })],
    [film({ rating: 4, watchedDate: '2026-03-06' })],
    [film({ watchedDate: '2026-03-06' })],
  ]
  const expectedTitles = {
    'pt-BR': ['Cinéfilo de Sofá', 'Projetor Ambulante', 'Guardião dos Rewatches', 'Arqueólogo da Película', 'Maratonista de Ouro', 'Jurado de Cannes', 'Entusiasta da Sétima Arte', 'Ritual de Fim de Semana'],
    en: ['Couch Cinephile', 'Walking Projector', 'Keeper of Rewatches', 'Film Archaeologist', 'Golden Marathoner', 'Cannes Juror', 'Cinema Enthusiast', 'Weekend Ritual'],
    'zh-CN': ['沙发上的影迷', '行走的放映机', '重温电影的守护者', '胶片考古学家', '金牌观影马拉松选手', '戛纳评审', '第七艺术爱好者', '周末观影仪式'],
    ja: ['ソファのシネフィル', '歩く映写機', '再鑑賞の守り人', 'フィルムの考古学者', '金メダル級の映画マラソンランナー', 'カンヌの審査員', '第七芸術の愛好家', '週末の映画習慣'],
  }
  for (const [index, entries] of scenarios.entries()) {
    const baseline = summary(entries)
    for (const locale of LOCALES) {
      const result = summary(entries, locale)
      assert.equal(result.personality.title, expectedTitles[locale][index])
      assert.equal(typeof result.personality.subtitle, 'string')
      assert.ok(result.personality.subtitle.length > 0)
      if (locale !== 'pt-BR') assert.notEqual(result.personality.subtitle, baseline.personality.subtitle)
      assert.equal(result.personality.accent, baseline.personality.accent)
      assert.deepEqual(numericShape(result), numericShape(baseline))
    }
  }
  assert.equal(summary(scenarios[7], 'en').personality.subtitle, 'When Friday arrives, nothing beats pressing play.')
  assert.equal(summary(scenarios[7], 'zh-CN').personality.subtitle, '到了星期五，没有什么比按下播放键更美好。')
  assert.equal(summary(scenarios[7], 'ja').personality.subtitle, '金曜日が来たら、再生ボタンを押すのが何よりの楽しみ。')
})

test('trait thresholds, dynamic streaks, nostalgia and four-trait cap remain intact', () => {
  const counts = [1, 39, 40, 79, 80, 149, 150]
  const expected = ['Selective Screenings', 'Selective Screenings', 'Steady Pace', 'Steady Pace', 'Screening Regular', 'Screening Regular', 'Relentless Marathoner']
  for (const [index, count] of counts.entries()) {
    const entries = repeated(count)
    assert.equal(summary(entries, 'en').personality.traits[0], expected[index])
    const portuguese = summary(entries).personality.traits[0]
    for (const locale of LOCALES.slice(1)) assert.notEqual(summary(entries, locale).personality.traits[0], portuguese)
  }
  const entries = consecutive(7, { year: 1984 })
  const expectedTraits = {
    'pt-BR': ['Sessões Selecionadas', 'Sequência de 7 dias', 'Viajante do Tempo', 'Nostálgico dos 1980s'],
    en: ['Selective Screenings', '7-day streak', 'Time Traveler', 'Nostalgic for the 1980s'],
    'zh-CN': ['精挑细选的场次', '连续观影7天', '时光旅行者', '怀念1980年代'],
    ja: ['厳選した鑑賞時間', '7日連続鑑賞', 'タイムトラベラー', '1980年代への郷愁'],
  }
  for (const locale of LOCALES) {
    assert.deepEqual(summary(entries, locale).personality.traits, expectedTraits[locale])
    const capped = summary(consecutive(10, { year: 1984, rewatch: true, liked: true }), locale)
    assert.equal(capped.personality.traits.length, 4)
    assert.equal(capped.personality.traits[3].includes('10'), true)
    if (locale !== 'pt-BR') {
      const baseline = summary(consecutive(10, { year: 1984, rewatch: true, liked: true }))
      capped.personality.traits.forEach((trait, i) => assert.notEqual(trait, baseline.personality.traits[i]))
    }
  }
})

test('unknown and missing locales fall back to the exact default Portuguese result', () => {
  const entries = consecutive(7, { year: 1984 })
  const baseline = summary(entries)
  for (const locale of [undefined, null, '', 'fr', 'en-US', 'not-a_locale', '__proto__', 'constructor']) {
    assert.deepEqual(summary(entries, locale), baseline, String(locale))
  }
})

test('missing, malformed and impossible dates cannot enter any selected year', () => {
  const invalidDates = [
    undefined, null, '', 20260302, {}, 'not-a-date', '2026', '2026-03', '2026-3-2',
    '2026-00-01', '2026-13-01', '2026-01-00', '2026-04-31', '2026-02-29',
    '2026-02-30', '2026-12-32', '2026-03-02-extra', '2026-03-02T00:00:00Z',
  ]
  const invalidEntries = invalidDates.map((watchedDate) => film({ watchedDate }))
  for (const year of [2025, 2026, 2027]) {
    const result = summary(invalidEntries, 'en', { year })
    assert.equal(result.totals.logs, 0)
    assert.equal(result.totals.activeDays, 0)
    assert.equal(result.firstFilm, null)
    assert.equal(result.lastFilm, null)
    assert.equal(result.busiestDay, null)
    assert.deepEqual(result.streaks, { longest: 0, startLabel: '', endLabel: '' })
    assert.ok(result.heatmap.every(({ count }) => count === 0))
  }
  const result = summary([...invalidEntries, film(), film({ watchedDate: '2025-12-31' })], 'ja')
  assert.equal(result.totals.logs, 1)
  assert.equal(result.totals.activeDays, 1)
  assert.equal(result.monthlyData[2].count, 1)
})

test('leap days, year boundaries and DST-spanning streaks keep local calendar dates', () => {
  const entries = ['2023-12-31', '2024-02-28', '2024-02-29', '2024-03-01', '2024-12-31', '2025-01-01']
    .map((watchedDate) => film({ watchedDate }))
  for (const locale of LOCALES) {
    const result = summary(entries, locale, { year: 2024 })
    assert.equal(result.totals.logs, 4)
    assert.equal(result.heatmap.length, 366)
    assert.equal(result.streaks.longest, 3)
    assert.equal(result.monthlyData[1].count, 2)
    assert.equal(result.heatmap.find(({ date }) => date === '2024-02-29').count, 1)
    assert.equal(result.lastFilm.watchedDate, '2024-12-31')
    assert.equal(summary(consecutive(10), locale).streaks.longest, 10)
  }
})

test('empty input is valid and has localized copy without invented activity', () => {
  for (const locale of LOCALES) {
    const result = summary(undefined, locale)
    assert.equal(result.totals.logs, 0)
    assert.equal(result.totals.avgRating, null)
    assert.equal(result.favoriteDecade, null)
    assert.equal(result.busiestDay, null)
    assert.deepEqual(result.topFilms, [])
    assert.deepEqual(result.streaks, { longest: 0, startLabel: '', endLabel: '' })
    assert.equal(result.heatmap.length, 365)
    assert.ok(result.criticProfile.label)
    assert.ok(result.personality.title)
  }
})
