import { appendFile, mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Resend } from 'resend'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const FIELD_LIMITS = {
  firstName: 60,
  lastName: 60,
  email: 254,
  phone: 32,
  company: 120,
  interest: 80,
  message: 4000,
  source: 120,
} as const
const MESSAGE_MIN = 10

const rateBuckets = new Map<string, number[]>()

export type EnquiryPayload = {
  firstName?: unknown
  lastName?: unknown
  email?: unknown
  phone?: unknown
  company?: unknown
  interest?: unknown
  message?: unknown
  agree?: unknown
  website?: unknown
  source?: unknown
}

export type EnquiryRecord = {
  id: string
  name: string
  firstName: string
  lastName: string
  email: string
  phone: string
  company: string
  subject: string
  message: string
  source: string
  status: 'stored' | 'emailed' | 'email_failed'
  createdAt: string
}

export type EnquiryResult = {
  status: number
  body: { ok: true } | { ok: false; error: string }
}

function env(name: string, fallback = ''): string {
  return String(process.env[name] ?? fallback).trim()
}

function stripControlChars(value: string): string {
  let out = ''
  for (const ch of value) {
    const code = ch.codePointAt(0) ?? 0
    if (code === 9 || code === 10 || code === 13) {
      out += ch
      continue
    }
    if (code <= 31 || code === 127) continue
    out += ch
  }
  return out
}

function sanitizeText(value: unknown, maxLength: number): string {
  return stripControlChars(String(value ?? ''))
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength)
}

function sanitizeMultiline(value: unknown, maxLength: number): string {
  return stripControlChars(String(value ?? ''))
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, maxLength)
}

function sanitizeEmail(value: unknown): string {
  return stripControlChars(String(value ?? ''))
    .trim()
    .toLowerCase()
    .slice(0, FIELD_LIMITS.email)
}

function sanitizePhone(value: unknown): string {
  return stripControlChars(String(value ?? ''))
    .replace(/[^\d+\-\s().]/g, '')
    .trim()
    .slice(0, FIELD_LIMITS.phone)
}

function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value) && value.length <= FIELD_LIMITS.email
}

function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '')
  return digits.length >= 7 && digits.length <= 15
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function allowRequest(ip: string): boolean {
  const max = Number(env('ENQUIRY_RATE_LIMIT_MAX', '8')) || 8
  const windowMs = Number(env('ENQUIRY_RATE_LIMIT_WINDOW_MS', '900000')) || 900_000
  const now = Date.now()
  const recent = (rateBuckets.get(ip) ?? []).filter((time) => now - time < windowMs)
  if (recent.length >= max) {
    rateBuckets.set(ip, recent)
    return false
  }
  recent.push(now)
  rateBuckets.set(ip, recent)
  return true
}

function dataFilePath(): string {
  if (env('VERCEL') === '1') return join('/tmp', 'levron-enquiries.jsonl')
  const here = dirname(fileURLToPath(import.meta.url))
  return join(here, '..', 'data', 'enquiries.jsonl')
}

async function persistFile(record: EnquiryRecord): Promise<void> {
  const file = dataFilePath()
  await mkdir(dirname(file), { recursive: true })
  await appendFile(file, `${JSON.stringify(record)}\n`, 'utf8')
}

async function persistDatabase(record: EnquiryRecord): Promise<void> {
  const databaseUrl = env('DATABASE_URL')
  if (!databaseUrl) return
  const { neon } = await import('@neondatabase/serverless')
  const sql = neon(databaseUrl)
  await sql`
    CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      company TEXT,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      source TEXT,
      status TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL
    )
  `
  await sql`
    INSERT INTO enquiries (id, name, email, phone, company, subject, message, source, status, created_at)
    VALUES (
      ${record.id},
      ${record.name},
      ${record.email},
      ${record.phone},
      ${record.company},
      ${record.subject},
      ${record.message},
      ${record.source},
      ${record.status},
      ${record.createdAt}
    )
    ON CONFLICT (id) DO UPDATE SET status = EXCLUDED.status
  `
}

async function persistEnquiry(record: EnquiryRecord): Promise<void> {
  const writes: Promise<void>[] = [persistFile(record)]
  if (env('DATABASE_URL')) writes.push(persistDatabase(record))
  const results = await Promise.allSettled(writes)
  const persisted = results.some((result) => result.status === 'fulfilled')
  if (!persisted) {
    throw new Error('Unable to store enquiry')
  }
}

function emailHtml(record: EnquiryRecord): string {
  const row = (label: string, value: string) => `
    <tr>
      <td style="padding:8px 12px;border-bottom:1px solid #e6dfd0;color:#6a6256;width:160px;vertical-align:top;">${escapeHtml(label)}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #e6dfd0;color:#102018;vertical-align:top;">${escapeHtml(value).replace(/\n/g, '<br/>')}</td>
    </tr>`

  return `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:24px;background:#f4efe4;font-family:Georgia,'Times New Roman',serif;color:#102018;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;margin:0 auto;background:#fffdf8;border:1px solid #e6dfd0;">
      <tr>
        <td style="padding:20px 24px;background:#043f2e;color:#f7f1e4;">
          <div style="font-size:12px;letter-spacing:.14em;text-transform:uppercase;">LEVRON Global Investments</div>
          <h1 style="margin:8px 0 0;font-size:22px;font-weight:500;">New website enquiry</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:8px 12px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
            ${row('Visitor name', record.name)}
            ${row('Visitor email', record.email)}
            ${row('Phone number', record.phone)}
            ${row('Company', record.company || 'Not provided')}
            ${row('Enquiry / subject', record.subject)}
            ${row('Source / page', record.source)}
            ${row('Submitted', record.createdAt)}
            ${row('Message', record.message)}
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 24px;color:#6a6256;font-size:13px;">
          Reply directly to this email to contact the visitor. This message was sent from the LEVRON website enquiry form.
        </td>
      </tr>
    </table>
  </body>
</html>`
}

function emailText(record: EnquiryRecord): string {
  return [
    'New LEVRON website enquiry',
    '',
    `Visitor name: ${record.name}`,
    `Visitor email: ${record.email}`,
    `Phone number: ${record.phone}`,
    `Company: ${record.company || 'Not provided'}`,
    `Enquiry / subject: ${record.subject}`,
    `Source / page: ${record.source}`,
    `Submitted: ${record.createdAt}`,
    '',
    'Message:',
    record.message,
  ].join('\n')
}

async function sendEnquiryEmail(record: EnquiryRecord): Promise<void> {
  const apiKey = env('RESEND_API_KEY') || env('EMAIL_API_KEY')
  if (!apiKey) {
    throw new Error('Email service is not configured')
  }

  const from = env('EMAIL_FROM', 'LEVRON Website <connect@levronglobal.com>')
  const to = env('EMAIL_TO', 'connect@levronglobal.com')
  const resend = new Resend(apiKey)
  const result = await resend.emails.send({
    from,
    to: [to],
    replyTo: record.email,
    subject: `Website enquiry: ${record.subject} — ${record.name}`,
    html: emailHtml(record),
    text: emailText(record),
  })

  if (result.error) {
    throw new Error(result.error.message || 'Email delivery failed')
  }
}

export async function processEnquiry(input: EnquiryPayload, ip: string): Promise<EnquiryResult> {
  if (sanitizeText(input.website, 80)) {
    return { status: 200, body: { ok: true } }
  }

  if (!allowRequest(ip || 'unknown')) {
    return { status: 429, body: { ok: false, error: 'Please wait a few minutes before sending another enquiry.' } }
  }

  const firstName = sanitizeText(input.firstName, FIELD_LIMITS.firstName)
  const lastName = sanitizeText(input.lastName, FIELD_LIMITS.lastName)
  const email = sanitizeEmail(input.email)
  const phone = sanitizePhone(input.phone)
  const company = sanitizeText(input.company, FIELD_LIMITS.company)
  const interest = sanitizeText(input.interest, FIELD_LIMITS.interest)
  const message = sanitizeMultiline(input.message, FIELD_LIMITS.message)
  const source = sanitizeText(input.source, FIELD_LIMITS.source) || 'website'

  if (!firstName || !lastName) {
    return { status: 400, body: { ok: false, error: 'Please enter your name.' } }
  }
  if (!isValidEmail(email)) {
    return { status: 400, body: { ok: false, error: 'Please enter a valid email.' } }
  }
  if (!isValidPhone(phone)) {
    return { status: 400, body: { ok: false, error: 'Please enter a valid phone number.' } }
  }
  if (!interest) {
    return { status: 400, body: { ok: false, error: 'Please select an enquiry type.' } }
  }
  if (message.length < MESSAGE_MIN) {
    return { status: 400, body: { ok: false, error: 'Please enter a message of at least 10 characters.' } }
  }
  if (input.agree !== true) {
    return { status: 400, body: { ok: false, error: 'Please accept the enquiry terms.' } }
  }

  const record: EnquiryRecord = {
    id: crypto.randomUUID(),
    name: `${firstName} ${lastName}`,
    firstName,
    lastName,
    email,
    phone,
    company,
    subject: interest,
    message,
    source,
    status: 'stored',
    createdAt: new Date().toISOString(),
  }

  try {
    await persistEnquiry(record)
  } catch {
    return { status: 500, body: { ok: false, error: 'Unable to save your enquiry. Please try again.' } }
  }

  try {
    await sendEnquiryEmail(record)
    record.status = 'emailed'
    await persistEnquiry(record).catch(() => undefined)
    return { status: 200, body: { ok: true } }
  } catch {
    record.status = 'email_failed'
    await persistEnquiry(record).catch(() => undefined)
    return {
      status: 502,
      body: { ok: false, error: 'Your enquiry could not be emailed just now. Please try again or write to connect@levronglobal.com.' },
    }
  }
}

export function clientIp(headers: Record<string, string | string[] | undefined>): string {
  const forwarded = headers['x-forwarded-for']
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded
  const first = raw?.split(',')[0]?.trim()
  if (first) return first
  const realIp = headers['x-real-ip']
  return String(Array.isArray(realIp) ? realIp[0] : realIp || 'unknown')
}
