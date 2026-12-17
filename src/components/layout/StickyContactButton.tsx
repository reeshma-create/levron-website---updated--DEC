import { MessageCircle } from 'lucide-react'
import { useEnquiryModal } from '@/components/enquiry/EnquiryModalContext'
import { enquiryCtas } from '@/content/enquiryCtas'

export function StickyContactButton() {
  const { openEnquiry } = useEnquiryModal()

  return (
    <button
      type="button"
      className="sticky-contact"
      onClick={() => openEnquiry(enquiryCtas.hero)}
      aria-label="Contact Us"
    >
      <MessageCircle className="sticky-contact__icon" size={18} strokeWidth={1.6} aria-hidden />
      <span className="sticky-contact__dot" aria-hidden />
      <span className="sticky-contact__label">Contact Us</span>
    </button>
  )
}
