/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** CDN / static host for public/ assets. Empty = same-origin. HTTPS in production. */
  readonly VITE_ASSET_BASE?: string
  /** Optional API origin if frontend and API are split. Empty = same-origin `/api/contact`. */
  readonly VITE_API_BASE?: string
  /** Feature flags: "true"/"false" (defaults on when unset). */
  readonly VITE_FEATURE_FOF?: string
  readonly VITE_FEATURE_AI?: string
  readonly VITE_FEATURE_PORTAL?: string
  readonly VITE_FEATURE_CALCULATOR?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
