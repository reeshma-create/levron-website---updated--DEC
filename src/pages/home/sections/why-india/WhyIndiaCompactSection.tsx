import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { whyIndia } from '@/content/whyIndia'
import { SectionTitle } from '@/components/experience/SectionTitle'
import { type ProductsChapterMeta } from '@/components/premium/ProductsChapterKicker'
import { luxCardReveal3D, luxPanelSwap3D, luxTextRevealPop } from '@/animations/scrollReveal3d'
import {
  CompactCityMedia,
  CompactTopicMedia,
} from '@/components/premium/WhyChapterMedia'
import { SectionEnquiryCta } from '@/components/enquiry/SectionEnquiryCta'
import { enquiryCtas } from '@/content/enquiryCtas'
import { useCarouselViewportHeight } from '@/hooks/useCarouselViewportHeight'
import { useReducedMotion } from '@/hooks/useReducedMotion'

/**
 * EXPERIMENT — tabbed compact presentation of the same Why India content.
 * Original stacked layout remains in WhyIndiaSection.tsx (untouched).
 * Flip USE_COMPACT_WHY_CHAPTERS in HomeJourney to restore the original.
 */
const MOBILE_WHY_INDIA_MQ = '(max-width: 768px)'

type City = (typeof whyIndia.cities)[number]

function WhyIndiaCityCarousel({
  cities,
  reduced,
}: {
  cities: readonly City[]
  reduced: boolean
}) {
  const [slide, setSlide] = useState(0)
  const [mobile, setMobile] = useState(false)
  const viewportRef = useRef<HTMLDivElement>(null)
  const slideRefs = useRef<Array<HTMLElement | null>>([])
  const lockedArrowTopRef = useRef<number | null>(null)
  const total = cities.length

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_WHY_INDIA_MQ)
    const sync = () => {
      setMobile(mq.matches)
      if (!mq.matches) setSlide(0)
    }
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useCarouselViewportHeight(viewportRef, slideRefs, slide, mobile)

  useLayoutEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return

    if (!mobile) {
      lockedArrowTopRef.current = null
      viewport.style.removeProperty('--why-india-city-arrow-top')
      return
    }

    const applyLockedArrowTop = (value: number) => {
      lockedArrowTopRef.current = value
      viewport.style.setProperty('--why-india-city-arrow-top', `${value}px`)
    }

    const measureFirstCardArrowTop = () => {
      const firstCard = slideRefs.current[0]
      if (!firstCard) return null

      const media = firstCard.querySelector<HTMLElement>(
        '.products-why-compact__media, .why-india-card__media',
      )
      if (!media) return null

      const mediaHeight = media.offsetHeight
      if (mediaHeight < 40) return null

      return media.offsetTop + mediaHeight / 2
    }

    if (lockedArrowTopRef.current != null) {
      viewport.style.setProperty('--why-india-city-arrow-top', `${lockedArrowTopRef.current}px`)
      return
    }

    let observer: ResizeObserver | null = null

    const lockArrowTop = () => {
      const center = measureFirstCardArrowTop()
      if (center == null) return
      applyLockedArrowTop(center)
      observer?.disconnect()
      observer = null
    }

    lockArrowTop()
    if (lockedArrowTopRef.current == null) {
      const firstCard = slideRefs.current[0]
      if (firstCard) {
        observer = new ResizeObserver(lockArrowTop)
        observer.observe(firstCard)
      }
    }

    const onResize = () => {
      lockedArrowTopRef.current = null
      lockArrowTop()
    }

    window.addEventListener('resize', onResize)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', onResize)
    }
  }, [mobile])

  const go = (direction: -1 | 1) => {
    setSlide((current) => Math.min(total - 1, Math.max(0, current + direction)))
  }

  return (
    <div className="why-india-city-carousel">
      <div className="why-india-city-carousel__stage">
        <div className="why-india-city-carousel__frame">
          <div className="why-india-city-carousel__viewport" ref={viewportRef}>
            {mobile ? (
              <>
                <button
                  type="button"
                  className="why-india-city-carousel__pager-btn why-india-city-carousel__pager-btn--prev"
                  aria-label="Previous market"
                  disabled={slide === 0}
                  onClick={() => go(-1)}
                >
                  <span aria-hidden>←</span>
                </button>

                <button
                  type="button"
                  className="why-india-city-carousel__pager-btn why-india-city-carousel__pager-btn--next"
                  aria-label="Next market"
                  disabled={slide === total - 1}
                  onClick={() => go(1)}
                >
                  <span aria-hidden>→</span>
                </button>
              </>
            ) : null}

            <div
              className={`products-why-compact__city-grid${mobile ? ' why-india-city-carousel__list--carousel' : ''}`}
              style={
                mobile ? { transform: `translate3d(-${slide * 100}%, 0, 0)` } : undefined
              }
            >
              {cities.map((city, index) => (
                <motion.article
                  key={city.id}
                  ref={(el) => {
                    slideRefs.current[index] = el
                  }}
                  className="products-why-compact__city scroll-reveal-3d-card"
                  {...luxCardReveal3D(reduced, index, index % 2 === 0 ? 'left' : 'right')}
                >
                  <CompactCityMedia id={city.id} name={city.name} image={city.image} />
                  <div className="products-why-compact__copy">
                    <span className="refero-badge">{city.chip}</span>
                    <h3>{city.name}</h3>
                    <p className="products-why-compact__lead">{city.lead}</p>
                    <p>{city.body}</p>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>

          {mobile ? (
            <span className="why-india-city-carousel__pager-count" aria-live="polite">
              <span>{String(slide + 1).padStart(2, '0')}</span>
              <i aria-hidden>/</i>
              <span>{String(total).padStart(2, '0')}</span>
            </span>
          ) : null}
        </div>
      </div>
    </div>
  )
}

const TABS = [
  { id: 'cities', label: 'Local & international' },
  { id: 'markets', label: 'Why these markets' },
  { id: 'comparison', label: 'Market comparison' },
  { id: 'regulatory', label: 'Regulatory access' },
] as const

type TabId = (typeof TABS)[number]['id']

export function WhyIndiaCompactSection({ chapter }: { chapter?: ProductsChapterMeta }) {
  const reduced = useReducedMotion()
  const tablistId = useId()
  const [active, setActive] = useState<TabId>('cities')
  const { label, intro, cities, whyMarkets, comparison, regulatory } = whyIndia

  return (
    <section
      id={whyIndia.id}
      className={`re-content re-content--india products-why-compact${chapter ? ' products-subchapter' : ''}`}
      aria-label={label}
      data-layout-experiment="compact-tabs"
    >
      <SectionTitle>{whyIndia.title}</SectionTitle>

      <div className="re-content__shell re-content__shell--wide products-why-compact__shell">
        <motion.div className="why-india-intro" {...luxTextRevealPop(reduced, 0.06)}>
          <p className="why-india-intro__statement">{intro}</p>
        </motion.div>

        <motion.div className="products-why-compact__frame scroll-reveal-3d-stage" {...luxCardReveal3D(reduced, 0)}>
          <div
            className="products-why-compact__tabs"
            role="tablist"
            aria-label="Market topics"
            id={tablistId}
          >
            {TABS.map((tab) => {
              const selected = active === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`${tablistId}-${tab.id}`}
                  aria-selected={selected}
                  aria-controls={`${tablistId}-panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  className={`products-why-compact__tab${selected ? ' is-active' : ''}`}
                  onClick={() => setActive(tab.id)}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          <div className="products-why-compact__panels">
            <AnimatePresence mode="wait">
              {active === 'cities' ? (
                <motion.div
                  key="cities"
                  role="tabpanel"
                  id={`${tablistId}-panel-cities`}
                  aria-labelledby={`${tablistId}-cities`}
                  className="products-why-compact__panel"
                  {...luxPanelSwap3D(reduced)}
                >
                  <WhyIndiaCityCarousel cities={cities} reduced={reduced} />
                </motion.div>
              ) : null}

              {active === 'markets' ? (
                <motion.div
                  key="markets"
                  role="tabpanel"
                  id={`${tablistId}-panel-markets`}
                  aria-labelledby={`${tablistId}-markets`}
                  className="products-why-compact__panel products-why-compact__panel--split scroll-reveal-3d-card"
                  {...luxPanelSwap3D(reduced)}
                >
                <CompactTopicMedia topic="markets" label={whyMarkets.title} />
                <div className="products-why-compact__copy">
                  <span className="refero-badge">{whyMarkets.factorsLabel}</span>
                  <h3>{whyMarkets.title}</h3>
                  <p>{whyMarkets.body}</p>
                  <ul className="products-why-compact__chips">
                    {whyMarkets.factors.map((factor) => (
                      <li key={factor}>{factor}</li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ) : null}

            {active === 'comparison' ? (
              <motion.div
                key="comparison"
                role="tabpanel"
                id={`${tablistId}-panel-comparison`}
                aria-labelledby={`${tablistId}-comparison`}
                className="products-why-compact__panel products-why-compact__panel--split scroll-reveal-3d-card"
                {...luxPanelSwap3D(reduced)}
              >
                <CompactTopicMedia topic="comparison" label={comparison.title} />
                <div className="products-why-compact__copy">
                  <span className="refero-badge">{comparison.periodLabel}</span>
                  <h3>{comparison.title}</h3>
                  <p>{comparison.body}</p>
                  <p className="products-why-compact__note">{comparison.focusNote}</p>
                  <div className="products-why-compact__table" role="table" aria-label={comparison.title}>
                    <div className="products-why-compact__table-row products-why-compact__table-row--head" role="row">
                      <span role="columnheader">Market</span>
                      <span role="columnheader">Growth drivers</span>
                      <span role="columnheader">Focus</span>
                    </div>
                    {comparison.rows.map((row) => (
                      <div key={row.id} className="products-why-compact__table-row" role="row">
                        <span role="cell">{row.market}</span>
                        <span role="cell">{row.drivers}</span>
                        <span role="cell">{row.stance}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : null}

            {active === 'regulatory' ? (
              <motion.div
                key="regulatory"
                role="tabpanel"
                id={`${tablistId}-panel-regulatory`}
                aria-labelledby={`${tablistId}-regulatory`}
                className="products-why-compact__panel products-why-compact__panel--split scroll-reveal-3d-card"
                {...luxPanelSwap3D(reduced)}
              >
                <CompactTopicMedia topic="regulatory" label={regulatory.title} />
                <div className="products-why-compact__copy">
                  <span className="refero-badge">SEBI AIF</span>
                  <h3>{regulatory.title}</h3>
                  <p>{regulatory.body}</p>
                </div>
              </motion.div>
            ) : null}
            </AnimatePresence>
          </div>
        </motion.div>

        <SectionEnquiryCta preset={enquiryCtas.whyIndia} />
      </div>
    </section>
  )
}
