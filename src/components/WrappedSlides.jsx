import { toPng } from 'html-to-image'
import { ArrowRight, Download, Heart, Loader2, Star } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

function formatStars(rating) {
  if (!rating) return '—'
  const full = Math.floor(rating)
  const half = rating % 1 >= 0.5
  return `${'★'.repeat(full)}${half ? '½' : ''}`
}

function AnimatedNumber({ value, duration = 650 }) {
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    let rafId
    const start = performance.now()
    const target = Number(value) || 0

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(eased * target))
      if (progress < 1) rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [value, duration])

  return <>{display.toLocaleString('pt-BR')}</>
}

export function CoverSlide({ data, onNext }) {
  const initials = (data.profile.displayName || data.profile.username || 'C')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="slide-content">
      <div className="cover-center">
        <div className="avatar-circle">
          {data.profile.avatarUrl ? (
            <img src={data.profile.avatarUrl} alt={data.profile.displayName} />
          ) : (
            initials
          )}
        </div>
        <div className="slide-kicker">Sua retrospectiva Letterboxd</div>
        <div className="cover-year">{data.year}</div>
        <div className="cover-handle">@{data.profile.username}</div>
        <p className="slide-lead" style={{ maxWidth: 360 }}>
          {data.totals.logs > 0
            ? `${data.profile.displayName}, apagamos as luzes e separamos tudo o que você viveu na tela neste ano.`
            : `Não encontramos registros no diário público para ${data.year}.`}
        </p>
        <button type="button" className="cover-cta" onClick={onNext}>
          Começar sessão
          <ArrowRight size={17} />
        </button>
      </div>
    </div>
  )
}

export function VolumeSlide({ data }) {
  const { totals } = data
  return (
    <div className="slide-content">
      <div className="slide-kicker">01 · Volume do ano</div>
      <h2 className="slide-heading">Quantas luzes se apagaram em {data.year}</h2>
      <div className="hero-stat">
        <div className="hero-number">
          <AnimatedNumber value={totals.logs} />
        </div>
        <div className="hero-unit">
          {totals.logs === 1 ? 'sessão registrada no diário' : 'sessões registradas no diário'}
        </div>
      </div>

      <p className="slide-lead">
        Isso equivale a cerca de <strong>{totals.hours.toLocaleString('pt-BR')} horas</strong> de
        cinema — ou <strong>{totals.days} dias inteiros</strong> sem piscar.
      </p>

      <div className="stat-grid-2">
        <div className="stat-tile">
          <div className="stat-tile-value">{totals.uniqueFilms}</div>
          <div className="stat-tile-label">Filmes únicos</div>
        </div>
        <div className="stat-tile">
          <div className="stat-tile-value">{totals.avgPerWeek}</div>
          <div className="stat-tile-label">Média por semana</div>
        </div>
        <div className="stat-tile">
          <div className="stat-tile-value">{totals.activeDays}</div>
          <div className="stat-tile-label">Dias com filme</div>
        </div>
        <div className="stat-tile">
          <div className="stat-tile-value">{totals.reviewCount}</div>
          <div className="stat-tile-label">Reviews escritas</div>
        </div>
      </div>

      {totals.runtimeIsEstimated && (
        <div className="estimate-note">
          * Tempo estimado usando média de 112 min por filme quando a duração exata não está disponível.
        </div>
      )}
    </div>
  )
}

export function MonthsSlide({ data }) {
  const maxCount = Math.max(...data.monthlyData.map((m) => m.count), 1)
  const peak = data.mostActiveMonth

  return (
    <div className="slide-content">
      <div className="slide-kicker">02 · Ritmo do ano</div>
      <h2 className="slide-heading">Seu mês mais cinematográfico</h2>
      <div className="peak-highlight">
        <span className="peak-month-name">{peak?.name || '—'}</span>
        <span className="peak-month-count">{peak?.count || 0} filmes</span>
      </div>
      <p className="slide-lead">
        {data.busiestDay
          ? `Seu dia mais intenso do ano foi ${data.busiestDay.label}, com ${data.busiestDay.count} ${data.busiestDay.count === 1 ? 'filme' : 'filmes'}.`
          : 'Veja como sua maratona se distribuiu pelos doze meses.'}
      </p>

      <div className="month-chart" role="img" aria-label="Gráfico de filmes por mês">
        {data.monthlyData.map((m) => {
          const pct = Math.max(4, Math.round((m.count / maxCount) * 100))
          const isPeak = peak && m.index === peak.index && m.count > 0
          return (
            <div className="month-col" key={m.index} title={`${m.name}: ${m.count} filmes`}>
              <span className="month-val">{m.count > 0 ? m.count : ''}</span>
              <div
                className={`month-bar ${isPeak ? 'peak' : ''}`}
                style={{ height: `${m.count > 0 ? pct : 3}%` }}
              />
              <span className="month-lbl">{m.short}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function TopFilmsSlide({ data }) {
  return (
    <div className="slide-content">
      <div className="slide-kicker">03 · Destaques</div>
      <h2 className="slide-heading">Os filmes que roubaram a cena</h2>
      <p className="slide-lead">
        {data.totals.fiveStarCount > 0
          ? `Você distribuiu ${data.totals.fiveStarCount} notas máximas (5★) em ${data.year}.`
          : 'Os títulos mais bem avaliados no seu diário neste ano.'}
      </p>

      {data.topFilms.length ? (
        <div className="top-list">
          {data.topFilms.map((film, idx) => (
            <div className={`top-item ${idx === 0 ? 'first' : ''}`} key={`${film.slug}-${idx}`}>
              <div className="top-rank">{idx + 1}</div>
              <div className="top-info">
                <div className="top-title">{film.title}</div>
                <div className="top-meta">
                  {film.year || '—'}
                  {film.director ? ` · ${film.director}` : ''}
                </div>
              </div>
              <div className="top-score">
                <span>{formatStars(film.rating)}</span>
                {film.liked && <Heart size={13} fill="#ff5c72" color="#ff5c72" />}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">Sem filmes avaliados neste período.</div>
      )}
    </div>
  )
}

export function RatingsSlide({ data }) {
  const maxCount = Math.max(...data.ratingDistribution.map((r) => r.count), 1)
  return (
    <div className="slide-content">
      <div className="slide-kicker">04 · Seu olhar crítico</div>
      <h2 className="slide-heading">{data.criticProfile.label}</h2>
      <div className="avg-rating-row">
        <span className="avg-rating-num">
          {data.totals.avgRating !== null ? data.totals.avgRating.toFixed(2) : '—'}
        </span>
        <span style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          <Star size={14} fill="#00e054" color="#00e054" style={{ verticalAlign: -2 }} /> média em{' '}
          {data.totals.ratedCount} avaliações
        </span>
      </div>
      <p className="slide-lead">{data.criticProfile.desc}</p>

      <div className="rating-chart" role="img" aria-label="Distribuição de notas">
        {data.ratingDistribution.map((bucket) => {
          const pct = Math.max(4, Math.round((bucket.count / maxCount) * 100))
          const isTop = bucket.count === maxCount && bucket.count > 0
          return (
            <div
              className="rating-col"
              key={bucket.rating}
              title={`${bucket.rating}★: ${bucket.count} filmes`}
            >
              <span className="rating-cnt">{bucket.count > 0 ? bucket.count : ''}</span>
              <div
                className={`rating-bar ${isTop ? 'top' : ''}`}
                style={{ height: `${bucket.count > 0 ? pct : 3}%` }}
              />
              <span className="rating-lbl">{bucket.label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function DecadesSlide({ data }) {
  const topDecades = [...data.decades].sort((a, b) => b.count - a.count).slice(0, 6)
  const maxCount = Math.max(...topDecades.map((d) => d.count), 1)

  return (
    <div className="slide-content">
      <div className="slide-kicker">05 · Viagem no tempo</div>
      <h2 className="slide-heading">
        {data.favoriteDecade
          ? `Sua década favorita foi os ${data.favoriteDecade.label}`
          : 'Por quais épocas você viajou'}
      </h2>
      <p className="slide-lead">
        {data.favoriteDecade
          ? `${data.favoriteDecade.pct}% dos filmes assistidos nasceram nessa época.`
          : 'Distribuição dos lançamentos assistidos durante o ano.'}
      </p>

      <div className="decade-bars">
        {topDecades.map((d) => {
          const width = Math.max(5, Math.round((d.count / maxCount) * 100))
          const isFav = data.favoriteDecade && d.decade === data.favoriteDecade.decade
          return (
            <div className="decade-row" key={d.decade}>
              <span className="decade-lbl">{d.label}</span>
              <div className="decade-track">
                <div className={`decade-fill ${isFav ? 'fav' : ''}`} style={{ width: `${width}%` }} />
              </div>
              <span className="decade-val">{d.count}</span>
            </div>
          )
        })}
      </div>

      <div className="bookend-row">
        <div className="bookend-card">
          <div className="bookend-tag">Mais antigo</div>
          <div className="bookend-title">{data.oldestFilm?.title || '—'}</div>
          <div className="bookend-year">{data.oldestFilm?.year || ''}</div>
        </div>
        <div className="bookend-card">
          <div className="bookend-tag">Mais recente</div>
          <div className="bookend-title">{data.newestFilm?.title || '—'}</div>
          <div className="bookend-year">{data.newestFilm?.year || ''}</div>
        </div>
      </div>
    </div>
  )
}

export function RewatchSlide({ data }) {
  return (
    <div className="slide-content">
      <div className="slide-kicker">06 · Velhos amigos &amp; corações</div>
      <h2 className="slide-heading">O que fez você voltar à sala</h2>

      <div className="rewatch-hero">
        <span className="rewatch-big">{data.totals.rewatchPct}%</span>
        <span style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.4 }}>
          das suas sessões foram
          <br />
          <strong>{data.totals.rewatchCount} rewatches</strong>
        </span>
      </div>

      <div className="stat-grid-2" style={{ marginTop: 0, marginBottom: 18 }}>
        <div className="stat-tile">
          <div className="stat-tile-value" style={{ color: 'var(--accent-rose)' }}>
            {data.totals.likedCount}
          </div>
          <div className="stat-tile-label">Filmes curtidos ({data.totals.likesPct}%)</div>
        </div>
        <div className="stat-tile">
          <div className="stat-tile-value" style={{ color: 'var(--accent-orange)' }}>
            {data.totals.reviewCount}
          </div>
          <div className="stat-tile-label">Comentários/reviews</div>
        </div>
      </div>

      {data.topRewatches.length > 0 && (
        <div className="top-list">
          {data.topRewatches.slice(0, 3).map((film, i) => (
            <div className="top-item" key={`${film.slug}-${i}`}>
              <div className="top-rank" style={{ color: 'var(--accent-rose)' }}>
                ↺
              </div>
              <div className="top-info">
                <div className="top-title">{film.title}</div>
                <div className="top-meta">{film.year || '—'}</div>
              </div>
              <div className="top-score" style={{ color: 'var(--text-primary)' }}>
                {film.rewatchCount}x
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function HeatmapSlide({ data }) {
  const firstDayOffset = data.heatmap[0]?.dayOfWeek || 0
  const paddedCells = [
    ...Array.from({ length: firstDayOffset }, (_, i) => ({ empty: true, key: `pad-${i}` })),
    ...data.heatmap.map((d) => ({ ...d, key: d.date })),
  ]

  return (
    <div className="slide-content">
      <div className="slide-kicker">07 · Constância</div>
      <h2 className="slide-heading">Seu calendário de {data.year}</h2>
      <p className="slide-lead">
        Cada quadradinho aceso marca um dia em que o cinema ganhou espaço na sua rotina.
      </p>

      <div className="heatmap-wrap">
        <div className="heatmap-grid" role="img" aria-label={`Mapa de calor de ${data.year}`}>
          {paddedCells.map((cell) => {
            if (cell.empty) {
              return <div key={cell.key} className="hm-cell" style={{ opacity: 0 }} />
            }
            const level = cell.count >= 3 ? 'l3' : cell.count === 2 ? 'l2' : cell.count === 1 ? 'l1' : ''
            return (
              <div
                key={cell.key}
                className={`hm-cell ${level}`}
                title={`${cell.date}: ${cell.count} filme(s)`}
              />
            )
          })}
        </div>
        <div className="heatmap-legend">
          <span>Menos</span>
          <span className="hm-cell" />
          <span className="hm-cell l1" />
          <span className="hm-cell l2" />
          <span className="hm-cell l3" />
          <span>Mais</span>
        </div>
      </div>

      <div className="stat-grid-2">
        <div className="stat-tile">
          <div className="stat-tile-value" style={{ color: 'var(--accent-green)' }}>
            {data.streaks.longest} dias
          </div>
          <div className="stat-tile-label">Maior sequência seguida</div>
        </div>
        <div className="stat-tile">
          <div className="stat-tile-value">{data.mostActiveWeekday?.name || '—'}</div>
          <div className="stat-tile-label">Dia favorito da semana</div>
        </div>
      </div>
    </div>
  )
}

export function PersonalitySlide({ data }) {
  const { personality } = data
  return (
    <div className="slide-content">
      <div className="slide-kicker">08 · Sua persona</div>
      <div className="personality-card">
        <div className="slide-kicker" style={{ color: 'var(--text-muted)' }}>
          Em {data.year}, você foi…
        </div>
        <h2 className={`personality-title ${personality.accent}`}>{personality.title}</h2>
        <p className="slide-lead" style={{ marginBottom: 0 }}>
          {personality.subtitle}
        </p>

        {personality.traits.length > 0 && (
          <div className="trait-list">
            {personality.traits.map((trait) => (
              <span className="trait-tag" key={trait}>
                {trait}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function SummaryPosterSlide({ data }) {
  const posterRef = useRef(null)
  const [ratio, setRatio] = useState('story')
  const [exporting, setExporting] = useState(false)

  const handleDownload = async () => {
    if (!posterRef.current || exporting) return
    setExporting(true)
    try {
      const dataUrl = await toPng(posterRef.current, {
        cacheBust: true,
        pixelRatio: 2.5,
        backgroundColor: '#12161a',
      })
      const link = document.createElement('a')
      link.download = `letterwrapped-${data.profile.username}-${data.year}-${ratio}.png`
      link.href = dataUrl
      link.click()
    } catch (err) {
      console.error('Erro ao exportar imagem:', err)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="slide-content">
      <div className="summary-controls">
        <div className="slide-kicker" style={{ marginBottom: 0 }}>
          09 · Card resumo
        </div>
        <div className="format-toggle" role="tablist" aria-label="Formato do card">
          <button
            type="button"
            className={`format-btn ${ratio === 'story' ? 'active' : ''}`}
            onClick={() => setRatio('story')}
          >
            Stories 9:16
          </button>
          <button
            type="button"
            className={`format-btn ${ratio === 'square' ? 'active' : ''}`}
            onClick={() => setRatio('square')}
          >
            Feed 1:1
          </button>
        </div>
      </div>

      <div className="poster-export-wrap">
        <article
          ref={posterRef}
          className={`poster-card ratio-${ratio}`}
          id="exportable-summary-card"
        >
          <div>
            <div className="poster-header">
              <div>
                <div className="brand-dots" style={{ marginBottom: 6 }}>
                  <span className="brand-dot orange" />
                  <span className="brand-dot green" />
                  <span className="brand-dot blue" />
                </div>
                <div className="poster-user">@{data.profile.username}</div>
              </div>
              <div className="poster-year">{data.year}</div>
            </div>

            <div className="poster-stats">
              <div>
                <div className="poster-stat-val">{data.totals.logs}</div>
                <div className="poster-stat-lbl">Filmes</div>
              </div>
              <div>
                <div className="poster-stat-val">{data.totals.hours}h</div>
                <div className="poster-stat-lbl">Tela</div>
              </div>
              <div>
                <div className="poster-stat-val">
                  {data.totals.avgRating !== null ? data.totals.avgRating.toFixed(1) : '—'}
                </div>
                <div className="poster-stat-lbl">Média</div>
              </div>
            </div>

            <div className="poster-top-label">Top filmes de {data.year}</div>
            <div className="poster-top-list">
              {data.topFilms.slice(0, ratio === 'square' ? 3 : 5).map((film, i) => (
                <div className="poster-top-row" key={`${film.slug}-${i}`}>
                  <span>
                    {i + 1}. {film.title}
                  </span>
                  <span>{formatStars(film.rating)}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="poster-stats" style={{ margin: '8px 0 12px', padding: '10px 0' }}>
              <div>
                <div className="poster-stat-val" style={{ fontSize: '1.05rem' }}>
                  {data.mostActiveMonth?.short || '—'}
                </div>
                <div className="poster-stat-lbl">Mês pico</div>
              </div>
              <div>
                <div className="poster-stat-val" style={{ fontSize: '1.05rem' }}>
                  {data.favoriteDecade?.label || '—'}
                </div>
                <div className="poster-stat-lbl">Década</div>
              </div>
              <div>
                <div className="poster-stat-val" style={{ fontSize: '1.05rem' }}>
                  {data.streaks.longest}d
                </div>
                <div className="poster-stat-lbl">Streak</div>
              </div>
            </div>

            <div className="poster-footer">
              <div className="poster-persona">{data.personality.title}</div>
              <div className="poster-watermark">LetterWrapped</div>
            </div>
          </div>
        </article>
      </div>

      <button
        id="download-poster-btn"
        type="button"
        className="btn-primary"
        onClick={handleDownload}
        disabled={exporting}
      >
        {exporting ? (
          <>
            <Loader2 size={18} className="spin" />
            Gerando PNG...
          </>
        ) : (
          <>
            <Download size={18} />
            Baixar card em PNG
          </>
        )}
      </button>
    </div>
  )
}
