import { useEffect } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export function usePatchAnima(enabled: boolean) {
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!enabled || reduced) {
      document.querySelectorAll<HTMLElement>('.anima').forEach((el) => el.classList.add('in'))
      return
    }

    const root = document.getElementById('main-content') ?? document.body
    const seen = new WeakSet<Element>()
    const timers: number[] = []
    let debounce = 0

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement
          if (!entry.isIntersecting || seen.has(el) || el.classList.contains('in')) continue
          seen.add(el)
          const delayUnits = Number(el.getAttribute('data-anima-delay') || 0)
          const ms = 50 * delayUnits + 80
          const t = window.setTimeout(() => el.classList.add('in'), ms)
          timers.push(t)
          io.unobserve(el)
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    )

    const watch = () => {
      root.querySelectorAll<HTMLElement>('.anima:not(.in)').forEach((el) => {
        if (!seen.has(el)) io.observe(el)
      })
    }

    watch()
    const mo = new MutationObserver(() => {
      window.clearTimeout(debounce)
      debounce = window.setTimeout(watch, 48)
    })
    mo.observe(root, { childList: true, subtree: true })

    return () => {
      io.disconnect()
      mo.disconnect()
      window.clearTimeout(debounce)
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [enabled, reduced])
}
