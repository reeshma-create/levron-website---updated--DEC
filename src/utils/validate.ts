import { sanitizeEmail, sanitizeMultiline, sanitizePhone, sanitizeText } from '@/utils/sanitize'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const FIELD_LIMITS = {
  name: 80,
  firstName: 60,
  lastName: 60,
  email: 254,
  company: 120,
  interest: 80,
  message: 4000,
  phone: 32,
  assistant: 500,
} as const

export type FieldErrors = Record<string, string>

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value) && value.length <= FIELD_LIMITS.email
}

export type ContactInput = {
  firstName: string
  lastName: string
  email: string
  phone: string
  company: string
  interest: string
  message: string
  agree: boolean
  /** Honeypot — must stay empty. */
  website?: string
}

export type ContactNormalized = Omit<ContactInput, 'website'>

export function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '')
  return digits.length >= 7 && digits.length <= 15
}

export function normalizeContact(input: ContactInput): ContactNormalized | { error: string } {
  if (input.website?.trim()) {
    return { error: 'Unable to submit.' }
  }
  const firstName = sanitizeText(input.firstName, FIELD_LIMITS.firstName)
  const lastName = sanitizeText(input.lastName, FIELD_LIMITS.lastName)
  const email = sanitizeEmail(input.email, FIELD_LIMITS.email)
  const phone = sanitizePhone(input.phone, FIELD_LIMITS.phone)
  const company = sanitizeText(input.company, FIELD_LIMITS.company)
  const interest = sanitizeText(input.interest, FIELD_LIMITS.interest)
  const message = sanitizeMultiline(input.message, FIELD_LIMITS.message)

  if (!firstName || !lastName) return { error: 'Please enter your name.' }
  if (!isValidEmail(email)) return { error: 'Please enter a valid email.' }
  if (!isValidPhone(phone)) return { error: 'Please enter a valid phone number.' }
  if (!interest) return { error: 'Please select an interest.' }
  if (message.length < 10) return { error: 'Please enter a message of at least 10 characters.' }
  if (!input.agree) return { error: 'Please accept the enquiry terms.' }

  return { firstName, lastName, email, phone, company, interest, message, agree: true }
}

export type LeadInput = {
  name: string
  email: string
  mobile: string
  website?: string
}

export type LeadNormalized = Omit<LeadInput, 'website'>

export function normalizeLead(input: LeadInput): LeadNormalized | { error: string } {
  if (input.website?.trim()) {
    return { error: 'Unable to continue.' }
  }
  const name = sanitizeText(input.name, FIELD_LIMITS.name)
  const email = sanitizeEmail(input.email, FIELD_LIMITS.email)
  const mobile = sanitizePhone(input.mobile, FIELD_LIMITS.phone)

  if (!name) return { error: 'Please enter your name.' }
  if (!isValidEmail(email)) return { error: 'Please enter a valid email.' }
  if (mobile.length < 7) return { error: 'Please enter a valid mobile number.' }

  return { name, email, mobile }
}
