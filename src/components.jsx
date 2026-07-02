import { useState } from 'react'
import { clamp, useDebounced } from './format'

// ---- Reusable input row ----------------------------------------------------
export function InputRow({ label, value, onChange, min, max, step, suffix, format, inWords }) {
  const pct = (clamp(value, min, max) - min) / (max - min) * 100
  // Only reveal the "in words" line after the user finishes typing/dragging.
  const settled = useDebounced(value)

  // While focused the text field shows its own free-text draft, so the user can
  // clear it, type intermediate values, or exceed the range mid-edit. When not
  // focused it just mirrors the (already-clamped) value. It's clamped back into
  // range only when editing finishes (blur / Enter).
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
    onChange(clamp(Number(draft), min, max))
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
            min={min}
            max={max}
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
      <input
        className="slider"
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ '--pct': `${pct}%` }}
      />
      {inWords && <div className="field-words">{inWords(settled)}</div>}
      {format && (
        <div className="field-hint">
          {format(min)} <span>—</span> {format(max)}
        </div>
      )}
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
