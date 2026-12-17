import { useCallback, useState } from 'react'
import { indiaGrowth } from '@/content'
import { whyIndia } from '@/content/whyIndia'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { scrollToSection } from '@/navigation/navigate'
import { GrowthFilmStrip } from '@/pages/home/sections/india-growth/GrowthFilmStrip'
import { GrowthToAssetReveal } from '@/pages/home/sections/india-growth/GrowthToAssetReveal'

/** Growth — 8 slides as cinematic film; then Why India. */
export function IndiaGrowthSection() {
  const reduced = useReducedMotion()
  const [revealActive, setRevealActive] = useState(false)

  const onFilmComplete = useCallback(() => {
    if (reduced) {
      scrollToSection(whyIndia.id)
      return
    }
    setRevealActive(true)
  }, [reduced])

  const onRevealComplete = useCallback(() => {
    scrollToSection(whyIndia.id)
  }, [])

  return (
    <section
      id={indiaGrowth.id}
      className="india-cine india-cine--acts india-cine--film"
      aria-label={indiaGrowth.label}
    >
      <GrowthFilmStrip onComplete={onFilmComplete} />
      <GrowthToAssetReveal active={revealActive} onComplete={onRevealComplete} />
    </section>
  )
}
