import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { calculator } from '@/content'
import { ReturnsExplorerContent } from '@/pages/home/sections/calculator/ReturnsExplorerContent'
import { useLockPageScroll } from '@/hooks/useLockPageScroll'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

type CalculatorModalProps = {
  open: boolean
  returnFocus: HTMLElement | null
  onClose: () => void
}

export function CalculatorModal({ open, returnFocus, onClose }: CalculatorModalProps) {
  const reduced = useReducedMotion()
  const panelRef = useRef<HTMLElement>(null)

  useLockPageScroll(open)

  useEffect(() => {
    if (!open) return

    const focusFirstField = window.requestAnimationFrame(() => {
      const firstField = panelRef.current?.querySelector<HTMLElement>(
        'input:not([type="hidden"]):not([tabindex="-1"]), select, textarea, button',
      )
      ;(firstField ?? panelRef.current)?.focus()
    })

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return

      const focusable = Array.from(
        panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [],
      ).filter((element) => !element.hasAttribute('disabled') && element.offsetParent !== null)
      if (focusable.length === 0) {
        event.preventDefault()
        panelRef.current?.focus()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.cancelAnimationFrame(focusFirstField)
      window.removeEventListener('keydown', onKeyDown)
      returnFocus?.focus()
    }
  }, [onClose, open, returnFocus])

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          className="enquiry-modal calculator-modal"
          data-lenis-prevent
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduced ? undefined : { opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.22 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose()
          }}
        >
          <motion.section
            ref={panelRef}
            className="enquiry-modal__panel calculator-modal__panel returns-explorer returns-explorer--lux returns-explorer--modal"
            role="dialog"
            aria-modal="true"
            aria-label={calculator.sectionTitle}
            tabIndex={-1}
            initial={reduced ? false : { opacity: 0, y: 28, scale: 0.975 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: 18, scale: 0.985 }}
            transition={{ duration: reduced ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
          >
            <header className="calculator-modal__toolbar">
              <button
                type="button"
                className="enquiry-modal__close"
                onClick={onClose}
                aria-label="Close calculator"
              >
                <X size={20} strokeWidth={1.8} />
              </button>
            </header>
            <div className="calculator-modal__body">
              <ReturnsExplorerContent amountInputId="roi-calc-amount-modal" showExploreCta={false} />
            </div>
          </motion.section>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}
