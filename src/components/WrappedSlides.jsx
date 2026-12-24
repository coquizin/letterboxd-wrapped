import { ArrowRight, Heart, Star } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useI18n } from '../lib/useI18n'

function formatStars(rating) {
  if (!rating) return '—'
  return `${'★'.repeat(Math.floor(rating))}${rating % 1 >= 0.5 ? '½' : ''}`
}

function AnimatedNumber({ value, duration = 650 }) {
  const { n } = useI18n()
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    let rafId
    const start = performance.now()
    const target = Number(value) || 0
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1)
      setDisplay(Math.round((1 - Math.pow(1 - progress, 3)) * target))
      if (progress < 1) rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [value, duration])
  // Export uses the final value even if download starts during the animation.
  return <span data-export-value={n(value)}>{n(display)}</span>
}

function Stat({ value, label }) {
  return <div className="stat-tile"><div className="stat-tile-value">{value}</div><div className="stat-tile-label">{label}</div></div>
}

export function CoverSlide({ data, onNext }) {
  const { t } = useI18n()
  const initials = (data.profile.displayName || data.profile.username || 'C').slice(0, 2).toUpperCase()
  return <div className="slide-content"><div className="cover-center">
    <div className="avatar-circle">{data.profile.avatarUrl
      ? <img src={data.profile.avatarUrl} alt={data.profile.displayName} /> : initials}</div>
    <div className="slide-kicker">{t('coverKicker')}</div>
    <div className="cover-year">{data.year}</div>
    <div className="cover-handle">@{data.profile.username}</div>
    <p className="slide-lead" style={{ maxWidth: 360 }}>{data.totals.logs > 0
      ? t('coverLead', { name: data.profile.displayName }) : t('noEntries', { year: data.year })}</p>
    <button type="button" className="cover-cta" onClick={onNext} disabled={!onNext} data-export-exclude>
      {t('start')}<ArrowRight size={17} />
    </button>
  </div></div>
}

export function VolumeSlide({ data }) {
  const { t, n } = useI18n()
  const { totals } = data
  return <div className="slide-content">
    <div className="slide-kicker">01 · {t('volume')}</div>
    <h2 className="slide-heading">{t('volumeHeading', { year: data.year })}</h2>
    <div className="hero-stat"><div className="hero-number"><AnimatedNumber value={totals.logs} /></div>
      <div className="hero-unit">{t('sessions')}</div></div>
    <p className="slide-lead">{t('volumeLead', { hours: n(totals.hours), days: n(totals.days) })}</p>
    <div className="stat-grid-2">
      <Stat value={n(totals.uniqueFilms)} label={t('uniqueFilms')} />
      <Stat value={n(totals.avgPerWeek)} label={t('perWeek')} />
      <Stat value={n(totals.activeDays)} label={t('activeDays')} />
      <Stat value={n(totals.reviewCount)} label={t('reviewsWritten')} />
    </div>
    {totals.runtimeIsEstimated && <div className="estimate-note">{t('runtimeNote')}</div>}
  </div>
}

export function MonthsSlide({ data }) {
  const { t, n } = useI18n()
  const maxCount = Math.max(...data.monthlyData.map((month) => month.count), 1)
  const peak = data.mostActiveMonth
  return <div className="slide-content">
    <div className="slide-kicker">02 · {t('rhythm')}</div>
    <h2 className="slide-heading">{t('monthHeading')}</h2>
    <div className="peak-highlight"><span className="peak-month-name">{peak?.name || '—'}</span>
      <span className="peak-month-count">{t('filmsCount', { count: n(peak?.count || 0) })}</span></div>
    <p className="slide-lead">{data.busiestDay
      ? t('busiestDay', { date: data.busiestDay.label, count: n(data.busiestDay.count) }) : t('monthLead')}</p>
    <div className="month-chart" role="img" aria-label={t('monthChart')}>
      {data.monthlyData.map((month) => {
        const pct = Math.max(4, Math.round((month.count / maxCount) * 100))
        const isPeak = peak && month.index === peak.index && month.count > 0
        return <div className="month-col" key={month.index} title={`${month.name}: ${t('filmsCount', { count: n(month.count) })}`}>
          <span className="month-val">{month.count > 0 ? n(month.count) : ''}</span>
          <div className={`month-bar ${isPeak ? 'peak' : ''}`} style={{ height: `${month.count > 0 ? pct : 3}%` }} />
          <span className="month-lbl">{month.short}</span>
        </div>
      })}
    </div>
  </div>
}

export function TopFilmsSlide({ data }) {
  const { t, n } = useI18n()
  return <div className="slide-content">
    <div className="slide-kicker">03 · {t('highlights')}</div>
    <h2 className="slide-heading">{t('topHeading')}</h2>
    <p className="slide-lead">{data.totals.fiveStarCount > 0
      ? t('fiveStars', { count: n(data.totals.fiveStarCount), year: data.year }) : t('topLead')}</p>
    {data.topFilms.length ? <div className="top-list">{data.topFilms.map((film, index) => (
      <div className={`top-item ${index === 0 ? 'first' : ''}`} key={`${film.slug}-${index}`}>
        <div className="top-rank">{n(index + 1)}</div>
        <div className="top-info"><div className="top-title">{film.title}</div>
          <div className="top-meta">{film.year || '—'}{film.director ? ` · ${film.director}` : ''}</div></div>
        <div className="top-score"><span>{formatStars(film.rating)}</span>
          {film.liked && <Heart size={13} fill="#ff5c72" color="#ff5c72" />}</div>
      </div>
    ))}</div> : <div className="empty-state">{t('noRated')}</div>}
  </div>
}

export function RatingsSlide({ data }) {
  const { t, n } = useI18n()
  const maxCount = Math.max(...data.ratingDistribution.map((rating) => rating.count), 1)
  return <div className="slide-content">
    <div className="slide-kicker">04 · {t('ratings')}</div>
    <h2 className="slide-heading">{data.criticProfile.label}</h2>
    <div className="avg-rating-row">
      <span className="avg-rating-num">{data.totals.avgRating !== null ? n(data.totals.avgRating, 2) : '—'}</span>
      <span style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
        <Star size={14} fill="#00e054" color="#00e054" style={{ verticalAlign: -2 }} />{' '}
        {t('ratingAverage', { count: n(data.totals.ratedCount) })}
      </span>
    </div>
    <p className="slide-lead">{data.criticProfile.desc}</p>
    <div className="rating-chart" role="img" aria-label={t('ratingChart')}>
      {data.ratingDistribution.map((bucket) => {
        const pct = Math.max(4, Math.round((bucket.count / maxCount) * 100))
        const isTop = bucket.count === maxCount && bucket.count > 0
        return <div className="rating-col" key={bucket.rating}
          title={`${n(bucket.rating)}★: ${t('filmsCount', { count: n(bucket.count) })}`}>
          <span className="rating-cnt">{bucket.count > 0 ? n(bucket.count) : ''}</span>
          <div className={`rating-bar ${isTop ? 'top' : ''}`} style={{ height: `${bucket.count > 0 ? pct : 3}%` }} />
          <span className="rating-lbl">{n(bucket.rating)}</span>
        </div>
      })}
    </div>
  </div>
}

export function DecadesSlide({ data }) {
  const { t, n } = useI18n()
  const topDecades = [...data.decades].sort((a, b) => b.count - a.count).slice(0, 6)
  const maxCount = Math.max(...topDecades.map((decade) => decade.count), 1)
  return <div className="slide-content">
    <div className="slide-kicker">05 · {t('timeTravel')}</div>
    <h2 className="slide-heading">{data.favoriteDecade
      ? t('decadeHeading', { decade: data.favoriteDecade.label }) : t('decadeFallback')}</h2>
    <p className="slide-lead">{data.favoriteDecade
      ? t('decadePercent', { percent: n(data.favoriteDecade.pct) }) : t('decadeLead')}</p>
    <div className="decade-bars">{topDecades.map((decade) => {
      const width = Math.max(5, Math.round((decade.count / maxCount) * 100))
      const isFav = data.favoriteDecade && decade.decade === data.favoriteDecade.decade
      return <div className="decade-row" key={decade.decade}>
        <span className="decade-lbl">{decade.label}</span><div className="decade-track">
          <div className={`decade-fill ${isFav ? 'fav' : ''}`} style={{ width: `${width}%` }} />
        </div><span className="decade-val">{n(decade.count)}</span>
      </div>
    })}</div>
    <div className="bookend-row">
      <div className="bookend-card"><div className="bookend-tag">{t('oldest')}</div>
        <div className="bookend-title">{data.oldestFilm?.title || '—'}</div><div className="bookend-year">{data.oldestFilm?.year || ''}</div></div>
      <div className="bookend-card"><div className="bookend-tag">{t('newest')}</div>
        <div className="bookend-title">{data.newestFilm?.title || '—'}</div><div className="bookend-year">{data.newestFilm?.year || ''}</div></div>
    </div>
  </div>
}

export function RewatchSlide({ data }) {
  const { t, n } = useI18n()
  return <div className="slide-content">
    <div className="slide-kicker">06 · {t('oldFriends')}</div>
    <h2 className="slide-heading">{t('rewatchHeading')}</h2>
    <div className="rewatch-hero"><span className="rewatch-big">{n(data.totals.rewatchPct)}%</span>
      <span style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.4 }}>
        {t('rewatchSessions', { count: n(data.totals.rewatchCount) })}</span></div>
    <div className="stat-grid-2" style={{ marginTop: 0, marginBottom: 18 }}>
      <Stat value={n(data.totals.likedCount)} label={t('likedFilms', { percent: n(data.totals.likesPct) })} />
      <Stat value={n(data.totals.reviewCount)} label={t('reviews')} />
    </div>
    {data.topRewatches.length > 0 && <div className="top-list">{data.topRewatches.slice(0, 3).map((film, index) => (
      <div className="top-item" key={`${film.slug}-${index}`}>
        <div className="top-rank" style={{ color: 'var(--accent-rose)' }}>↺</div>
        <div className="top-info"><div className="top-title">{film.title}</div><div className="top-meta">{film.year || '—'}</div></div>
        <div className="top-score" style={{ color: 'var(--text-primary)' }}>{n(film.rewatchCount)}x</div>
      </div>
    ))}</div>}
  </div>
}

export function HeatmapSlide({ data }) {
  const { t, n } = useI18n()
  const paddedCells = [
    ...Array.from({ length: data.heatmap[0]?.dayOfWeek || 0 }, (_, index) => ({ empty: true, key: `pad-${index}` })),
    ...data.heatmap.map((day) => ({ ...day, key: day.date })),
  ]
  return <div className="slide-content">
    <div className="slide-kicker">07 · {t('consistency')}</div>
    <h2 className="slide-heading">{t('calendarHeading', { year: data.year })}</h2>
    <p className="slide-lead">{t('calendarLead')}</p>
    <div className="heatmap-wrap">
      <div className="heatmap-grid" role="img" aria-label={t('heatmapLabel', { year: data.year })}>
        {paddedCells.map((cell) => {
          if (cell.empty) return <div key={cell.key} className="hm-cell" style={{ opacity: 0 }} />
          const level = cell.count >= 3 ? 'l3' : cell.count === 2 ? 'l2' : cell.count === 1 ? 'l1' : ''
          return <div key={cell.key} className={`hm-cell ${level}`} title={`${cell.date}: ${t('filmsCount', { count: n(cell.count) })}`} />
        })}
      </div>
      <div className="heatmap-legend"><span>{t('less')}</span><span className="hm-cell" />
        <span className="hm-cell l1" /><span className="hm-cell l2" /><span className="hm-cell l3" /><span>{t('more')}</span></div>
    </div>
    <div className="stat-grid-2">
      <Stat value={t('days', { count: n(data.streaks.longest) })} label={t('longestStreak')} />
      <Stat value={data.mostActiveWeekday?.name || '—'} label={t('favoriteWeekday')} />
    </div>
  </div>
}

export function PersonalitySlide({ data }) {
  const { t } = useI18n()
  const { personality } = data
  return <div className="slide-content">
    <div className="slide-kicker">08 · {t('persona')}</div>
    <div className="personality-card">
      <div className="slide-kicker" style={{ color: 'var(--text-muted)' }}>{t('personaYear', { year: data.year })}</div>
      <h2 className={`personality-title ${personality.accent}`}>{personality.title}</h2>
      <p className="slide-lead" style={{ marginBottom: 0 }}>{personality.subtitle}</p>
      {personality.traits.length > 0 && <div className="trait-list">{personality.traits.map((trait) => (
        <span className="trait-tag" key={trait}>{trait}</span>
      ))}</div>}
    </div>
  </div>
}

export function SummaryPosterSlide({ data, disabled = false }) {
  const { t, n } = useI18n()
  const [ratio, setRatio] = useState('story')
  return <div className="slide-content">
    <div className="summary-controls" data-export-exclude>
      <div className="slide-kicker" style={{ marginBottom: 0 }}>09 · {t('summary')}</div>
      <div className="format-toggle" role="group" aria-label={t('cardFormat')}>
        <button type="button" disabled={disabled} className={`format-btn ${ratio === 'story' ? 'active' : ''}`}
          aria-pressed={ratio === 'story'} onClick={() => setRatio('story')}>{t('storyFormat')}</button>
        <button type="button" disabled={disabled} className={`format-btn ${ratio === 'square' ? 'active' : ''}`}
          aria-pressed={ratio === 'square'} onClick={() => setRatio('square')}>{t('squareFormat')}</button>
      </div>
    </div>
    <div className="poster-export-wrap"><article className={`poster-card ratio-${ratio}`} id="exportable-summary-card">
      <div><div className="poster-header"><div>
        <div className="brand-dots" style={{ marginBottom: 6 }}><span className="brand-dot orange" />
          <span className="brand-dot green" /><span className="brand-dot blue" /></div>
        <div className="poster-user">@{data.profile.username}</div>
      </div><div className="poster-year">{data.year}</div></div>
        <div className="poster-stats">
          <div><div className="poster-stat-val">{n(data.totals.logs)}</div><div className="poster-stat-lbl">{t('films')}</div></div>
          <div><div className="poster-stat-val">{n(data.totals.hours)}h</div><div className="poster-stat-lbl">{t('screenTime')}</div></div>
          <div><div className="poster-stat-val">{data.totals.avgRating !== null ? n(data.totals.avgRating, 1) : '—'}</div>
            <div className="poster-stat-lbl">{t('average')}</div></div>
        </div>
        <div className="poster-top-label">{t('topYear', { year: data.year })}</div>
        <div className="poster-top-list">{data.topFilms.slice(0, ratio === 'square' ? 3 : 5).map((film, index) => (
          <div className="poster-top-row" key={`${film.slug}-${index}`}>
            <span>{n(index + 1)}. {film.title}</span><span>{formatStars(film.rating)}</span>
          </div>
        ))}</div>
      </div>
      <div><div className="poster-stats" style={{ margin: '8px 0 12px', padding: '10px 0' }}>
        <div><div className="poster-stat-val" style={{ fontSize: '1.05rem' }}>{data.mostActiveMonth?.short || '—'}</div>
          <div className="poster-stat-lbl">{t('peakMonth')}</div></div>
        <div><div className="poster-stat-val" style={{ fontSize: '1.05rem' }}>{data.favoriteDecade?.label || '—'}</div>
          <div className="poster-stat-lbl">{t('decade')}</div></div>
        <div><div className="poster-stat-val" style={{ fontSize: '1.05rem' }}>{n(data.streaks.longest)}</div>
          <div className="poster-stat-lbl">{t('streak')}</div></div>
      </div><div className="poster-footer"><div className="poster-persona">{data.personality.title}</div>
        <div className="poster-watermark">LetterWrapped</div></div></div>
    </article></div>
  </div>
}
