import { hasApiBase, apiRequest } from '@/services/http'
import { normalizeLead, type LeadInput, type LeadNormalized } from '@/utils/validate'

export type LeadCaptureResult =
  | { ok: true; lead: LeadNormalized; channel: 'api' | 'local' }
  | { ok: false; error: string }

/**
 * Calculator / marketing lead seam.
 * Today: validates client-side only (no persistence — PII stays in memory).
 * Later: POST `/leads` when `VITE_API_BASE` is set (consent + retention on server).
 */
export async function captureCalculatorLead(input: LeadInput): Promise<LeadCaptureResult> {
  const normalized = normalizeLead(input)
  if ('error' in normalized) {
    return { ok: false, error: normalized.error }
  }

  if (hasApiBase()) {
    try {
      await apiRequest('/leads', {
        method: 'POST',
        body: {
          name: normalized.name,
          email: normalized.email,
          mobile: normalized.mobile,
          source: 'growth-calculator',
        },
      })
      return { ok: true, lead: normalized, channel: 'api' }
    } catch {
      return { ok: false, error: 'Unable to continue right now. Please try again.' }
    }
  }

  return { ok: true, lead: normalized, channel: 'local' }
}
