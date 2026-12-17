import { motion, useTransform } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { indiaRealEstateGrowth } from '@/content/indiaRealEstateGrowth'
import type { SectionCursorParallax } from '@/hooks/useSectionCursorParallax'
import { scrollToSection } from '@/navigation/navigate'

const { dock } = indiaRealEstateGrowth

type Props = {
  parallax: SectionCursorParallax
}

/** Prypco-style floating dock — mark · pill · dual chips. */
export function RealEstateFloatingDock({ parallax }: Props) {
  const { springX, springY, springZoom, rotateX, rotateY, reduced } = parallax

  const x = useTransform(springX, (v) => v * 12)
  const y = useTransform(springY, (v) => v * 8)
  const tiltX = useTransform(rotateX, (v) => v * 0.4)
  const tiltY = useTransform(rotateY, (v) => v * 0.4)

  if (reduced) {
    return (
      <div className="re-env-dock re-env-dock--static">
        <p>{dock.pill}</p>
        <div className="re-env-dock__actions">
          {dock.chips.map((chip) => (
            <button key={chip.id} type="button" onClick={() => scrollToSection(chip.target)}>
              {chip.label}
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <motion.div
      className="re-env-dock"
      style={{
        x,
        y,
        scale: springZoom,
        rotateX: tiltX,
        rotateY: tiltY,
        transformPerspective: 900,
      }}
    >
      <span className="re-env-dock__mark" aria-hidden />

      <p className="re-env-dock__pill">{dock.pill}</p>

      <div className="re-env-dock__actions">
        {dock.chips.map((chip) => (
          <button
            key={chip.id}
            type="button"
            className="re-env-dock__chip"
            onClick={() => scrollToSection(chip.target)}
          >
            {chip.label}
            <span className="re-env-dock__chip-icon" aria-hidden>
              <ArrowUpRight strokeWidth={2} />
            </span>
          </button>
        ))}
      </div>
    </motion.div>
  )
}
