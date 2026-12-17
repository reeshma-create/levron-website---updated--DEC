import { useEffect } from 'react'

const globalLock = globalThis as typeof globalThis & {
  __levronPageScrollLocks?: number
  __levronPageScrollY?: number
}

export function isPageScrollLocked() {
  return (globalLock.__levronPageScrollLocks ?? 0) > 0
}

function getLockCount() {
  return globalLock.__levronPageScrollLocks ?? 0
}

function setLockCount(value: number) {
  globalLock.__levronPageScrollLocks = value
}

export function lockPageScroll() {
  setLockCount(getLockCount() + 1)
  if (getLockCount() > 1) return unlockPageScroll

  const html = document.documentElement
  const body = document.body
  const scrollY = window.__levronLenis?.scroll ?? window.scrollY
  globalLock.__levronPageScrollY = scrollY

  html.classList.add('is-page-scroll-locked')
  html.style.overflow = 'hidden'
  body.style.overflow = 'hidden'
  html.style.overscrollBehavior = 'none'
  body.style.overscrollBehavior = 'none'
  window.__levronLenis?.stop()

  return unlockPageScroll
}

export function unlockPageScroll() {
  setLockCount(Math.max(0, getLockCount() - 1))
  if (getLockCount() > 0) return

  const html = document.documentElement
  const body = document.body
  html.classList.remove('is-page-scroll-locked')
  html.style.overflow = ''
  body.style.overflow = ''
  html.style.overscrollBehavior = ''
  body.style.overscrollBehavior = ''

  const scrollY = globalLock.__levronPageScrollY ?? 0
  const lenis = window.__levronLenis
  if (lenis) {
    lenis.scrollTo(scrollY, { immediate: true, force: true })
    if (!document.hidden) lenis.start()
  } else {
    window.scrollTo(0, scrollY)
  }
}

export function useLockPageScroll(locked: boolean) {
  useEffect(() => {
    if (!locked) return
    return lockPageScroll()
  }, [locked])
}
