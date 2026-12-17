import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export type RelaySeries = {
  name: string
  values: readonly number[]
  color: string
}

type Props = {
  title: string
  tag: string
  caption: string
  labels: readonly string[]
  series: readonly RelaySeries[]
  className?: string
}

const W = 520
const H = 220
const PAD = { l: 8, r: 12, t: 16, b: 32 }

function plotW() {
  return W - PAD.l - PAD.r
}

function plotH() {
  return H - PAD.t - PAD.b
}

function smoothLine(points: { x: number; y: number }[]) {
  if (points.length < 2) return ''
  const d = [`M ${points[0].x} ${points[0].y}`]
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] ?? p2
    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6
    d.push(`C ${cp1x} ${cp1y} ${cp2x} ${cp2y} ${p2.x} ${p2.y}`)
  }
  return d.join(' ')
}

function seriesGeometry(values: readonly number[], minV: number, maxV: number) {
  const pw = plotW()
  const ph = plotH()
  const span = Math.max(1e-6, maxV - minV)
  return values.map((v, i) => ({
    x: PAD.l + (i / Math.max(1, values.length - 1)) * pw,
    y: PAD.t + (1 - (v - minV) / span) * ph,
  }))
}

/** Relay-style dual-line chart with scroll-drawn strokes (GPU-friendly SVG). */
export function RelayTrendChart({ title, tag, caption, labels, series, className }: Props) {
  const reduced = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const [draw, setDraw] = useState(reduced ? 1 : 0)
  const uid = useId().replace(/:/g, '')

  const { paths, grids } = useMemo(() => {
    const all = series.flatMap((s) => s.values)
    const min = Math.min(...all)
    const max = Math.max(...all)
    const pad = (max - min) * 0.08 || 1
    const minV = min - pad
    const maxV = max + pad
    const ph = plotH()
    const baseY = PAD.t + ph

    const grids = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
      y: PAD.t + ph * t,
    }))

    const paths = series.map((s) => {
      const pts = seriesGeometry(s.values, minV, maxV)
      const line = smoothLine(pts)
      const area = `${line} L ${pts[pts.length - 1].x} ${baseY} L ${pts[0].x} ${baseY} Z`
      const last = pts[pts.length - 1]
      return { ...s, line, area, last, pts }
    })

    return { paths, grids }
  }, [series])

  useEffect(() => {
    if (reduced) return
    const el = rootRef.current
    if (!el) return

    let raf = 0
    let start = 0
    const duration = 1400

    const run = (t: number) => {
      if (!start) start = t
      const p = Math.min(1, (t - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3.2)
      setDraw(eased)
      if (p < 1) raf = requestAnimationFrame(run)
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        cancelAnimationFrame(raf)
        start = 0
        raf = requestAnimationFrame(run)
      },
      { threshold: 0.28, rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [reduced, series])

  return (
    <figure
      ref={rootRef}
      className={className ? `relay-chart ${className}` : 'relay-chart'}
      aria-label={title}
    >
      <figcaption className="relay-chart__head">
        <div>
          <p className="relay-chart__title">{title}</p>
          <p className="relay-chart__caption">{caption}</p>
        </div>
        <span className="relay-chart__tag">
          <span className="relay-chart__pulse" aria-hidden />
          {tag}
        </span>
      </figcaption>

      <svg className="relay-chart__svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-hidden>
        <defs>
          {paths.map((s, i) => (
            <linearGradient key={s.name} id={`${uid}-fill-${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity="0.35" />
              <stop offset="100%" stopColor={s.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>

        {grids.map((g) => (
          <line
            key={g.y}
            x1={PAD.l}
            x2={W - PAD.r}
            y1={g.y}
            y2={g.y}
            className="relay-chart__grid"
          />
        ))}

        {paths.map((s, i) => (
          <g key={s.name}>
            <path d={s.area} fill={`url(#${uid}-fill-${i})`} opacity={0.85 * draw} />
            <path
              d={s.line}
              className="relay-chart__line"
              stroke={s.color}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - draw}
            />
            {draw > 0.92 ? (
              <circle
                cx={s.last.x}
                cy={s.last.y}
                r={4.5}
                fill={s.color}
                className="relay-chart__dot"
              />
            ) : null}
          </g>
        ))}

        {labels.map((label, i) => (
          <text
            key={label}
            x={PAD.l + (i / Math.max(1, labels.length - 1)) * plotW()}
            y={H - 10}
            className="relay-chart__label"
            textAnchor={i === 0 ? 'start' : i === labels.length - 1 ? 'end' : 'middle'}
          >
            {label}
          </text>
        ))}
      </svg>

      <ul className="relay-chart__legend">
        {series.map((s) => (
          <li key={s.name}>
            <span style={{ background: s.color }} aria-hidden />
            {s.name}
          </li>
        ))}
      </ul>
    </figure>
  )
}