export function headerOffsetPx() {
  const header = document.querySelector('.lv-nav') as HTMLElement | null
  if (header) {
    const bottom = Math.ceil(header.getBoundingClientRect().bottom)
    if (bottom > 0) return bottom + 10
  }

  const raw = getComputedStyle(document.documentElement).getPropertyValue('--header-offset')
  const fromCss = Number.parseFloat(raw)
  if (Number.isFinite(fromCss) && fromCss > 0) return Math.ceil(fromCss)
  return 78
}

function currentScrollY() {
  return window.__levronLenis?.scroll ?? window.scrollY ?? 0
}

/** Expand content-visibility placeholders so getBoundingClientRect is accurate. */
function revealScrollMetrics() {
  const nodes = document.querySelectorAll<HTMLElement>(
    '.cine-journey section, .cine-journey .india-cine, .refero-experience > section, .premium-experience > section',
  )
  for (const el of nodes) {
    el.style.contentVisibility = 'visible'
  }
  void document.body.offsetHeight
}

function isShown(el: Element) {
  const style = getComputedStyle(el)
  return style.display !== 'none' && style.visibility !== 'hidden' && el.getClientRects().length > 0
}

/**
 * Point the scroll at the section's visible title block, so the heading sits
 * just under the navbar instead of a padded or decorative edge.
 */
function anchorFor(id: string) {
  const section = document.getElementById(id)
  if (!section) return null
  // These open as one fitted frame; land on the frame, not a heading inside it.
  if (id === 'leadership' || id === 'contact') return section
  if (id === 'uae-advantage') {
    const lockup = section.querySelector('.lv-uae__banner-text')
    if (lockup instanceof HTMLElement && isShown(lockup)) return lockup
  }
  if (id === 'platform') {
    const frame = section.querySelector('.platform-cover, .platform-capabilities')
    if (frame instanceof HTMLElement && isShown(frame)) return frame
    return section
  }
  const heading = [...section.querySelectorAll('h1, h2, h3')].find((node) => isShown(node))
  if (!heading) return section

  // Title lockup, or the About row whose photo rises above the heading.
  const cluster = heading.closest('.lv-title, .bp-about__grid')
  if (cluster instanceof HTMLElement && section.contains(cluster)) return cluster

  const gap = heading.getBoundingClientRect().top - section.getBoundingClientRect().top
  return gap > 140 ? heading : section
}

function targetYFor(id: string) {
  if (id === 'home') return 0
  const section = document.getElementById(id)
  if (!section) return null
  const offset = headerOffsetPx()
  const anchor = anchorFor(id) ?? section
  return Math.max(0, Math.round(anchor.getBoundingClientRect().top + currentScrollY() - offset))
}

let settleTimers: number[] = []
let navGeneration = 0

function clearSettle() {
  for (const t of settleTimers) window.clearTimeout(t)
  settleTimers = []
}

function snapTo(id: string) {
  const y = targetYFor(id)
  if (y == null) return
  const lenis = window.__levronLenis
  const now = currentScrollY()
  if (Math.abs(now - y) <= 3) return
  if (lenis) lenis.scrollTo(y, { immediate: true })
  else window.scrollTo({ top: y })
}

function settleSnap(id: string, generation: number) {
  clearSettle()
  requestAnimationFrame(() => {
    if (generation !== navGeneration) return
    snapTo(id)
    // One late pass for lazy sections that shift layout after the scroll animation.
    settleTimers.push(
      window.setTimeout(() => {
        if (generation !== navGeneration) return
        snapTo(id)
      }, 400),
    )
  })
}

function waitForEl(id: string, tries = 12): Promise<HTMLElement | null> {
  return new Promise((resolve) => {
    let n = 0
    const tick = () => {
      const el = document.getElementById(id)
      if (el) {
        resolve(el)
        return
      }
      n += 1
      if (n >= tries) {
        resolve(null)
        return
      }
      window.setTimeout(tick, 50)
    }
    tick()
  })
}

export function scrollToSection(id: string) {
  const lenis = window.__levronLenis
  const generation = ++navGeneration
  clearSettle()

  const run = async () => {
    if (generation !== navGeneration) return
    revealScrollMetrics()

    if (id === 'home') {
      if (lenis) {
        lenis.scrollTo(0, {
          duration: 1.05,
          easing: (t: number) => 1 - Math.pow(1 - t, 3.4),
          onComplete: () => settleSnap('home', generation),
        })
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' })
        settleTimers.push(window.setTimeout(() => settleSnap('home', generation), 650))
      }
      return
    }

    const el = (await waitForEl(id)) ?? document.getElementById(id)
    if (generation !== navGeneration || !el) return

    el.style.contentVisibility = 'visible'
    void el.offsetHeight
    revealScrollMetrics()

    const y = targetYFor(id)
    if (y == null) return

    if (lenis) {
      lenis.scrollTo(y, {
        duration: 1.05,
        easing: (t: number) => 1 - Math.pow(1 - t, 3.4),
        onComplete: () => settleSnap(id, generation),
      })
      return
    }

    window.scrollTo({ top: y, behavior: 'smooth' })
    settleTimers.push(window.setTimeout(() => settleSnap(id, generation), 650))
  }

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      void run()
    })
  })
}

/** Dispatched when nav asks Growth to open a specific topic. */
export const GROWTH_CHAPTER_EVENT = 'levron:growth-chapter'

export function openGrowthChapter(chapterId: string) {
  window.dispatchEvent(
    new CustomEvent(GROWTH_CHAPTER_EVENT, { detail: { id: chapterId } }),
  )
}

/** Scroll to Growth and open a chapter (by chapter id, e.g. `infra`). */
export function scrollToGrowthChapter(chapterId: string) {
  openGrowthChapter(chapterId)
  window.setTimeout(() => openGrowthChapter(chapterId), 120)
  window.setTimeout(() => openGrowthChapter(chapterId), 520)
}

/** Dispatched when the hero should play its intro again. */
export const HERO_REPLAY_EVENT = 'levron:hero-replay'

/** Jump to the very top with no scroll animation, then replay the hero intro. */
export function restartAtTop() {
  clearSettle()
  const lenis = window.__levronLenis
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
  else window.scrollTo({ top: 0, behavior: 'instant' })
  window.dispatchEvent(new CustomEvent(HERO_REPLAY_EVENT))
}
