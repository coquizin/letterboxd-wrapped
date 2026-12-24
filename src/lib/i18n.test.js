import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFile } from 'node:fs/promises'
import { LANGUAGES, messages, normalizeLocale, translate } from './i18n.js'
import { pngFilename } from './exportPng.js'

test('every UI and import message has four translations with matching placeholders', () => {
  const placeholders = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort()
  for (const [key, values] of Object.entries(messages)) {
    assert.equal(values.length, LANGUAGES.length, key)
    for (const value of values) {
      assert.ok(typeof value === 'string' && value.length > 0, key)
      assert.deepEqual(placeholders(value), placeholders(values[0]), key)
    }
  }
})

test('unknown locale falls back to Portuguese and variables interpolate', () => {
  assert.equal(normalizeLocale('xx'), 'pt-BR')
  assert.equal(translate('en', 'demo', { year: 2026 }), 'Try the 2026 demo')
  assert.equal(translate('xx', 'back'), 'Voltar')
})

test('all static translation keys used by React components exist', async () => {
  for (const file of ['LandingPage', 'WrappedSlides', 'WrappedViewer', 'I18n']) {
    const source = await readFile(new URL(`../components/${file}.jsx`, import.meta.url), 'utf8')
    for (const [, key] of source.matchAll(/\bt\('([^']+)'/g)) assert.ok(messages[key], `${file}: ${key}`)
  }
})

test('PNG names identify the card, year, language and aspect ratio safely', () => {
  assert.equal(pngFilename({ username: '../cinema', year: 2026, card: 'ratings', locale: 'ja', square: true }),
    'letterwrapped----cinema-2026-ratings-ja-square.png')
  assert.equal(pngFilename({ username: 'filmfan', year: 2025, card: 'cover', locale: 'zh-CN' }),
    'letterwrapped-filmfan-2025-cover-zh-CN-story.png')
})
