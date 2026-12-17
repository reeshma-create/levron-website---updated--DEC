import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { SendHorizontal, X } from 'lucide-react'
import { FIELD_LIMITS } from '@/utils/validate'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { answerAssistant } from '@/services/assistantService'
import { PalmPet } from '@/components/assistants/PalmPet'
import { scrollToSection } from '@/navigation/navigate'

const ease = [0.22, 1, 0.36, 1] as const

const QUICK = [
  { label: 'What is Levron?', q: 'What is Levron?' },
  { label: 'Our Platform', q: 'Tell me about the platform' },
  { label: 'Leadership', q: 'Who leads Levron?' },
  { label: 'Contact team', q: 'How do I contact Levron?' },
] as const

type Msg = { role: 'assistant' | 'user'; text: string }

const INTRO =
  "Hi, I'm Palm. Ask about our platform, partnerships, DIFC base, or how to get in touch. I don't give investment advice."

const MAX_MESSAGES = 40

export function AiOrbAssistant({ enabled = true }: { enabled?: boolean }) {
  const reduced = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Msg[]>([{ role: 'assistant', text: INTRO }])
  const panelId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) {
      inputRef.current?.focus()
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, open])

  const pushReply = (text: string) => {
    const reply = answerAssistant(text)
    setMessages((m) => {
      const next: Msg[] = [...m, { role: 'user', text: text.slice(0, FIELD_LIMITS.assistant) }, { role: 'assistant', text: reply }]
      return next.length > MAX_MESSAGES ? next.slice(-MAX_MESSAGES) : next
    })
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const t = input.trim().slice(0, FIELD_LIMITS.assistant)
    if (!t) return
    setInput('')
    pushReply(t)
  }

  if (!enabled) return null

  return (
    <div className={`ai-orb${open ? ' is-open' : ''}`}>
      <AnimatePresence>
        {open ? (
          <motion.div
            id={panelId}
            className="ai-orb__panel"
            role="dialog"
            aria-label="Levron AI assistant"
            initial={!reduced ? { opacity: 0, y: 20, x: 12, scale: 0.94 } : false}
            animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.42, ease }}
          >
            <header className="ai-orb__head">
              <div className="ai-orb__head-id">
                <span className="ai-orb__head-toy">
                  <PalmPet size="sm" lively={!reduced} />
                </span>
                <div>
                  <span className="ai-orb__kicker">Levron Guide</span>
                  <strong>Chat with Palm</strong>
                </div>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close assistant">
                <X size={16} />
              </button>
            </header>

            <div className="ai-orb__quick" aria-label="Suggested questions">
              {QUICK.map((q) => (
                <button
                  key={q.label}
                  type="button"
                  onClick={() => {
                    if (q.label === 'Leadership') scrollToSection('leadership')
                    pushReply(q.q)
                  }}
                >
                  {q.label}
                </button>
              ))}
            </div>

            <div className="ai-orb__messages" ref={listRef} aria-live="polite">
              {messages.map((m, i) => (
                <div key={`${m.role}-${i}`} className={`ai-orb__msg ai-orb__msg--${m.role}`}>
                  {m.text}
                </div>
              ))}
            </div>

            <form className="ai-orb__form" onSubmit={onSubmit}>
              <input
                ref={inputRef}
                value={input}
                maxLength={FIELD_LIMITS.assistant}
                onChange={(e) => setInput(e.target.value.slice(0, FIELD_LIMITS.assistant))}
                placeholder="Ask a question…"
                aria-label="Message"
                autoComplete="off"
              />
              <button type="submit" aria-label="Send">
                <SendHorizontal size={16} />
              </button>
            </form>
            <p className="ai-orb__note">Guidance only. Not investment advice.</p>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <button
        type="button"
        className="ai-orb__trigger"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? 'Close Levron AI chat' : 'Ask Palm anything about Levron'}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="ai-orb__glow" aria-hidden />
        <span className="ai-orb__toy" aria-hidden>
          <PalmPet size="md" lively={!reduced} />
        </span>
        <span className="ai-orb__chip">Ask Palm anything about Levron</span>
      </button>
    </div>
  )
}
