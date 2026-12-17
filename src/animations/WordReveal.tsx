import { useEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

type Mode = 'word' | 'letter'

type WordRevealProps = {
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div'
  className?: string
  lines: string[]
  mode?: Mode
  immediate?: boolean
  startDelayMs?: number
  /** Per-token stagger for letter mode (ms). Ignored in word mode (CSS delays). */
  staggerMs?: number
  accentLastLine?: boolean
}

function splitTokens(text: string, mode: Mode) {
  if (mode === 'letter') {
    return text.split('').map((ch) => (ch === ' ' ? '\u00A0' : ch))
  }
  return text.split(/\s+/).filter(Boolean)
}

function waitForBooted(): Promise<void> {
  if (document.querySelector('.site-shell.is-booted')) return Promise.resolve()
  return new Promise((resolve) => {
    const root = document.querySelector('.site-shell')
    if (!root) {
      resolve()
      return
    }
    const mo = new MutationObserver(() => {
      if (root.classList.contains('is-booted')) {
        mo.disconnect()
        resolve()
      }
    })
    mo.observe(root, { attributes: true, attributeFilter: ['class'] })
  })
}

export function WordReveal({
  as: Tag = 'h2',
  className = '',
  lines,
  mode = 'word',
  immediate = false,
  startDelayMs = 0,
  staggerMs = 16,
  accentLastLine = false,
}: WordRevealProps) {
  const reduced = useReducedMotion()
  const root = useRef<HTMLElement>(null)
  const [on, setOn] = useState(Boolean(reduced))

  const prepared = useMemo(
    () =>
      lines.map((line) =>
        splitTokens(line, mode).map((token, i) => ({
          token,
          idx: i + 1,
        })),
      ),
    [lines, mode],
  )

  useEffect(() => {
    if (reduced) {
      setOn(true)
      return
    }

    let timer = 0
    let cancelled = false

    const play = async () => {
      if (immediate) await waitForBooted()
      if (cancelled) return
      timer = window.setTimeout(() => {
        if (!cancelled) setOn(true)
      }, startDelayMs)
    }

    if (immediate) {
      void play()
      return () => {
        cancelled = true
        window.clearTimeout(timer)
      }
    }

    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          void play()
          io.disconnect()
        }
      },
      { threshold: 0.28, rootMargin: '0px 0px -12% 0px' },
    )
    io.observe(el)
    return () => {
      cancelled = true
      io.disconnect()
      window.clearTimeout(timer)
    }
  }, [reduced, immediate, startDelayMs])

  return (
    <Tag
      ref={root as never}
      className={`h-anim${on ? ' in' : ''}${accentLastLine ? ' h-anim--accent' : ''} ${className}`.trim()}
    >
      {prepared.map((tokens, li) => (
        <span className="h-line" key={`${lines[li]}-${li}`}>
          {tokens.map(({ token, idx }) => (
            <span
              key={`${li}-${idx}-${token}`}
              className={mode === 'letter' ? 'h-letter' : 'h-word'}
              data-i={idx}
              data-content={token}
              style={
                mode === 'letter'
                  ? { transitionDelay: `${(idx - 1) * staggerMs}ms` }
                  : undefined
              }
            >
              {token}
              {mode === 'word' ? '\u00A0' : null}
            </span>
          ))}
        </span>
      ))}
    </Tag>
  )
}
