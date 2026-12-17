import { useEffect, useState, type CSSProperties } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

type Tone = 'gold' | 'emerald' | 'forest' | 'charcoal'

type BuildingSpec = {
  w: number
  h: number
  d: number
  tone: Tone
  x: number
  y?: number
  yaw?: number
  cols?: number
  crown?: boolean
  drift: number
}

const BUILDINGS: BuildingSpec[] = [
  { w: 52, h: 142, d: 46, tone: 'charcoal', x: -34, y: 18, yaw: -10, cols: 3, drift: 1 },
  { w: 48, h: 188, d: 42, tone: 'emerald', x: -8, y: 0, yaw: -4, cols: 2, crown: true, drift: 2 },
  { w: 68, h: 128, d: 50, tone: 'gold', x: 18, y: 14, yaw: 5, cols: 3, drift: 3 },
  { w: 42, h: 172, d: 38, tone: 'forest', x: 40, y: 6, yaw: 11, cols: 2, crown: true, drift: 4 },
]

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

/** Scroll-linked skyline — CSS 3D only, no extra canvas weight. */
export function ScrollBuildingsScene({ progress }: { progress: number }) {
  const reduced = useReducedMotion()
  const [mobile, setMobile] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)')
    const sync = () => setMobile(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const scale = mobile ? 0.62 : 1
  const p = reduced ? 0.5 : progress

  return (
    <div
      className={`scroll-buildings thesis-buildings thesis-buildings--ambient${reduced ? ' is-static' : ' is-alive'}`}
      style={{ '--scroll-p': p } as CSSProperties}
      aria-hidden
    >
      <div className="thesis-buildings__ground scroll-buildings__ground" />
      <div className="scroll-buildings__scene thesis-buildings__scene">
        {BUILDINGS.map((spec, i) => (
          <Building key={i} spec={spec} scale={scale} />
        ))}
      </div>
    </div>
  )
}
