import JSZip from 'jszip'

const HISTORY_FILES = ['diary.csv', 'ratings.csv', 'watched.csv']
const EXPORT_FILES = [...HISTORY_FILES, 'profile.csv', 'reviews.csv', 'likes/films.csv']
const ERROR_MESSAGES = {
  no_files: 'Nenhum arquivo selecionado.',
  mixed_archive_input: 'Selecione apenas um ZIP, ou os arquivos CSV/pasta, sem misturá-los.',
  unsupported_input: 'Envie o ZIP oficial, a pasta descompactada ou arquivos CSV do Letterboxd.',
  invalid_zip: 'Não foi possível abrir o ZIP. Exporte e baixe seus dados novamente.',
  unreadable_file: 'Não foi possível ler um dos arquivos selecionados.',
  missing_history: 'Não encontramos diary.csv, ratings.csv ou watched.csv na raiz da exportação.',
  ambiguous_export: 'Há mais de uma exportação ou arquivos duplicados. Selecione uma única exportação.',
  malformed_csv: 'Um CSV contém aspas ou linhas inválidas. Use os arquivos originais da exportação.',
  invalid_csv_headers: 'Um CSV não contém as colunas esperadas da exportação do Letterboxd.',
  empty_dataset: 'O arquivo de histórico está vazio.',
  no_valid_entries: 'O histórico não contém sessões com título e data válidos.',
}

function importError(code, dataset) {
  const error = new Error(ERROR_MESSAGES[code])
  error.code = code
  if (dataset) error.dataset = dataset
  return error
}

function warningCollector() {
  const warnings = []
  return {
    warnings,
    add(code, dataset, count = 1) {
      const existing = warnings.find((w) => w.code === code && w.dataset === dataset)
      if (existing) existing.count += count
      else warnings.push({ code, count, dataset })
    },
  }
}

// Parse records, not lines: quoted reviews can contain commas, escaped quotes,
// and newlines. Reject broken records instead of silently shifting columns.
function parseCsv(text, dataset) {
  const source = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  if (!source.trim()) return { headers: [], rows: [] }
  const records = []
  let record = []
  let field = ''
  let quoted = false
  let closed = false
  const endField = () => {
    record.push(field.trim())
    field = ''
    closed = false
  }
  const endRecord = () => {
    endField()
    if (record.some((value) => value !== '')) records.push(record)
    record = []
  }

  for (let i = 0; i < source.length; i += 1) {
    const char = source[i]
    if (quoted) {
      if (char === '"') {
        if (source[i + 1] === '"') {
          field += '"'
          i += 1
        } else {
          quoted = false
          closed = true
        }
      } else field += char
    } else if (char === ',') endField()
    else if (char === '\n') endRecord()
    else if (char === '"' && field === '' && !closed) quoted = true
    else if (closed && /[ \t]/.test(char)) continue
    else if (closed || char === '"') throw importError('malformed_csv', dataset)
    else field += char
  }
  if (quoted) throw importError('malformed_csv', dataset)
  endRecord()
  if (!records.length) return { headers: [], rows: [] }
  const [headers, ...values] = records
  if (headers.some((header) => !header) || new Set(headers).size !== headers.length) {
    throw importError('invalid_csv_headers', dataset)
  }
  const rows = values.map((cells) => {
    if (cells.length !== headers.length) throw importError('malformed_csv', dataset)
    return Object.fromEntries(headers.map((header, index) => [header, cells[index]]))
  })
  return { headers, rows }
}

function validateHeaders(table, dataset) {
  if (!table.headers.length) return
  const has = (name) => table.headers.includes(name)
  if (dataset === 'profile.csv') return
  const hasTitle = has('Name') || has('Title')
  const valid = hasTitle && (
    dataset === 'diary.csv' ? has('Watched Date') :
    dataset === 'ratings.csv' ? has('Date') && has('Rating') :
    dataset === 'watched.csv' ? has('Date') : true
  )
  if (!valid) throw importError('invalid_csv_headers', dataset)
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false
  const [year, month, day] = value.split('-').map(Number)
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  return year > 0 && month >= 1 && month <= 12 && day >= 1 && day <= days[month - 1]
}

function parseRating(value, dataset, notices) {
  if (!value) return null
  const rating = Number(value)
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) ||
      !Number.isFinite(rating) || rating < 0.5 || rating > 5 || !Number.isInteger(rating * 2)) {
    notices.add('invalid_rating', dataset)
    return null
  }
  return rating
}

function filmRows(table, dataset, notices, withRatings = false) {
  return (table?.rows || []).flatMap((row) => {
    const title = row.Name || row.Title
    if (!title) {
      notices.add('missing_title', dataset)
      return []
    }
    let year = null
    if (row.Year) {
      if (/^\d{1,4}$/.test(row.Year) && Number(row.Year) > 0) year = Number(row.Year)
      else notices.add('invalid_release_year', dataset)
    }
    return [{
      row, title, year,
      key: JSON.stringify([title.toLowerCase().normalize('NFC'), year]),
      rating: withRatings ? parseRating(row.Rating, dataset, notices) : null,
    }]
  })
}

function normalizeUri(value) {
  return String(value || '').trim().replace(/^http:\/\//i, 'https://').replace(/[?#].*$/, '').replace(/\/+$/, '')
}

function isFilmUri(uri) {
  return /^https:\/\/(?:www\.)?letterboxd\.com\/film\/[^/]+$/i.test(uri)
}

// Each review belongs to at most one session. Match exact log URIs first, then
// film + Watched Date (never the review's creation Date). The two passes keep
// a date-only match from taking the session of a more precise URI match.
function attachReviews(sessions, reviews, notices, isDiary) {
  const byUri = new Map()
  const byFilmDate = new Map()
  const addToIndex = (index, key, session) => {
    if (!index.has(key)) index.set(key, [])
    index.get(key).push(session)
  }
  for (const session of sessions) {
    if (session.uri) addToIndex(byUri, session.uri, session)
    addToIndex(byFilmDate, `${session.key}__${session.entry.watchedDate}`, session)
  }
  const pending = []
  for (const review of reviews) {
    if ('Review' in review.row && !review.row.Review) continue
    const date = review.row['Watched Date'] || ''
    if (date && !validDate(date)) {
      notices.add('invalid_date', 'reviews.csv')
      continue
    }
    const uri = normalizeUri(review.row['Letterboxd URI'])
    const matches = (byUri.get(uri) || []).filter((session) =>
      !session.entry.hasReview && (!date || (isDiary && session.entry.watchedDate === date))
    )
    if (matches.length === 1 && (date || !isFilmUri(uri))) {
      matches[0].entry.hasReview = true
    } else pending.push({ review, date })
  }
  for (const { review, date } of pending) {
    const matches = isDiary && date ? (byFilmDate.get(`${review.key}__${date}`) || []).filter((session) =>
      !session.entry.hasReview
    ) : []
    // Repeated sessions on one day remain distinct, even if the export does not
    // identify which of them was reviewed. Prefer matching creation dates.
    const match = matches.find((session) => session.row.Date === review.row.Date) || matches[0]
    if (match) match.entry.hasReview = true
    else notices.add('unmatched_review', 'reviews.csv')
  }
}

async function buildPayloadFromReaders(getText, targetYear, fallbackName) {
  const notices = warningCollector()
  const tables = new Map()
  for (const dataset of EXPORT_FILES) {
    let text
    try {
      text = await getText(dataset)
    } catch {
      throw importError('unreadable_file', dataset)
    }
    if (text === null) continue
    if (typeof text !== 'string') throw importError('unreadable_file', dataset)
    const table = parseCsv(text, dataset)
    validateHeaders(table, dataset)
    tables.set(dataset, table)
  }

  // Presence, rather than the number of valid rows, determines the source.
  // An empty/broken diary must not become invented watches from ratings.csv.
  const datasetUsed = tables.has('diary.csv') ? 'diary.csv' :
    HISTORY_FILES.find((dataset) => tables.get(dataset)?.rows.length) ||
    HISTORY_FILES.find((dataset) => tables.has(dataset))
  if (!datasetUsed) throw importError('missing_history')
  if (!tables.get(datasetUsed).rows.length) throw importError('empty_dataset', datasetUsed)

  const profileRow = tables.get('profile.csv')?.rows[0] || {}
  const fullName = [profileRow['Given Name'], profileRow['Family Name']].filter(Boolean).join(' ')
  const profile = {
    username: profileRow.Username || fallbackName,
    displayName: fullName || profileRow.Username || fallbackName,
    avatarUrl: null,
    totalAllTimeFilms: null,
  }
  const likedSet = new Set(filmRows(tables.get('likes/films.csv'), 'likes/films.csv', notices).map((film) => film.key))
  const ratings = filmRows(tables.get('ratings.csv'), 'ratings.csv', notices, true)
  const ratingsMap = new Map(ratings.map((film) => [film.key, film.rating]))
  const watched = filmRows(tables.get('watched.csv'), 'watched.csv', notices)
  if (watched.length) profile.totalAllTimeFilms = new Set(watched.map((film) => film.key)).size
  const reviews = filmRows(tables.get('reviews.csv'), 'reviews.csv', notices)
  const isDiary = datasetUsed === 'diary.csv'
  const films = isDiary ? filmRows(tables.get(datasetUsed), datasetUsed, notices, true) :
    datasetUsed === 'ratings.csv' ? ratings : watched
  const sessions = []
  for (const film of films) {
    const { row, title, year, key } = film
    const watchedDate = isDiary ? row['Watched Date'] : row.Date
    if (!validDate(watchedDate)) {
      notices.add('invalid_date', datasetUsed)
      continue
    }
    const slug = `${title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, '-')}-${year || 'x'}`
    sessions.push({
      row, key, uri: normalizeUri(row['Letterboxd URI']),
      entry: {
        title, year, slug, watchedDate,
        // A blank diary Rating is an unrated session, not the film's latest rating.
        rating: 'Rating' in row ? film.rating : ratingsMap.get(key) ?? null,
        liked: likedSet.has(key),
        rewatch: String(row.Rewatch || '').toLowerCase() === 'yes',
        hasReview: false,
        runtime: null,
        filmUrl: row['Letterboxd URI'] || null,
      },
    })
  }
  if (!sessions.length) throw importError('no_valid_entries', datasetUsed)
  if (!isDiary) notices.add('activity_dates', datasetUsed, sessions.length)
  attachReviews(sessions, reviews, notices, isDiary)
  const entries = sessions.map((session) => session.entry)
  const availableYears = [...new Set(entries.map((entry) => Number(entry.watchedDate.slice(0, 4))))].sort((a, b) => b - a)
  const requestedYear = Number(targetYear)
  const year = availableYears.includes(requestedYear) ? requestedYear : availableYears[0]
  if (targetYear !== undefined && targetYear !== null && year !== requestedYear) notices.add('year_fallback', datasetUsed)
  return { source: 'file', datasetUsed, year, availableYears, profile, entries, warnings: notices.warnings }
}

function guessUsernameFromName(name) {
  const match = String(name || '').match(/letterboxd-([a-z0-9_-]+?)-\d{4}/i)
  return match ? match[1] : 'seu_perfil'
}

function normalizePath(path) {
  const parts = String(path || '').replace(/\\/g, '/').split('/').filter((part) => part && part !== '.')
  if (parts.some((part) => part === '..' || part.startsWith('.'))) return null
  if (parts.some((part) => part.toLowerCase() === '__macosx')) return null
  return parts.join('/').toLowerCase()
}

function exportReader(records) {
  const normalized = records.flatMap((record) => {
    const path = normalizePath(record.path)
    return path ? [{ ...record, path }] : []
  })
  const roots = new Set()
  for (const { path } of normalized) {
    const parts = path.split('/')
    if (!HISTORY_FILES.includes(parts.pop())) continue
    // List exports are CSVs too; their filenames are user-controlled and must
    // not masquerade as diary.csv, ratings.csv, or watched.csv.
    if (parts.some((part) => ['lists', 'likes', 'comments', 'deleted'].includes(part))) continue
    roots.add(parts.length ? `${parts.join('/')}/` : '')
  }
  if (!roots.size) throw importError('missing_history')
  const depth = (root) => root.split('/').filter(Boolean).length
  const shallowest = Math.min(...[...roots].map(depth))
  const candidates = [...roots].filter((root) => depth(root) === shallowest)
  if (candidates.length !== 1) throw importError('ambiguous_export')
  const root = candidates[0]
  const readers = new Map()
  for (const dataset of EXPORT_FILES) {
    const matches = normalized.filter((record) => record.path === `${root}${dataset}`)
    if (matches.length > 1) throw importError('ambiguous_export', dataset)
    if (matches[0]) readers.set(dataset, matches[0].read)
  }
  return (dataset) => readers.has(dataset) ? readers.get(dataset)() : null
}

/**
 * Parse an official ZIP, extracted folder (FileList/array), or named CSV files
 * locally. Errors expose .code/.dataset and warnings contain localization codes.
 */
export async function parseLetterboxdInput(input, targetYear) {
  const files = typeof input?.name === 'string' ? [input] : Array.from(input || [])
  if (!files.length) throw importError('no_files')
  const extension = (file) => String(file?.name || '').toLowerCase()
  const archives = files.filter((file) => extension(file).endsWith('.zip'))
  if (archives.length && files.length !== 1) throw importError('mixed_archive_input')
  if (archives.length) {
    const file = archives[0]
    let zip
    try {
      const data = typeof file.arrayBuffer === 'function' ? await file.arrayBuffer() : file
      zip = await JSZip.loadAsync(data, { checkCRC32: true })
    } catch {
      throw importError('invalid_zip')
    }
    const records = Object.values(zip.files).filter((entry) => !entry.dir).map((entry) => ({
      path: entry.unsafeOriginalName || entry.name,
      read: () => entry.async('string'),
    }))
    return buildPayloadFromReaders(exportReader(records), targetYear, guessUsernameFromName(file.name))
  }
  const csvFiles = files.filter((file) => extension(file).endsWith('.csv'))
  if (!csvFiles.length) throw importError('unsupported_input')
  const records = csvFiles.map((file) => ({
    path: file.webkitRelativePath || file.name,
    read: () => file.text(),
  }))
  const hint = csvFiles[0].webkitRelativePath || csvFiles[0].name
  return buildPayloadFromReaders(exportReader(records), targetYear, guessUsernameFromName(hint))
}
