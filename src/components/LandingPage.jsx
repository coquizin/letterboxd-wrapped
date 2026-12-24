import { AlertCircle, FolderOpen, Loader2, Sparkles, Upload } from 'lucide-react'
import { useRef, useState } from 'react'

const YEARS = [2026, 2025, 2024, 2023, 2022]

export function LandingPage({ onImportFiles, onLoadDemo, loading, error }) {
  const [year, setYear] = useState(2026)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef(null)
  const folderInputRef = useRef(null)

  const handleFiles = (fileList) => {
    if (!fileList || !fileList.length || loading) return
    onImportFiles(fileList, year)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer?.files?.length) {
      handleFiles(e.dataTransfer.files)
    }
  }

  return (
    <main className="landing">
      <div className="landing-inner">
        <div className="landing-brand">
          <span className="brand-dots" aria-hidden="true">
            <span className="brand-dot orange" />
            <span className="brand-dot green" />
            <span className="brand-dot blue" />
          </span>
          <span>LetterWrapped</span>
        </div>

        <h1 className="landing-title">
          Seu ano inteiro de cinema, <em>em cena.</em>
        </h1>

        <p className="landing-subtitle">
          Envie o arquivo <strong>.zip</strong> exportado do Letterboxd (ou a pasta
          descompactada) para gerar sua retrospectiva de {year} direto no navegador — 100%
          privado, sem API externa.
        </p>

        <section className="lookup-card" aria-label="Importar exportação do Letterboxd">
          <div className="import-header-row">
            <span className="import-header-label">Ano da retrospectiva</span>
            <select
              id="wrapped-year"
              className="year-select year-select-compact"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              aria-label="Ano da retrospectiva"
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div
            className={`dropzone ${dragActive ? 'active' : ''}`}
            onDragEnter={(e) => {
              e.preventDefault()
              setDragActive(true)
            }}
            onDragOver={(e) => {
              e.preventDefault()
              setDragActive(true)
            }}
            onDragLeave={(e) => {
              e.preventDefault()
              setDragActive(false)
            }}
            onDrop={handleDrop}
            onClick={() => !loading && fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                fileInputRef.current?.click()
              }
            }}
            aria-label="Arraste o arquivo zip do Letterboxd ou clique para selecionar"
          >
            {loading ? (
              <>
                <Loader2 size={30} className="spin dropzone-icon" />
                <div className="dropzone-title">Lendo seus dados do Letterboxd...</div>
                <div className="dropzone-hint">Processando tudo localmente no seu navegador</div>
              </>
            ) : (
              <>
                <Upload size={30} className="dropzone-icon" />
                <div className="dropzone-title">
                  Arraste seu <code>letterboxd-*.zip</code> aqui
                </div>
                <div className="dropzone-hint">
                  ou clique para escolher o .zip ou um .csv (<code>diary.csv</code>,{' '}
                  <code>ratings.csv</code>, <code>watched.csv</code>)
                </div>
              </>
            )}
          </div>

          <input
            ref={fileInputRef}
            id="import-zip-input"
            type="file"
            accept=".zip,.csv"
            multiple
            onChange={(e) => {
              handleFiles(e.target.files)
              e.target.value = ''
            }}
            style={{ display: 'none' }}
          />

          <input
            ref={folderInputRef}
            id="import-folder-input"
            type="file"
            webkitdirectory=""
            directory=""
            multiple
            onChange={(e) => {
              handleFiles(e.target.files)
              e.target.value = ''
            }}
            style={{ display: 'none' }}
          />

          {error && (
            <div className="error-banner" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          <div className="lookup-divider">ou</div>

          <div className="secondary-actions">
            <button
              id="import-folder-btn"
              type="button"
              className="btn-secondary"
              onClick={() => folderInputRef.current?.click()}
              disabled={loading}
            >
              <FolderOpen size={16} />
              Selecionar pasta extraída
            </button>

            <button
              id="demo-mode-btn"
              type="button"
              className="btn-secondary"
              onClick={() => onLoadDemo(year)}
              disabled={loading}
            >
              <Sparkles size={16} />
              Ver demonstração {year}
            </button>
          </div>
        </section>

        <p className="landing-footnote">
          Seus dados nunca saem do seu computador. Para exportar: no Letterboxd, acesse{' '}
          <strong>Settings → Data → Export Your Data</strong>.
        </p>
      </div>
    </main>
  )
}
