import { motion } from 'framer-motion'
import { products } from '@/content/products'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const ease = [0.22, 1, 0.36, 1] as const

/** Investment Solutions — cohesion layout (legacy export). */
export function ProductsSection() {
  const reduced = useReducedMotion()

  return (
    <section id={products.id} className="cohesion-stack" aria-label={products.title}>
      <div className="cohesion-stack__inner">
        <header className="cohesion-stack__head">
          <span className="cohesion-stack__label">{products.label}</span>
          <h2 className="cohesion-stack__title">{products.title}</h2>
          <p className="cohesion-stack__intro">{products.intro}</p>
        </header>

        <div className="cohesion-stack__list">
          {products.solutions.map((item, i) => {
            const reversed = i % 2 === 1
            return (
              <motion.article
                key={item.id}
                id={item.id}
                className={`cohesion-stack__row${reversed ? ' is-reversed' : ''}`}
                initial={reduced ? false : { opacity: 0, y: 40 }}
                whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.22 }}
                transition={{ duration: 0.55, delay: 0.04, ease }}
              >
                <div className="cohesion-stack__copy">
                  <span className="cohesion-stack__meta">{item.meta}</span>
                  <h3 className="cohesion-stack__name">{item.title}</h3>
                  <p className="cohesion-stack__body">{item.body}</p>
                  <ul className="cohesion-stack__facts">
                    {item.facts.map((fact) => (
                      <li key={fact}>{fact}</li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            )
          })}
        </div>

        <p className="cohesion-stack__disclaimer">{products.disclaimer}</p>
      </div>
    </section>
  )
}
