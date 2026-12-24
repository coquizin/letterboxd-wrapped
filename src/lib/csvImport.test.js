import assert from 'node:assert/strict'
import test from 'node:test'
import JSZip from 'jszip'
import { parseLetterboxdInput } from './csvImport.js'

const DIARY_HEADERS = ['Date', 'Name', 'Year', 'Letterboxd URI', 'Rating', 'Rewatch', 'Tags', 'Watched Date']
const REVIEW_HEADERS = [...DIARY_HEADERS, 'Review']
const RATING_HEADERS = ['Date', 'Name', 'Year', 'Letterboxd URI', 'Rating']
const FILM_HEADERS = ['Date', 'Name', 'Year', 'Letterboxd URI']

function csv(headers, rows, newline = '\n') {
  const cell = (value) => {
    const text = String(value ?? '')
    return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
  }
  return [headers, ...rows.map((row) => headers.map((key) => row[key]))]
    .map((row) => row.map(cell).join(',')).join(newline)
}

function file(path, text) {
  return {
    name: path.split('/').at(-1),
    webkitRelativePath: path.includes('/') ? path : '',
    text: async () => text,
  }
}

async function archive(contents, name = 'letterboxd-cine_test-2024-12-31.zip') {
  const zip = new JSZip()
  for (const [path, text] of Object.entries(contents)) zip.file(path, text)
  return Object.assign(await zip.generateAsync({ type: 'nodebuffer' }), { name })
}

function viewing(overrides = {}) {
  return {
    Date: '2024-06-02', Name: 'A Film', Year: '1999',
    'Letterboxd URI': 'https://letterboxd.com/cine_test/film/a-film/',
    Rating: '4', Rewatch: '', Tags: '', 'Watched Date': '2024-06-01',
    ...overrides,
  }
}

function warning(payload, code, dataset) {
  return payload.warnings.find((item) => item.code === code && (!dataset || item.dataset === dataset))
}

async function rejectsCode(input, code, dataset) {
  await assert.rejects(parseLetterboxdInput(input, 2024), (error) => {
    assert.equal(error.code, code)
    if (dataset) assert.equal(error.dataset, dataset)
    assert.ok(error.message)
    return true
  })
}

test('official full ZIP imports profile, session dates, likes, ratings and reviews locally', async () => {
  const first = viewing({ Name: 'A Film, "Part One"', 'Watched Date': '2024-01-15', Rating: '3.5' })
  const second = viewing({
    Name: first.Name, 'Letterboxd URI': 'https://letterboxd.com/cine_test/film/a-film/2/',
    Rewatch: 'Yes', Rating: '4.5', 'Watched Date': '2024-06-01',
  })
  const other = viewing({ Name: 'Other Film', Year: '2005', 'Letterboxd URI': 'https://boxd.it/another', Rating: '' })
  const input = await archive({
    'diary.csv': '\uFEFF' + csv(DIARY_HEADERS, [first, second, other], '\r\n'),
    'profile.csv': csv(['Username', 'Given Name', 'Family Name'], [{ Username: 'cine_test', 'Given Name': 'Test', 'Family Name': 'Viewer' }]),
    'ratings.csv': csv(RATING_HEADERS, [{ ...first, Rating: '5' }, { ...other, Rating: '2' }]),
    'watched.csv': csv(FILM_HEADERS, [first, other]),
    'likes/films.csv': csv(FILM_HEADERS, [first]),
    'reviews.csv': csv(REVIEW_HEADERS, [{ ...second, Review: 'First line, with "quotes".\r\n\r\nSecond line.' }], '\r\n'),
    'watchlist.csv': csv(FILM_HEADERS, [viewing({ Name: 'Not watched' })]),
    'lists/diary.csv': 'An unrelated list,not a diary',
    'README.txt': 'Export description',
  })
  const result = await parseLetterboxdInput([input], 2024)
  assert.equal(result.source, 'file')
  assert.equal(result.datasetUsed, 'diary.csv')
  assert.equal(result.year, 2024)
  assert.deepEqual(result.availableYears, [2024])
  assert.deepEqual(result.profile, { username: 'cine_test', displayName: 'Test Viewer', avatarUrl: null, totalAllTimeFilms: 2 })
  assert.equal(result.entries.length, 3)
  assert.deepEqual(result.entries.map((entry) => entry.rating), [3.5, 4.5, null])
  assert.deepEqual(result.entries.map((entry) => entry.hasReview), [false, true, false])
  assert.deepEqual(result.entries.map((entry) => entry.liked), [true, true, false])
  assert.equal(result.entries[0].title, 'A Film, "Part One"')
  assert.equal(result.entries[0].watchedDate, '2024-01-15')
  assert.equal(result.entries[1].rewatch, true)
  assert.equal(result.entries[0].runtime, null)
  assert.deepEqual(result.warnings, [])
})

test('extracted folders use canonical paths, regardless of input ordering', async () => {
  const root = 'letterboxd-folder_user-2024-12-31'
  const result = await parseLetterboxdInput([
    file(`${root}/lists/diary.csv`, 'malformed "list'),
    file(`${root}/lists/likes/films.csv`, 'malformed "list'),
    file(`${root}/unrelated/diary.csv`, 'malformed "nested file'),
    file(`${root}/diary.csv`, csv(DIARY_HEADERS, [viewing()])),
    file(`${root}/likes/films.csv`, csv(FILM_HEADERS, [viewing()])),
    file(`${root}/notes.txt`, 'Ignored non-CSV file'),
  ], 2024)
  assert.equal(result.entries.length, 1)
  assert.equal(result.entries[0].liked, true)
  assert.equal(result.profile.username, 'folder_user')
})

test('ZIP with wrapper directories and case-insensitive names selects the actual export root', async () => {
  const input = await archive({
    'Downloads/export/lists/diary.csv': 'broken "list',
    'Downloads/export/DIARY.CSV': csv(DIARY_HEADERS, [viewing()]),
    '__MACOSX/diary.csv': 'broken "metadata',
    'Downloads/export/likes/FILMS.CSV': csv(FILM_HEADERS, [viewing()]),
  })
  const result = await parseLetterboxdInput([input], 2024)
  assert.equal(result.entries[0].liked, true)
  assert.equal(result.entries.length, 1)
})

test('a nested list named diary.csv never overrides ratings or creates a history', async () => {
  const result = await parseLetterboxdInput([
    file('export/lists/diary.csv', csv(DIARY_HEADERS, [viewing({ Name: 'List item' })])),
    file('export/ratings.csv', csv(RATING_HEADERS, [viewing()])),
  ], 2024)
  assert.equal(result.datasetUsed, 'ratings.csv')
  assert.equal(result.entries[0].title, 'A Film')
  assert.equal(warning(result, 'activity_dates').count, 1)
  await rejectsCode([file('export/lists/diary.csv', csv(DIARY_HEADERS, [viewing()]))], 'missing_history')
})

test('never joins metadata from nested unrelated directories', async () => {
  const result = await parseLetterboxdInput([
    file('export/diary.csv', csv(DIARY_HEADERS, [viewing()])),
    file('export/lists/ratings.csv', 'bad "csv'),
    file('export/nested/reviews.csv', 'bad "csv'),
    file('export/nested/likes/films.csv', csv(FILM_HEADERS, [viewing()])),
  ], 2024)
  assert.equal(result.entries[0].liked, false)
  assert.equal(result.entries[0].hasReview, false)
})

test('multiple CSV files and a single file-like input remain supported', async () => {
  const result = await parseLetterboxdInput([
    file('ratings.csv', csv(RATING_HEADERS, [viewing({ Rating: '5' })])),
    file('diary.csv', csv(DIARY_HEADERS, [viewing()])),
  ], 2024)
  assert.equal(result.entries[0].rating, 4)
  const single = await parseLetterboxdInput(file('diary.csv', csv(DIARY_HEADERS, [viewing()])), 2024)
  assert.equal(single.entries.length, 1)
})

test('multiline reviews, escaped quotes, BOM and CRLF do not split records', async () => {
  const second = viewing({ Name: 'Second', 'Letterboxd URI': 'https://boxd.it/second', 'Watched Date': '2024-06-03' })
  const result = await parseLetterboxdInput([
    file('diary.csv', '\uFEFF' + csv(DIARY_HEADERS, [viewing(), second], '\r\n') + '\r\n'),
    file('reviews.csv', '\uFEFF' + csv(REVIEW_HEADERS, [
      { ...viewing(), Review: 'Comma, "quoted"\r\nline two\r\n\r\nline four' },
      { ...second, Review: 'The next review' },
    ], '\r\n')),
  ], 2024)
  assert.deepEqual(result.entries.map((entry) => entry.hasReview), [true, true])
  assert.deepEqual(result.warnings, [])
})

test('reviews match watched dates, never every watch or review creation dates', async () => {
  const first = viewing({ 'Watched Date': '2024-01-01', 'Letterboxd URI': 'https://boxd.it/session1' })
  const second = viewing({ 'Watched Date': '2024-02-01', 'Letterboxd URI': 'https://boxd.it/session2' })
  const result = await parseLetterboxdInput([
    file('diary.csv', csv(DIARY_HEADERS, [first, second])),
    file('reviews.csv', csv(REVIEW_HEADERS, [{
      ...second, Date: '2024-01-01', 'Letterboxd URI': 'https://letterboxd.com/film/a-film/', Review: 'Review',
    }])),
  ], 2024)
  assert.deepEqual(result.entries.map((entry) => entry.hasReview), [false, true])
})

test('one review never marks all repeated sessions on the same day', async () => {
  const result = await parseLetterboxdInput([
    file('diary.csv', csv(DIARY_HEADERS, [viewing(), viewing({ Rewatch: 'Yes' })])),
    file('reviews.csv', csv(REVIEW_HEADERS, [{ ...viewing(), Review: 'Once' }])),
  ], 2024)
  assert.equal(result.entries.length, 2)
  assert.equal(result.entries.filter((entry) => entry.hasReview).length, 1)
})

test('exact viewing URI matches take priority over date-only matches', async () => {
  const first = viewing({ 'Letterboxd URI': 'https://boxd.it/first' })
  const second = viewing({ 'Letterboxd URI': 'https://boxd.it/second', Rating: '5' })
  const result = await parseLetterboxdInput([
    file('diary.csv', csv(DIARY_HEADERS, [first, second])),
    file('reviews.csv', csv(REVIEW_HEADERS, [
      { ...first, 'Letterboxd URI': '', Review: 'Date match' },
      { ...first, 'Watched Date': '', Review: 'Exact session match' },
    ])),
  ], 2024)
  assert.deepEqual(result.entries.map((entry) => entry.hasReview), [true, true])
  assert.equal(warning(result, 'unmatched_review'), undefined)
})

test('an undated film-level review is not guessed onto a viewing', async () => {
  const uri = 'https://letterboxd.com/film/a-film/'
  const result = await parseLetterboxdInput([
    file('diary.csv', csv(DIARY_HEADERS, [viewing({ 'Letterboxd URI': uri })])),
    file('reviews.csv', csv(REVIEW_HEADERS, [{ ...viewing(), 'Letterboxd URI': uri, 'Watched Date': '', Review: 'Undated' }])),
  ], 2024)
  assert.equal(result.entries[0].hasReview, false)
  assert.equal(warning(result, 'unmatched_review').count, 1)
})

test('an ambiguous undated short URI does not mark arbitrary repeated sessions', async () => {
  const result = await parseLetterboxdInput([
    file('diary.csv', csv(DIARY_HEADERS, [
      viewing({ 'Letterboxd URI': 'https://boxd.it/shared', 'Watched Date': '2024-01-01' }),
      viewing({ 'Letterboxd URI': 'https://boxd.it/shared', 'Watched Date': '2024-02-01' }),
    ])),
    file('reviews.csv', csv(REVIEW_HEADERS, [{
      ...viewing(), 'Letterboxd URI': 'https://boxd.it/shared', 'Watched Date': '', Review: 'Undated',
    }])),
  ], 2024)
  assert.deepEqual(result.entries.map((entry) => entry.hasReview), [false, false])
  assert.equal(warning(result, 'unmatched_review').count, 1)
})

test('a unique viewing URI can associate a review without a watched date', async () => {
  const result = await parseLetterboxdInput([
    file('diary.csv', csv(DIARY_HEADERS, [viewing()])),
    file('reviews.csv', csv(REVIEW_HEADERS, [{
      ...viewing(), 'Watched Date': '', 'Letterboxd URI': 'http://letterboxd.com/cine_test/film/a-film/?ref=export', Review: 'Exact log',
    }])),
  ], 2024)
  assert.equal(result.entries[0].hasReview, true)
  assert.deepEqual(result.warnings, [])
})

test('Unicode titles retain distinct identities for analytics', async () => {
  const result = await parseLetterboxdInput([
    file('diary.csv', csv(DIARY_HEADERS, [
      viewing({ Name: '千と千尋の神隠し', Year: '2001' }),
      viewing({ Name: '花樣年華', Year: '2001' }),
      viewing({ Name: 'が', Year: '2001' }),
    ])),
  ], 2024)
  assert.equal(new Set(result.entries.map((entry) => entry.slug)).size, 3)
  assert.equal(result.entries[2].slug, 'が-2001')
})

test('standalone CR separators and trailing blank lines are supported', async () => {
  const result = await parseLetterboxdInput([
    file('diary.csv', csv(DIARY_HEADERS, [viewing()], '\r') + '\r\r\r'),
  ], 2024)
  assert.equal(result.entries.length, 1)
})

test('impossible or missing diary dates are skipped, not replaced by Date or target year', async () => {
  const invalid = ['', '2023-02-29', '2024-04-31', '2024-13-01', '2024-00-01', '2024-01-00', '0000-01-01', '2024-1-01', 'not-a-date']
  const result = await parseLetterboxdInput([
    file('diary.csv', csv(DIARY_HEADERS, [
      ...invalid.map((date) => viewing({ 'Watched Date': date })),
      viewing({ 'Watched Date': '2024-02-29' }),
    ])),
  ], 2024)
  assert.deepEqual(result.entries.map((entry) => entry.watchedDate), ['2024-02-29'])
  assert.equal(warning(result, 'invalid_date', 'diary.csv').count, invalid.length)
})

test('invalid review watched dates do not fall back to review creation dates', async () => {
  const result = await parseLetterboxdInput([
    file('diary.csv', csv(DIARY_HEADERS, [viewing()])),
    file('reviews.csv', csv(REVIEW_HEADERS, [{ ...viewing(), 'Watched Date': '2024-02-30', Review: 'Invalid date' }])),
  ], 2024)
  assert.equal(result.entries[0].hasReview, false)
  assert.equal(warning(result, 'invalid_date', 'reviews.csv').count, 1)
})

test('empty, malformed, or invalid diary never silently substitutes ratings', async () => {
  const ratings = file('ratings.csv', csv(RATING_HEADERS, [viewing()]))
  await rejectsCode([file('diary.csv', ''), ratings], 'empty_dataset', 'diary.csv')
  await rejectsCode([file('diary.csv', csv(DIARY_HEADERS, [])), ratings], 'empty_dataset', 'diary.csv')
  await rejectsCode([file('diary.csv', csv(DIARY_HEADERS, [viewing({ 'Watched Date': '' })])), ratings], 'no_valid_entries', 'diary.csv')
  await rejectsCode([file('diary.csv', 'Name,Date\nA Film,2024-01-01'), ratings], 'invalid_csv_headers', 'diary.csv')
  await rejectsCode([file('diary.csv', 'Name,Watched Date\n"unclosed,2024-01-01'), ratings], 'malformed_csv', 'diary.csv')
})

test('ratings must be half-star increments in the 0.5 to 5 range', async () => {
  const invalid = ['0', '-1', '5.5', '6', '100', 'NaN', 'Infinity', '4.2', '0x4', '4e0']
  const valid = ['', '0.5', '1', '3.5', '5', '4.0']
  const result = await parseLetterboxdInput([
    file('diary.csv', csv(DIARY_HEADERS, [...invalid, ...valid].map((Rating) => viewing({ Rating })))),
    file('ratings.csv', csv(RATING_HEADERS, [viewing({ Rating: '5' })])),
  ], 2024)
  assert.deepEqual(result.entries.map((entry) => entry.rating), [...invalid.map(() => null), null, 0.5, 1, 3.5, 5, 4])
  assert.equal(warning(result, 'invalid_rating', 'diary.csv').count, invalid.length)
})

test('invalid fallback ratings are discarded with a dataset-specific warning', async () => {
  const result = await parseLetterboxdInput([file('ratings.csv', csv(RATING_HEADERS, [viewing({ Rating: '6' })]))], 2024)
  assert.equal(result.entries[0].rating, null)
  assert.equal(warning(result, 'invalid_rating', 'ratings.csv').count, 1)
  assert.equal(warning(result, 'activity_dates', 'ratings.csv').count, 1)
})

test('a diary without a Rating column can use ratings metadata', async () => {
  const result = await parseLetterboxdInput([
    file('diary.csv', csv(DIARY_HEADERS.filter((key) => key !== 'Rating'), [viewing()])),
    file('ratings.csv', csv(RATING_HEADERS, [viewing({ Rating: '2.5' })])),
  ], 2024)
  assert.equal(result.entries[0].rating, 2.5)
})

test('ratings-only and watched-only inputs explicitly warn about activity dates', async () => {
  for (const dataset of ['ratings.csv', 'watched.csv']) {
    const result = await parseLetterboxdInput([
      file(dataset, csv(dataset === 'ratings.csv' ? RATING_HEADERS : FILM_HEADERS, [viewing({ Date: '1985-07-04' })])),
    ], 1985)
    assert.equal(result.datasetUsed, dataset)
    assert.equal(result.entries[0].watchedDate, '1985-07-04')
    assert.equal(result.year, 1985)
    assert.deepEqual(warning(result, 'activity_dates'), { code: 'activity_dates', count: 1, dataset })
  }
})

test('an empty ratings file does not suppress valid watched fallback data', async () => {
  const result = await parseLetterboxdInput([
    file('ratings.csv', csv(RATING_HEADERS, [])),
    file('watched.csv', csv(FILM_HEADERS, [viewing()])),
  ], 2024)
  assert.equal(result.datasetUsed, 'watched.csv')
  assert.equal(result.entries.length, 1)
})

test('activity datasets do not invent missing dates', async () => {
  await rejectsCode([file('ratings.csv', csv(RATING_HEADERS, [viewing({ Date: '' })]))], 'no_valid_entries', 'ratings.csv')
  await rejectsCode([file('watched.csv', csv(FILM_HEADERS, [viewing({ Date: '2024-02-30' })]))], 'no_valid_entries', 'watched.csv')
})

test('available years have no 1990–2030 cutoff and missing target year selects latest', async () => {
  const input = [file('diary.csv', csv(DIARY_HEADERS, [
    viewing({ 'Watched Date': '1988-05-01' }),
    viewing({ 'Watched Date': '2036-02-29' }),
  ]))]
  const result = await parseLetterboxdInput(input, 2024)
  assert.deepEqual(result.availableYears, [2036, 1988])
  assert.equal(result.year, 2036)
  assert.equal(warning(result, 'year_fallback').dataset, 'diary.csv')
  const earlier = await parseLetterboxdInput(input, '1988')
  assert.equal(earlier.year, 1988)
  assert.equal(warning(earlier, 'year_fallback'), undefined)
  const automatic = await parseLetterboxdInput(input)
  assert.equal(automatic.year, 2036)
  assert.equal(warning(automatic, 'year_fallback'), undefined)
})

test('missing titles are skipped and invalid release years become null', async () => {
  const result = await parseLetterboxdInput([
    file('diary.csv', csv(DIARY_HEADERS, [viewing({ Name: '' }), viewing({ Year: 'unknown' })])),
  ], 2024)
  assert.equal(result.entries.length, 1)
  assert.equal(result.entries[0].year, null)
  assert.equal(warning(result, 'missing_title').count, 1)
  assert.equal(warning(result, 'invalid_release_year').count, 1)
})

test('duplicate basenames and multiple export roots are rejected rather than picked arbitrarily', async () => {
  const diary = csv(DIARY_HEADERS, [viewing()])
  await rejectsCode([file('diary.csv', diary), file('diary.csv', diary)], 'ambiguous_export')
  await rejectsCode([file('export1/diary.csv', diary), file('export2/diary.csv', diary)], 'ambiguous_export')
})

test('ZIP traversal paths cannot become canonical export files', async () => {
  const input = await archive({ '../diary.csv': csv(DIARY_HEADERS, [viewing()]) })
  await rejectsCode([input], 'missing_history')
})

test('empty selections, unsupported files, and missing history produce stable errors', async () => {
  await rejectsCode([], 'no_files')
  await rejectsCode(null, 'no_files')
  await rejectsCode([file('photo.png', '')], 'unsupported_input')
  await rejectsCode([file('watchlist.csv', csv(FILM_HEADERS, [viewing()]))], 'missing_history')
  await rejectsCode([await archive({})], 'missing_history')
})

test('ZIP mixed with CSV or another ZIP is explicitly rejected', async () => {
  const input = await archive({ 'diary.csv': csv(DIARY_HEADERS, [viewing()]) })
  await rejectsCode([input, file('diary.csv', csv(DIARY_HEADERS, [viewing()]))], 'mixed_archive_input')
  await rejectsCode([input, input], 'mixed_archive_input')
})

test('corrupted ZIP data and failed CSV reads return useful codes', async () => {
  await rejectsCode([Object.assign(Buffer.from('not a zip'), { name: 'export.zip' })], 'invalid_zip')
  const unreadable = { name: 'diary.csv', text: async () => { throw new Error('read failed') } }
  await rejectsCode([unreadable], 'unreadable_file', 'diary.csv')
})

test('ZIP content checksum failure is detected', async () => {
  const input = await archive({ 'diary.csv': csv(DIARY_HEADERS, [viewing()]) })
  const offset = input.indexOf(Buffer.from('A Film'))
  assert.ok(offset > 0)
  input[offset] = 'B'.charCodeAt(0)
  await rejectsCode([input], 'invalid_zip')
})

test('malformed quoting, wrong row widths and duplicate headers are not silently accepted', async () => {
  for (const text of [
    'Name,Watched Date\n"Unclosed,2024-01-01',
    'Name,Watched Date\n"Film"oops,2024-01-01',
    'Name,Watched Date\nUnquoted"quote,2024-01-01',
    'Name,Watched Date\nFilm,2024-01-01,extra',
    'Name,Watched Date\nFilm',
  ]) await rejectsCode([file('diary.csv', text)], 'malformed_csv', 'diary.csv')
  await rejectsCode([file('diary.csv', 'Name,Name,Watched Date\nA,B,2024-01-01')], 'invalid_csv_headers', 'diary.csv')
  await rejectsCode([file('diary.csv', 'Name,,Watched Date\nA,B,2024-01-01')], 'invalid_csv_headers', 'diary.csv')
})
