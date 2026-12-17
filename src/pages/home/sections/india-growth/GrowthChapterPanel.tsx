import { CountUpStat } from '@/animations/CountUpStat'
import type { indiaGrowth } from '@/content/indiaGrowth'

type Chapter = (typeof indiaGrowth.chapters)[number]

type Props = {
  chapter: Chapter
  priority?: boolean
  isFilmActive?: boolean
  /** Bumps zoom animation when slide restarts. */
  filmKey?: number
}

/** One growth signal — full-width horizontal panel (image + copy + research). */
export function GrowthChapterPanel({
  chapter,
  priority = false,
  isFilmActive = false,
  filmKey,
}: Props) {
  const research = chapter.research

  return (
    <article
      className={`growth-act__panel growth-act__panel--chapter growth-act__panel--${chapter.tone}${isFilmActive ? ' is-film-active' : ''}`}
      aria-label={chapter.title}
      aria-current={isFilmActive ? 'true' : undefined}
    >
      <div className="growth-act__panel-stage" data-tone={chapter.tone}>
        <img
          key={filmKey ?? chapter.id}
          className="growth-act__panel-image"
          src={chapter.image}
          alt=""
          aria-hidden
          draggable={false}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'low'}
        />
        <div className="growth-act__panel-wash" aria-hidden />
        <div className="growth-act__panel-veil" aria-hidden />

        <div className="growth-act__panel-copy">
          <span className="growth-act__panel-kicker">{chapter.act}</span>
          <p className="growth-act__panel-title">{chapter.title}</p>
          <p className="growth-act__panel-statement">{chapter.statement}</p>
        </div>

        <aside className="growth-act__panel-research" aria-label={`${chapter.title} research`}>
          <p className="growth-act__panel-research-eyebrow">{research.eyebrow}</p>
          <div className="growth-act__panel-research-stat">
            <CountUpStat className="growth-act__panel-research-num" value={research.stat} />
            <span className="growth-act__panel-research-label">{research.statLabel}</span>
          </div>
          <p className="growth-act__panel-research-body">{research.body}</p>

          {'chart' in research && research.chart ? (
            <div className="growth-act__panel-chart" aria-label={research.chart.title}>
              <p className="growth-act__panel-chart-title">{research.chart.title}</p>
              <div className="growth-act__panel-chart-bars">
                {(() => {
                  const max = Math.max(...research.chart.bars.map((b) => b.value), 0.001)
                  return research.chart.bars.map((bar, i) => {
                    const pct = Math.max(10, (bar.value / max) * 100)
                    const isNow = i === research.chart!.bars.length - 1
                    return (
                      <div key={bar.label} className="growth-act__panel-chart-col">
                        <span className="growth-act__panel-chart-value">{bar.display}</span>
                        <div className="growth-act__panel-chart-track">
                          <span
                            className={`growth-act__panel-chart-bar${isNow ? ' is-now' : ''}`}
                            style={{ height: `${pct}%` }}
                          />
                        </div>
                        <span className="growth-act__panel-chart-label">{bar.label}</span>
                      </div>
                    )
                  })
                })()}
              </div>
            </div>
          ) : null}

          {'threshold' in research && research.threshold ? (
            <div className="growth-act__panel-threshold" aria-label={research.threshold.title}>
              <p className="growth-act__panel-threshold-title">{research.threshold.title}</p>
              {(() => {
                const t = research.threshold!
                const span = t.max - t.min || 1
                const linePct = ((t.line - t.min) / span) * 100
                const valuePct = Math.min(100, Math.max(0, ((t.value - t.min) / span) * 100))
                return (
                  <div className="growth-act__panel-threshold-body">
                    <div className="growth-act__panel-threshold-head">
                      <span className="growth-act__panel-threshold-num">{t.display}</span>
                      <span className="growth-act__panel-threshold-status">Still growing</span>
                    </div>
                    <div className="growth-act__panel-threshold-track" aria-hidden>
                      <span className="growth-act__panel-threshold-zone is-before" />
                      <span className="growth-act__panel-threshold-zone is-after" />
                      <span
                        className="growth-act__panel-threshold-fill"
                        style={{ width: `${valuePct}%` }}
                      />
                      <span className="growth-act__panel-threshold-line" style={{ left: `${linePct}%` }}>
                        <em>{t.lineLabel}</em>
                      </span>
                    </div>
                    <div className="growth-act__panel-threshold-scale" aria-hidden>
                      <span>{t.beforeLabel}</span>
                      <span>{t.afterLabel}</span>
                    </div>
                  </div>
                )
              })()}
            </div>
          ) : null}

          <ul className="growth-act__panel-research-list">
            {research.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <p className="growth-act__panel-research-source">{research.source}</p>
        </aside>
      </div>
    </article>
  )
}
