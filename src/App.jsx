import { useMemo, useState } from 'react'
import { LandingPage } from './components/LandingPage'
import { WrappedViewer } from './components/WrappedViewer'
import { buildWrappedAnalytics } from './lib/analytics'
import { parseLetterboxdInput } from './lib/csvImport'
import { getDemoPayload } from './lib/demoData'

function App() {
  const [rawPayload, setRawPayload] = useState(null)
  const [selectedYear, setSelectedYear] = useState(2026)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const wrapped = useMemo(() => {
    if (!rawPayload) return null
    return buildWrappedAnalytics({
      profile: rawPayload.profile,
      entries: rawPayload.entries,
      year: selectedYear,
      source: rawPayload.source,
    })
  }, [rawPayload, selectedYear])

  const handleImportFiles = async (fileList, year) => {
    setLoading(true)
    setError('')
    try {
      const payload = await parseLetterboxdInput(fileList, year)
      const analytics = buildWrappedAnalytics({
        profile: payload.profile,
        entries: payload.entries,
        year: payload.year,
        source: payload.source,
      })

      if (analytics.totals.logs === 0) {
        setError(
          `O arquivo foi lido (${payload.datasetUsed}), mas não encontramos registros com data em ${year}. Tente outro ano ou selecione um arquivo com diário preenchido.`
        )
        return
      }

      setSelectedYear(payload.year)
      setRawPayload(payload)
    } catch (err) {
      setError(err.message || 'Erro ao ler o arquivo exportado do Letterboxd.')
    } finally {
      setLoading(false)
    }
  }

  const handleLoadDemo = (year) => {
    setError('')
    const demo = getDemoPayload(year)
    setSelectedYear(year)
    setRawPayload({ ...demo, availableYears: [year] })
  }

  return (
    <>
      <div className="grain-overlay" aria-hidden="true" />
      {wrapped ? (
        <WrappedViewer
          data={wrapped}
          availableYears={rawPayload?.availableYears || [selectedYear]}
          onYearChange={setSelectedYear}
          onReset={() => {
            setRawPayload(null)
            setError('')
          }}
        />
      ) : (
        <LandingPage
          onImportFiles={handleImportFiles}
          onLoadDemo={handleLoadDemo}
          loading={loading}
          error={error}
        />
      )}
    </>
  )
}

export default App
