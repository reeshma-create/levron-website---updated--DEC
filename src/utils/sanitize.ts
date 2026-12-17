/** Client-side string hygiene for forms and assistant input. Not a substitute for server validation. */

function isStrippedControl(code: number): boolean {
  // C0 controls except TAB (9), LF (10), CR (13); plus DEL.
  if (code === 9 || code === 10 || code === 13) return false
  return (code >= 0 && code <= 31) || code === 127
}

export function stripControlChars(value: string): string {
  let out = ''
  for (const ch of value) {
    const code = ch.codePointAt(0) ?? 0
    if (!isStrippedControl(code)) out += ch
  }
  return out
}

export function collapseWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

export function sanitizeText(value: string, maxLength: number): string {
  return collapseWhitespace(stripControlChars(value)).slice(0, maxLength)
}

export function sanitizeMultiline(value: string, maxLength: number): string {
  return stripControlChars(value).replace(/\r\n/g, '\n').trim().slice(0, maxLength)
}

export function sanitizeEmail(value: string, maxLength = 254): string {
  return stripControlChars(value).trim().toLowerCase().slice(0, maxLength)
}

export function sanitizePhone(value: string, maxLength = 32): string {
  return stripControlChars(value)
    .replace(/[^\d+\-\s().]/g, '')
    .trim()
    .slice(0, maxLength)
}
