import { AlertCircle, FolderOpen, Loader2, Sparkles, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { LanguageSelect } from './I18n'
import { useI18n } from '../lib/useI18n'

const CURRENT_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: CURRENT_YEAR - 1887 }, (_, index) => CURRENT_YEAR - index)

export function LandingPage({ onImportFiles, onLoadDemo, loading, error }) {
  const { t } = useI18n()
  const [year, setYear] = useState(CURRENT_YEAR)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef(null)
  const folderInputRef = useRef(null)

  const handleFiles = (fileList) => {
    if (!fileList?.length || loading) return
    // FileList is live: copy it before resetting the input or awaiting the lazy importer.
    onImportFiles(Array.from(fileList), year)
  }

  const handleDrop = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setDragActive(false)
    handleFiles(event.dataTransfer?.files)
  }

  return (
    <main className="landing">
      <div className="landing-inner">
        <div className="landing-language"><LanguageSelect /></div>
        <div className="landing-brand">
          <span className="brand-dots" aria-hidden="true">
            <span className="brand-dot orange" /><span className="brand-dot green" /><span className="brand-dot blue" />
          </span>
          <span>LetterWrapped</span>
        </div>
        <h1 className="landing-title">{t('title')} <em>{t('titleAccent')}</em></h1>
        <p className="landing-subtitle">{t('subtitle', { year })}</p>
        <section className="lookup-card" aria-label={t('importLabel')} aria-busy={loading}>
          <div className="import-header-row">
            <label className="import-header-label" htmlFor="wrapped-year">{t('year')}</label>
            <select id="wrapped-year" className="year-select year-select-compact" value={year}
              disabled={loading} onChange={(event) => setYear(Number(event.target.value))}>
              {YEARS.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </div>
          <div className={`dropzone ${dragActive ? 'active' : ''}`}
            onDragEnter={(event) => { event.preventDefault(); if (!loading) setDragActive(true) }}
            onDragOver={(event) => { event.preventDefault(); if (!loading) setDragActive(true) }}
            onDragLeave={(event) => { event.preventDefault(); setDragActive(false) }}
            onDrop={handleDrop} onClick={() => !loading && fileInputRef.current?.click()}
            role="button" tabIndex={loading ? -1 : 0} aria-disabled={loading}
            onKeyDown={(event) => {
              if (!loading && (event.key === 'Enter' || event.key === ' ')) {
                event.preventDefault(); fileInputRef.current?.click()
              }
            }} aria-label={t('dropLabel')}>
            {loading ? <>
              <Loader2 size={30} className="spin dropzone-icon" />
              <div className="dropzone-title">{t('reading')}</div>
              <div className="dropzone-hint">{t('localProcessing')}</div>
            </> : <>
              <Upload size={30} className="dropzone-icon" />
              <div className="dropzone-title">{t('dropTitle')}</div>
              <div className="dropzone-hint">{t('dropHint')}</div>
            </>}
          </div>
          <input ref={fileInputRef} id="import-zip-input" type="file" accept=".zip,.csv" multiple
            disabled={loading} onChange={(event) => { handleFiles(event.target.files); event.target.value = '' }} hidden />
          <input ref={folderInputRef} id="import-folder-input" type="file" webkitdirectory="" directory="" multiple
            disabled={loading} onChange={(event) => { handleFiles(event.target.files); event.target.value = '' }} hidden />
          {error && <div className="error-banner" role="alert"><AlertCircle size={18} /><span>{error}</span></div>}
          <div className="lookup-divider">{t('or')}</div>
          <div className="secondary-actions">
            <button id="import-folder-btn" type="button" className="btn-secondary" disabled={loading}
              onClick={() => folderInputRef.current?.click()}><FolderOpen size={16} />{t('folder')}</button>
            <button id="demo-mode-btn" type="button" className="btn-secondary" disabled={loading}
              onClick={() => onLoadDemo(year)}><Sparkles size={16} />{t('demo', { year })}</button>
          </div>
        </section>
        <p className="landing-footnote">{t('footnote')}</p>
      </div>
    </main>
  )
}
