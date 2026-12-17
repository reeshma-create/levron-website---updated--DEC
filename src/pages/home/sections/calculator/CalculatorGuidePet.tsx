import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PalmPet } from '@/components/assistants/PalmPet'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const STORAGE_KEY = 'levron-calc-guide-seen'

type Props = {
  visible: boolean
  onOpenCalculator: () => void
}

/**
 * Palm walks in beside the growth calculator and invites a tap —
 * so the tool is hard to miss.
 */
export function CalculatorGuidePet({ visible, onOpenCalculator }: Props) {
  const reduced = useReducedMotion()
  const [phase, setPhase] = useState<'hidden' | 'enter' | 'talk' | 'done'>('hidden')
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    try {
      if (sessionStorage.getItem(STORAGE_KEY) === '1') setDismissed(true)
    } catch {
      /* ignore */
    }
  }, [])

  useEffect(() => {
    if (!visible || dismissed || reduced) {
      if (visible && reduced && !dismissed) setPhase('talk')
      return
    }
    setPhase('enter')
    const t1 = window.setTimeout(() => setPhase('talk'), 900)
    return () => window.clearTimeout(t1)
  }, [visible, dismissed, reduced])

  const hide = () => {
    setPhase('done')
    setDismissed(true)
    try {
      sessionStorage.setItem(STORAGE_KEY, '1')
    } catch {
      /* ignore */
    }
  }

  const open = () => {
    hide()
    onOpenCalculator()
  }

  const show = visible && !dismissed && phase !== 'hidden' && phase !== 'done'

  return (
    <AnimatePresence>
      {show ? (
        <motion.aside
          className="calc-guide"
          initial={reduced ? false : { opacity: 0, x: -72, y: 18 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: -40, y: 12 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Palm tip about the growth calculator"
        >
          <button type="button" className="calc-guide__pet" onClick={open} aria-label="Open growth calculator">
            <PalmPet size="md" lively />
            <span className="calc-guide__pointer" aria-hidden />
          </button>

          <AnimatePresence>
            {phase === 'talk' || reduced ? (
              <motion.div
                className="calc-guide__bubble"
                initial={reduced ? false : { opacity: 0, scale: 0.88, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: 6 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <p>
                  <strong>Psst. Try the calculator.</strong>
                  <span>See an illustrative growth path in a few taps.</span>
                </p>
                <div className="calc-guide__actions">
                  <button type="button" className="calc-guide__go" onClick={open}>
                    Calculate
                  </button>
                  <button type="button" className="calc-guide__skip" onClick={hide}>
                    Not now
                  </button>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  )
}
