/**
 * Auth seam for the future client portal.
 * No tokens are stored today — the portal UI is a non-authenticated preview.
 *
 * Recommended production shape (when backend exists):
 * - Authorization Code + PKCE (or secure cookie session) via IdP
 * - Short-lived access token in memory; refresh via HttpOnly Secure SameSite cookie
 * - Never put access tokens in localStorage for a financial product
 */

export type AuthUser = {
  id: string
  displayName: string
  email: string
}

export type AuthSession = {
  user: AuthUser
  /** In-memory only when using bearer tokens. Prefer cookie sessions. */
  accessToken?: string
  expiresAt?: number
}

export type AuthStatus = 'anonymous' | 'authenticated' | 'unavailable'

let memorySession: AuthSession | null = null

export function getAuthStatus(): AuthStatus {
  if (memorySession) return 'authenticated'
  return 'unavailable'
}

export function getSession(): AuthSession | null {
  return memorySession
}

/** Placeholder — wire to IdP / API later. Always fails until backend exists. */
export async function signIn(_credentials: {
  clientId: string
  password: string
}): Promise<{ ok: false; error: string }> {
  return { ok: false, error: 'Secure portal access is not available yet.' }
}

export async function signOut(): Promise<void> {
  memorySession = null
}
