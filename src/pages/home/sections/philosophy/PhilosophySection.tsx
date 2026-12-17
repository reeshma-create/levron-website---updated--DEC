import { philosophy } from '@/content/philosophy'
import { WordReveal } from '@/animations/WordReveal'
import { ChapterSeam } from '@/animations/FloatLayer'
import { MotionCardItem } from '@/animations/MotionCard'

/** Investment principles chapter. */
export function PhilosophySection() {
  return (
    <section id="philosophy" className="cine-chapter phil-chapter">
      <ChapterSeam />
      <div className="cine-chapter__inner">
        <span className="bp-eyebrow anima fadeUp">{philosophy.label}</span>
        <WordReveal
          as="h2"
          className="cine-chapter__title patch-section-title"
          lines={['How we think', 'about investing']}
          mode="word"
          accentLastLine
        />
        <ul className="phil-chapter__grid">
          {philosophy.items.map((item, i) => (
            <MotionCardItem key={item.title} index={i}>
              <strong>{item.title}</strong>
              <span>{item.body}</span>
            </MotionCardItem>
          ))}
        </ul>
      </div>
    </section>
  )
}
