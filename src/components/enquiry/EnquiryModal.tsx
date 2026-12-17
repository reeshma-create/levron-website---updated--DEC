import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, X } from 'lucide-react'
import { ContactIntakeForm } from '@/components/forms/ContactIntakeForm'
import { useLockPageScroll } from '@/hooks/useLockPageScroll'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export type EnquiryPreset = {
  source: string
  label: string
  supportingText: string
  modalTitle: string
  modalDescription: string
  interest: string
  message: string
}

type EnquiryModalProps = {
  open: boolean
  preset: EnquiryPreset | null
  sessionKey: number
  returnFocus: HTMLElement | null
  onClose: () => void
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function EnquiryModal({
  open,
  preset,
  sessionKey,
  returnFocus,
  onClose,
}: EnquiryModalProps) {
  const reduced = useReducedMotion()
  const titleId = useId()
  const descriptionId = useId()
  const panelRef = useRef<HTMLElement>(null)
  const successButtonRef = useRef<HTMLButtonElement>(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    setSuccess(false)
  }, [sessionKey])

  useLockPageScroll(open)

  useEffect(() => {
    if (!open) return

    const focusFirstField = window.requestAnimationFrame(() => {
      const firstField = panelRef.current?.querySelector<HTMLElement>(
        'input:not([type="hidden"]):not([tabindex="-1"]), select, textarea',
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

  useEffect(() => {
    if (success) successButtonRef.current?.focus()
  }, [success])

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {open && preset ? (
        <motion.div
          className="enquiry-modal"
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
            className="enquiry-modal__panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            tabIndex={-1}
            initial={reduced ? false : { opacity: 0, y: 28, scale: 0.975 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: 18, scale: 0.985 }}
            transition={{ duration: reduced ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
          >
            <header className="enquiry-modal__header">
              <div>
                <span>Contact · LEVRON</span>
                <h2 id={titleId}>{preset.modalTitle}</h2>
                <p id={descriptionId}>{preset.modalDescription}</p>
              </div>
              <button
                type="button"
                className="enquiry-modal__close"
                onClick={onClose}
                aria-label="Close enquiry form"
              >
                <X size={20} strokeWidth={1.8} />
              </button>
            </header>

            {success ? (
              <div className="enquiry-modal__success" role="status">
                <CheckCircle2 size={34} strokeWidth={1.6} aria-hidden />
                <h3>Thank you</h3>
                <p>
                  Your enquiry has been sent to LEVRON. Our team will respond within a few business
                  days.
                </p>
                <button ref={successButtonRef} type="button" onClick={onClose}>
                  Close
                </button>
              </div>
            ) : (
              <ContactIntakeForm
                key={`${preset.source}-${sessionKey}`}
                className="enquiry-modal__form"
                source={`homepage:${preset.source}`}
                initialInterest={preset.interest}
                initialMessage={preset.message}
                title="Your details"
                description="Share a few details so the right member of our team can respond."
                submitLabel="Send enquiry"
                onSuccess={() => setSuccess(true)}
              />
            )}
          </motion.section>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}
