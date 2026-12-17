import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { FloatLayer } from '@/animations/FloatLayer'
import { useReducedMotion } from '@/hooks/useReducedMotion'

type Tone = 'gold' | 'emerald' | 'forest' | 'charcoal'

type BuildingSpec = {
  w: number
  h: number
  d: number
  tone: Tone
  /** Horizontal offset from cluster center (%) */
  x: number
  y?: number
  yaw?: number
  cols?: number
  crown?: boolean
  drift: number
}

/**
 * Soft matte “toy product” towers — LEVRON emerald / gold / forest / charcoal.
 * CSS 3D only (no R3F / GLB) so FoF keeps the sole heavy canvas.
 */
const BUILDINGS: BuildingSpec[] = [
  { w: 58, h: 128, d: 48, tone: 'charcoal', x: -36, y: 22, yaw: -12, cols: 3, drift: 1 },
  { w: 50, h: 178, d: 44, tone: 'emerald', x: -11, y: 0, yaw: -5, cols: 2, crown: true, drift: 2 },
  { w: 72, h: 118, d: 52, tone: 'gold', x: 15, y: 16, yaw: 6, cols: 3, drift: 3 },
  { w: 44, h: 162, d: 40, tone: 'forest', x: 38, y: 8, yaw: 12, cols: 2, crown: true, drift: 4 },
]

/** Observe the thesis section (not just the bottom strip) so idle float stays active. */
function useThesisInView(active: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    if (!active) {
      setInView(false)
      return
    }
    const el = ref.current
    const root =
      el?.closest('#growth-insights') ?? el?.closest('.growth-thesis') ?? el
    if (!root || typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '10% 0px', threshold: 0.08 },
    )
    io.observe(root)
    return () => io.disconnect()
  }, [active])

  return { ref, inView }
}

function WindowGrid({ cols, rows }: { cols: number; rows: number }) {
  return (
    <div
      className="thesis-buildings__windows"
      style={{ '--cols': cols, '--rows': rows } as CSSProperties}
    >
      {Array.from({ length: cols * rows }, (_, i) => (
        <span key={i} className="thesis-buildings__pane" />
      ))}
    </div>
  )
}

function Building({ spec, scale }: { spec: BuildingSpec; scale: number }) {
  const cols = spec.cols ?? 2
  const rows = Math.max(3, Math.round((spec.h * scale) / 22))
  const w = Math.round(spec.w * scale)
  const h = Math.round(spec.h * scale)
  const d = Math.round(spec.d * scale)

  return (
    <div
      className={`thesis-buildings__tower thesis-buildings__tower--${spec.tone} thesis-buildings__tower--d${spec.drift}`}
      style={
        {
          '--tb-w': `${w}px`,
          '--tb-h': `${h}px`,
          '--tb-d': `${d}px`,
          '--tb-x': `${spec.x}%`,
          '--tb-y': `${(spec.y ?? 0) * scale}px`,
          '--tb-yaw': `${spec.yaw ?? 0}deg`,
        } as CSSProperties
      }
    >
      <div className="thesis-buildings__shadow" />
      <div className="thesis-buildings__base" aria-hidden>
        <span className="thesis-buildings__base-front" />
        <span className="thesis-buildings__base-side" />
        <span className="thesis-buildings__base-top" />
      </div>
      <div className="thesis-buildings__cube">
        {spec.crown ? (
          <div className="thesis-buildings__crown" aria-hidden>
            <span className="thesis-buildings__crown-front" />
            <span className="thesis-buildings__crown-side" />
            <span className="thesis-buildings__crown-top" />
          </div>
        ) : null}
        <span className="thesis-buildings__face thesis-buildings__face--front">
          <WindowGrid cols={cols} rows={rows} />
          <span className="thesis-buildings__sheen" aria-hidden />
        </span>
        <span className="thesis-buildings__face thesis-buildings__face--side" />
        <span className="thesis-buildings__face thesis-buildings__face--top" />
        <span className="thesis-buildings__face thesis-buildings__face--back" />
      </div>
    </div>
  )
}

/**
 * Shared ambient skyline for Growth Thesis (`#growth-insights`).
 * Technique: CSS 3D volumetric blocks + FloatLayer parallax.
 */
export function ThesisFloatingBuildings() {
  const reduced = useReducedMotion()
  const [mobile, setMobile] = useState(false)
  const { ref, inView } = useThesisInView(true)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)')
    const sync = () => setMobile(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const scale = mobile ? 0.68 : 1

  const scene = (
    <div className="thesis-buildings__scene">
      {BUILDINGS.map((spec, i) => (
        <Building key={i} spec={spec} scale={scale} />
      ))}
    </div>
  )

  return (
    <div
      ref={ref}
      className={`thesis-buildings thesis-buildings--ambient${reduced ? ' is-static' : ''}${inView ? ' is-alive' : ''}`.trim()}
      aria-hidden
    >
      <div className="thesis-buildings__ground" />
      {reduced ? (
        scene
      ) : (
        <FloatLayer
          className="thesis-buildings__parallax"
          floatY={mobile ? 6 : 11}
          floatX={mobile ? 2 : 3.5}
          duration={7.2}
          delay={0.15}
          parallax={mobile ? 14 : 26}
          aria-hidden
        >
          {scene}
        </FloatLayer>
      )}
    </div>
  )
}
