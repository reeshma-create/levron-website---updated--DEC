import { motion, type Variants } from 'framer-motion'
import { Building2, Landmark, Layers3, Waypoints, type LucideIcon } from 'lucide-react'
import { whyAssets } from '@/content/whyAssets'
import { SectionTitle } from '@/components/experience/SectionTitle'
import { type ProductsChapterMeta } from '@/components/premium/ProductsChapterKicker'
import { SectionEnquiryCta } from '@/components/enquiry/SectionEnquiryCta'
import { enquiryCtas } from '@/content/enquiryCtas'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const ease = [0.16, 1, 0.3, 1] as const
const CARD_VISUALS: Record<
  'traditional' | 'structured' | 'asset' | 'difference',
  { icon: LucideIcon; label: string }
> = {
  traditional: { icon: Building2, label: 'Direct ownership' },
  structured: { icon: Waypoints, label: 'Structured access' },
  asset: { icon: Landmark, label: 'Tangible assets' },
  difference: { icon: Layers3, label: 'Selected exposure' },
}

function CardVisual({
  kind,
}: {
  kind: keyof typeof CARD_VISUALS
}) {
  const { icon: Icon, label } = CARD_VISUALS[kind]

  return (
    <figure className={`why-re-card__media why-re-card__media--${kind}`}>
      <div className="why-re-card__icon" aria-hidden>
        <Icon strokeWidth={1.35} />
      </div>
      <figcaption>{label}</figcaption>
    </figure>
  )
}

/** Plumform-like: cards arrive left → right with spring stagger. */
const rowVariants: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.16, delayChildren: 0.08 },
  },
}

const cardFromLeft: Variants = {
  hidden: { opacity: 0, x: -72, y: 18, rotate: -1.4, scale: 0.96 },
  show: {
    opacity: 1,
    x: 0,
    y: 0,
    rotate: 0,
    scale: 1,
    transition: { duration: 0.85, ease },
  },
}

const cardFromRight: Variants = {
  hidden: { opacity: 0, x: 72, y: 18, rotate: 1.4, scale: 0.96 },
  show: {
    opacity: 1,
    x: 0,
    y: 0,
    rotate: 0,
    scale: 1,
    transition: { duration: 0.85, ease },
  },
}

/** Why Real Estate — Plumform card entrance / hover motion (content unchanged). */
export function WhyAssetsSection({ chapter }: { chapter?: ProductsChapterMeta }) {
  const reduced = useReducedMotion()
  const {
    label,
    title,
    intro,
    traditional,
    levron,
    asAsset,
    different,
  } = whyAssets

  return (
    <section
      id={whyAssets.id}
      className={`re-content re-content--real-estate why-re-plum${chapter ? ' products-subchapter' : ''}`}
      aria-label={label}
      data-legacy-id="why-assets"
    >
      <SectionTitle>Why Real Estate</SectionTitle>

      <div className="re-content__shell re-content__shell--wide">
        <motion.div
          className="why-re-intro"
          initial={reduced ? false : { opacity: 0, x: -18 }}
          whileInView={reduced ? undefined : { opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.45 }}
          transition={{ duration: 0.6, delay: 0.08, ease }}
        >
          <p className="why-re-intro__statement">
            {title} {intro}
          </p>
        </motion.div>

        <motion.div
          className="refero-frame-grid refero-frame-grid--two why-re-plum__pair"
          variants={reduced ? undefined : rowVariants}
          initial={reduced ? false : 'hidden'}
          whileInView={reduced ? undefined : 'show'}
          viewport={{ once: true, amount: 0.28 }}
        >
          <motion.article
            className="refero-frame why-re-plum__card why-re-card why-re-card--traditional"
            variants={reduced ? undefined : cardFromLeft}
            whileHover={
              reduced
                ? undefined
                : { y: -10, scale: 1.02, rotate: -0.4, transition: { duration: 0.35, ease } }
            }
          >
            <CardVisual kind="traditional" />
            <div className="refero-frame__inner why-re-card__copy">
              <span className="refero-badge">{traditional.chip}</span>
              <h3 className="refero-frame__title">{traditional.title}</h3>
              <p className="refero-frame__body">{traditional.lead}</p>
              <p className="refero-frame__list-label">{traditional.whyLabel}</p>
              <ul className="refero-frame__list">
                {traditional.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          </motion.article>

          <motion.article
            className="refero-frame why-re-plum__card why-re-card why-re-card--structured"
            variants={reduced ? undefined : cardFromRight}
            whileHover={
              reduced
                ? undefined
                : { y: -10, scale: 1.02, rotate: 0.4, transition: { duration: 0.35, ease } }
            }
          >
            <CardVisual kind="structured" />
            <div className="refero-frame__inner why-re-card__copy">
              <span className="refero-badge">{levron.chip}</span>
              <h3 className="refero-frame__title">{levron.title}</h3>
              <p className="refero-frame__body">{levron.lead}</p>
              <p className="refero-frame__list-label">{levron.whyLabel}</p>
              <ul className="refero-frame__list">
                {levron.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          </motion.article>
        </motion.div>

        <motion.article
          className="refero-frame refero-frame--wide why-re-plum__card why-re-card why-re-card--asset"
          initial={reduced ? false : { opacity: 0, x: -56, scale: 0.97 }}
          whileInView={reduced ? undefined : { opacity: 1, x: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.75, ease }}
          whileHover={reduced ? undefined : { y: -6, transition: { duration: 0.3, ease } }}
        >
          <CardVisual kind="asset" />
          <div className="refero-frame__inner why-re-card__copy">
            <span className="refero-badge">Tangible assets</span>
            <h3 className="refero-frame__title">{asAsset.title}</h3>
            <p className="refero-frame__body">{asAsset.body}</p>
            <p className="refero-frame__body">{asAsset.focus}</p>
          </div>
        </motion.article>

        <motion.article
          className="refero-frame refero-frame--wide why-re-plum__card why-re-card why-re-card--difference"
          initial={reduced ? false : { opacity: 0, x: 56, scale: 0.97 }}
          whileInView={reduced ? undefined : { opacity: 1, x: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.75, delay: 0.06, ease }}
          whileHover={reduced ? undefined : { y: -6, transition: { duration: 0.3, ease } }}
        >
          <CardVisual kind="difference" />
          <div className="refero-frame__inner why-re-card__copy">
            <span className="refero-badge">Structured opportunity</span>
            <h3 className="refero-frame__title">{different.title}</h3>
            <p className="refero-frame__body">{different.body}</p>
          </div>
        </motion.article>
        <SectionEnquiryCta preset={enquiryCtas.whyRealEstate} />
      </div>
    </section>
  )
}
