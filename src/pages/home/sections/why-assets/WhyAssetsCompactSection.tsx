import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { whyAssets } from '@/content/whyAssets'
import { SectionTitle } from '@/components/experience/SectionTitle'
import { type ProductsChapterMeta } from '@/components/premium/ProductsChapterKicker'
import { luxCardReveal3D, luxPanelSwap3D, luxTextRevealPop } from '@/animations/scrollReveal3d'
import { CompactReMedia } from '@/components/premium/WhyChapterMedia'
import { SectionEnquiryCta } from '@/components/enquiry/SectionEnquiryCta'
import { enquiryCtas } from '@/content/enquiryCtas'
import { useCarouselViewportHeight } from '@/hooks/useCarouselViewportHeight'
import { useReducedMotion } from '@/hooks/useReducedMotion'

/**
 * EXPERIMENT — tabbed compact presentation of the same Why Real Estate content.
 * Original stacked layout remains in WhyAssetsSection.tsx (untouched).
 * Flip USE_COMPACT_WHY_CHAPTERS in HomeJourney to restore the original.
 */
const MOBILE_WHY_RE_MQ = '(max-width: 768px)'

const TABS = [
  { id: 'asset', label: 'Real estate as an asset' },
  { id: 'different', label: 'What makes it different' },
  { id: 'compare', label: 'Traditional vs LEVRON' },
] as const

type TabId = (typeof TABS)[number]['id']

const TAB_TO_SLIDE: Record<TabId, number> = {
  asset: 0,
  different: 1,
  compare: 2,
}

const SLIDE_TO_TAB: TabId[] = ['asset', 'different', 'compare', 'compare']

type WhyReTopicCarouselProps = {
  slide: number
  onSlideChange: (slide: number) => void
  asAsset: (typeof whyAssets)['asAsset']
  different: (typeof whyAssets)['different']
  traditional: (typeof whyAssets)['traditional']
  levron: (typeof whyAssets)['levron']
}

function WhyReTopicCarousel({
  slide,
  onSlideChange,
  asAsset,
  different,
  traditional,
  levron,
  reduced,
}: WhyReTopicCarouselProps & { reduced: boolean }) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const slideRefs = useRef<Array<HTMLElement | null>>([])
  const lockedArrowTopRef = useRef<number | null>(null)
  const total = 4

  useCarouselViewportHeight(viewportRef, slideRefs, slide, true)

  useLayoutEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return

    const applyLockedArrowTop = (value: number) => {
      lockedArrowTopRef.current = value
      viewport.style.setProperty('--why-re-topic-arrow-top', `${value}px`)
    }

    const measureFirstCardArrowTop = () => {
      const firstCard = slideRefs.current[0]
      if (!firstCard) return null

      const media = firstCard.querySelector<HTMLElement>(
        '.products-why-compact__media, .why-re-card__media',
      )
      if (!media) return null

      const mediaHeight = media.offsetHeight
      if (mediaHeight < 40) return null

      return media.offsetTop + mediaHeight / 2
    }

    if (lockedArrowTopRef.current != null) {
      viewport.style.setProperty('--why-re-topic-arrow-top', `${lockedArrowTopRef.current}px`)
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
  }, [])

  const go = (direction: -1 | 1) => {
    const next = Math.min(total - 1, Math.max(0, slide + direction))
    onSlideChange(next)
  }

  return (
    <div className="why-re-topic-carousel">
      <div className="why-re-topic-carousel__stage">
        <div className="why-re-topic-carousel__frame">
          <div className="why-re-topic-carousel__viewport" ref={viewportRef}>
            <button
              type="button"
              className="why-re-topic-carousel__pager-btn why-re-topic-carousel__pager-btn--prev"
              aria-label="Previous topic"
              disabled={slide === 0}
              onClick={() => go(-1)}
            >
              <span aria-hidden>←</span>
            </button>

            <button
              type="button"
              className="why-re-topic-carousel__pager-btn why-re-topic-carousel__pager-btn--next"
              aria-label="Next topic"
              disabled={slide === total - 1}
              onClick={() => go(1)}
            >
              <span aria-hidden>→</span>
            </button>

            <div
              className="why-re-topic-carousel__list why-re-topic-carousel__list--carousel"
              style={{ transform: `translate3d(-${slide * 100}%, 0, 0)` }}
            >
              <motion.article
                ref={(el) => {
                  slideRefs.current[0] = el
                }}
                className="products-why-compact__panel--split products-why-compact__slide-card scroll-reveal-3d-card"
                {...luxCardReveal3D(reduced, 0, 'left')}
              >
                <CompactReMedia kind="asset" />
                <div className="products-why-compact__copy">
                  <span className="refero-badge">Tangible assets</span>
                  <h3>{asAsset.title}</h3>
                  <p>{asAsset.body}</p>
                  <p>{asAsset.focus}</p>
                </div>
              </motion.article>

              <motion.article
                ref={(el) => {
                  slideRefs.current[1] = el
                }}
                className="products-why-compact__panel--split products-why-compact__slide-card scroll-reveal-3d-card"
                {...luxCardReveal3D(reduced, 1, 'right')}
              >
                <CompactReMedia kind="difference" />
                <div className="products-why-compact__copy">
                  <span className="refero-badge">Structured opportunity</span>
                  <h3>{different.title}</h3>
                  <p>{different.body}</p>
                </div>
              </motion.article>

              <motion.article
                ref={(el) => {
                  slideRefs.current[2] = el
                }}
                className="products-why-compact__side products-why-compact__slide-card scroll-reveal-3d-card"
                {...luxCardReveal3D(reduced, 2, 'left')}
              >
                <CompactReMedia kind="traditional" />
                <div className="products-why-compact__copy">
                  <span className="refero-badge">{traditional.chip}</span>
                  <h3>{traditional.title}</h3>
                  <p>{traditional.lead}</p>
                  <p className="products-why-compact__list-label">{traditional.whyLabel}</p>
                  <ul>
                    {traditional.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              </motion.article>

              <motion.article
                ref={(el) => {
                  slideRefs.current[3] = el
                }}
                className="products-why-compact__side products-why-compact__side--accent products-why-compact__slide-card scroll-reveal-3d-card"
                {...luxCardReveal3D(reduced, 3, 'right')}
              >
                <CompactReMedia kind="structured" />
                <div className="products-why-compact__copy">
                  <span className="refero-badge">{levron.chip}</span>
                  <h3>{levron.title}</h3>
                  <p>{levron.lead}</p>
                  <p className="products-why-compact__list-label">{levron.whyLabel}</p>
                  <ul>
                    {levron.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            </div>
          </div>

          <span className="why-re-topic-carousel__pager-count" aria-live="polite">
            <span>{String(slide + 1).padStart(2, '0')}</span>
            <i aria-hidden>/</i>
            <span>{String(total).padStart(2, '0')}</span>
          </span>
        </div>
      </div>
    </div>
  )
}

export function WhyAssetsCompactSection({ chapter }: { chapter?: ProductsChapterMeta }) {
  const reduced = useReducedMotion()
  const tablistId = useId()
  const [active, setActive] = useState<TabId>('asset')
  const [slide, setSlide] = useState(0)
  const [mobile, setMobile] = useState(false)
  const { label, title, intro, traditional, levron, asAsset, different } = whyAssets

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_WHY_RE_MQ)
    const sync = () => {
      setMobile(mq.matches)
      if (!mq.matches) setSlide(0)
    }
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const selectTab = (tabId: TabId) => {
    setActive(tabId)
    if (mobile) setSlide(TAB_TO_SLIDE[tabId])
  }

  const handleSlideChange = (nextSlide: number) => {
    setSlide(nextSlide)
    setActive(SLIDE_TO_TAB[nextSlide])
  }

  return (
    <section
      id={whyAssets.id}
      className={`re-content re-content--real-estate products-why-compact${chapter ? ' products-subchapter' : ''}`}
      aria-label={label}
      data-legacy-id="why-assets"
      data-layout-experiment="compact-tabs"
    >
      <SectionTitle>Why Real Estate</SectionTitle>

      <div className="re-content__shell re-content__shell--wide products-why-compact__shell">
        <motion.div className="why-re-intro" {...luxTextRevealPop(reduced, 0.06)}>
          <p className="why-re-intro__statement">
            {title} {intro}
          </p>
        </motion.div>

        <motion.div className="products-why-compact__frame scroll-reveal-3d-stage" {...luxCardReveal3D(reduced, 0)}>
          <div
            className="products-why-compact__tabs"
            role="tablist"
            aria-label="Why Real Estate topics"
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
                  onClick={() => selectTab(tab.id)}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          {mobile ? (
            <WhyReTopicCarousel
              slide={slide}
              onSlideChange={handleSlideChange}
              asAsset={asAsset}
              different={different}
              traditional={traditional}
              levron={levron}
              reduced={reduced}
            />
          ) : (
            <div className="products-why-compact__panels">
              <AnimatePresence mode="wait">
              {active === 'compare' ? (
                <motion.div
                  key="compare"
                  role="tabpanel"
                  id={`${tablistId}-panel-compare`}
                  aria-labelledby={`${tablistId}-compare`}
                  className="products-why-compact__panel products-why-compact__compare"
                  {...luxPanelSwap3D(reduced)}
                >
                  <div className="products-why-compact__split">
                    <motion.article
                      className="products-why-compact__side scroll-reveal-3d-card"
                      {...luxCardReveal3D(reduced, 0, 'left')}
                    >
                      <CompactReMedia kind="traditional" />
                      <div className="products-why-compact__copy">
                        <span className="refero-badge">{traditional.chip}</span>
                        <h3>{traditional.title}</h3>
                        <p>{traditional.lead}</p>
                        <p className="products-why-compact__list-label">{traditional.whyLabel}</p>
                        <ul>
                          {traditional.points.map((point) => (
                            <li key={point}>{point}</li>
                          ))}
                        </ul>
                      </div>
                    </motion.article>
                    <motion.article
                      className="products-why-compact__side products-why-compact__side--accent scroll-reveal-3d-card"
                      {...luxCardReveal3D(reduced, 1, 'right')}
                    >
                      <CompactReMedia kind="structured" />
                      <div className="products-why-compact__copy">
                        <span className="refero-badge">{levron.chip}</span>
                        <h3>{levron.title}</h3>
                        <p>{levron.lead}</p>
                        <p className="products-why-compact__list-label">{levron.whyLabel}</p>
                        <ul>
                          {levron.points.map((point) => (
                            <li key={point}>{point}</li>
                          ))}
                        </ul>
                      </div>
                    </motion.article>
                  </div>
                </motion.div>
              ) : null}

              {active === 'asset' ? (
                <motion.div
                  key="asset"
                  role="tabpanel"
                  id={`${tablistId}-panel-asset`}
                  aria-labelledby={`${tablistId}-asset`}
                  className="products-why-compact__panel products-why-compact__panel--split scroll-reveal-3d-card"
                  {...luxPanelSwap3D(reduced)}
                >
                  <CompactReMedia kind="asset" />
                  <div className="products-why-compact__copy">
                    <span className="refero-badge">Tangible assets</span>
                    <h3>{asAsset.title}</h3>
                    <p>{asAsset.body}</p>
                    <p>{asAsset.focus}</p>
                  </div>
                </motion.div>
              ) : null}

              {active === 'different' ? (
                <motion.div
                  key="different"
                  role="tabpanel"
                  id={`${tablistId}-panel-different`}
                  aria-labelledby={`${tablistId}-different`}
                  className="products-why-compact__panel products-why-compact__panel--split scroll-reveal-3d-card"
                  {...luxPanelSwap3D(reduced)}
                >
                  <CompactReMedia kind="difference" />
                  <div className="products-why-compact__copy">
                    <span className="refero-badge">Structured opportunity</span>
                    <h3>{different.title}</h3>
                    <p>{different.body}</p>
                  </div>
                </motion.div>
              ) : null}
              </AnimatePresence>
            </div>
          )}
        </motion.div>

        <SectionEnquiryCta preset={enquiryCtas.whyRealEstate} />
      </div>
    </section>
  )
}
