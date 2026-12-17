type LogLevel = 'debug' | 'info' | 'warn' | 'error'

function emit(level: LogLevel, message: string, detail?: unknown) {
  if (import.meta.env.PROD && (level === 'debug' || level === 'info')) return
  const fn = level === 'error' ? console.error : level === 'warn' ? console.warn : console.info
  if (detail !== undefined) fn(`[levron:${level}]`, message, detail)
  else fn(`[levron:${level}]`, message)
}

/** Production-safe logger — debug/info silenced in prod builds. */
export const logger = {
  debug: (message: string, detail?: unknown) => emit('debug', message, detail),
  info: (message: string, detail?: unknown) => emit('info', message, detail),
  warn: (message: string, detail?: unknown) => emit('warn', message, detail),
  error: (message: string, detail?: unknown) => emit('error', message, detail),
}
