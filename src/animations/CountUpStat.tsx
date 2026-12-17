import { useEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

type Parsed = {
  prefix: string
  sign: string
  target: number
  decimals: number
  suffix: string
}

function parseStat(raw: string): Parsed | null {
  const m = raw.match(/^([^0-9+-]*)([+-]?)(\d+(?:\.\d+)?)(.*)$/)
  if (!m) return null
  const target = Number(m[3])
  if (!Number.isFinite(target)) return null
  const decimals = (m[3].split('.')[1] || '').length
  return {
    prefix: m[1] ?? '',
    sign: m[2] ?? '',
    target,
    decimals,
    suffix: m[4] ?? '',
  }
}

function format(n: number, decimals: number) {
  return decimals > 0 ? n.toFixed(decimals) : String(Math.round(n))
}

/** Lightweight count-up for research stats — no layout thrash. */
export function CountUpStat({
  value,
  className,
}: {
  value: string
  className?: string
}) {
  const reduced = useReducedMotion()
  const parsed = useMemo(() => parseStat(value), [value])
  const ref = useRef<HTMLSpanElement>(null)
  const [display, setDisplay] = useState(value)

  useEffect(() => {
    if (reduced || !parsed) {
      setDisplay(value)
      return
    }

    setDisplay(
      `${parsed.prefix}${parsed.sign}${format(0, parsed.decimals)}${parsed.suffix}`,
    )

    const el = ref.current
    if (!el) return

    let raf = 0
    let start = 0
    let playing = false
    const duration = 900

    const tick = (now: number) => {
      if (!start) start = now
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      const n = parsed.target * eased
      setDisplay(
        `${parsed.prefix}${parsed.sign}${format(n, parsed.decimals)}${parsed.suffix}`,
      )
      if (t < 1) raf = requestAnimationFrame(tick)
      else setDisplay(value)
    }

    const play = () => {
      if (playing) return
      playing = true
      start = 0
      raf = requestAnimationFrame(tick)
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          play()
          io.disconnect()
        }
      },
      { threshold: 0.35 },
    )
    io.observe(el)

    return () => {
      io.disconnect()
      if (raf) cancelAnimationFrame(raf)
    }
  }, [value, reduced, parsed])

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  )
}
