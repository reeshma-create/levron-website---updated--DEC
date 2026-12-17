import { useRef } from 'react'
import { indiaGrowth } from '@/content'
import { useGrowthFilmPlayer } from '@/hooks/useGrowthFilmPlayer'
import { GrowthChapterPanel } from '@/pages/home/sections/india-growth/GrowthChapterPanel'

const CHAPTERS = indiaGrowth.chapters

type Props = {
  onComplete?: () => void
}

/** All 8 growth slides — video-style play, 3s each, scroll pauses playback. */
export function GrowthFilmStrip({ onComplete }: Props) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  const { active, progress, playing, finished, panelCount, togglePlay, next, prev } =
    useGrowthFilmPlayer(trackRef, viewportRef, CHAPTERS.length, onComplete)

  return (
    <div className="growth-film">
      <div className="growth-film__stage">
        <header className="growth-film__head">
          <span className="growth-act__site-tag">Growth</span>
          <p className="growth-act__site-title">{indiaGrowth.title}</p>
          <p className="growth-film__intro">{indiaGrowth.intro}</p>
        </header>

        <div className="growth-act__viewport growth-film__viewport" ref={viewportRef}>
          <div className="growth-act__track growth-film__track" ref={trackRef}>
            {CHAPTERS.map((chapter, i) => (
              <GrowthChapterPanel
                key={chapter.id}
                chapter={chapter}
                priority={i === 0}
                isFilmActive={i === active}
                filmKey={playing && i === active ? active : undefined}
              />
            ))}
          </div>

          {!playing && !finished ? (
            <button
              type="button"
              className="growth-film__play-overlay"
              onClick={togglePlay}
              aria-label="Play growth story"
            >
              <span className="growth-film__play-mark" aria-hidden>
                <span className="growth-film__play-ring" />
                <span className="growth-film__play-icon" />
              </span>
              <span className="growth-film__play-label">Play story</span>
            </button>
          ) : null}

          {playing ? (
            <button
              type="button"
              className="growth-film__pause-hit"
              onClick={togglePlay}
              aria-label="Pause growth story"
            />
          ) : null}
        </div>

        <div className="growth-film__controls">
          <button type="button" className="growth-film__btn" onClick={prev} disabled={active === 0 || playing} aria-label="Previous slide">
            ←
          </button>
          <button
            type="button"
            className={`growth-film__btn growth-film__btn--play${playing ? ' is-playing' : ''}`}
            onClick={togglePlay}
            aria-pressed={playing}
            disabled={finished}
          >
            {playing ? 'Pause' : finished ? 'Complete' : active >= panelCount - 1 ? 'Replay' : 'Play story'}
          </button>
          <button
            type="button"
            className="growth-film__btn"
            onClick={next}
            disabled={active >= panelCount - 1 || playing}
            aria-label="Next slide"
          >
            →
          </button>
        </div>

        <div className="growth-film__progress" aria-hidden>
          <span className="growth-film__progress-fill" style={{ width: `${progress * 100}%` }} />
          {CHAPTERS.map((chapter, i) => (
            <span
              key={chapter.id}
              className={`growth-film__tick${i === active ? ' is-active' : ''}${i < active ? ' is-done' : ''}`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
