import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Pause,
  Play,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CoverSlide,
  DecadesSlide,
  HeatmapSlide,
  MonthsSlide,
  PersonalitySlide,
  RatingsSlide,
  RewatchSlide,
  SummaryPosterSlide,
  TopFilmsSlide,
  VolumeSlide,
} from './WrappedSlides'

export function WrappedViewer({ data, availableYears = [], onYearChange, onReset }) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [galleryMode, setGalleryMode] = useState(false)

  const slides = useMemo(
    () => [
      { id: 'cover', theme: 'theme-cover', label: 'Abertura', preview: `${data.year} · @${data.profile.username}` },
      { id: 'volume', theme: 'theme-volume', label: 'Volume do ano', preview: `${data.totals.logs} filmes · ${data.totals.hours}h` },
      { id: 'months', theme: 'theme-months', label: 'Mês mais ativo', preview: `${data.mostActiveMonth?.name || '—'} (${data.mostActiveMonth?.count || 0})` },
      { id: 'top', theme: 'theme-top', label: 'Top filmes', preview: data.topFilms[0]?.title || 'Destaques do ano' },
      { id: 'ratings', theme: 'theme-ratings', label: 'Olhar crítico', preview: `Média ${data.totals.avgRating?.toFixed(2) || '—'} · ${data.criticProfile.label}` },
      { id: 'decades', theme: 'theme-decades', label: 'Décadas', preview: data.favoriteDecade?.label || 'Viagem no tempo' },
      { id: 'rewatch', theme: 'theme-rewatch', label: 'Rewatches & Likes', preview: `${data.totals.rewatchPct}% reassistidos` },
      { id: 'heatmap', theme: 'theme-heatmap', label: 'Calendário', preview: `Streak de ${data.streaks.longest} dias` },
      { id: 'personality', theme: 'theme-personality', label: 'Personalidade', preview: data.personality.title },
      { id: 'summary', theme: 'theme-summary', label: 'Card PNG', preview: 'Pronto para compartilhar' },
    ],
    [data]
  )

  const total = slides.length

  const goNext = useCallback(() => {
    setIndex((i) => Math.min(i + 1, total - 1))
  }, [total])

  const goPrev = useCallback(() => {
    setIndex((i) => Math.max(i - 1, 0))
  }, [])

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e) => {
      if (galleryMode) return
      if (e.key === 'ArrowRight') goNext()
      if (e.key === 'ArrowLeft') goPrev()
      if (e.key === ' ') {
        e.preventDefault()
        setPlaying((p) => !p)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [galleryMode, goNext, goPrev])

  // Auto-advance timer when playing
  useEffect(() => {
    if (!playing || galleryMode || index >= total - 1) return
    const timer = setTimeout(() => {
      setIndex((i) => {
        const next = Math.min(i + 1, total - 1)
        if (next >= total - 1) setPlaying(false)
        return next
      })
    }, 7000)
    return () => clearTimeout(timer)
  }, [playing, galleryMode, index, total])

  const current = slides[index]

  const renderSlide = (slideId) => {
    switch (slideId) {
      case 'cover':
        return <CoverSlide data={data} onNext={goNext} />
      case 'volume':
        return <VolumeSlide data={data} />
      case 'months':
        return <MonthsSlide data={data} />
      case 'top':
        return <TopFilmsSlide data={data} />
      case 'ratings':
        return <RatingsSlide data={data} />
      case 'decades':
        return <DecadesSlide data={data} />
      case 'rewatch':
        return <RewatchSlide data={data} />
      case 'heatmap':
        return <HeatmapSlide data={data} />
      case 'personality':
        return <PersonalitySlide data={data} />
      case 'summary':
        return <SummaryPosterSlide data={data} />
      default:
        return null
    }
  }

  const sourceBadge =
    data.source === 'demo'
      ? { label: 'Demo', cls: 'demo' }
      : { label: 'Export Local', cls: 'live' }

  return (
    <div className="wrapped-shell">
      <header className="wrapped-topbar">
        <div className="topbar-left">
          <button type="button" className="icon-btn" onClick={onReset} aria-label="Trocar arquivo">
            <ArrowLeft size={15} />
            <span className="btn-label">Voltar</span>
          </button>
          <span className="brand-dots" aria-hidden="true">
            <span className="brand-dot orange" />
            <span className="brand-dot green" />
            <span className="brand-dot blue" />
          </span>
          <span className="topbar-user">
            @{data.profile.username}
          </span>
          {availableYears.length > 1 && onYearChange ? (
            <select
              className="topbar-year-select"
              value={data.year}
              onChange={(e) => {
                onYearChange(Number(e.target.value))
                setIndex(0)
              }}
              aria-label="Selecionar ano"
            >
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          ) : (
            <span className="topbar-user" style={{ color: 'var(--text-secondary)' }}>
              · {data.year}
            </span>
          )}
          <span className={`source-tag ${sourceBadge.cls}`}>{sourceBadge.label}</span>
        </div>

        <div className="topbar-actions">
          {!galleryMode && (
            <button
              type="button"
              className={`icon-btn ${playing ? 'active' : ''}`}
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pausar apresentação automática' : 'Reproduzir automaticamente'}
            >
              {playing ? <Pause size={15} /> : <Play size={15} />}
              <span className="btn-label">{playing ? 'Pausar' : 'Auto'}</span>
            </button>
          )}
          <button
            type="button"
            className={`icon-btn ${galleryMode ? 'active' : ''}`}
            onClick={() => setGalleryMode((g) => !g)}
            aria-label="Alternar visualização em grade"
          >
            <LayoutGrid size={15} />
            <span className="btn-label">{galleryMode ? 'Stories' : 'Grade'}</span>
          </button>
        </div>
      </header>

      {galleryMode ? (
        <section className="gallery-grid" aria-label="Todos os slides da retrospectiva">
          {slides.map((s, i) => (
            <button
              type="button"
              key={s.id}
              className="gallery-card"
              onClick={() => {
                setIndex(i)
                setGalleryMode(false)
              }}
            >
              <span className="gallery-index">
                {String(i + 1).padStart(2, '0')} / {total}
              </span>
              <span className="gallery-title">{s.label}</span>
              <span className="gallery-preview">{s.preview}</span>
            </button>
          ))}
        </section>
      ) : (
        <main className="story-viewport">
          <button
            type="button"
            className="nav-arrow"
            onClick={goPrev}
            disabled={index === 0}
            aria-label="Slide anterior"
          >
            <ChevronLeft size={22} />
          </button>

          <section className={`story-frame ${current.theme}`} aria-live="polite">
            <div
              className="progress-bar-row"
              style={{ gridTemplateColumns: `repeat(${total}, 1fr)` }}
            >
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  className="progress-track"
                  onClick={() => setIndex(i)}
                  aria-label={`Ir para slide ${i + 1}: ${s.label}`}
                >
                  <div
                    key={`${s.id}-${index}-${playing}`}
                    className={`progress-fill ${
                      i < index ? 'done' : i === index && playing ? 'active' : i === index ? 'done' : ''
                    } ${!playing ? 'paused' : ''}`}
                    style={i === index && !playing ? { width: '100%' } : undefined}
                  />
                </button>
              ))}
            </div>

            <div key={current.id} style={{ display: 'flex', flex: 1, flexDirection: 'column' }}>
              {renderSlide(current.id)}
            </div>
          </section>

          <button
            type="button"
            className="nav-arrow"
            onClick={goNext}
            disabled={index === total - 1}
            aria-label="Próximo slide"
          >
            <ChevronRight size={22} />
          </button>

          <div className="mobile-tap-nav">
            <button type="button" className="btn-secondary" onClick={goPrev} disabled={index === 0}>
              <ChevronLeft size={16} /> Anterior
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={goNext}
              disabled={index === total - 1}
            >
              Próximo <ChevronRight size={16} />
            </button>
          </div>
        </main>
      )}
    </div>
  )
}
