import { worldChanging } from '@/content'
import { WordReveal } from '@/animations/WordReveal'
import { ChapterSeam } from '@/animations/FloatLayer'

/** Quiet macro bridge after hero — inhale before India documentary. */
export function WorldChangingSection() {
  return (
    <section id={worldChanging.id} className="cine-chapter world-chapter" aria-label={worldChanging.label}>
      <ChapterSeam parallax={22} />
      <div className="cine-chapter__inner world-chapter__inner">
        <span className="bp-eyebrow anima fadeUp">{worldChanging.label}</span>
        <WordReveal
          as="h2"
          className="cine-chapter__title patch-section-title"
          lines={[worldChanging.title]}
          mode="word"
        />
        <p className="cine-chapter__line anima fadeUp" data-anima-delay="2">
          {worldChanging.line}
        </p>
      </div>
    </section>
  )
}
