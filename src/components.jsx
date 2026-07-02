import { useState } from 'react'
import { useDebounced } from './format'

// ---- Reusable input row ----------------------------------------------------
export function InputRow({ label, value, onChange, step, suffix, inWords }) {
  // Only reveal the "in words" line after the user finishes typing/dragging.
  const settled = useDebounced(value)

  // While focused the text field shows its own free-text draft, so the user can
  // clear it or type intermediate values. When not focused it just mirrors the
  // current value.
  const [draft, setDraft] = useState('')
  const [focused, setFocused] = useState(false)
  const shown = focused ? draft : String(value)

  const handleText = (e) => {
    const raw = e.target.value
    setDraft(raw)
    const n = Number(raw)
    if (raw.trim() !== '' && Number.isFinite(n)) onChange(n)
  }
  const commit = () => {
    onChange(Number(draft))
    setFocused(false)
  }

  return (
    <div className="field">
      <div className="field-head">
        <label>{label}</label>
        <div className="field-value">
          <input
            type="number"
            value={shown}
            step={step}
            onFocus={() => {
              setDraft(String(value))
              setFocused(true)
            }}
            onChange={handleText}
            onBlur={commit}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          />
          {suffix && <span className="suffix">{suffix}</span>}
        </div>
      </div>
      {inWords && <div className="field-words">{inWords(settled)}</div>}
    </div>
  )
}

// ---- Donut chart -----------------------------------------------------------
// Renders two arcs: `invested` (accent) and `returns` (accent-2) as a share of
// the total.
export function Donut({ invested, returns, label = 'Breakdown' }) {
  const total = invested + returns
  const investedPct = total > 0 ? invested / total : 1
  const radius = 70
  const circumference = 2 * Math.PI * radius
  const investedLen = circumference * investedPct

  return (
    <svg className="donut" viewBox="0 0 180 180" role="img" aria-label={label}>
      <circle cx="90" cy="90" r={radius} className="donut-track" />
      <circle
        cx="90"
        cy="90"
        r={radius}
        className="donut-returns"
        strokeDasharray={`${circumference} ${circumference}`}
      />
      <circle
        cx="90"
        cy="90"
        r={radius}
        className="donut-invested"
        strokeDasharray={`${investedLen} ${circumference}`}
      />
    </svg>
  )
}
