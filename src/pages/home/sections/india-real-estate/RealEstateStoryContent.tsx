import { indiaRealEstateGrowth } from '@/content/indiaRealEstateGrowth'
import type { SectionCursorParallax } from '@/hooks/useSectionCursorParallax'
import { RealEstateFloatingDock } from '@/pages/home/sections/india-real-estate/RealEstateFloatingDock'

function pointOpacity(index: number, chapterIndex: number, chapterT: number) {
  const target = index + 1
  if (chapterIndex < target) return 0
  if (chapterIndex > target) return 0.55
  return Math.min(1, 0.35 + chapterT * 0.85)
}

type Props = {
  progress: number
  chapterIndex: number
  chapterT: number
  parallax: SectionCursorParallax
}

/** Hero headline + scroll points + floating dock. */
export function RealEstateStoryContent({ progress, chapterIndex, chapterT, parallax }: Props) {
  const heroScale = 1 - progress * 0.06
  const heroOpacity = 1 - progress * 0.18
  const activePoint = chapterIndex > 0 ? chapterIndex - 1 : -1

  return (
    <div className="re-env-story" aria-live="polite">
      <header
        className="re-env-hero"
        style={{
          opacity: heroOpacity,
          transform: `scale(${heroScale})`,
        }}
      >
        <h2 className="re-env-hero__title">{indiaRealEstateGrowth.title}</h2>
        <p className="re-env-hero__subtitle">{indiaRealEstateGrowth.subtitle}</p>
      </header>

      <div className="re-env-points" aria-label="Why invest">
        {indiaRealEstateGrowth.points.map((point, index) => {
          const opacity = pointOpacity(index, chapterIndex, chapterT)
          const lift = (1 - opacity) * 14

          return (
            <article
              key={point.id}
              className={`re-env-point${index === activePoint ? ' is-active' : ''}`}
              style={{
                opacity,
                transform: `translateY(${lift}px)`,
              }}
              aria-hidden={opacity < 0.15}
            >
              <span className="re-env-point__label">{point.label}</span>
              <span className="re-env-point__line">{point.line}</span>
            </article>
          )
        })}
      </div>

      <div className="re-env-dock-wrap">
        <RealEstateFloatingDock parallax={parallax} />
      </div>

      <div className="re-env-story__progress" aria-hidden>
        {Array.from({ length: 1 + indiaRealEstateGrowth.points.length }, (_, index) => (
          <span
            key={index}
            className={`re-env-story__dot${index === chapterIndex ? ' is-active' : ''}${index < chapterIndex ? ' is-done' : ''}`}
          />
        ))}
      </div>
    </div>
  )
}
