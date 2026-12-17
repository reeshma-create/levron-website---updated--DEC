/**
 * CDN-ready static assets.
 *
 * Canonical path suffixes match `public/` (`/brand/...`, `/fof/...`, `/images/...`, `/videos/...`).
 * Leave `VITE_ASSET_BASE` empty for same-origin (local Vite `public/` or co-hosted build).
 * Set it to a host that mirrors those folders (no trailing slash), e.g. `https://cdn.example.com`.
 *
 * Prefer `assetUrl('/images/…')` over string concatenation so production can flip hosts in one place.
 */

import { env } from '@/utils/env'

/** Resolved base with no trailing slash. Empty = same origin. */
export const ASSET_BASE = env.assetBase

function isSafeAssetPath(path: string): boolean {
  if (!path.startsWith('/') || path.startsWith('//')) return false
  if (path.includes('://') || path.includes('\\') || path.includes('\0')) return false
  return true
}

/** Absolute or same-origin URL for a public asset path. */
export function assetUrl(path: string): string {
  if (!path) return path
  const normalized = (path.startsWith('/') ? path : `/${path}`).replace(/\/{2,}/g, '/')
  if (!isSafeAssetPath(normalized)) {
    console.error('[assets] Rejected unsafe asset path')
    return '/'
  }
  return ASSET_BASE ? `${ASSET_BASE}${normalized}` : normalized
}

/**
 * CSS `url(...)` backgrounds cannot read Vite env directly.
 * Call once at boot so stylesheet vars resolve against ASSET_BASE.
 */
export function applyAssetCssVars(root: HTMLElement = document.documentElement): void {
  root.style.setProperty(
    '--asset-logo-clarity',
    `url("${assetUrl('/brand/levron-logo-clarity.png')}")`,
  )
}
