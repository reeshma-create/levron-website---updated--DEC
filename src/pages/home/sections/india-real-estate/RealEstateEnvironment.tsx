import { useEffect, useState, type CSSProperties } from 'react'
import { motion, useTransform } from 'framer-motion'
import type { SectionCursorParallax } from '@/hooks/useSectionCursorParallax'

type Tone = 'cream' | 'emerald' | 'gold' | 'white'

type BuildingSpec = {
  id: string
  tone: Tone
  w: number
  h: number
  d: number
  x: number
  y: number
  yaw?: number
  drift: number
  layer: 'back' | 'hero'
}

const BUILDINGS: BuildingSpec[] = [
  { id: 'b1', tone: 'cream', w: 44, h: 118, d: 30, x: -38, y: 24, yaw: -10, drift: 0.55, layer: 'back' },
  { id: 'b2', tone: 'emerald', w: 52, h: 142, d: 34, x: -18, y: 12, yaw: -5, drift: 0.65, layer: 'back' },
  { id: 'b3', tone: 'gold', w: 48, h: 128, d: 32, x: 22, y: 18, yaw: 6, drift: 0.58, layer: 'back' },
  { id: 'h1', tone: 'cream', w: 58, h: 168, d: 36, x: -40, y: 8, yaw: -7, drift: 1.05, layer: 'hero' },
  { id: 'h2', tone: 'emerald', w: 54, h: 148, d: 34, x: -20, y: 14, yaw: -3, drift: 1.15, layer: 'hero' },
  { id: 'h3', tone: 'white', w: 68, h: 218, d: 40, x: 0, y: 0, yaw: 0, drift: 1.45, layer: 'hero' },
  { id: 'h4', tone: 'gold', w: 62, h: 132, d: 36, x: 22, y: 16, yaw: 4, drift: 1.2, layer: 'hero' },
  { id: 'h5', tone: 'emerald', w: 56, h: 156, d: 34, x: 40, y: 10, yaw: 8, drift: 0.95, layer: 'hero' },
]

function WindowGrid({ cols, rows, tone }: { cols: number; rows: number; tone: Tone }) {
  return (
    <div
      className={`re-env-building__windows re-env-building__windows--${tone}`}
      style={{ '--cols': cols, '--rows': rows } as CSSProperties}
    >
      {Array.from({ length: cols * rows }, (_, i) => (
        <span key={i} className="re-env-building__pane" />
      ))}
    </div>
  )
}

function Building({
  spec,
  scale,
  px,
  py,
  depthMult,
}: {
  spec: BuildingSpec
  scale: number
  px: number
  py: number
  depthMult: number
}) {
  const cols = spec.layer === 'hero' ? 3 : 2
  const rows = Math.max(4, Math.round((spec.h * scale) / 24))
  const w = Math.round(spec.w * scale)
  const h = Math.round(spec.h * scale)
  const d = Math.round(spec.d * scale)
  const drift = spec.drift * depthMult
  const offsetX = px * drift * 11
  const offsetY = py * drift * 7

  return (
    <div
      className={`re-env-building re-env-building--${spec.tone} re-env-building--${spec.layer}`}
      style={
        {
          '--eb-w': `${w}px`,
          '--eb-h': `${h}px`,
          '--eb-d': `${d}px`,
          '--eb-x': `${spec.x}%`,
          '--eb-y': `${spec.y * scale}px`,
          '--eb-yaw': `${spec.yaw ?? 0}deg`,
          '--eb-px': `${offsetX}px`,
          '--eb-py': `${offsetY}px`,
        } as CSSProperties
      }
    >
      <div className="re-env-building__shadow" aria-hidden />
      <div className="re-env-building__body">
        <span className="re-env-building__top" aria-hidden />
        <span className="re-env-building__side" aria-hidden />
        <span className="re-env-building__front">
          <WindowGrid cols={cols} rows={rows} tone={spec.tone} />
          <span className="re-env-building__sheen" aria-hidden />
          <span className="re-env-building__gold-accent" aria-hidden />
        </span>
      </div>
    </div>
  )
}

type Props = {
  parallax: SectionCursorParallax
  scrollProgress?: number
}

/** 3D building cluster — Prypco-style depth + cursor parallax. */
export function RealEstateEnvironment({ parallax }: Props) {
  const [mobile, setMobile] = useState(false)
  const { springX, springY, springZoom, rotateX, rotateY, pointer, reduced } = parallax

  const heroX = useTransform(springX, (x) => x * (mobile ? 14 : 28))
  const heroY = useTransform(springY, (y) => y * (mobile ? 10 : 20))
  const backX = useTransform(springX, (x) => x * (mobile ? 8 : 14))
  const backY = useTransform(springY, (y) => y * (mobile ? 6 : 11))
  const backRotateX = useTransform(rotateX, (v) => v * 0.4)
  const backRotateY = useTransform(rotateY, (v) => v * 0.4)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)')
    const sync = () => setMobile(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const scale = mobile ? 0.78 : 1.05
  const heroBuildings = BUILDINGS.filter((b) => b.layer === 'hero')
  const backBuildings = BUILDINGS.filter((b) => b.layer === 'back')

  return (
    <div className="re-env re-env--prypco" aria-hidden>
      <div className="re-env__sky re-env__sky--prypco" />

      <motion.div
        className="re-env__cluster re-env__cluster--back"
        style={
          reduced
            ? { opacity: 0.5 }
            : {
                x: backX,
                y: backY,
                scale: springZoom,
                rotateX: backRotateX,
                rotateY: backRotateY,
                transformPerspective: 1200,
              }
        }
      >
        <div className="re-env__scene">
          {backBuildings.map((spec) => (
            <Building
              key={spec.id}
              spec={spec}
              scale={scale * 0.9}
              px={pointer.x}
              py={pointer.y}
              depthMult={0.48}
            />
          ))}
        </div>
      </motion.div>

      <motion.div
        className="re-env__cluster re-env__cluster--hero"
        style={
          reduced
            ? undefined
            : {
                x: heroX,
                y: heroY,
                scale: springZoom,
                rotateX,
                rotateY,
                transformPerspective: 1100,
              }
        }
      >
        <div className="re-env__scene">
          {heroBuildings.map((spec) => (
            <Building
              key={spec.id}
              spec={spec}
              scale={scale}
              px={pointer.x}
              py={pointer.y}
              depthMult={1}
            />
          ))}
        </div>
      </motion.div>

      <div className="re-env__floor" aria-hidden />
      <div className="re-env__floor-shadow" aria-hidden />
    </div>
  )
}
