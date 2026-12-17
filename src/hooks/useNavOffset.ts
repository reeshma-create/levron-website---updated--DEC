import { useEffect, type RefObject } from 'react'

/** Extra space below the pill so section titles do not sit under the nav. */
const GAP_PX = 10

/** Keeps `--header-offset` equal to the live pill bottom + gap (all widths). */
export function useNavOffset(navRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = navRef.current
    if (!el) return

    const apply = () => {
      const bottom = Math.ceil(el.getBoundingClientRect().bottom)
      if (bottom <= 0) return
      const root = document.documentElement
      root.style.setProperty('--header-offset', `${bottom + GAP_PX}px`)
      root.style.setProperty('--header-h', `${bottom}px`)
    }

    apply()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(apply) : null
    ro?.observe(el)
    window.addEventListener('resize', apply, { passive: true })
    const mq = window.matchMedia('(max-width: 900px)')
    mq.addEventListener('change', apply)

    return () => {
      ro?.disconnect()
      window.removeEventListener('resize', apply)
      mq.removeEventListener('change', apply)
    }
  }, [navRef])
}