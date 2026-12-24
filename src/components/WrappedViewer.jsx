import { ArrowLeft, ChevronLeft, ChevronRight, Download, LayoutGrid, Loader2, Pause, Play } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { LanguageSelect } from './I18n'
import { useI18n } from '../lib/useI18n'
import {
  CoverSlide, DecadesSlide, HeatmapSlide, MonthsSlide, PersonalitySlide,
  RatingsSlide, RewatchSlide, SummaryPosterSlide, TopFilmsSlide, VolumeSlide,
} from './WrappedSlides'

export function WrappedViewer({ data, availableYears = [], warnings = [], onYearChange, onReset }) {
  const { t, n, locale } = useI18n()
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [galleryMode, setGalleryMode] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [exportStatus, setExportStatus] = useState('')
  const frameRef = useRef(null)
  const exportLock = useRef(false)

  const slides = useMemo(() => [
    { id: 'cover', label: t('cover'), preview: `${data.year} · @${data.profile.username}` },
    { id: 'volume', label: t('volume'), preview: t('filmsHours', { count: n(data.totals.logs), hours: n(data.totals.hours) }) },
    { id: 'months', label: t('months'), preview: `${data.mostActiveMonth?.name || '—'} (${n(data.mostActiveMonth?.count || 0)})` },
    { id: 'top', label: t('top'), preview: data.topFilms[0]?.title || t('highlights') },
    { id: 'ratings', label: t('ratings'), preview: t('averagePreview', { average: data.totals.avgRating === null ? '—' : n(data.totals.avgRating, 2), label: data.criticProfile.label }) },
    { id: 'decades', label: t('decades'), preview: data.favoriteDecade?.label || t('timeTravel') },
    { id: 'rewatch', label: t('rewatch'), preview: t('rewatchesPreview', { percent: n(data.totals.rewatchPct) }) },
    { id: 'heatmap', label: t('heatmap'), preview: t('streakPreview', { count: n(data.streaks.longest) }) },
    { id: 'personality', label: t('personality'), preview: data.personality.title },
    { id: 'summary', label: t('summary'), preview: t('shareReady') },
  ], [data, t, n])

  const total = slides.length
  const goNext = useCallback(() => {
    setIndex((value) => Math.min(value + 1, total - 1))
    setExportStatus('')
  }, [total])
  const goPrev = useCallback(() => {
    setIndex((value) => Math.max(value - 1, 0))
    setExportStatus('')
  }, [])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (galleryMode || exporting || event.target.closest('input, select, textarea, button, [contenteditable]')) return
      if (event.key === 'ArrowRight') goNext()
      if (event.key === 'ArrowLeft') goPrev()
      if (event.key === ' ') { event.preventDefault(); setPlaying((value) => !value) }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [galleryMode, exporting, goNext, goPrev])

  useEffect(() => {
    if (!playing || galleryMode || exporting || index >= total - 1) return
    const timer = setTimeout(() => {
      setIndex((value) => Math.min(value + 1, total - 1))
      if (index + 1 >= total - 1) setPlaying(false)
    }, 7000)
    return () => clearTimeout(timer)
  }, [playing, galleryMode, exporting, index, total])

  const current = slides[index]
  const slideComponents = {
    cover: CoverSlide, volume: VolumeSlide, months: MonthsSlide, top: TopFilmsSlide,
    ratings: RatingsSlide, decades: DecadesSlide, rewatch: RewatchSlide, heatmap: HeatmapSlide,
    personality: PersonalitySlide, summary: SummaryPosterSlide,
  }
  const Slide = slideComponents[current.id]

  const handleDownload = async () => {
    if (!frameRef.current || exportLock.current) return
    exportLock.current = true
    setPlaying(false)
    setExporting(true)
    setExportStatus('')
    try {
      const { exportCardPng } = await import('../lib/exportPng')
      await exportCardPng(frameRef.current, {
        username: data.profile.username, year: data.year, card: current.id, locale,
      })
      setExportStatus('downloadSuccess')
    } catch {
      setExportStatus('downloadError')
    } finally {
      exportLock.current = false
      setExporting(false)
    }
  }

  return <div className="wrapped-shell">
    <header className="wrapped-topbar">
      <div className="topbar-left">
        <button type="button" className="icon-btn" disabled={exporting} onClick={onReset} aria-label={t('changeFile')}>
          <ArrowLeft size={15} /><span className="btn-label">{t('back')}</span>
        </button>
        <span className="brand-dots" aria-hidden="true"><span className="brand-dot orange" />
          <span className="brand-dot green" /><span className="brand-dot blue" /></span>
        <span className="topbar-user">@{data.profile.username}</span>
        {availableYears.length > 1 && onYearChange ? <select className="topbar-year-select"
          value={data.year} disabled={exporting} aria-label={t('selectYear')}
          onChange={(event) => { onYearChange(Number(event.target.value)); setIndex(0); setPlaying(false); setExportStatus('') }}>
          {availableYears.map((year) => <option key={year} value={year}>{year}</option>)}
        </select> : <span className="topbar-user">· {data.year}</span>}
        <span className={`source-tag ${data.source === 'demo' ? 'demo' : 'live'}`}>
          {t(data.source === 'demo' ? 'demoBadge' : 'localBadge')}</span>
      </div>
      <div className="topbar-actions"><LanguageSelect disabled={exporting} />
        {!galleryMode && <button type="button" className={`icon-btn ${playing ? 'active' : ''}`}
          disabled={exporting} onClick={() => setPlaying((value) => !value)} aria-label={t(playing ? 'pause' : 'autoPlay')}>
          {playing ? <Pause size={15} /> : <Play size={15} />}<span className="btn-label">{t(playing ? 'pause' : 'auto')}</span>
        </button>}
        <button type="button" className={`icon-btn ${galleryMode ? 'active' : ''}`} disabled={exporting}
          onClick={() => setGalleryMode((value) => !value)} aria-label={t('gridLabel')}>
          <LayoutGrid size={15} /><span className="btn-label">{t(galleryMode ? 'stories' : 'grid')}</span>
        </button>
      </div>
    </header>
    {warnings.length > 0 && <details className="import-notes" open><summary>{t('importNotes')}</summary>
      <ul>{warnings.map((warning, position) => <li key={`${warning.code}-${position}`}>
        {t(`warning.${warning.code}`, { ...warning, count: n(warning.count || 0) })}</li>)}</ul>
    </details>}
    {galleryMode ? <section className="gallery-grid" aria-label={t('allSlides')}>
      {slides.map((slide, position) => <button type="button" key={slide.id} className="gallery-card"
        onClick={() => { setIndex(position); setGalleryMode(false); setExportStatus('') }}>
        <span className="gallery-index">{String(position + 1).padStart(2, '0')} / {total}</span>
        <span className="gallery-title">{slide.label}</span><span className="gallery-preview">{slide.preview}</span>
      </button>)}
    </section> : <main className="story-viewport">
      <button type="button" className="nav-arrow" onClick={goPrev} disabled={index === 0 || exporting} aria-label={t('previous')}>
        <ChevronLeft size={22} /></button>
      <div className="card-column">
        <section ref={frameRef} className={`story-frame theme-${current.id}`} aria-live="polite" data-card={current.id}>
          <div className="progress-bar-row" style={{ gridTemplateColumns: `repeat(${total}, 1fr)` }} data-export-exclude>
            {slides.map((slide, position) => <button key={slide.id} type="button" className="progress-track"
              disabled={exporting} onClick={() => { setIndex(position); setExportStatus('') }}
              aria-label={t('goSlide', { number: position + 1, label: slide.label })}>
              <div key={`${slide.id}-${index}-${playing}`}
                className={`progress-fill ${position < index ? 'done' : position === index && playing ? 'active' : position === index ? 'done' : ''} ${!playing ? 'paused' : ''}`}
                style={position === index && !playing ? { width: '100%' } : undefined} />
            </button>)}
          </div>
          <div key={`${current.id}-${data.year}`} className="slide-body"><Slide data={data} onNext={exporting ? undefined : goNext} disabled={exporting} /></div>
        </section>
        <div className={`card-download ${current.id === 'summary' ? 'summary-download' : 'subtle-download'}`}>
          <button id="download-card-btn" type="button"
            className={current.id === 'summary' ? 'btn-primary' : 'icon-btn download-compact'}
            disabled={exporting} onClick={handleDownload}
            aria-label={t(exporting ? 'generating' : 'download')} title={t('download')}>
            {exporting ? <Loader2 size={current.id === 'summary' ? 18 : 14} className="spin" /> : <Download size={current.id === 'summary' ? 18 : 14} />}
            {current.id === 'summary' ? t(exporting ? 'generating' : 'download') : 'PNG'}
          </button>
          {exportStatus && <p role={exportStatus === 'downloadError' ? 'alert' : 'status'}>{t(exportStatus)}</p>}
        </div>
      </div>
      <button type="button" className="nav-arrow" onClick={goNext} disabled={index === total - 1 || exporting} aria-label={t('next')}>
        <ChevronRight size={22} /></button>
      <div className="mobile-tap-nav">
        <button type="button" className="btn-secondary" onClick={goPrev} disabled={index === 0 || exporting}><ChevronLeft size={16} />{t('previous')}</button>
        <button type="button" className="btn-secondary" onClick={goNext} disabled={index === total - 1 || exporting}>{t('next')}<ChevronRight size={16} /></button>
      </div>
    </main>}
  </div>
}
