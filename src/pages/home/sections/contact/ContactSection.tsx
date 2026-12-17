import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUpRight,
  Building2,
  Mail,
  MapPin,
  MessageSquare,
  type LucideIcon,
} from 'lucide-react'
import { contact, disclaimer, faq, footer, site } from '@/content'
import { assetUrl } from '@/utils/assets'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { scrollToSection } from '@/navigation/navigate'
import { FloatLayer } from '@/animations/FloatLayer'
import { ContactIntakeForm } from '@/components/forms/ContactIntakeForm'

const ease = [0.22, 1, 0.36, 1] as const

type Method = {
  icon: LucideIcon
  title: string
  body: string
  action: { label: string; href: string }
  scrollTarget?: string
}

const methods: Method[] = [
  {
    icon: Mail,
    title: 'Email us',
    body: 'Speak with the LEVRON team about partnerships and long term collaboration.',
    action: { label: site.email, href: `mailto:${site.email}` },
  },
  {
    icon: MessageSquare,
    title: 'Start a conversation',
    body: 'Share whether you are exploring a partnership, allocation, or strategic collaboration.',
    action: {
      label: 'Open email draft',
      href: `mailto:${site.email}?subject=Levron%20conversation`,
    },
  },
  {
    icon: Building2,
    title: 'Visit us',
    body: site.hq,
    action: { label: site.city, href: '#contact' },
    scrollTarget: 'contact',
  },
]

export function ContactSection() {
  const reduced = useReducedMotion()
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <section
      id="contact"
      className="section section--contact-ui"
      data-contact-version="untitled-ui-v1"
    >
      <div className="contact-ui">
        <motion.header
          className="contact-ui__hero"
          initial={!reduced ? { opacity: 0, y: 20 } : false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease }}
        >
          <span className="contact-ui__kicker">{contact.label}</span>
          <h2>{contact.title}</h2>
          <p>{contact.body}</p>
          <span className="contact-ui__locale">
            <MapPin size={13} strokeWidth={2.2} aria-hidden />
            DIFC · Dubai
          </span>
        </motion.header>

        <div className="contact-ui__grid">
          <div className="contact-ui__methods">
            {methods.map((method, i) => {
              const Icon = method.icon
              return (
                <motion.article
                  key={method.title}
                  className="contact-ui__method"
                  initial={!reduced ? { opacity: 0, x: -24 } : false}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ delay: i * 0.08, duration: 0.55, ease }}
                >
                  <FloatLayer
                    className="contact-ui__method-icon"
                    floatY={6}
                    floatX={1.5}
                    delay={i * 0.35}
                    duration={5.5}
                    parallax={14}
                    aria-hidden
                  >
                    <Icon size={22} strokeWidth={1.75} />
                  </FloatLayer>
                  <div>
                    <h3>{method.title}</h3>
                    <p>{method.body}</p>
                    {method.scrollTarget ? (
                      <button
                        type="button"
                        className="contact-ui__text-link"
                        onClick={() => scrollToSection(method.scrollTarget!)}
                      >
                        {method.action.label}
                      </button>
                    ) : (
                      <a href={method.action.href}>{method.action.label}</a>
                    )}
                  </div>
                </motion.article>
              )
            })}
            <div className="contact-ui__office">
              <MapPin size={18} strokeWidth={1.75} />
              <div>
                <strong>{contact.company}</strong>
                <span>{contact.addressLines.join(' · ')}</span>
              </div>
            </div>
          </div>

          <motion.div
            initial={!reduced ? { opacity: 0, y: 24, scale: 0.985 } : false}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease }}
          >
            <ContactIntakeForm />
          </motion.div>
        </div>

        <div className="contact-ui__map">
          <div className="contact-ui__map-card">
            <div className="contact-ui__map-media" aria-hidden>
              <img
                src={assetUrl('/images/contact/dubai-skyline.jpg')}
                alt=""
                width={700}
                height={466}
                loading="lazy"
                decoding="async"
                ref={(el) => {
                  if (el?.complete) el.classList.add('is-decoded')
                }}
                onLoad={(e) => e.currentTarget.classList.add('is-decoded')}
              />
              <i className="contact-ui__map-media-wash" />
            </div>
            <div className="contact-ui__map-copy">
              <span className="contact-ui__map-badge">DIFC · Dubai</span>
              <h3>Our headquarters</h3>
              <p>
                {site.hq}
                <br />
                {site.city}
              </p>
              <a href={`mailto:${site.email}`}>
                Email {site.email}
                <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
          <div className="contact-ui__map-visual">
            <iframe
              className="contact-ui__map-iframe"
              title="Levron headquarters, DIFC Dubai"
              src="https://www.google.com/maps?q=Dubai+International+Financial+Centre,+Dubai,+United+Arab+Emirates&z=15&hl=en&output=embed"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
            <a
              className="contact-ui__map-open"
              href="https://www.google.com/maps/search/?api=1&query=Dubai+International+Financial+Centre+Dubai"
              target="_blank"
              rel="noopener noreferrer"
            >
              Open Dubai map
              <ArrowUpRight size={14} />
            </a>
          </div>
        </div>

        <div className="contact-ui__faq">
          <div className="contact-ui__faq-head">
            <h3>{faq.title}</h3>
            <p>{faq.intro}</p>
          </div>
          <div className="contact-ui__faq-list">
            {faq.items.map((item, i) => {
              const open = openFaq === i
              return (
                <article key={item.q} className={open ? 'is-open' : undefined}>
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenFaq(open ? null : i)}
                  >
                    <span>{item.q}</span>
                    <i aria-hidden>{open ? '−' : '+'}</i>
                  </button>
                  <AnimatePresence initial={false}>
                    {open ? (
                      <motion.div
                        initial={!reduced ? { height: 0, opacity: 0 } : false}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease }}
                      >
                        <p>{item.a}</p>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </article>
              )
            })}
          </div>
        </div>

        <footer className="contact-ui__footer">
          <div className="contact-ui__footer-inner">
            <div>
              <strong>{footer.company}</strong>
              <p>{footer.blurb}</p>
            </div>
            <div className="contact-ui__footer-links">
              <button type="button" onClick={() => scrollToSection('levron-products')}>
                Products
              </button>
              <button type="button" onClick={() => scrollToSection('leadership')}>
                Leadership
              </button>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </div>
            <p className="contact-ui__legal">{disclaimer.paragraphs[0]}</p>
            <span className="contact-ui__copy">{footer.copyright}</span>
          </div>
        </footer>
      </div>
    </section>
  )
}
