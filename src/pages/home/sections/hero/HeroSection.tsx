import { useEffect, useState } from 'react'
import { hero } from '@/content/hero'
import { WordReveal } from '@/animations/WordReveal'
import { MagneticButton } from '@/components/ui/MagneticButton'
import { useEnquiryModal } from '@/components/enquiry/EnquiryModalContext'
import { enquiryCtas } from '@/content/enquiryCtas'
import { HERO_REPLAY_EVENT, scrollToSection } from '@/navigation/navigate'

/** Welcome / hero viewport of the home journey. */
export function HeroSection({ heroReady = false }: { heroReady?: boolean }) {
  const { openEnquiry } = useEnquiryModal()
  // Changing the key remounts the text reveals, which plays the intro again.
  const [run, setRun] = useState(0)

  useEffect(() => {
    const replay = () => setRun((n) => n + 1)
    window.addEventListener(HERO_REPLAY_EVENT, replay)
    return () => window.removeEventListener(HERO_REPLAY_EVENT, replay)
  }, [])

  return (
    <section id="home" className={`bp-hero patch-hero scroll${heroReady ? ' is-hero-ready' : ''}`}>
      <div className="patch-hero__stack">
        <WordReveal
          key={`brand-${run}`}
          as="h1"
          className="patch-hero__brand"
          lines={['LEVRON']}
          mode="letter"
          immediate
          startDelayMs={0}
          accentLastLine
        />
        <WordReveal
          key={`heading-${run}`}
          as="p"
          className="patch-hero__heading patch-hero__heading--sub"
          lines={['Borderless Investments', 'Boundless Growth']}
          mode="word"
          immediate
          startDelayMs={400}
          accentLastLine
        />
      </div>
      <WordReveal
        key={`lead-${run}`}
        as="p"
        className="patch-hero__sub patch-hero__lead-flow"
        lines={[hero.lead]}
        mode="word"
        immediate
        startDelayMs={900}
      />
      <div className="patch-hero__bottom">
        <div className="patch-hero__actions">
          <MagneticButton className="bp-btn bp-btn--gold patch-hero__cta-primary" onClick={() => scrollToSection('levron-products')}>
            {hero.primaryCta.label}
          </MagneticButton>
          <MagneticButton className="bp-btn bp-btn--ghost-light patch-hero__cta-secondary" onClick={() => openEnquiry(enquiryCtas.hero)}>
            {hero.secondaryCta.label}
          </MagneticButton>
        </div>
      </div>
    </section>
  )
}
