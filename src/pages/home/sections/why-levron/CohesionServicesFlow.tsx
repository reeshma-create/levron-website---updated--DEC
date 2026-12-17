import { useRef } from 'react'
import { motion } from 'framer-motion'
import { whyLevron } from '@/content/whyLevron'
import { useCohesionFlowScroll } from '@/hooks/useCohesionFlowScroll'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const SLIDES = whyLevron.slides
const TICKER = [...whyLevron.ticker, ...whyLevron.ticker]
const ease = [0.22, 1, 0.36, 1] as const

/** Cohesion Services — horizontal scroll cards after hero. */
export function CohesionServicesFlow() {
  const reduced = useReducedMotion()
  const pinRef = useRef<HTMLDivElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  const { active, progress, slideProgress } = useCohesionFlowScroll(
    pinRef,
    stickyRef,
    trackRef,
    SLIDES.length,
  )

  return (
    <div className="cohesion-flow cohesion-flow--services">
      <div className="cohesion-flow__ticker" aria-hidden>
        <div className="cohesion-flow__ticker-track">
          {TICKER.map((item, i) => (
            <span key={`${item}-${i}`}>{item}</span>
          ))}
        </div>
      </div>

      <div className="cohesion-flow__pin" ref={pinRef}>
        <div className="cohesion-flow__sticky" ref={stickyRef}>
          <div className="cohesion-flow__layout">
            <aside className="cohesion-flow__aside">
              <span className="cohesion-flow__label">{whyLevron.services.label}</span>
              <h2 className="cohesion-flow__aside-title">
                {whyLevron.services.title.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </h2>
              <p className="cohesion-flow__intro">{whyLevron.services.intro}</p>

              <div className="cohesion-flow__steps" aria-label="Slides">
                {SLIDES.map((slide, i) => (
                  <div
                    key={slide.id}
                    className={`cohesion-flow__step${i === active ? ' is-active' : ''}${i < active ? ' is-done' : ''}`}
                  >
                    <span className="cohesion-flow__step-num">{slide.index}</span>
                    <span className="cohesion-flow__step-bar">
                      <span
                        className="cohesion-flow__step-fill"
                        style={{
                          width:
                            i < active
                              ? '100%'
                              : i === active
                                ? `${Math.round(slideProgress * 100)}%`
                                : '0%',
                        }}
                      />
                    </span>
                    <span className="cohesion-flow__step-label">{slide.topic}</span>
                  </div>
                ))}
              </div>

              <p className="cohesion-flow__hint">{whyLevron.services.flowLabel}</p>
            </aside>

            <div className="cohesion-flow__stage">
              <div className="cohesion-flow__viewport">
                <div className="cohesion-flow__track" ref={trackRef}>
                  {SLIDES.map((slide, i) => {
                    const isActive = i === active
                    const offset = i - active
                    return (
                      <motion.article
                        key={slide.id}
                        id={`why-${slide.id}`}
                        className={`cohesion-flow__card${isActive ? ' is-active' : ''}`}
                        aria-labelledby={`cohesion-${slide.id}-title`}
                        initial={false}
                        animate={
                          reduced
                            ? { opacity: 1, y: 0, scale: 1, rotate: 0, filter: 'blur(0px)' }
                            : {
                                opacity: isActive ? 1 : 0.28,
                                y: isActive ? 0 : 32,
                                scale: isActive ? 1 : 0.9,
                                rotate: isActive ? 0 : offset * -2,
                                filter: isActive ? 'blur(0px)' : 'blur(1.5px)',
                              }
                        }
                        transition={{ duration: 0.5, ease }}
                      >
                        <span className="cohesion-flow__card-num" aria-hidden>
                          {slide.index}
                        </span>
                        <p className="cohesion-flow__topic">{slide.topic}</p>
                        <h3 id={`cohesion-${slide.id}-title`} className="cohesion-flow__headline">
                          {slide.headline}
                        </h3>
                        <ul className="cohesion-flow__highlights">
                          {slide.highlights.map((item, hi) => (
                            <motion.li
                              key={item.label}
                              initial={reduced ? false : { opacity: 0, y: 16, scale: 0.96 }}
                              animate={
                                reduced || !isActive
                                  ? { opacity: isActive ? 1 : 0.4, y: 0, scale: 1 }
                                  : { opacity: 1, y: 0, scale: 1 }
                              }
                              transition={{
                                duration: 0.38,
                                delay: isActive ? 0.04 + hi * 0.07 : 0,
                                ease,
                              }}
                            >
                              <span className="cohesion-flow__chip-kicker">{item.kicker}</span>
                              <span className="cohesion-flow__chip-label">{item.label}</span>
                            </motion.li>
                          ))}
                        </ul>
                      </motion.article>
                    )
                  })}
                </div>
              </div>

              <div className="cohesion-flow__progress" aria-hidden>
                <span style={{ width: `${Math.min(100, progress * 100)}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
