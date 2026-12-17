import { motion, type Variants } from 'framer-motion'
import { whyIndia } from '@/content/whyIndia'
import { SectionTitle } from '@/components/experience/SectionTitle'
import { type ProductsChapterMeta } from '@/components/premium/ProductsChapterKicker'
import { SectionEnquiryCta } from '@/components/enquiry/SectionEnquiryCta'
import { enquiryCtas } from '@/content/enquiryCtas'
import { luxEase, luxStaggerContainer, luxStaggerItem } from '@/animations/MotionCard'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const ease = luxEase
function CityMedia({
  id,
  name,
  image,
}: {
  id: string
  name: string
  image: string | null
}) {
  return (
    <figure className={`why-india-card__media why-india-card__media--${id}`}>
      {image ? (
        <img
          src={image}
          alt={`${name} city landscape`}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            position: 'absolute',
            top: 0,
            left: 0,
            zIndex: 0,
            opacity: 0.85
          }}
        />
      ) : null}
      <div
        className="why-india-card__overlay"
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to bottom, rgba(3, 22, 16, 0.3) 0%, transparent 40%, rgba(3, 22, 16, 0.95) 100%)',
          zIndex: 1,
          pointerEvents: 'none'
        }}
      />
    </figure>
  )
}

const wideBlockVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease,
      staggerChildren: 0.09,
      delayChildren: 0.06,
    },
  },
}

const viewportBlock = { once: true, amount: 0.24, margin: '0px 0px -5% 0px' } as const

export function WhyIndiaSection({ chapter }: { chapter?: ProductsChapterMeta }) {
  const reduced = useReducedMotion()
  const { label, intro, cities, whyMarkets, comparison, regulatory } = whyIndia

  const wideMotion = reduced
    ? { initial: false as const }
    : {
        variants: wideBlockVariants,
        initial: 'hidden' as const,
        whileInView: 'show' as const,
        viewport: viewportBlock,
      }

  return (
    <section
      id={whyIndia.id}
      className={`re-content re-content--india${chapter ? ' products-subchapter' : ''}`}
      aria-label={label}
    >
      <SectionTitle>{whyIndia.title}</SectionTitle>

      <div className="re-content__shell re-content__shell--wide">
        <motion.div
          className="why-india-intro"
          initial={reduced ? false : { opacity: 0, y: 14 }}
          whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5, delay: 0.1, ease }}
        >
          <p className="why-india-intro__statement">{intro}</p>
        </motion.div>

        <motion.div className="refero-frame-grid" {...luxStaggerContainer(reduced, 0.06)}>
          {cities.map((city) => (
            <motion.article
              key={city.id}
              className="refero-frame why-india-card"
              variants={reduced ? undefined : luxStaggerItem}
            >
              <CityMedia id={city.id} name={city.name} image={city.image} />
              <div className="refero-frame__inner">
                <span className="refero-badge">{city.chip}</span>
                <h3 className="refero-frame__title">{city.name}</h3>
                <p className="refero-frame__lead">{city.lead}</p>
                <p className="refero-frame__body">{city.body}</p>
              </div>
            </motion.article>
          ))}
        </motion.div>

        <motion.article
          className="refero-frame refero-frame--wide why-india-wide-card why-india-wide-card--thesis"
          {...wideMotion}
        >
          <div className="refero-frame__inner">
            <span className="refero-badge">{whyMarkets.factorsLabel}</span>
            <h3 className="refero-frame__title">{whyMarkets.title}</h3>
            <p className="refero-frame__body">{whyMarkets.body}</p>
            <ul className="refero-frame__list">
              {whyMarkets.factors.map((factor) => (
                <li key={factor}>{factor}</li>
              ))}
            </ul>
          </div>
        </motion.article>

        <motion.article
          className="refero-frame refero-frame--wide why-india-wide-card why-india-wide-card--comparison"
          {...wideMotion}
        >
          <div className="refero-frame__inner">
            <span className="refero-badge">{comparison.periodLabel}</span>
            <h3 className="refero-frame__title">{comparison.title}</h3>
            <p className="refero-frame__body">{comparison.body}</p>
            <p className="refero-frame__note">{comparison.focusNote}</p>
            <div className="refero-frame__table" role="table" aria-label={comparison.title}>
              <div className="refero-frame__table-row refero-frame__table-row--head" role="row">
                <span role="columnheader">Market</span>
                <span role="columnheader">Growth drivers</span>
                <span role="columnheader">Focus</span>
              </div>
              {comparison.rows.map((row) => (
                <div key={row.id} className="refero-frame__table-row" role="row">
                  <span role="cell">{row.market}</span>
                  <span role="cell">{row.drivers}</span>
                  <span role="cell">{row.stance}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.article>

        <motion.article
          className="refero-frame refero-frame--wide why-india-wide-card why-india-wide-card--regulatory"
          {...wideMotion}
        >
          <div className="refero-frame__inner">
            <span className="refero-badge">SEBI AIF</span>
            <h3 className="refero-frame__title">{regulatory.title}</h3>
            <p className="refero-frame__body">{regulatory.body}</p>
          </div>
        </motion.article>
        <SectionEnquiryCta preset={enquiryCtas.whyIndia} />
      </div>
    </section>
  )
}
