import { useState, type FormEvent } from 'react'
import { ArrowUpRight, CheckCircle2 } from 'lucide-react'
import { submitContact } from '@/services/contactService'
import { FIELD_LIMITS, type ContactInput } from '@/utils/validate'

export const CONTACT_INTERESTS = [
  'Strategic partnership',
  'Strategic investments',
  'Capital solutions',
  'General enquiry',
] as const

type ContactIntakeFormProps = {
  source?: string
  initialInterest?: string
  initialMessage?: string
  title?: string
  description?: string
  submitLabel?: string
  className?: string
  onSuccess?: () => void
}

function createInitialForm(initialInterest?: string, initialMessage?: string): ContactInput {
  return {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    interest: initialInterest || CONTACT_INTERESTS[0],
    message: initialMessage || '',
    agree: false,
    website: '',
  }
}

export function ContactIntakeForm({
  source = 'contact-section',
  initialInterest,
  initialMessage,
  title = 'Send a message',
  description = 'Share a few details and our team will respond within a few business days.',
  submitLabel = 'Send message',
  className = '',
  onSuccess,
}: ContactIntakeFormProps) {
  const [sending, setSending] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [form, setForm] = useState<ContactInput>(() =>
    createInitialForm(initialInterest, initialMessage),
  )

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (sending) return
    setFormError(null)
    setSending(true)

    const result = await submitContact(form, { source })
    if (!result.ok) {
      setFormError(result.error)
      setSending(false)
      return
    }

    setForm(createInitialForm(initialInterest, initialMessage))
    setSending(false)
    setSubmitted(true)
    onSuccess?.()
  }

  if (submitted && !onSuccess) {
    return (
      <div className={`contact-intake-form__success${className ? ` ${className}` : ''}`} role="status">
        <CheckCircle2 size={28} strokeWidth={1.6} aria-hidden />
        <h3>Thank you</h3>
        <p>Your enquiry has been sent to LEVRON. Our team will respond within a few business days.</p>
      </div>
    )
  }

  return (
    <form
      className={`contact-ui__form contact-ui__form--lux contact-intake-form${className ? ` ${className}` : ''}`}
      onSubmit={onSubmit}
      noValidate
    >
      <div className="contact-ui__form-head">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>

      <div className="contact-ui__row">
        <label>
          <span>First name</span>
          <input
            required
            name="firstName"
            autoComplete="given-name"
            maxLength={FIELD_LIMITS.firstName}
            value={form.firstName}
            onChange={(event) =>
              setForm((current) => ({ ...current, firstName: event.target.value }))
            }
            placeholder="Jordan"
          />
        </label>
        <label>
          <span>Last name</span>
          <input
            required
            name="lastName"
            autoComplete="family-name"
            maxLength={FIELD_LIMITS.lastName}
            value={form.lastName}
            onChange={(event) =>
              setForm((current) => ({ ...current, lastName: event.target.value }))
            }
            placeholder="Hughes"
          />
        </label>
      </div>

      <label>
        <span>Email</span>
        <input
          required
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          maxLength={FIELD_LIMITS.email}
          value={form.email}
          onChange={(event) =>
            setForm((current) => ({ ...current, email: event.target.value }))
          }
          placeholder="you@company.com"
        />
      </label>

      <label>
        <span>Phone number</span>
        <input
          required
          type="tel"
          name="phone"
          autoComplete="tel"
          inputMode="tel"
          maxLength={FIELD_LIMITS.phone}
          value={form.phone}
          onChange={(event) =>
            setForm((current) => ({ ...current, phone: event.target.value }))
          }
          placeholder="+971 50 000 0000"
        />
      </label>

      <label>
        <span>
          Company <em>(optional)</em>
        </span>
        <input
          name="company"
          autoComplete="organization"
          maxLength={FIELD_LIMITS.company}
          value={form.company}
          onChange={(event) =>
            setForm((current) => ({ ...current, company: event.target.value }))
          }
          placeholder="Family office / sponsor"
        />
      </label>

      <label>
        <span>How can we help?</span>
        <select
          name="interest"
          value={form.interest}
          onChange={(event) =>
            setForm((current) => ({ ...current, interest: event.target.value }))
          }
        >
          {CONTACT_INTERESTS.map((interest) => (
            <option key={interest}>{interest}</option>
          ))}
        </select>
      </label>

      <label>
        <span>Message</span>
        <textarea
          required
          name="message"
          rows={5}
          minLength={10}
          maxLength={FIELD_LIMITS.message}
          value={form.message}
          onChange={(event) =>
            setForm((current) => ({ ...current, message: event.target.value }))
          }
          placeholder="Tell us a little about your mandate or partnership interest…"
        />
      </label>

      <label
        aria-hidden
        style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}
      >
        Website
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(event) =>
            setForm((current) => ({ ...current, website: event.target.value }))
          }
        />
      </label>

      <label className="contact-ui__check">
        <input
          required
          type="checkbox"
          checked={form.agree}
          onChange={(event) =>
            setForm((current) => ({ ...current, agree: event.target.checked }))
          }
        />
        <span>
          You agree that LEVRON may contact you about this enquiry. This form does not constitute an
          offer or solicitation.
        </span>
      </label>

      {formError ? (
        <p className="contact-intake-form__error" role="alert">
          {formError}
        </p>
      ) : null}

      <button type="submit" className="contact-ui__submit" disabled={sending} aria-busy={sending}>
        {sending ? 'Sending…' : submitLabel}
        <ArrowUpRight size={18} strokeWidth={2.2} />
      </button>
    </form>
  )
}
