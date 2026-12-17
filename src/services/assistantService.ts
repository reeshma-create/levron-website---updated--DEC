import { site } from '@/content'
import { sanitizeText } from '@/utils/sanitize'
import { FIELD_LIMITS } from '@/utils/validate'

/**
 * Local FAQ-style assistant. Not an LLM and not investment advice.
 * Swap `answerAssistant` for an API call when a guided chat backend exists.
 */
export function answerAssistant(raw: string): string {
  const text = sanitizeText(raw, FIELD_LIMITS.assistant)
  if (!text) return 'Please ask a short question about Levron, our platform, or how to get in touch.'

  const q = text.toLowerCase()
  if (q.includes('what is levron') || q.includes('who are')) {
    return 'Levron Global Investments is a DIFC based investment and partnerships platform. We focus on long term value, trust and clear governance.'
  }
  if (q.includes('platform') || q.includes('invest')) {
    return 'Our platform covers strategic investments, cross border partnerships, capital solutions and institutional relationships.'
  }
  if (q.includes('leader') || q.includes('founder') || q.includes('who lead')) {
    return 'Our leadership team sets vision and standards from DIFC. Open Leadership to meet them, or Contact to speak with the team.'
  }
  if (q.includes('contact') || q.includes('email') || q.includes('speak') || q.includes('reach')) {
    return `Email ${site.email}, or use the Contact section. The LEVRON team replies personally.`
  }
  if (q.includes('difc') || q.includes('dubai') || q.includes('where')) {
    return 'We are based in the Dubai International Financial Centre (DIFC), United Arab Emirates.'
  }
  if (q.includes('advice') || q.includes('return') || q.includes('guarantee')) {
    return "I can't give investment advice or promise returns. Any numbers on this site are examples only."
  }
  return `Thanks. For partnerships, email ${site.email} or use Contact Levron.`
}
