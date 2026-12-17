/**
 * Preview theme: emerald, white and tangerine.
 *
 * Remaps the site's colours while building, so no stylesheet is edited.
 * Golds become tangerine, creams become white and greens become emerald.
 * Turn it off with TANGERINE_THEME in vite.config.ts.
 */
import type { Plugin as PostcssPlugin } from 'postcss'
import type { Plugin } from 'vite'

type Rgb = [number, number, number]

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n))

function toHsl([r, g, b]: Rgb): Rgb {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  if (d === 0) return [0, 0, l]
  const s = d / (1 - Math.abs(2 * l - 1))
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h * 60, s, l]
}

function fromHsl([h, s, l]: Rgb): Rgb {
  const a = s * Math.min(l, 1 - l)
  const channel = (n: number) => {
    const k = (n + h / 30) % 12
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }
  return [channel(0), channel(8), channel(4)]
}

const isGold = ([h, s, l]: Rgb) => h >= 20 && h <= 58 && s >= 0.25 && l >= 0.22 && l <= 0.84

/** Returns null for colours the theme leaves alone. Channels are 0 to 1. */
function remap(rgb: Rgb): Rgb | null {
  const hsl = toHsl(rgb)
  const [h, s, l] = hsl
  if (isGold(hsl)) return fromHsl([24 + (h - 40) * 0.15, Math.max(s, 0.94), clamp(l * 0.95, 0.3, 0.7)])
  // Creams and pale tints become white.
  if (l > 0.82 && s > 0 && h >= 20 && h <= 190) return fromHsl([h, s * 0.2, l + (1 - l) * 0.75])
  if (h >= 75 && h <= 185 && s >= 0.08) {
    return fromHsl([158, s >= 0.2 ? clamp(s * 1.2, 0.65) : s, l < 0.3 ? l * 1.2 + 0.012 : l])
  }
  return null
}

const byte = (n: number) => Math.round(clamp(n) * 255)
const hex = (n: number) => byte(n).toString(16).padStart(2, '0')

function themeHex(match: string, digits: string) {
  if (![3, 4, 6, 8].includes(digits.length)) return match
  const full = digits.length < 6 ? [...digits].map((c) => c + c).join('') : digits
  const next = remap([0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255) as Rgb)
  return next ? `#${next.map(hex).join('')}${full.slice(6)}` : match
}

function themeRgb(match: string, fn: string, r: string, g: string, b: string) {
  const next = remap([Number(r) / 255, Number(g) / 255, Number(b) / 255])
  return next ? `${fn}(${next.map(byte).join(', ')}` : match
}

const RGB = /\b(rgba?)\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})(?=\s*[,)/])/g

const themeCssValue = (value: string) =>
  value.replace(/#([0-9a-fA-F]{3,8})\b/g, themeHex).replace(RGB, themeRgb)

export const themeCss: PostcssPlugin = {
  postcssPlugin: 'tangerine-theme',
  Declaration(decl, { result }) {
    // Visit each declaration once, so a remapped colour is not remapped again.
    const seen = ((result as { themed?: WeakSet<object> }).themed ??= new WeakSet())
    if (seen.has(decl)) return
    seen.add(decl)
    // Leave url(...) contents alone.
    if (!decl.value.includes('url(')) decl.value = themeCssValue(decl.value)
  },
}

/** Colours written in components and 3D scenes. */
export function themeSource(): Plugin {
  return {
    name: 'tangerine-theme',
    enforce: 'pre',
    transform(code, id) {
      if (!/\/src\/.*\.tsx?$/.test(id)) return null
      // Tangerine light on emerald shapes turns them brown, so the background
      // scene is lit with white instead.
      const source = id.includes('FofScrollScene')
        ? code.replace(/#(e0c48a|d4b06a)\b/g, '#ffffff')
        : code
      return {
        code: source
          // Six-digit only: shorter forms can be page anchors such as #add.
          .replace(/#([0-9a-fA-F]{6})\b/g, themeHex)
          .replace(RGB, themeRgb)
          // Gold written directly into shaders.
          .replace(/vec3\((\d*\.\d+), (\d*\.\d+), (\d*\.\d+)\)/g, (match, r, g, b) => {
            const rgb = [Number(r), Number(g), Number(b)] as Rgb
            const next = isGold(toHsl(rgb)) ? remap(rgb) : null
            return next ? `vec3(${next.map((n) => n.toFixed(3)).join(', ')})` : match
          }),
        map: null,
      }
    },
  }
}
