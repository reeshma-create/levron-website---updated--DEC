import { CohesionHero } from '@/components/experience/CohesionHero'
import { CohesionSectionReveal } from '@/components/experience/CohesionSectionReveal'
import { CohesionServicesFlow } from '@/pages/home/sections/why-levron/CohesionServicesFlow'
import { whyLevron } from '@/content/whyLevron'

/** Why LEVRON — Cohesion home hero + Services flow. */
export function WhyLevronSection() {
  return (
    <section id={whyLevron.id} className="cohesion-why" aria-label={whyLevron.title}>
      <CohesionHero />
      <CohesionSectionReveal>
        <CohesionServicesFlow />
      </CohesionSectionReveal>
    </section>
  )
}
