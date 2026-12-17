import { lazy, Suspense, useEffect, useState } from 'react'
import { appConfig } from '@/config/appConfig'
import {
  useCinematicScenes,
  useCinematicScroll,
  useLuxReveal,
  usePatchAnima,
  useReducedMotion,
  useSlideIn,
} from '@/hooks'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { StickyContactButton } from '@/components/layout/StickyContactButton'
import { HomeJourney } from '@/pages/home/HomeJourney'

const FofScrollScene = lazy(() =>
  import('@/animations/fof/FofScrollScene').then((m) => ({ default: m.FofScrollScene })),
)
const AiOrbAssistant = lazy(() =>
  import('@/components/assistants/AiOrbAssistant').then((m) => ({ default: m.AiOrbAssistant })),
)

function scheduleIdle(fn: () => void, timeout = 1400) {
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
    cancelIdleCallback?: (id: number) => void
  }
  if (typeof w.requestIdleCallback === 'function') {
    const id = w.requestIdleCallback(fn, { timeout })
    return () => w.cancelIdleCallback?.(id)
  }
  const t = window.setTimeout(fn, Math.min(400, timeout))
  return () => window.clearTimeout(t)
}

/** Home page shell: chrome and the scroll journey (no preloader gate). */
export function HomePage() {
  const [heavyReady, setHeavyReady] = useState(false)
  const reducedMotion = useReducedMotion()
  useLuxReveal(true)
  useCinematicScroll(true)
  useSlideIn()
  useCinematicScenes(true)
  usePatchAnima(true)

  // FoF globe must mount ASAP — idle delay left the hero empty on Netlify.
  useEffect(() => {
    let alive = true
    void import('@/animations/fof/FofScrollScene').catch(() => null)
    const t = window.setTimeout(() => {
      if (alive) setHeavyReady(true)
    }, 80)
    return () => {
      alive = false
      window.clearTimeout(t)
    }
  }, [])

  useEffect(() => scheduleIdle(() => setHeavyReady(true), 400), [])

  const enableFof = appConfig.features.fofScene && heavyReady && !reducedMotion
  const enableAssistant = appConfig.features.aiAssistant && heavyReady

  return (
    <div className="site-shell blueprint phase4 fof-template is-booted">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      {enableFof ? (
        <Suspense fallback={null}>
          <FofScrollScene enabled />
        </Suspense>
      ) : null}
      <SiteHeader />
      {/* Phone floats parked — Contact + Palm hidden on ≤768px via .home-desktop-floats (mobile-optimize.css). */}
      <div className="home-desktop-floats">
        <StickyContactButton />
        {enableAssistant ? (
          <Suspense fallback={null}>
            <AiOrbAssistant enabled />
          </Suspense>
        ) : null}
      </div>
      <main id="main-content" className="site-main">
        <HomeJourney heroReady />
      </main>
    </div>
  )
}
