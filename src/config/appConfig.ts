/**
 * Runtime feature flags and product toggles.
 * Defaults preserve current UX. Flip via env later without rewriting pages.
 */

function flag(raw: unknown, fallback: boolean): boolean {
  if (raw === undefined || raw === '') return fallback
  const v = String(raw).trim().toLowerCase()
  if (v === '0' || v === 'false' || v === 'off') return false
  if (v === '1' || v === 'true' || v === 'on') return true
  return fallback
}

export const appConfig = {
  /** Product surface — marketing site today; portal/app later. */
  productSurface: 'marketing' as const,

  features: {
    /** Scroll-linked FoF / R3F scene (heavy). */
    fofScene: flag(import.meta.env.VITE_FEATURE_FOF, true),
    /** Floating AI orb assistant. */
    aiAssistant: flag(import.meta.env.VITE_FEATURE_AI, true),
    /** Client portal preview (non-authenticated). */
    portalPreview: flag(import.meta.env.VITE_FEATURE_PORTAL, true),
    /** Returns / growth calculator. */
    calculator: flag(import.meta.env.VITE_FEATURE_CALCULATOR, true),
  },

  /**
   * Performance budgets (guidance for engineers — not enforced at runtime).
   * FoF + three vendor chunk should stay lazy; avoid sync-importing `@/animations/fof/*` from the hero path.
   */
  budgets: {
    initialJsKb: 350,
    fofChunkKb: 1200,
    lcpTargetMs: 2500,
  },
} as const

export type AppConfig = typeof appConfig
