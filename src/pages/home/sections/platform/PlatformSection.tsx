import { useEffect, useRef, useState, type RefObject } from 'react'
import { motion } from 'framer-motion'
import { platform } from '@/content/platform'
import { ChapterSeam } from '@/animations/FloatLayer'
import { luxCardReveal3D, luxTextRevealPop } from '@/animations/scrollReveal3d'
import { luxHoverLift, luxTapPress } from '@/animations/MotionCard'
// import { IntelMapOutlook } from '@/pages/home/sections/global-presence/IntelMapOutlook'
import { SectionEnquiryCta } from '@/components/enquiry/SectionEnquiryCta'
import { enquiryCtas } from '@/content/enquiryCtas'
import { CalculatorModal } from '@/pages/home/sections/calculator/CalculatorModal'
import { useCarouselViewportHeight } from '@/hooks/useCarouselViewportHeight'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const MOBILE_PLATFORM_MQ = '(max-width: 768px)'

type PlatformMode = (typeof platform.modes)[number]

function CapabilityCardBody({ mode, index }: { mode: PlatformMode; index: number }) {
  const step = String(index + 1).padStart(2, '0')
  const turn = ((index + 1) / 4) * 100
  return (
    <div className="platform-ring__disc">
      <svg className="platform-ring__arc" viewBox="0 0 100 100" aria-hidden>
        <circle className="platform-ring__track" cx="50" cy="50" r="46" />
        <circle
          className="platform-ring__progress"
          cx="50"
          cy="50"
          r="46"
          pathLength={100}
          strokeDasharray={`${turn} 100`}
        />
      </svg>
      <div className="platform-ring__copy">
        <span className="platform-ring__num">{step}</span>
        <span className="experience-platform-card__eyebrow">{mode.eyebrow}</span>
        <h3>{mode.title}</h3>
        <p className="experience-platform-card__lead">{mode.body}</p>
        <ul className="experience-platform-card__points">
          {mode.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function CapabilityCard({
  mode,
  index,
  reduced,
  cardRef,
  carousel = false,
}: {
  mode: PlatformMode
  index: number
  reduced: boolean
  cardRef?: (el: HTMLElement | null) => void
  carousel?: boolean
}) {
  const side = index % 2 === 0 ? 'left' : 'right'
  const motionProps = carousel
    ? {
        className: 'experience-platform-card platform-ring shinta-appear scroll-reveal-3d-card',
        initial: false as const,
      }
    : {
        className: 'experience-platform-card platform-ring shinta-appear scroll-reveal-3d-card',
        ...luxCardReveal3D(reduced, index, side),
        whileHover: luxHoverLift(reduced),
        whileTap: luxTapPress(reduced),
      }

  return (
    <motion.article ref={cardRef} id={`platform-${mode.id}`} {...motionProps}>
      <CapabilityCardBody mode={mode} index={index} />
    </motion.article>
  )
}

function headerOffsetPx() {
  return (
    Number.parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue('--header-offset'),
    ) || 76
  )
}

/** Desktop: the step ring slides in from the right and out to the left. */
function useCoverStack(
  trackRef: RefObject<HTMLDivElement | null>,
  pinRef: RefObject<HTMLDivElement | null>,
  enabled: boolean,
) {
  useEffect(() => {
    if (!enabled) return
    const track = trackRef.current
    const pin = pinRef.current
    if (!track || !pin) return

    const cards = [...pin.querySelectorAll<HTMLElement>('.platform-cover__card')]
    if (cards.length < 2) return

    let raf = 0
    let lenis: typeof window.__levronLenis | undefined

    const update = () => {
      const deck = pin.querySelector<HTMLElement>('.platform-cover__deck')
      const lane = deck?.offsetWidth ?? 320
      const travel = Math.round(Math.min(Math.max(window.innerHeight * 0.34, 288), 384))
      const pinH = pin.offsetHeight
      track.style.height = `${pinH + travel}px`
      track.style.marginBottom = '0px'
      const range = Math.max(1, track.offsetHeight - pinH)
      const scrolled = Math.min(
        range,
        Math.max(0, headerOffsetPx() - track.getBoundingClientRect().top),
      )
      const cursor = (scrolled / range) * (cards.length - 1)

      cards.forEach((card, index) => {
        const delta = index - cursor
        let x = 0
        let opacity = 1

        if (delta >= 1) {
          x = lane
          opacity = 0
        } else if (delta > 0) {
          const t = delta * delta * (3 - 2 * delta)
          x = t * lane
        } else {
          x = Math.max(-1, delta) * lane
        }

        const offLeft = x < 0 ? -x : 0
        const offRight = x > 0 ? x : 0
        const copy = card.querySelector<HTMLElement>('.platform-ring__copy')
        card.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`
        card.style.clipPath = `inset(0px ${offRight.toFixed(2)}px 0px ${offLeft.toFixed(2)}px)`
        card.style.opacity = opacity.toFixed(3)
        card.style.zIndex = String(10 + index)
        if (copy) copy.style.opacity = Math.max(0, 1 - Math.abs(delta) * 2.4).toFixed(3)
      })
    }

    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }

    const attachLenis = () => {
      lenis = window.__levronLenis
      if (lenis) {
        lenis.on('scroll', onScroll)
        return
      }
      requestAnimationFrame(attachLenis)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    attachLenis()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      lenis?.off('scroll', onScroll)
      cards.forEach((card) => {
        card.style.transform = ''
        card.style.clipPath = ''
        card.style.opacity = ''
        card.style.zIndex = ''
        const copy = card.querySelector<HTMLElement>('.platform-ring__copy')
        if (copy) copy.style.opacity = ''
      })
    }
  }, [enabled, pinRef, trackRef])
}

function PlatformCapabilitiesCarousel({ reduced }: { reduced: boolean }) {
  const [slide, setSlide] = useState(0)
  const viewportRef = useRef<HTMLDivElement>(null)
  const slideRefs = useRef<Array<HTMLElement | null>>([])
  const touchStartXRef = useRef(0)
  const total = platform.modes.length

  useCarouselViewportHeight(viewportRef, slideRefs, slide, true)

  const go = (direction: -1 | 1) => {
    setSlide((current) => Math.min(total - 1, Math.max(0, current + direction)))
  }

  const onTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = event.touches[0]?.clientX ?? 0
  }

  const onTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const endX = event.changedTouches[0]?.clientX ?? touchStartXRef.current
    const delta = endX - touchStartXRef.current
    if (delta > 48) go(-1)
    else if (delta < -48) go(1)
  }

  return (
    <div className="platform-capabilities__cards platform-capabilities__cards--carousel">
      <div className="platform-cap-carousel">
        <div className="platform-cap-carousel__frame">
          <div
            className="platform-cap-carousel__viewport"
            ref={viewportRef}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <button
              type="button"
              className="platform-cap-carousel__pager-btn platform-cap-carousel__pager-btn--prev"
              aria-label="Previous capability"
              disabled={slide === 0}
              onClick={() => go(-1)}
            >
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M15.5 5.5 8.5 12l7 6.5" fill="none" stroke="#043f2e" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <button
              type="button"
              className="platform-cap-carousel__pager-btn platform-cap-carousel__pager-btn--next"
              aria-label="Next capability"
              disabled={slide === total - 1}
              onClick={() => go(1)}
            >
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M8.5 5.5 15.5 12l-7 6.5" fill="none" stroke="#043f2e" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <div
              className="platform-cap-carousel__list platform-cap-carousel__list--carousel"
              style={{ transform: `translate3d(-${slide * 100}%, 0, 0)` }}
            >
              {platform.modes.map((mode, index) => (
                <CapabilityCard
                  key={mode.id}
                  mode={mode}
                  index={index}
                  reduced={reduced}
                  carousel
                  cardRef={(el) => {
                    slideRefs.current[index] = el
                  }}
                />
              ))}
            </div>
          </div>

          <span className="platform-cap-carousel__pager-count" aria-live="polite">
            <span>{String(slide + 1).padStart(2, '0')}</span>
            <i aria-hidden>/</i>
            <span>{String(total).padStart(2, '0')}</span>
          </span>
        </div>
      </div>
    </div>
  )
}

function CapabilitiesIntro({ reduced }: { reduced: boolean }) {
  return (
    <div className="platform-capabilities__left">
      <motion.header className="platform-capabilities__head" {...luxTextRevealPop(reduced, 0.06)}>
        <span className="platform-capabilities__eyebrow">Capabilities</span>
        <h3 className="platform-capabilities__title">How we engage capital</h3>
        <p className="platform-capabilities__subtitle">
          Every investment opportunity is evaluated, structured and monitored through a defined process built for institutional discipline.
        </p>
      </motion.header>
    </div>
  )
}

/** Investment platform — live global outlook map + capability cards. */
export function PlatformSection() {
  const reduced = useReducedMotion()
  const [mobile, setMobile] = useState(false)
  const [calculatorOpen, setCalculatorOpen] = useState(false)
  const [returnFocus, setReturnFocus] = useState<HTMLElement | null>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_PLATFORM_MQ)
    const sync = () => setMobile(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useCoverStack(trackRef, pinRef, false)

  const openCalculator = () => {
    setReturnFocus(document.activeElement instanceof HTMLElement ? document.activeElement : null)
    setCalculatorOpen(true)
  }

  return (
    <section id="platform" className="platform-section shinta-platform" aria-label={platform.title}>
      <ChapterSeam />

      {/* Capital without borders map — restore by uncommenting import + block below.
      <IntelMapOutlook
        eyebrow={platform.label}
        title="Capital without borders"
        line={platform.intro}
      />
      */}

      {mobile ? (
        <div className="platform-capabilities experience-section__inner experience-section__inner--flush scroll-reveal-3d-stage">
          <div className="platform-capabilities__inner">
            <CapabilitiesIntro reduced={reduced} />
            <PlatformCapabilitiesCarousel reduced={reduced} />
          </div>
        </div>
      ) : (
        <div
          className={`platform-cover${reduced ? ' platform-cover--static' : ''}`}
          ref={trackRef}
        >
          <div
            className="platform-capabilities platform-cover__pin experience-section__inner experience-section__inner--flush scroll-reveal-3d-stage"
            ref={pinRef}
          >
            <div className="platform-capabilities__inner">
              <CapabilitiesIntro reduced={reduced} />
              <div className="platform-cover__deck">
                {platform.modes.map((mode, index) => (
                  <article
                    key={mode.id}
                    id={`platform-${mode.id}`}
                    className="experience-platform-card platform-ring platform-cover__card"
                  >
                    <CapabilityCardBody mode={mode} index={index} />
                  </article>
                ))}
              </div>
            </div>
            <SectionEnquiryCta
              preset={enquiryCtas.platform}
              kicker="Illustrative tool"
              onAction={openCalculator}
            />
          </div>
        </div>
      )}
      {mobile ? (
        <SectionEnquiryCta
          preset={enquiryCtas.platform}
          kicker="Illustrative tool"
          onAction={openCalculator}
        />
      ) : null}
      <CalculatorModal
        open={calculatorOpen}
        returnFocus={returnFocus}
        onClose={() => setCalculatorOpen(false)}
      />
    </section>
  )
}
