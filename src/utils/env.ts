/**
 * Typed access to Vite public env. Only `VITE_*` keys are exposed to the client.
 * Secrets must never use the VITE_ prefix — keep those on the future backend.
 */

import { logger } from '@/utils/logger'

function trim(value: unknown): string {
  return String(value ?? '').trim()
}

/** Same-origin or absolute HTTPS asset host (no trailing slash). */
export function resolveAssetBase(raw: string = trim(import.meta.env.VITE_ASSET_BASE)): string {
  if (!raw) return ''
  const base = raw.replace(/\/+$/, '')
  if (base.startsWith('/')) return base
  try {
    const url = new URL(base)
    if (url.protocol !== 'https:' && !(import.meta.env.DEV && url.protocol === 'http:')) {
      logger.error('VITE_ASSET_BASE must be https (or http in local dev). Ignoring.')
      return ''
    }
    return `${url.origin}${url.pathname}`.replace(/\/+$/, '')
  } catch {
    logger.error('Invalid VITE_ASSET_BASE. Ignoring.')
    return ''
  }
}

/** REST origin when the API is hosted separately. Empty = same-origin `/api`. */
export function resolveApiBase(raw: string = trim(import.meta.env.VITE_API_BASE)): string {
  if (!raw) return ''
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:' && !(import.meta.env.DEV && url.protocol === 'http:')) {
      logger.error('VITE_API_BASE must be https (or http in local dev). Ignoring.')
      return ''
    }
    return `${url.origin}${url.pathname}`.replace(/\/+$/, '')
  } catch {
    logger.error('Invalid VITE_API_BASE. Ignoring.')
    return ''
  }
}

export const env = {
  mode: import.meta.env.MODE,
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
  assetBase: resolveAssetBase(),
  apiBase: resolveApiBase(),
} as const
