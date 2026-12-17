import { env } from '@/utils/env'
import { apiEndpoints } from '@/config/apiEndpoints'
import { normalizeContact, type ContactInput } from '@/utils/validate'

export type ContactSubmitResult =
  | { ok: true; channel: 'api' }
  | { ok: false; error: string }

export type ContactSubmitOptions = {
  source?: string
}

function normalizeSource(source?: string): string {
  const value = source?.trim().slice(0, 120)
  return value || 'website'
}

function enquiryUrl(): string {
  const path = apiEndpoints.contact.submit
  if (env.apiBase) {
    return `${env.apiBase}${path.startsWith('/') ? path : `/${path}`}`
  }
  return path.startsWith('/') ? path : `/${path}`
}

/**
 * Submits a validated enquiry to the server-side /api/contact handler.
 * Success is returned only after the backend confirms email processing.
 */
export async function submitContact(
  input: ContactInput,
  options: ContactSubmitOptions = {},
): Promise<ContactSubmitResult> {
  const normalized = normalizeContact(input)
  if ('error' in normalized) {
    return { ok: false, error: normalized.error }
  }

  try {
    const response = await fetch(enquiryUrl(), {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      credentials: 'omit',
      body: JSON.stringify({
        firstName: normalized.firstName,
        lastName: normalized.lastName,
        email: normalized.email,
        phone: normalized.phone,
        company: normalized.company || undefined,
        interest: normalized.interest,
        message: normalized.message,
        agree: normalized.agree,
        website: input.website ?? '',
        source: normalizeSource(options.source),
      }),
    })

    const payload = (await response.json().catch(() => null)) as
      | { ok?: boolean; error?: string }
      | null

    if (!response.ok || !payload?.ok) {
      return {
        ok: false,
        error:
          payload?.error ||
          'Unable to send your enquiry right now. Please email connect@levronglobal.com.',
      }
    }

    return { ok: true, channel: 'api' }
  } catch {
    return {
      ok: false,
      error: 'Unable to send your enquiry right now. Please email connect@levronglobal.com.',
    }
  }
}
