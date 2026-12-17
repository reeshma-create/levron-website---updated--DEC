import { useEffect } from 'react'

const MAX_DEPTH = 3

/** Blocks to slide in: a section's children, opening up any taller than the screen. */
function collect(parent: Element, depth: number, out: HTMLElement[]) {
  for (const child of parent.children) {
    if (!(child instanceof HTMLElement)) continue
    const { position } = getComputedStyle(child)
    if (position === 'absolute' || position === 'fixed' || position === 'sticky') continue
    if (child.offsetHeight > window.innerHeight * 0.8 && child.children.length && depth < MAX_DEPTH) {
      collect(child, depth + 1, out)
    } else if (child.offsetHeight > 0) {
      out.push(child)
    }
  }
}

/**
 * Slides each block up into place the first time it scrolls into view.
 * Nothing is hidden beforehand, so content can never get stuck invisible.
 */
export function useSlideIn() {
  useEffect(() => {
    const root = document.getElementById('main-content')
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const seen = new WeakSet<Element>()
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        io.unobserve(entry.target)
        // `translate` leaves any transform already on the element alone.
        entry.target.animate(
          [
            { opacity: 0, translate: '0 56px' },
            { opacity: 1, translate: '0 0' },
          ],
          { duration: 900, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' },
        )
      }
    })

    const register = () => {
      const blocks: HTMLElement[] = []
      // Sections marked data-no-slide run their own entrance.
      for (const section of root.querySelectorAll('section:not(#home):not([data-no-slide])')) collect(section, 0, blocks)
      for (const block of blocks) {
        if (seen.has(block)) continue
        seen.add(block)
        if (block.getBoundingClientRect().top > window.innerHeight) io.observe(block)
      }
    }

    // Sections load lazily, so look again whenever the page content changes.
    let timer = window.setTimeout(register, 400)
    const mo = new MutationObserver(() => {
      window.clearTimeout(timer)
      timer = window.setTimeout(register, 200)
    })
    mo.observe(root, { childList: true, subtree: true })

    return () => {
      window.clearTimeout(timer)
      mo.disconnect()
      io.disconnect()
    }
  }, [])
}
