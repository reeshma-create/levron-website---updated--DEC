import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { assetUrl } from '@/assets'

/** Full boot ≈2.0s (reveal → exit fade). */
const TOTAL_MS = 1700
const REVEAL_MS = 1400
const EXIT_MS = 300
const REDUCED_MS = 900
const PALM_SRC = assetUrl('/brand/levron-palm-mark.png')

const LETTERS = ['L', 'E', 'V', 'R', 'O', 'N'] as const

type Props = {
  onReveal?: () => void
  onDone?: () => void
}

function clearPreloadLock() {
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
  document.documentElement.classList.remove('is-preloading')
}

/**
 * Homepage boot — typographic LEVRON only (no full lockup).
 * Palm mark sits in O; O jumps (Born.com-style) via Web Animations API.
 * Portaled to document.body so FoF / header stacking cannot hide it.
 */
export function LevronPreloader({ onReveal, onDone }: Props) {
  const reduced = useReducedMotion()
  const [phase, setPhase] = useState<'in' | 'out' | 'gone'>('in')
  const jumpRef = useRef<HTMLSpanElement>(null)
  const revealed = useRef(false)
  const finished = useRef(false)
  const onRevealRef = useRef(onReveal)
  const onDoneRef = useRef(onDone)
  onRevealRef.current = onReveal
  onDoneRef.current = onDone

  useEffect(() => {
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    document.documentElement.classList.add('is-preloading')

    const reveal = () => {
      if (revealed.current) return
      revealed.current = true
      clearPreloadLock()
      onRevealRef.current?.()
    }

    const finish = () => {
      if (finished.current) return
      finished.current = true
      reveal()
      setPhase('out')
      window.setTimeout(() => {
        setPhase('gone')
        onDoneRef.current?.()
      }, EXIT_MS)
    }

    // Born-style O jump — WAAPI (retry once if portal ref not ready yet)
    let bounce: Animation | undefined
    const startBounce = () => {
      const el = jumpRef.current
      if (!el || reduced || !el.animate) return
      el.getAnimations().forEach((a) => a.cancel())
      bounce = el.animate(
        [
          { transform: 'translateY(0px) scale(1, 1)', offset: 0 },
          { transform: 'translateY(4px) scale(1.1, 0.86)', offset: 0.12 },
          { transform: 'translateY(-48px) scale(0.9, 1.16)', offset: 0.4 },
          { transform: 'translateY(5px) scale(1.12, 0.84)', offset: 0.58 },
          { transform: 'translateY(-18px) scale(0.95, 1.08)', offset: 0.74 },
          { transform: 'translateY(2px) scale(1.04, 0.95)', offset: 0.88 },
          { transform: 'translateY(0px) scale(1, 1)', offset: 1 },
        ],
        {
          duration: 900,
          delay: 380,
          easing: 'cubic-bezier(0.22, 1.4, 0.36, 1)',
          fill: 'forwards',
        },
      )
    }
    const bounceRetry = window.setTimeout(startBounce, 80)

    const total = reduced ? REDUCED_MS : TOTAL_MS
    const revealAt = reduced ? REDUCED_MS - 400 : REVEAL_MS
    const revealT = window.setTimeout(reveal, Math.max(400, revealAt))
    const finishT = window.setTimeout(finish, total)
    const failsafe = window.setTimeout(finish, total + 1200)

    return () => {
      bounce?.cancel()
      jumpRef.current?.getAnimations().forEach((a) => a.cancel())
      window.clearTimeout(bounceRetry)
      window.clearTimeout(revealT)
      window.clearTimeout(finishT)
      window.clearTimeout(failsafe)
      if (!finished.current) clearPreloadLock()
    }
  }, [reduced])

  if (phase === 'gone' || typeof document === 'undefined') return null

  const node = (
    <div
      className={`levron-boot${phase === 'out' ? ' is-out' : ''}${reduced ? ' is-reduced' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading Levron"
    >
      <div className="levron-boot__glow" aria-hidden />
      <div className="levron-boot__word" aria-label="LEVRON" role="img">
        {LETTERS.map((letter, i) => {
          if (letter === 'O') {
            return (
              <span
                key="O"
                className="levron-boot__letter levron-boot__letter--o"
                style={{ ['--i' as string]: i }}
              >
                <span ref={jumpRef} className="levron-boot__o-jump">
                  <span className="levron-boot__o-ring">
                    <img
                      className="levron-boot__palm"
                      src={PALM_SRC}
                      alt=""
                      width={128}
                      height={128}
                      decoding="sync"
                      draggable={false}
                    />
                  </span>
                </span>
              </span>
            )
          }

          return (
            <span
              key={letter}
              className="levron-boot__letter"
              style={{ ['--i' as string]: i }}
            >
              {letter}
            </span>
          )
        })}
      </div>
    </div>
  )

  return createPortal(node, document.body)
}
