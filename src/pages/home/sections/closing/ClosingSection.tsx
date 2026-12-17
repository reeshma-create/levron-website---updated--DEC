import { lastingImpression } from '@/content/lastingImpression'
import { MagneticButton } from '@/components/ui/MagneticButton'
import { scrollToSection } from '@/navigation/navigate'

/** Closing impression before contact. */
export function ClosingSection() {
  return (
    <section className="journey-close cine-chapter" aria-label="Closing impression">
      <p className="journey-close__line anima fadeUp">{lastingImpression.line}</p>
      <div className="anima fadeUp" data-anima-delay="3" style={{ marginTop: '2rem' }}>
        <MagneticButton className="bp-btn bp-btn--navy" onClick={() => scrollToSection('contact')}>
          Start a conversation
        </MagneticButton>
      </div>
    </section>
  )
}
