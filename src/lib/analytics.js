import { getAnalyticsLocale } from './analyticsLocale.js'

const RATING_BUCKETS = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]

const AVG_FALLBACK_RUNTIME_MIN = 112

function parseLocalDate(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null
  const [y, m, d] = dateStr.split('-').map(Number)
  if (!y || !m || !d) return null
  const date = new Date(`${dateStr}T00:00:00`)
  // Date constructors normalize impossible days (e.g. February 30) into March.
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null
  return date
}

function toDateKey(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function formatDate(dateStr, copy) {
  const dt = parseLocalDate(dateStr)
  return dt ? copy.formatDate(dt) : ''
}

function computeStreaks(sortedDateKeys) {
  if (!sortedDateKeys.length) {
    return { longest: 0, start: null, end: null }
  }
  let best = 1
  let bestStart = sortedDateKeys[0]
  let bestEnd = sortedDateKeys[0]

  let current = 1
  let currentStart = sortedDateKeys[0]

  for (let i = 1; i < sortedDateKeys.length; i++) {
    const prev = parseLocalDate(sortedDateKeys[i - 1])
    const curr = parseLocalDate(sortedDateKeys[i])
    const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24))
    if (diffDays === 1) {
      current += 1
      if (current > best) {
        best = current
        bestStart = currentStart
        bestEnd = sortedDateKeys[i]
      }
    } else if (diffDays > 1) {
      current = 1
      currentStart = sortedDateKeys[i]
    }
  }

  return { longest: best, start: bestStart, end: bestEnd }
}

function classifyCritic(avgRating, totalRated, copy) {
  let key = 'rigorous'
  if (!totalRated) key = 'silent'
  else if (avgRating >= 4.2) key = 'generous'
  else if (avgRating >= 3.6) key = 'optimistic'
  else if (avgRating >= 3.1) key = 'balanced'
  else if (avgRating >= 2.6) key = 'demanding'
  return { ...copy.critics[key] }
}

function buildPersonality(stats, copy) {
  const {
    totalLogs,
    rewatchPct,
    avgRating,
    favoriteDecade,
    longestStreak,
    likesPct,
    mostActiveWeekday,
    olderCountPct,
  } = stats

  const traits = []
  if (totalLogs >= 150) traits.push(copy.traits.marathon)
  else if (totalLogs >= 80) traits.push(copy.traits.regular)
  else if (totalLogs >= 40) traits.push(copy.traits.steady)
  else traits.push(copy.traits.selective)

  if (rewatchPct >= 25) traits.push(copy.traits.rewatch)
  if (likesPct >= 45) traits.push(copy.traits.likes)
  if (longestStreak >= 7) traits.push(copy.traits.streak(longestStreak))
  if (olderCountPct >= 35) traits.push(copy.traits.timeTraveler)
  if (favoriteDecade && favoriteDecade.decade <= 1990) {
    traits.push(copy.traits.nostalgic(favoriteDecade.label))
  }

  let key = 'default'
  let accent = 'orange'

  if (totalLogs >= 180) {
    key = 'prolific'
    accent = 'green'
  } else if (rewatchPct >= 28) {
    key = 'rewatch'
    accent = 'orange'
  } else if (favoriteDecade && favoriteDecade.decade <= 1980) {
    key = 'classic'
    accent = 'blue'
  } else if (longestStreak >= 10) {
    key = 'streak'
    accent = 'green'
  } else if (avgRating !== null && avgRating <= 3.0) {
    key = 'critical'
    accent = 'blue'
  } else if (avgRating !== null && avgRating >= 4.0) {
    key = 'enthusiast'
    accent = 'orange'
  } else if (mostActiveWeekday && (mostActiveWeekday.index === 5 || mostActiveWeekday.index === 6)) {
    key = 'weekend'
    accent = 'blue'
  }

  const { title, subtitle } = copy.personalities[key]
  return {
    title,
    subtitle: typeof subtitle === 'function'
      ? subtitle({ decade: favoriteDecade?.label, days: longestStreak, weekday: mostActiveWeekday?.name })
      : subtitle,
    accent,
    traits: traits.slice(0, 4),
  }
}

/**
 * Generates a full Wrapped summary from valid, dated diary entries for a target year.
 * Supported locales: pt-BR (default), en, zh-CN, ja. Unknown locales use pt-BR.
 */
export function buildWrappedAnalytics({ profile, entries, year, source = 'live', locale = 'pt-BR' }) {
  const copy = getAnalyticsLocale(locale)
  const targetYear = Number(year) || new Date().getFullYear()
  const yearEntries = (entries || [])
    .filter((e) => {
      const watchedDate = parseLocalDate(e.watchedDate)
      return watchedDate !== null && watchedDate.getFullYear() === targetYear
    })
    .sort((a, b) => (a.watchedDate || '').localeCompare(b.watchedDate || ''))

  const totalLogs = yearEntries.length
  const uniqueMap = new Map()
  const rewatchCounts = new Map()
  const ratingMap = new Map(RATING_BUCKETS.map((r) => [r, 0]))
  const monthCounts = Array(12).fill(0)
  const weekdayCounts = Array(7).fill(0)
  const decadeCounts = new Map()
  const dayCounts = new Map()
  const directorCounts = new Map()

  let totalMinutes = 0
  let knownRuntimeCount = 0
  let ratingSum = 0
  let ratedCount = 0
  let likedCount = 0
  let rewatchCount = 0
  let reviewCount = 0
  let olderThan2000Count = 0
  let releaseYearCount = 0

  let oldestFilm = null
  let newestFilm = null

  for (const entry of yearEntries) {
    const key = entry.slug || `${(entry.title || '').toLowerCase()}__${entry.year || ''}`
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, entry)
    }

    if (entry.rewatch) {
      rewatchCount += 1
      const prev = rewatchCounts.get(key) || { film: entry, count: 0 }
      prev.count += 1
      rewatchCounts.set(key, prev)
    }

    if (entry.liked) likedCount += 1
    if (entry.hasReview) reviewCount += 1

    const runtime = Number(entry.runtime)
    if (Number.isFinite(runtime) && runtime > 0) {
      totalMinutes += runtime
      knownRuntimeCount += 1
    } else {
      totalMinutes += AVG_FALLBACK_RUNTIME_MIN
    }

    if (typeof entry.rating === 'number' && entry.rating > 0) {
      const snapped = Math.round(entry.rating * 2) / 2
      if (ratingMap.has(snapped)) {
        ratingMap.set(snapped, ratingMap.get(snapped) + 1)
      }
      ratingSum += snapped
      ratedCount += 1
    }

    if (entry.watchedDate) {
      const dt = parseLocalDate(entry.watchedDate)
      if (dt) {
        monthCounts[dt.getMonth()] += 1
        weekdayCounts[dt.getDay()] += 1
        const dayKey = toDateKey(dt)
        dayCounts.set(dayKey, (dayCounts.get(dayKey) || 0) + 1)
      }
    }

    const releaseYear = Number(entry.year)
    if (Number.isFinite(releaseYear) && releaseYear >= 1888 && releaseYear <= targetYear + 1) {
      releaseYearCount += 1
      if (releaseYear < 2000) olderThan2000Count += 1
      const decade = Math.floor(releaseYear / 10) * 10
      decadeCounts.set(decade, (decadeCounts.get(decade) || 0) + 1)

      if (!oldestFilm || releaseYear < Number(oldestFilm.year)) oldestFilm = entry
      if (!newestFilm || releaseYear > Number(newestFilm.year)) newestFilm = entry
    }

    if (Array.isArray(entry.directors)) {
      for (const dir of entry.directors) {
        if (!dir) continue
        directorCounts.set(dir, (directorCounts.get(dir) || 0) + 1)
      }
    } else if (typeof entry.director === 'string' && entry.director.trim()) {
      const d = entry.director.trim()
      directorCounts.set(d, (directorCounts.get(d) || 0) + 1)
    }
  }

  const uniqueFilms = uniqueMap.size
  const totalHours = Math.round(totalMinutes / 60)
  const totalDays = Number((totalMinutes / 60 / 24).toFixed(1))
  const avgRating = ratedCount > 0 ? Number((ratingSum / ratedCount).toFixed(2)) : null
  const avgPerWeek = totalLogs > 0 ? Number((totalLogs / 52).toFixed(1)) : 0
  const rewatchPct = totalLogs > 0 ? Math.round((rewatchCount / totalLogs) * 100) : 0
  const likesPct = totalLogs > 0 ? Math.round((likedCount / totalLogs) * 100) : 0
  const olderCountPct = releaseYearCount > 0 ? Math.round((olderThan2000Count / releaseYearCount) * 100) : 0

  // Months
  const monthlyData = monthCounts.map((count, index) => ({
    index,
    name: copy.months[index],
    short: copy.monthsShort[index],
    count,
  }))
  const mostActiveMonth = monthlyData.reduce(
    (best, cur) => (cur.count > best.count ? cur : best),
    monthlyData[0]
  )

  // Weekdays
  const weekdayData = weekdayCounts.map((count, index) => ({
    index,
    name: copy.weekdays[index],
    short: copy.weekdaysShort[index],
    count,
  }))
  const mostActiveWeekday = weekdayData.reduce(
    (best, cur) => (cur.count > best.count ? cur : best),
    weekdayData[0]
  )

  // Ratings distribution
  const ratingDistribution = RATING_BUCKETS.map((rating) => ({
    rating,
    label: rating % 1 === 0 ? `${rating}` : `${rating}`,
    count: ratingMap.get(rating) || 0,
  }))
  const fiveStarCount = ratingMap.get(5) || 0

  // Decades sorted chronologically
  const decades = Array.from(decadeCounts.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([decade, count]) => ({
      decade,
      label: copy.decade(decade),
      count,
      pct: releaseYearCount > 0 ? Math.round((count / releaseYearCount) * 100) : 0,
    }))
  const favoriteDecade = decades.length
    ? decades.reduce((best, cur) => (cur.count > best.count ? cur : best), decades[0])
    : null

  // Top films (prioritize 5★ + liked, then high rating, then recent)
  const sortedTop = Array.from(uniqueMap.values())
    .filter((f) => typeof f.rating === 'number' && f.rating > 0)
    .sort((a, b) => {
      if ((b.rating || 0) !== (a.rating || 0)) return (b.rating || 0) - (a.rating || 0)
      if (Boolean(b.liked) !== Boolean(a.liked)) return b.liked ? 1 : -1
      return (a.watchedDate || '').localeCompare(b.watchedDate || '')
    })
  const topFilms = (sortedTop.length ? sortedTop : Array.from(uniqueMap.values())).slice(0, 5)

  // Top rewatches
  const topRewatches = Array.from(rewatchCounts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 4)
    .map((item) => ({ ...item.film, rewatchCount: item.count }))

  // Top directors
  const topDirectors = Array.from(directorCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }))

  // Heatmap & streaks
  const sortedDayKeys = Array.from(dayCounts.keys()).sort()
  const streaks = computeStreaks(sortedDayKeys)

  let busiestDay = null
  for (const [date, count] of dayCounts.entries()) {
    if (!busiestDay || count > busiestDay.count) {
      busiestDay = { date, count, label: formatDate(date, copy) }
    }
  }

  const heatmap = []
  const startDate = new Date(targetYear, 0, 1)
  const endDate = new Date(targetYear, 11, 31)
  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const key = toDateKey(d)
    heatmap.push({
      date: key,
      count: dayCounts.get(key) || 0,
      dayOfWeek: d.getDay(),
    })
  }

  const firstFilm = yearEntries[0] || null
  const lastFilm = yearEntries[yearEntries.length - 1] || null

  const criticProfile = classifyCritic(avgRating, ratedCount, copy)
  const personality = buildPersonality({
    totalLogs,
    rewatchPct,
    avgRating,
    favoriteDecade,
    longestStreak: streaks.longest,
    likesPct,
    mostActiveWeekday,
    olderCountPct,
  }, copy)

  return {
    source,
    year: targetYear,
    profile: {
      username: profile?.username || 'cinefilo',
      displayName: profile?.displayName || profile?.username || copy.defaultDisplayName,
      avatarUrl: profile?.avatarUrl || null,
      totalAllTimeFilms: profile?.totalAllTimeFilms || null,
    },
    totals: {
      logs: totalLogs,
      uniqueFilms,
      hours: totalHours,
      days: totalDays,
      runtimeIsEstimated: knownRuntimeCount < totalLogs * 0.6,
      avgPerWeek,
      likedCount,
      likesPct,
      rewatchCount,
      rewatchPct,
      reviewCount,
      ratedCount,
      avgRating,
      fiveStarCount,
      activeDays: dayCounts.size,
    },
    monthlyData,
    mostActiveMonth,
    weekdayData,
    mostActiveWeekday,
    ratingDistribution,
    criticProfile,
    decades,
    favoriteDecade,
    oldestFilm,
    newestFilm,
    firstFilm,
    lastFilm,
    topFilms,
    topRewatches,
    topDirectors,
    heatmap,
    streaks: {
      longest: streaks.longest,
      startLabel: formatDate(streaks.start, copy),
      endLabel: formatDate(streaks.end, copy),
    },
    busiestDay,
    personality,
  }
}
