import { useRef, type ReactNode } from 'react'
import { indiaGrowth } from '@/content'
import { useHorizontalChapterScroll } from '@/hooks/useHorizontalChapterScroll'

type Props = {
  actLabel: string
  actIndex: number
  actTotal: number
  panelCount: number
  showIntro?: boolean
  children: ReactNode
}

/** One of three Growth acts — one viewport scroll, horizontal panels inside. */
export function GrowthActStrip({
  actLabel,
  actIndex,
  actTotal,
  panelCount,
  showIntro = false,
  children,
}: Props) {
  const pinRef = useRef<HTMLDivElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  useHorizontalChapterScroll(pinRef, stickyRef, trackRef, { pinTravelVh: 1 })

  return (
    <div className="growth-act" data-act={actIndex + 1}>
      <div className="growth-act__pin" ref={pinRef}>
        <div className="growth-act__sticky" ref={stickyRef}>
          <header className="growth-act__head">
            {showIntro ? (
              <>
                <span className="growth-act__site-tag">Growth</span>
                <p className="growth-act__site-title">{indiaGrowth.title}</p>
              </>
            ) : null}
            <span className="growth-act__act-tag">
              {actIndex + 1} / {actTotal}
            </span>
            <h2 className="growth-act__act-title">{actLabel}</h2>
            <p className="growth-act__act-hint" aria-hidden>
              Scroll sideways · {panelCount} panels
            </p>
          </header>

          <div className="growth-act__viewport">
            <div className="growth-act__track" ref={trackRef}>
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
