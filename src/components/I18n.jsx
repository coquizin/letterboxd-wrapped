import { useEffect, useMemo, useState } from 'react'
import { LANGUAGES, normalizeLocale, translate } from '../lib/i18n'
import { I18nContext, useI18n } from '../lib/useI18n'
const STORAGE_KEY = 'letterwrapped-language'

export function I18nProvider({ children }) {
  const [locale, setLocale] = useState(() => {
    try { return normalizeLocale(localStorage.getItem(STORAGE_KEY)) }
    catch { return 'pt-BR' }
  })

  useEffect(() => {
    document.documentElement.lang = locale
    document.title = `LetterWrapped — ${translate(locale, 'coverKicker')}`
    try { localStorage.setItem(STORAGE_KEY, locale) } catch { /* Storage may be unavailable. */ }
  }, [locale])

  const value = useMemo(() => ({
    locale,
    setLocale: (next) => setLocale(normalizeLocale(next)),
    t: (key, values) => translate(locale, key, values),
    n: (number, digits) => new Intl.NumberFormat(locale, digits === undefined ? {} : {
      minimumFractionDigits: digits, maximumFractionDigits: digits,
    }).format(number),
  }), [locale])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function LanguageSelect({ disabled = false }) {
  const { locale, setLocale, t } = useI18n()
  return (
    <label className="language-picker">
      <span>{t('language')}</span>
      <select disabled={disabled} aria-label={t('language')} value={locale} onChange={(event) => setLocale(event.target.value)}>
        {LANGUAGES.map((language) => (
          <option key={language.locale} value={language.locale}>{language.label}</option>
        ))}
      </select>
    </label>
  )
}
