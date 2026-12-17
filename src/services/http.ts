import { env } from '@/utils/env'

export class ApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(message: string, status: number, body?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
  /** Bearer access token once auth exists. Never hardcode. */
  accessToken?: string
}

/**
 * Thin fetch wrapper for a future API. No-ops when `VITE_API_BASE` is unset.
 * Always send JSON; never put secrets in query strings.
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const base = env.apiBase
  if (!base) {
    throw new ApiError('API base is not configured', 0)
  }

  const url = `${base}${path.startsWith('/') ? path : `/${path}`}`
  const headers: Record<string, string> = {
    Accept: 'application/json',
  }
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  if (options.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`
  }

  const res = await fetch(url, {
    method: options.method ?? (options.body !== undefined ? 'POST' : 'GET'),
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
    credentials: 'omit',
    mode: 'cors',
    referrerPolicy: 'strict-origin-when-cross-origin',
  })

  const text = await res.text()
  let parsed: unknown = undefined
  if (text) {
    try {
      parsed = JSON.parse(text) as unknown
    } catch {
      parsed = text
    }
  }

  if (!res.ok) {
    throw new ApiError(`Request failed (${res.status})`, res.status, parsed)
  }

  return parsed as T
}

export function hasApiBase(): boolean {
  return Boolean(env.apiBase)
}
