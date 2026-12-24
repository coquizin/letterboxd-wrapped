import { useMemo, useRef, useState } from 'react'
import { I18nProvider } from './components/I18n'
import { useI18n } from './lib/useI18n'
import { LandingPage } from './components/LandingPage'
import { WrappedViewer } from './components/WrappedViewer'
import { buildWrappedAnalytics } from './lib/analytics'
import { getDemoPayload } from './lib/demoData'
import { messages } from './lib/i18n'

function WrappedApp() {
  const { locale, t } = useI18n()
  const [rawPayload, setRawPayload] = useState(null)
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear())
  const [loading, setLoading] = useState(false)
  const [errorCode, setErrorCode] = useState('')
  const importLock = useRef(false)

  const wrapped = useMemo(() => rawPayload ? buildWrappedAnalytics({
    profile: rawPayload.profile, entries: rawPayload.entries,
    year: selectedYear, source: rawPayload.source, locale,
  }) : null, [rawPayload, selectedYear, locale])

  const handleImportFiles = async (fileList, year) => {
    if (importLock.current) return
    importLock.current = true
    setLoading(true)
    setErrorCode('')
    try {
      const { parseLetterboxdInput } = await import('./lib/csvImport')
      const payload = await parseLetterboxdInput(fileList, year)
      const analytics = buildWrappedAnalytics({
        profile: payload.profile, entries: payload.entries,
        year: payload.year, source: payload.source, locale,
      })
      if (analytics.totals.logs === 0) { setErrorCode('error.no_valid_entries'); return }
      setSelectedYear(payload.year)
      setRawPayload(payload)
    } catch (error) {
      const key = `error.${error.code}`
      setErrorCode(messages[key] ? key : 'importError')
    } finally {
      importLock.current = false
      setLoading(false)
    }
  }

  const handleLoadDemo = (year) => {
    if (importLock.current) return
    setErrorCode('')
    setSelectedYear(year)
    setRawPayload({ ...getDemoPayload(year), availableYears: [year] })
  }

  return <>
    <div className="grain-overlay" aria-hidden="true" />
    {wrapped ? <WrappedViewer data={wrapped} availableYears={rawPayload.availableYears || [selectedYear]}
      warnings={rawPayload.warnings || []} onYearChange={setSelectedYear}
      onReset={() => { setRawPayload(null); setErrorCode('') }} />
      : <LandingPage onImportFiles={handleImportFiles} onLoadDemo={handleLoadDemo}
        loading={loading} error={errorCode ? t(errorCode) : ''} />}
  </>
}

export default function App() {
  return <I18nProvider><WrappedApp /></I18nProvider>
}
