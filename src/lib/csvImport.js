import JSZip from 'jszip'

function parseCsvLine(line) {
  const result = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i += 1
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current)
      current = ''
    } else {
      current += ch
    }
  }
  result.push(current)
  return result
}

function parseCsv(text) {
  if (!text) return []
  const cleaned = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  const lines = cleaned.split('\n')
  if (!lines.length) return []
  const headers = parseCsvLine(lines[0]).map((h) => h.trim())
  const rows = []
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue
    const values = parseCsvLine(lines[i])
    const obj = {}
    headers.forEach((h, idx) => {
      obj[h] = (values[idx] || '').trim()
    })
    rows.push(obj)
  }
  return rows
}

function makeFilmKey(title, year) {
  return `${String(title || '').toLowerCase().trim()}__${year || ''}`
}

function normalizeRows(
  rows,
  fallbackYear,
  { likedSet = new Set(), reviewedSet = new Set(), ratingsMap = new Map() } = {}
) {
  return rows
    .map((r) => {
      const title = r.Name || r.Title || ''
      if (!title) return null
      const year = r.Year ? Number(r.Year) : null
      const watchedDate = r['Watched Date'] || r.Date || `${fallbackYear}-01-01`
      const filmKey = makeFilmKey(title, year)

      const rawRating = r.Rating ? Number(r.Rating) : ratingsMap.get(filmKey)
      const rating =
        Number.isFinite(rawRating) && rawRating > 0 ? Number(rawRating) : null

      const rewatch = String(r.Rewatch || '').toLowerCase() === 'yes'
      const slug = `${title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')}-${year || 'x'}`

      return {
        title,
        year: Number.isFinite(year) ? year : null,
        slug,
        watchedDate,
        rating,
        liked: likedSet.has(filmKey),
        rewatch,
        hasReview: reviewedSet.has(filmKey),
        runtime: null,
        filmUrl: r['Letterboxd URI'] || null,
      }
    })
    .filter(Boolean)
}

function extractYears(entries) {
  const years = new Set()
  for (const e of entries) {
    if (e.watchedDate && /^\d{4}/.test(e.watchedDate)) {
      const y = Number(e.watchedDate.slice(0, 4))
      if (y >= 1990 && y <= 2030) years.add(y)
    }
  }
  return Array.from(years).sort((a, b) => b - a)
}

async function buildPayloadFromReaders(getText, targetYear, fallbackName = 'seu_perfil') {
  let profile = {
    username: fallbackName,
    displayName: fallbackName,
    avatarUrl: null,
    totalAllTimeFilms: null,
  }

  const profileCsv = await getText('profile.csv')
  if (profileCsv) {
    const pRows = parseCsv(profileCsv)
    if (pRows[0]) {
      const p = pRows[0]
      const fullName = [p['Given Name'], p['Family Name']].filter(Boolean).join(' ').trim()
      profile = {
        username: p.Username || fallbackName,
        displayName: fullName || p.Username || fallbackName,
        avatarUrl: null,
        totalAllTimeFilms: null,
      }
    }
  }

  const likedSet = new Set()
  const likesCsv = await getText('likes/films.csv')
  if (likesCsv) {
    for (const r of parseCsv(likesCsv)) {
      if (r.Name) likedSet.add(makeFilmKey(r.Name, r.Year))
    }
  }

  const reviewedSet = new Set()
  const reviewsCsv = await getText('reviews.csv')
  if (reviewsCsv) {
    for (const r of parseCsv(reviewsCsv)) {
      if (r.Name) reviewedSet.add(makeFilmKey(r.Name, r.Year))
    }
  }

  const ratingsMap = new Map()
  const ratingsCsv = await getText('ratings.csv')
  const ratingsRows = ratingsCsv ? parseCsv(ratingsCsv) : []
  for (const r of ratingsRows) {
    if (r.Name && r.Rating) {
      ratingsMap.set(makeFilmKey(r.Name, r.Year), Number(r.Rating))
    }
  }

  const watchedCsv = await getText('watched.csv')
  const watchedRows = watchedCsv ? parseCsv(watchedCsv) : []
  if (watchedRows.length > 0) {
    profile.totalAllTimeFilms = watchedRows.length
  }

  const diaryCsv = await getText('diary.csv')
  const diaryRows = diaryCsv ? parseCsv(diaryCsv) : []

  let baseRows = []
  let datasetUsed = 'diary.csv'
  if (diaryRows.length > 0) {
    baseRows = diaryRows
    datasetUsed = 'diary.csv'
  } else if (ratingsRows.length > 0) {
    baseRows = ratingsRows
    datasetUsed = 'ratings.csv'
  } else if (watchedRows.length > 0) {
    baseRows = watchedRows
    datasetUsed = 'watched.csv'
  } else {
    throw new Error(
      'Não encontramos diary.csv, ratings.csv ou watched.csv no arquivo exportado do Letterboxd.'
    )
  }

  const entries = normalizeRows(baseRows, targetYear, {
    likedSet,
    reviewedSet,
    ratingsMap,
  })
  const availableYears = extractYears(entries)
  const resolvedYear = availableYears.includes(Number(targetYear))
    ? Number(targetYear)
    : availableYears[0] || Number(targetYear)

  return {
    source: 'file',
    datasetUsed,
    year: resolvedYear,
    availableYears,
    profile,
    entries,
  }
}

function guessUsernameFromName(name) {
  const match = String(name || '').match(/letterboxd-([a-z0-9_]+)-\d{4}/i)
  return match ? match[1] : 'seu_perfil'
}

/**
 * Parses an official Letterboxd export .zip, unpacked folder (FileList/array),
 * or single/multiple .csv files completely in the browser.
 */
export async function parseLetterboxdInput(input, targetYear) {
  const files = Array.from(input || [])
  if (!files.length) {
    throw new Error('Nenhum arquivo selecionado.')
  }

  // Single .zip archive
  if (files.length === 1 && files[0].name.toLowerCase().endsWith('.zip')) {
    const file = files[0]
    const zip = await JSZip.loadAsync(file)
    const getText = async (matchName) => {
      const normalized = matchName.toLowerCase()
      const entry = Object.values(zip.files).find((f) => {
        if (f.dir) return false
        const path = f.name.toLowerCase().replace(/\\/g, '/')
        return path === normalized || path.endsWith(`/${normalized}`)
      })
      return entry ? entry.async('string') : null
    }
    return buildPayloadFromReaders(getText, targetYear, guessUsernameFromName(file.name))
  }

  // Folder or multiple CSV files
  const csvFiles = files.filter((f) => f.name.toLowerCase().endsWith('.csv'))
  if (!csvFiles.length) {
    throw new Error(
      'Envie o arquivo .zip exportado do Letterboxd, a pasta descompactada ou um arquivo .csv (diary.csv / ratings.csv / watched.csv).'
    )
  }

  const getText = async (matchName) => {
    const normalized = matchName.toLowerCase()
    const match = csvFiles.find((f) => {
      const rel = (f.webkitRelativePath || f.name).toLowerCase().replace(/\\/g, '/')
      return rel === normalized || rel.endsWith(`/${normalized}`) || f.name.toLowerCase() === normalized
    })
    return match ? match.text() : null
  }

  const rootHint = csvFiles[0]?.webkitRelativePath || csvFiles[0]?.name || ''
  return buildPayloadFromReaders(getText, targetYear, guessUsernameFromName(rootHint))
}
