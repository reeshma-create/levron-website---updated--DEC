import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { calculator } from '@/content'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import {
  MAX_ILLUSTRATIVE_AMOUNT,
  MIN_ILLUSTRATIVE_AMOUNT,
  clampIllustrativeAmount,
  compoundValue,
  ratesMatch,
  roundUsd,
} from '@/utils/illustrativeGrowth'

const ease = [0.22, 1, 0.36, 1] as const

function formatMoney(n: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n)
}

function LiveMoney({ value, reduced }: { value: number; reduced: boolean }) {
  const motionValue = useMotionValue(value)
  const spring = useSpring(motionValue, {
    stiffness: reduced ? 380 : 85,
    damping: reduced ? 40 : 18,
    mass: 0.65,
  })
  const display = useTransform(spring, (latest) => formatMoney(Math.round(latest)))
  const [text, setText] = useState(formatMoney(value))

  useEffect(() => {
    motionValue.set(value)
  }, [motionValue, value])

  useEffect(() => display.on('change', (v) => setText(v)), [display])

  return <strong aria-live="polite">{text}</strong>
}

type Props = {
  className?: string
  /** Optional id for focusing the amount field from section CTAs. */
  amountInputId?: string
  showExploreCta?: boolean
}

/**
 * Illustrative ROI module. Annual compounding: FV = amount × (1 + rate)^years.
 * No lead capture; values update immediately.
 */
export function RoiCalculatorPanel({
  className = '',
  amountInputId = 'roi-calc-amount',
  showExploreCta = true,
}: Props) {
  const reduced = useReducedMotion()
  const [amount, setAmount] = useState(50_000)
  const [years, setYears] = useState(7)
  const [rate, setRate] = useState<number>(calculator.defaultRate)
  const [highlighted, setHighlighted] = useState(false)
  const resultsRef = useRef<HTMLDivElement>(null)

  const projected = useMemo(
    () => roundUsd(compoundValue(amount, rate, years)),
    [amount, rate, years],
  )
  const gain = projected - amount
  const multiple = amount > 0 ? projected / amount : 0
  const bars = useMemo(() => {
    return Array.from({ length: years + 1 }, (_, year) =>
      roundUsd(compoundValue(amount, rate, year)),
    )
  }, [amount, rate, years])
  const maxBar = bars[bars.length - 1] || 1

  const onAmountInput = (raw: string) => {
    const digits = raw.replace(/[^\d]/g, '')
    if (!digits) {
      setAmount(MIN_ILLUSTRATIVE_AMOUNT)
      return
    }
    setAmount(clampIllustrativeAmount(Number(digits)))
  }

  const explore = () => {
    setHighlighted(true)
    resultsRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' })
    window.setTimeout(() => setHighlighted(false), 1600)
  }

  return (
    <div className={`roi-panel${className ? ` ${className}` : ''}`}>
      <header className="roi-panel__head">
        <div>
          <span className="roi-panel__eyebrow">{calculator.eyebrow}</span>
          <h3 className="roi-panel__title">{calculator.panelTitle}</h3>
        </div>
        <span className="roi-panel__badge">{calculator.panelBadge}</span>
      </header>

      <p className="roi-panel__lead">{calculator.step2Body}</p>

      <label className="roi-panel__field" htmlFor={amountInputId}>
        <span className="roi-panel__field-label">
          Investment amount
          <LiveMoney value={amount} reduced={reduced} />
        </span>
        <input
          id={amountInputId}
          className="roi-panel__amount-input"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={formatMoney(amount)}
          onChange={(e) => onAmountInput(e.target.value)}
        />
        <input
          className="roi-panel__slider"
          type="range"
          min={MIN_ILLUSTRATIVE_AMOUNT}
          max={MAX_ILLUSTRATIVE_AMOUNT}
          step={1000}
          value={amount}
          onChange={(e) => setAmount(clampIllustrativeAmount(Number(e.target.value)))}
          aria-label="Investment amount slider"
        />
        <p className="roi-panel__hint">Minimum investment $25,000.</p>
      </label>

      <label className="roi-panel__field">
        <span className="roi-panel__field-label">
          Investment period
          <strong>{years} years</strong>
        </span>
        <input
          className="roi-panel__slider"
          type="range"
          min={3}
          max={15}
          step={1}
          value={years}
          onChange={(e) => setYears(Number(e.target.value))}
          aria-label="Investment period in years"
        />
      </label>

      <div className="roi-panel__yield">
        <div className="roi-panel__yield-row">
          <span>{calculator.ratesLabel}</span>
          <strong>{(rate * 100).toFixed(0)}% p.a.</strong>
        </div>
        <input
          className="roi-panel__slider"
          type="range"
          min={0.07}
          max={0.15}
          step={0.01}
          value={rate}
          onChange={(e) => setRate(Number(e.target.value))}
          aria-label={calculator.ratesLabel}
        />
        <div className="roi-panel__presets" role="group" aria-label="Illustrative rate presets">
          {calculator.ratePresets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className={`roi-panel__preset${ratesMatch(rate, preset.value) ? ' is-active' : ''}`}
              onClick={() => setRate(preset.value)}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <p className="roi-panel__hint">{calculator.rateHint}</p>
      </div>

      <div
        ref={resultsRef}
        className={`roi-panel__results${highlighted ? ' is-highlighted' : ''}`}
      >
        <div className="roi-panel__result roi-panel__result--primary">
          <span>{calculator.resultLabel}</span>
          <LiveMoney value={projected} reduced={reduced} />
        </div>
        <div className="roi-panel__result">
          <span>{calculator.gainLabel}</span>
          <LiveMoney value={gain} reduced={reduced} />
        </div>
        <div className="roi-panel__result">
          <span>{calculator.multipleLabel}</span>
          <strong aria-live="polite">{multiple.toFixed(2)}×</strong>
        </div>
      </div>

      <div
        className="roi-panel__chart"
        aria-label={`Growth path from year 0 to year ${years}`}
      >
        <div className="roi-panel__chart-label">Growth path</div>
        <div className="roi-panel__bars">
          {bars.map((v, i) => (
            <div
              key={i}
              className="roi-panel__bar-col"
              tabIndex={0}
              aria-label={`Year ${i}: ${formatMoney(v)}`}
            >
              <motion.div
                className={`roi-panel__bar${i === bars.length - 1 ? ' is-final' : ''}`}
                initial={false}
                animate={{ height: `${Math.max(4, (v / maxBar) * 100)}%` }}
                transition={{
                  duration: reduced ? 0.15 : 0.55,
                  delay: reduced ? 0 : i * 0.02,
                  ease,
                }}
              >
                <span className="roi-panel__bar-tip">
                  <em>Year {i}</em>
                  {formatMoney(v)}
                </span>
              </motion.div>
              {(i === 0 || i === bars.length - 1 || i % 3 === 0) && (
                <em className="roi-panel__bar-label">Y{i}</em>
              )}
            </div>
          ))}
        </div>
      </div>

      {showExploreCta ? (
        <button type="button" className="roi-panel__cta" onClick={explore}>
          {calculator.cta}
        </button>
      ) : null}

      <p className="roi-panel__disclaimer">{calculator.disclaimer}</p>
      <p className="roi-panel__tag">{calculator.exampleTag}</p>
    </div>
  )
}
