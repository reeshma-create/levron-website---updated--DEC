import { motion } from 'framer-motion'
import { cohesionContent } from '@/content/cohesionContent'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { scrollToSection } from '@/navigation/navigate'

const ease = [0.22, 1, 0.36, 1] as const
const { pricing } = cohesionContent

/** Cohesion #pricing — plan cards with LEVRON pathways. */
export function CohesionPricingSection() {
  const reduced = useReducedMotion()

  return (
    <section id={pricing.id} className="cohesion-pricing" aria-label={pricing.title}>
      <div className="cohesion-pricing__inner">
        <motion.header
          className="cohesion-pricing__head"
          initial={reduced ? false : { opacity: 0, y: 36 }}
          whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.6, ease }}
        >
          <span className="cohesion-pricing__label">{pricing.label}</span>
          <h2 className="cohesion-pricing__title">{pricing.title}</h2>
          <p className="cohesion-pricing__intro">{pricing.intro}</p>
        </motion.header>

        <div className="cohesion-pricing__grid">
          {pricing.plans.map((plan, i) => (
            <motion.article
              key={plan.id}
              className={`cohesion-pricing__card${plan.featured ? ' is-featured' : ''}`}
              initial={reduced ? false : { opacity: 0, y: 48, scale: 0.96 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.58, delay: i * 0.08, ease }}
              whileHover={reduced ? undefined : { y: -6, scale: 1.01 }}
            >
              <h3 className="cohesion-pricing__plan-name">{plan.name}</h3>
              <p className="cohesion-pricing__tagline">{plan.tagline}</p>
              <div className="cohesion-pricing__price-row">
                <span className="cohesion-pricing__price">{plan.price}</span>
                <span className="cohesion-pricing__period">{plan.period}</span>
              </div>
              <ul className="cohesion-pricing__features">
                {plan.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              <button
                type="button"
                className="cohesion-pricing__cta"
                onClick={() => scrollToSection(plan.href.replace('#', ''))}
              >
                {plan.cta}
              </button>
            </motion.article>
          ))}
        </div>

        <motion.aside
          className="cohesion-pricing__custom"
          initial={reduced ? false : { opacity: 0, y: 32 }}
          whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, delay: 0.1, ease }}
        >
          <h3>{pricing.custom.title}</h3>
          <p>{pricing.custom.body}</p>
          <button
            type="button"
            className="cohesion-pricing__cta cohesion-pricing__cta--dark"
            onClick={() => scrollToSection(pricing.custom.href.replace('#', ''))}
          >
            {pricing.custom.cta}
          </button>
        </motion.aside>

        <p className="cohesion-pricing__disclaimer">{pricing.disclaimer}</p>
      </div>
    </section>
  )
}
