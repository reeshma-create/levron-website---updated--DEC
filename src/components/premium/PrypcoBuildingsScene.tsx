import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { motion, useSpring, useTransform } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import type { SectionCursorParallax } from '@/hooks/useSectionCursorParallax'
import { useReducedMotion } from '@/hooks/useReducedMotion'

type BuildingKind = 'grid' | 'slant' | 'blue' | 'terra' | 'slab'

type BuildingSpec = {
  id: BuildingKind
  /** px offset from cluster centre — tight overlap like Prypco */
  x: number
  /** px lift from shared baseline */
  y: number
  w: number
  h: number
  d: number
  drift: number
  yaw?: number
  z: number
}

/**
 * Prypco.com hero cluster — pixel-tuned overlap, shared baseline.
 * Left → right: grid · slant · blue (hero) · terra · slab
 */
/** Overlap math: each centre sits ~18–32px inside the neighbour — Prypco-tight. */
const BUILDINGS: BuildingSpec[] = [
  { id: 'grid', x: -108, y: 0, w: 64, h: 196, d: 32, drift: 0.85, yaw: -4, z: 1 },
  { id: 'slant', x: -63, y: 6, w: 52, h: 130, d: 26, drift: 0.95, yaw: -2, z: 2 },
  { id: 'blue', x: 0, y: 0, w: 74, h: 278, d: 42, drift: 1.35, yaw: 0, z: 5 },
  { id: 'terra', x: 48, y: 10, w: 80, h: 118, d: 34, drift: 1.05, yaw: 2, z: 4 },
  { id: 'slab', x: 101, y: 4, w: 62, h: 168, d: 30, drift: 0.78, yaw: 5, z: 3 },
]

function BuildingFacade({ kind }: { kind: BuildingKind }) {
  switch (kind) {
    case 'grid':
      return (
        <div className="pry-facade pry-facade--grid" aria-hidden>
          <div className="pry-facade__grid-lines pry-facade__grid-lines--dark" />
        </div>
      )
    case 'slant':
      return (
        <div className="pry-facade pry-facade--slant" aria-hidden>
          <span className="pry-facade__slant-roof" />
          <div className="pry-facade__slant-body">
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i} className="pry-facade__dot" />
            ))}
          </div>
        </div>
      )
    case 'blue':
      return (
        <div className="pry-facade pry-facade--blue" aria-hidden>
          {Array.from({ length: 21 }, (_, i) => (
            <span key={i} className="pry-facade__inset" />
          ))}
        </div>
      )
    case 'terra':
      return (
        <div className="pry-facade pry-facade--terra" aria-hidden>
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className="pry-facade__band">
              {Array.from({ length: 7 }, (_, j) => (
                <i key={j} />
              ))}
            </span>
          ))}
        </div>
      )
    case 'slab':
      return (
        <div className="pry-facade pry-facade--slab" aria-hidden>
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className="pry-facade__slab-row">
              <i className="pry-facade__slab-window" />
              <span className="pry-facade__slab-balcony-wrap">
                <i className="pry-facade__slab-balcony" />
                <i className="pry-facade__slab-rail" />
              </span>
              <i className="pry-facade__slab-window" />
            </span>
          ))}
        </div>
      )
  }
}

function Building({
  spec,
  scale,
  parallaxX,
  parallaxY,
}: {
  spec: BuildingSpec
  scale: number
  parallaxX: number
  parallaxY: number
}) {
  const w = Math.round(spec.w * scale)
  const h = Math.round(spec.h * scale)
  const d = Math.round(spec.d * scale)
  const px = parallaxX * spec.drift * 14
  const py = parallaxY * spec.drift * 9

  return (
    <div
      className={`pry-building pry-building--${spec.id}`}
      style={
        {
          '--pb-w': `${w}px`,
          '--pb-h': `${h}px`,
          '--pb-d': `${d}px`,
          '--pb-x': `${Math.round(spec.x * scale)}px`,
          '--pb-y': `${Math.round(spec.y * scale)}px`,
          '--pb-yaw': `${spec.yaw ?? 0}deg`,
          '--pb-z': spec.z,
          '--pb-px': `${px}px`,
          '--pb-py': `${py}px`,
        } as CSSProperties
      }
    >
      <div className="pry-building__shadow" />
      <div className="pry-building__body">
        <span className="pry-building__top" />
        <span className="pry-building__side" />
        <span className="pry-building__front">
          <BuildingFacade kind={spec.id} />
          <span className="pry-building__sheen" />
          <span className="pry-building__grain" aria-hidden />
        </span>
      </div>
    </div>
  )
}

type Props = {
  pill: string
  variant?: 'hero' | 'boxed'
  chips?: [string, string]
  layout?: 'page' | 'embed'
  parallax?: SectionCursorParallax
}

/** Prypco.com skyline — tight cluster, shared baseline, cursor parallax. */
export function PrypcoBuildingsScene({
  pill,
  variant = 'hero',
  chips = ['Residential', 'Commercial'],
  layout = 'embed',
  parallax,
}: Props) {
  const reduced = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const [mobile, setMobile] = useState(false)
  const [active, setActive] = useState(false)
  const [pointer, setPointer] = useState({ x: 0, y: 0 })

  const ownSpringX = useSpring(0, { stiffness: 100, damping: 26 })
  const ownSpringY = useSpring(0, { stiffness: 100, damping: 26 })
  const ownSpringZoom = useSpring(mobile ? 1.15 : 1.38, { stiffness: 72, damping: 24 })
  const ownRotateX = useSpring(0, { stiffness: 88, damping: 24 })
  const ownRotateY = useSpring(0, { stiffness: 88, damping: 24 })

  const springX = parallax?.springX ?? ownSpringX
  const springY = parallax?.springY ?? ownSpringY
  const springZoom = parallax?.springZoom ?? ownSpringZoom
  const usingExternal = Boolean(parallax)

  const clusterScale = useTransform(springZoom, (z) => z)
  const clusterX = useTransform(springX, (x) => x * (mobile ? 12 : 28))
  const clusterY = useTransform(springY, (y) => y * (mobile ? 9 : 20))
  const tiltX = parallax?.rotateX ?? ownRotateX
  const tiltY = parallax?.rotateY ?? ownRotateY

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)')
    const sync = () => setMobile(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (usingExternal) {
      setActive(parallax?.active ?? false)
      setPointer(parallax?.pointer ?? { x: 0, y: 0 })
      return
    }
    ownSpringZoom.set(active ? 0.82 : mobile ? 1.15 : 1.38)
  }, [usingExternal, parallax?.active, parallax?.pointer, active, mobile, ownSpringZoom])

  const onPointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (reduced || usingExternal) return
      const el = rootRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const x = clamp((e.clientX - rect.left) / rect.width, 0, 1)
      const y = clamp((e.clientY - rect.top) / rect.height, 0, 1)
      const nx = (x - 0.5) * 2
      const ny = (y - 0.5) * 2
      setPointer({ x: nx, y: ny })
      ownSpringX.set(nx)
      ownSpringY.set(ny)
      ownRotateY.set(nx * 4)
      ownRotateX.set(ny * -2.5)
    },
    [reduced, usingExternal, ownSpringX, ownSpringY, ownRotateX, ownRotateY],
  )

  const resetPointer = useCallback(() => {
    if (usingExternal) return
    setActive(false)
    setPointer({ x: 0, y: 0 })
    ownSpringX.set(0)
    ownSpringY.set(0)
    ownRotateX.set(0)
    ownRotateY.set(0)
  }, [usingExternal, ownSpringX, ownSpringY, ownRotateX, ownRotateY])

  const buildingPointer = usingExternal ? (parallax?.pointer ?? { x: 0, y: 0 }) : pointer
  const isActive = usingExternal ? (parallax?.active ?? false) : active
  const buildingScale = mobile ? 0.68 : 1.14

  const rootClass = [
    'prypco-buildings',
    'prypco-buildings--exact',
    variant === 'hero' ? 'prypco-buildings--hero' : '',
    layout === 'page' ? 'prypco-buildings--page' : '',
    isActive ? 'is-active' : '',
    reduced ? 'is-static' : '',
    usingExternal ? 'is-section-parallax' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      ref={rootRef}
      className={rootClass}
      onPointerEnter={usingExternal ? undefined : () => setActive(true)}
      onPointerLeave={usingExternal ? undefined : resetPointer}
      onPointerMove={usingExternal ? undefined : onPointerMove}
      role="img"
      aria-label="Interactive city skyline illustration"
    >
      <div className="prypco-buildings__ground-shadow" aria-hidden />

      <motion.div
        className="prypco-buildings__cluster"
        style={
          reduced
            ? undefined
            : {
                scale: clusterScale,
                x: clusterX,
                y: clusterY,
                rotateX: tiltX,
                rotateY: tiltY,
                transformPerspective: 1200,
              }
        }
      >
        <div className="prypco-buildings__stage">
          <div className="prypco-buildings__scene">
            {BUILDINGS.map((spec) => (
              <Building
                key={spec.id}
                spec={spec}
                scale={buildingScale}
                parallaxX={buildingPointer.x}
                parallaxY={buildingPointer.y}
              />
            ))}
          </div>
        </div>
      </motion.div>

      <div className="prypco-buildings__dock">
        <span className="prypco-buildings__dock-mark" aria-hidden />
        <p>{pill}</p>
        <div className="prypco-buildings__dock-actions" aria-hidden>
          <span className="prypco-buildings__dock-chip">
            {chips[0]}
            <span className="prypco-buildings__dock-chip-icon">
              <ArrowUpRight strokeWidth={2} />
            </span>
          </span>
          <span className="prypco-buildings__dock-chip">
            {chips[1]}
            <span className="prypco-buildings__dock-chip-icon">
              <ArrowUpRight strokeWidth={2} />
            </span>
          </span>
        </div>
      </div>
    </div>
  )
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}
