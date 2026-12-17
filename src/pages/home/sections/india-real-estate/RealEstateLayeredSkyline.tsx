import { useEffect, useState } from 'react'
import { motion, useTransform, type MotionValue } from 'framer-motion'
import type { SectionCursorParallax } from '@/hooks/useSectionCursorParallax'

type LayerSpec = {
  id: 'back' | 'mid' | 'front'
  depth: number
  gradient: string
  opacity: number
  lift: number
}

const LAYERS: LayerSpec[] = [
  { id: 'back', depth: 0.3, gradient: 'url(#re-sky-cream)', opacity: 0.38, lift: 0 },
  { id: 'mid', depth: 0.62, gradient: 'url(#re-sky-gold)', opacity: 0.55, lift: 14 },
  { id: 'front', depth: 1, gradient: 'url(#re-sky-emerald)', opacity: 0.78, lift: 28 },
]

function SkylineArt({ fill }: { fill: string }) {
  const f = { fill, stroke: 'none' }

  return (
    <svg viewBox="0 0 1200 320" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <rect {...f} x="40" y="120" width="70" height="200" />
      <rect {...f} x="130" y="80" width="55" height="240" />
      <rect {...f} x="210" y="140" width="80" height="180" />
      <polygon {...f} points="320,200 360,60 400,200" />
      <rect {...f} x="430" y="100" width="65" height="220" />
      <rect {...f} x="520" y="150" width="90" height="170" />
      <rect {...f} x="640" y="90" width="58" height="230" />
      <rect {...f} x="720" y="130" width="72" height="190" />
      <rect {...f} x="820" y="70" width="62" height="250" />
      <rect {...f} x="910" y="160" width="85" height="160" />
      <rect {...f} x="1020" y="110" width="68" height="210" />
      <rect {...f} x="1110" y="145" width="75" height="175" />
      <rect {...f} x="20" y="160" width="85" height="160" opacity="0.85" />
      <polygon {...f} points="220,210 270,70 320,210" opacity="0.9" />
      <rect {...f} x="450" y="85" width="68" height="235" opacity="0.88" />
      <polygon {...f} points="760,220 810,90 860,220" opacity="0.92" />
      <rect {...f} x="530" y="60" width="82" height="260" opacity="0.95" />
      <polygon {...f} points="740,210 795,55 850,210" opacity="0.98" />
    </svg>
  )
}

function SkylineLayer({
  layer,
  springX,
  springY,
  reduced,
  mobile,
}: {
  layer: LayerSpec
  springX: MotionValue<number>
  springY: MotionValue<number>
  reduced: boolean
  mobile: boolean
}) {
  const baseX = mobile ? 16 : 34
  const baseY = mobile ? 10 : 22
  const layerX = useTransform(springX, (x) => x * baseX * layer.depth)
  const layerY = useTransform(springY, (y) => y * baseY * layer.depth * 0.6)
  const rotateY = useTransform(springX, (x) => x * 2.2 * layer.depth)
  const rotateX = useTransform(springY, (y) => y * -1.6 * layer.depth)

  return (
    <motion.div
      className={`re-layered-skyline__layer re-layered-skyline__layer--${layer.id}`}
      style={
        reduced
          ? { opacity: layer.opacity, bottom: layer.lift }
          : {
              opacity: layer.opacity,
              bottom: layer.lift,
              x: layerX,
              y: layerY,
              rotateY,
              rotateX,
              transformPerspective: 1400,
            }
      }
    >
      <div className="re-layered-skyline__art">
        <SkylineArt fill={layer.gradient} />
      </div>
    </motion.div>
  )
}

type Props = {
  parallax: SectionCursorParallax
}

/** Pinterest layered silhouettes + Prypco cursor parallax. */
export function RealEstateLayeredSkyline({ parallax }: Props) {
  const [mobile, setMobile] = useState(false)
  const { springX, springY, reduced, active } = parallax

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)')
    const sync = () => setMobile(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  return (
    <div
      className={`re-layered-skyline${active ? ' is-active' : ''}${reduced ? ' is-static' : ''}`}
      aria-hidden
    >
      <svg width="0" height="0" aria-hidden>
        <defs>
          <linearGradient id="re-sky-cream" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fdfbf7" />
            <stop offset="100%" stopColor="#e8dcc4" />
          </linearGradient>
          <linearGradient id="re-sky-gold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f0d89a" />
            <stop offset="100%" stopColor="#b8923f" />
          </linearGradient>
          <linearGradient id="re-sky-emerald" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5ec98a" />
            <stop offset="100%" stopColor="#1a5c3a" />
          </linearGradient>
        </defs>
      </svg>

      <div className="re-layered-skyline__sun" />

      {LAYERS.map((layer) => (
        <SkylineLayer
          key={layer.id}
          layer={layer}
          springX={springX}
          springY={springY}
          reduced={reduced}
          mobile={mobile}
        />
      ))}
    </div>
  )
}
