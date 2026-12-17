import { motion } from 'framer-motion'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { products } from '@/content/products'
import { calculator } from '@/content/calculator'
import { SectionTitle } from '@/components/experience/SectionTitle'
import { CalculatorModal } from '@/pages/home/sections/calculator/CalculatorModal'
import { luxCardReveal3D, luxTextRevealPop } from '@/animations/scrollReveal3d'
import { useCarouselViewportHeight } from '@/hooks/useCarouselViewportHeight'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const ease = [0.22, 1, 0.36, 1] as const
const MOBILE_PRODUCTS_MQ = '(max-width: 768px)'
const clnProduct = products.solutions.find((item) => item.id === 'credit-linked-note')
const otherProducts = products.solutions.filter((item) => item.id !== 'credit-linked-note')

type ProductSolution = (typeof products.solutions)[number]

type ProductMediaProps = {
  title: string
  media: {
    kicker: string
    caption: string
    variant: 'real-estate' | 'credit'
  }
}

/** Product-specific inline media; replaceable with an approved image/video later. */
function ProductMedia({ title, media }: ProductMediaProps) {
  const isRealEstate = media.variant === 'real-estate'

  return (
    <figure
      className={`bim-product-media bim-product-media--${media.variant}`}
      aria-label={`${title} visual`}
    >
        {isRealEstate ? (
          <>
            <img
              className="bim-product-media__photo"
              src="/images/amc_real_estate.jpg"
              alt="Abstract city investment landscape"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                position: 'absolute',
                top: 0,
                left: 0,
                zIndex: 0,
                opacity: 0.95
              }}
            />
            <div
              className="bim-product-media__overlay"
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to bottom, rgba(3, 22, 16, 0.4) 0%, transparent 40%, rgba(3, 22, 16, 0.95) 100%)',
                zIndex: 1,
                pointerEvents: 'none'
              }}
            />
          </>
        ) : (
          <>
            <img
              className="bim-product-media__photo"
              src="/images/cln_credit.jpg"
              alt="Structured credit and private credit exposure"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                position: 'absolute',
                top: 0,
                left: 0,
                zIndex: 0,
                opacity: 0.95
              }}
            />
            <div
              className="bim-product-media__overlay"
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to bottom, rgba(3, 22, 16, 0.4) 0%, transparent 40%, rgba(3, 22, 16, 0.95) 100%)',
                zIndex: 1,
                pointerEvents: 'none'
              }}
            />
          </>
        )}

      <figcaption className="bim-product-media__caption" style={{ zIndex: 2 }}>
        <span style={{ color: '#d4b06a' }}>{media.kicker}</span>
        <strong style={{ color: '#fff' }}>{media.caption}</strong>
      </figcaption>
    </figure>
  )
}

type ProductShowcaseRowProps = {
  item: ProductSolution
  index: number
  reduced: boolean
  inCarousel?: boolean
  rowRef?: (el: HTMLElement | null) => void
  onOpenCalculator: () => void
}

function ProductShowcaseRow({
  item,
  index,
  reduced,
  inCarousel = false,
  rowRef,
  onOpenCalculator,
}: ProductShowcaseRowProps) {
  const terms = 'terms' in item ? item.terms : undefined
  const side = index % 2 === 0 ? 'left' : 'right'
  // The carousel switches on after the first render, when a card may already be
  // hidden waiting for its reveal, so it has to be animated back into view.
  const reveal =
    reduced || inCarousel
      ? { initial: false as const, animate: { opacity: 1, x: 0, y: 0 } }
      : luxCardReveal3D(reduced, index, side)

  return (
    <motion.article
      ref={rowRef}
      id={item.id}
      className={`bim-product-showcase__row shinta-appear scroll-reveal-3d-card${item.featured ? ' is-featured' : ''}`}
      {...reveal}
      whileHover={
        reduced || inCarousel
          ? undefined
          : { y: -4, transition: { duration: 0.2, ease } }
      }
    >
      <ProductMedia title={item.title} media={item.media} />

      <div className="bim-product-showcase__copy">
        <span className="bim-product-showcase__meta">{item.meta}</span>
        <h3 className="bim-product-showcase__name">{item.title}</h3>
        <p className="bim-product-showcase__body">{item.body}</p>
        {terms ? (
          <div className="bim-product-showcase__details">
            <h4 className="bim-product-showcase__details-title">Indicative terms</h4>
            <dl className="bim-product-showcase__terms">
              {terms.map((term) => (
                <div key={term.label} className="bim-product-showcase__term">
                  <dt>{term.label}</dt>
                  <dd>{term.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}
        <h4 className="bim-product-showcase__details-title">Key features</h4>
        <ul className="bim-product-showcase__facts">
          {item.facts.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
        <div className="bim-product-showcase__actions">
          <button
            type="button"
            className="bim-product-showcase__calc-btn"
            onClick={onOpenCalculator}
          >
            {calculator.eyebrow}
          </button>
          {'cta' in item && item.cta ? (
            <a className="bim-cta bim-cta--inline" href={item.cta.href} target="_blank" rel="noopener noreferrer">
              {item.cta.label}
            </a>
          ) : null}
        </div>
      </div>
    </motion.article>
  )
}

function ProductShowcaseCarousel({
  items,
  reduced,
  onOpenCalculator,
}: {
  items: readonly ProductSolution[]
  reduced: boolean
  onOpenCalculator: () => void
}) {
  const [slide, setSlide] = useState(0)
  const [mobile, setMobile] = useState(false)
  const viewportRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const slideRefs = useRef<Array<HTMLElement | null>>([])
  const lockedArrowTopRef = useRef<number | null>(null)
  const total = items.length

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_PRODUCTS_MQ)
    const sync = () => {
      setMobile(mq.matches)
      if (!mq.matches) setSlide(0)
    }
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  // Phones stack both products in normal flow. Locking the viewport to one
  // slide hid the second card underneath the UAE banner.
  useCarouselViewportHeight(viewportRef, slideRefs, slide, false)

  useLayoutEffect(() => {
    const frame = frameRef.current
    const viewport = viewportRef.current
    if (!frame) return

    if (!mobile) {
      lockedArrowTopRef.current = null
      frame.style.removeProperty('--product-arrow-top')
      return
    }

    const applyLockedArrowTop = (value: number) => {
      lockedArrowTopRef.current = value
      frame.style.setProperty('--product-arrow-top', `${value}px`)
    }

    const measureAifArrowTop = () => {
      const aifCard = slideRefs.current[0]
      if (!aifCard || !viewport) return null

      const aifHeight = aifCard.offsetHeight
      if (aifHeight < 120) return null

      return viewport.offsetTop + aifCard.offsetTop + aifHeight / 2
    }

    if (lockedArrowTopRef.current != null) {
      frame.style.setProperty('--product-arrow-top', `${lockedArrowTopRef.current}px`)
      return
    }

    let observer: ResizeObserver | null = null

    const lockArrowTop = () => {
      const center = measureAifArrowTop()
      if (center == null) return
      applyLockedArrowTop(center)
      observer?.disconnect()
      observer = null
    }

    lockArrowTop()
    if (lockedArrowTopRef.current == null) {
      const aifCard = slideRefs.current[0]
      if (aifCard) {
        observer = new ResizeObserver(lockArrowTop)
        observer.observe(aifCard)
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
    <div className="bim-product-showcase__carousel">
      <div className="bim-product-showcase__stage">
        <div className="bim-product-showcase__frame" ref={frameRef}>
          <button
            type="button"
            className="bim-product-showcase__pager-btn bim-product-showcase__pager-btn--prev"
            aria-label="Previous product"
            disabled={!mobile || total < 2 || slide === 0}
            hidden={!mobile || total < 2}
            onClick={() => go(-1)}
          >
            <span aria-hidden>←</span>
          </button>

          <button
            type="button"
            className="bim-product-showcase__pager-btn bim-product-showcase__pager-btn--next"
            aria-label="Next product"
            disabled={!mobile || total < 2 || slide === total - 1}
            hidden={!mobile || total < 2}
            onClick={() => go(1)}
          >
            <span aria-hidden>→</span>
          </button>

          <div className="bim-product-showcase__viewport" ref={viewportRef}>
            <div className="bim-product-showcase__list">
              {items.map((item, i) => (
                <ProductShowcaseRow
                  key={item.id}
                  item={item}
                  index={i}
                  reduced={reduced}
                  onOpenCalculator={onOpenCalculator}
                  inCarousel={mobile}
                  rowRef={(el) => {
                    slideRefs.current[i] = el
                  }}
                />
              ))}
            </div>
          </div>

          <span
            className="bim-product-showcase__pager-count"
            aria-live="polite"
            hidden={!mobile || total < 2}
          >
            <span>{String(slide + 1).padStart(2, '0')}</span>
            <i aria-hidden>/</i>
            <span>{String(total).padStart(2, '0')}</span>
          </span>
        </div>
      </div>
    </div>
  )
}

/** Products — Shinta case-study stages. Same AIF / CLN copy. */
export function PremiumProductsSection() {
  const reduced = useReducedMotion()
  const [calculatorOpen, setCalculatorOpen] = useState(false)
  const [returnFocus, setReturnFocus] = useState<HTMLElement | null>(null)

  const openCalculator = () => {
    setReturnFocus(document.activeElement instanceof HTMLElement ? document.activeElement : null)
    setCalculatorOpen(true)
  }

  return (
    <section
      id={products.id}
      className="bim-section bim-products bim-product-showcase shinta-products products-chapter__lead"
      aria-label={products.label}
    >
      <SectionTitle>{products.title}</SectionTitle>

      <div className="bim-section__inner bim-product-showcase__inner">
        <motion.div
          className="products-lead scroll-reveal-3d-stage"
          {...luxTextRevealPop(reduced)}
        >
          {clnProduct ? (
            <ProductShowcaseRow
              item={clnProduct}
              index={0}
              reduced={reduced}
              onOpenCalculator={openCalculator}
            />
          ) : null}
        </motion.div>

        <ProductShowcaseCarousel
          items={otherProducts}
          reduced={reduced}
          onOpenCalculator={openCalculator}
        />

        <p className="bim-product-showcase__disclaimer">{products.disclaimer}</p>
      </div>

      <CalculatorModal
        open={calculatorOpen}
        returnFocus={returnFocus}
        onClose={() => setCalculatorOpen(false)}
      />
    </section>
  )
}
