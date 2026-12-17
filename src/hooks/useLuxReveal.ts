import { useEffect } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

/** Non-card blocks only — cards use Framer MotionCard for reveal + hover. */
const REVEAL_SELECTORS = [
  '.returns-explorer__copy',
  '.returns-explorer__panel',
  '.returns-explorer__rate-chip',
  '.returns-explorer__actions',
  '.contact-ui__hero',
  '.contact-ui__method',
  '.contact-ui__form',
  '.contact-ui__map',
  '.contact-ui__faq',
  '.bp-leader-card',
  '.intel-map__floor-card',
  '.intel-map__focus-card',
  '.portal-lux__card',
  '.bp-leader-card__media',
  '.contact-ui__map-media',
  '.journey-close__line',
  '.phil-chapter__body',
].join(',')

/** Marks key blocks with scroll reveal without changing structure. */
export function useLuxReveal(enabled: boolean) {
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!enabled || reduced) return

    const nodes = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTORS))
    const siblingIndex = new WeakMap<Element, number>()

    nodes.forEach((el) => {
      if (el.hasAttribute('data-lux-reveal')) return
      const parent = el.parentElement
      const idx = parent ? (siblingIndex.get(parent) ?? 0) : 0
      if (parent) siblingIndex.set(parent, idx + 1)
      el.setAttribute('data-lux-reveal', '')
      el.setAttribute('data-delay', String((idx % 5) + 1))
    })

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-revealed', 'is-in')
          entry.target.closest('section')?.classList.add('is-inview')
          io.unobserve(entry.target)
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -8% 0px' },
    )

    nodes.forEach((el) => io.observe(el))

    return () => io.disconnect()
  }, [enabled, reduced])
}
