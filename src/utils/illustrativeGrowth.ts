/** Minimum principal the illustrative calculator will accept. */
export const MIN_ILLUSTRATIVE_AMOUNT = 25_000
export const MAX_ILLUSTRATIVE_AMOUNT = 5_000_000

/**
 * Annual compound growth: future value = principal × (1 + r)^years.
 * Same convention as standard compound interest with one compounding period per year.
 */
export function compoundValue(principal: number, annualRate: number, years: number): number {
  if (!Number.isFinite(principal) || principal <= 0) return 0
  if (!Number.isFinite(annualRate) || annualRate < 0) return principal
  if (!Number.isFinite(years) || years <= 0) return principal
  return principal * (1 + annualRate) ** years
}

export function roundUsd(value: number): number {
  return Math.round(value)
}

export function clampIllustrativeAmount(n: number): number {
  if (!Number.isFinite(n)) return MIN_ILLUSTRATIVE_AMOUNT
  const rounded = Math.round(n / 1000) * 1000
  return Math.min(MAX_ILLUSTRATIVE_AMOUNT, Math.max(MIN_ILLUSTRATIVE_AMOUNT, rounded))
}

export function ratesMatch(a: number, b: number): boolean {
  return Math.abs(a - b) < 0.0005
}
