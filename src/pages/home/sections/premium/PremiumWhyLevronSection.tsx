import { useEffect, useRef, type PointerEvent } from 'react'
import { assetUrl } from '@/assets'
import { premiumJourney } from '@/content/premiumJourney'
import { SectionTitle } from '@/components/experience/SectionTitle'
import { SectionEnquiryCta } from '@/components/enquiry/SectionEnquiryCta'
import { enquiryCtas } from '@/content/enquiryCtas'

const { whyLevron } = premiumJourney
const MARK_SRC = assetUrl('/brand/levron-mark.png')

const IMAGES: Record<string, string> = {
  'early-access': assetUrl('/images/topic_markets.jpg'),
  selection: assetUrl('/images/topic_comparison.jpg'),
  structure: assetUrl('/images/cln_credit.jpg'),
  oversight: assetUrl('/images/topic_regulatory.jpg'),
}

/** Tilts the card towards the mouse. Writes CSS variables, so React never re-renders. */
function tilt(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return
  const card = event.currentTarget
  const box = card.getBoundingClientRect()
  const x = (event.clientX - box.left) / box.width
  const y = (event.clientY - box.top) / box.height
  card.style.setProperty('--rx', `${(0.5 - y) * 7}deg`)
  card.style.setProperty('--ry', `${(x - 0.5) * 9}deg`)
  card.style.setProperty('--mx', `${x * 100}%`)
  card.style.setProperty('--my', `${y * 100}%`)
}

function rest(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.removeProperty('--rx')
  event.currentTarget.style.removeProperty('--ry')
}

/** Four reasons on one screen, dealt out from the palm mark at their centre. */
export function PremiumWhyLevronSection() {
  const board = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = board.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.classList.add('is-armed')
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        el.classList.add('is-in')
        io.disconnect()
      },
      { threshold: 0.3 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section id={whyLevron.id} className="lv-why" aria-label={whyLevron.title} data-no-slide>
      <div className="lv-why__screen">
        <SectionTitle>Why LEVRON</SectionTitle>
        <p className="lv-why__lead">{whyLevron.intro}</p>

        <div ref={board} id="why-levron-values" className="lv-why__board" role="list" aria-label={whyLevron.valuesTag}>
          {whyLevron.values.map((value) => (
            <article key={value.id} role="listitem" className="lv-why__card" onPointerMove={tilt} onPointerLeave={rest}>
              <div className="lv-why__face">
                <img src={IMAGES[value.id]} alt="" loading="lazy" decoding="async" />
                <span className="lv-why__number" aria-hidden>
                  {value.index}
                </span>
                <div className="lv-why__copy">
                  <p className="lv-why__tag">{value.highlight}</p>
                  <h3>{value.title}</h3>
                  <p className="lv-why__body">{value.description}</p>
                </div>
              </div>
            </article>
          ))}
          <span className="lv-why__seal" aria-hidden>
            <img src={MARK_SRC} alt="" width={360} height={359} />
          </span>
        </div>
      </div>
      <SectionEnquiryCta preset={enquiryCtas.whyLevron} />
    </section>
  )
}
