import { useRef } from 'react'
import { whyIndia } from '@/content/whyIndia'
import { useKoachOrbReveal } from '@/hooks/useKoachOrbReveal'
import { useReducedMotion } from '@/hooks/useReducedMotion'

type Props = {
  active: boolean
  onComplete?: () => void
}

/** Koach-style orb reveal — triggered when growth film ends. */
export function GrowthToAssetReveal({ active, onComplete }: Props) {
  const reduced = useReducedMotion()
  const pinRef = useRef<HTMLDivElement>(null)
  const { ballScale, labelOpacity, creamOpacity, veilOpacity, expandT } = useKoachOrbReveal(
    pinRef,
    { mode: 'auto', autoStart: active, onComplete },
  )

  if (reduced || !active) return null

  const label = whyIndia.title

  return (
    <div
      className="koach-reveal koach-reveal--growth-asset koach-reveal--auto"
      ref={pinRef}
      aria-hidden={veilOpacity > 0.95}
    >
      <div className="koach-reveal__sticky">
        <div className="koach-reveal__field" style={{ opacity: creamOpacity }} />
        <p
          className="koach-reveal__label"
          style={{ opacity: labelOpacity, transform: `translateY(${expandT * -16}px)` }}
        >
          <span aria-hidden>✦</span>
          {label}
          <span aria-hidden>✦</span>
        </p>
        <span
          className="koach-reveal__orb koach-reveal__orb--bottom"
          style={{ transform: `translate(-50%, 0) scale(${ballScale})` }}
          aria-hidden
        />
        <span
          className="koach-reveal__orb koach-reveal__orb--right"
          style={{ transform: `translate(0, -50%) scale(${ballScale})` }}
          aria-hidden
        />
        <div className="koach-reveal__veil koach-reveal__veil--light" style={{ opacity: veilOpacity }} aria-hidden />
      </div>
    </div>
  )
}
