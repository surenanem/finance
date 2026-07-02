import { useEffect, useMemo, useState } from 'react'
import './App.css'

// ---- SWP maths -------------------------------------------------------------
//
// A Systematic Withdrawal Plan (SWP) starts from a lump-sum investment and
// withdraws a fixed amount at the end of every month while the remaining
// balance keeps earning the expected rate of return (compounded monthly).
//
//   balanceₙ = balanceₙ₋₁ × (1 + r) − withdrawal
//
// where r = annualReturn / 12. We simulate month by month so we can also
// report how much was actually withdrawn if the corpus runs out early.
function computeSwp({ totalInvestment, monthlyWithdrawal, annualReturn, years }) {
  const months = Math.round(years * 12)
  const r = annualReturn / 100 / 12

  let balance = totalInvestment
  let totalWithdrawn = 0
  const timeline = []

  for (let m = 1; m <= months; m++) {
    balance = balance * (1 + r)

    // Withdraw the fixed amount, but never more than what's left.
    const withdrawal = Math.min(monthlyWithdrawal, Math.max(balance, 0))
    balance -= withdrawal
    totalWithdrawn += withdrawal

    if (m % 12 === 0 || m === months) {
      timeline.push({
        year: Math.ceil(m / 12),
        balance: Math.max(balance, 0),
        withdrawnSoFar: totalWithdrawn,
      })
    }

    if (balance <= 0) {
      balance = 0
      break
    }
  }

  return {
    finalValue: Math.max(balance, 0),
    totalWithdrawn,
    timeline,
    depleted: balance <= 0 && totalWithdrawn < monthlyWithdrawal * months,
  }
}

// ---- Formatting ------------------------------------------------------------
const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const formatINR = (n) => inr.format(Math.round(n))

// Convert a number to words using the Indian numbering system
// (thousand / lakh / crore).
const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
]
const TENS = [
  '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty',
  'Ninety',
]

function twoDigitsToWords(n) {
  if (n < 20) return ONES[n]
  const t = Math.floor(n / 10)
  const o = n % 10
  return TENS[t] + (o ? ' ' + ONES[o] : '')
}

function numberToIndianWords(num) {
  num = Math.round(num)
  if (num === 0) return 'Zero'

  const crore = Math.floor(num / 10000000)
  num %= 10000000
  const lakh = Math.floor(num / 100000)
  num %= 100000
  const thousand = Math.floor(num / 1000)
  num %= 1000
  const hundred = Math.floor(num / 100)
  const rest = num % 100

  const parts = []
  if (crore) parts.push(`${numberToIndianWords(crore)} Crore`)
  if (lakh) parts.push(`${twoDigitsToWords(lakh)} Lakh`)
  if (thousand) parts.push(`${twoDigitsToWords(thousand)} Thousand`)
  if (hundred) parts.push(`${ONES[hundred]} Hundred`)
  if (rest) parts.push(twoDigitsToWords(rest))
  return parts.join(' ')
}

// Words shown for each field once editing settles.
const rupeesInWords = (n) => `${numberToIndianWords(n)} Rupees`

// Debounce a value so downstream UI only reacts once the user pauses.
function useDebounced(value, delay = 500) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])
  return debounced
}

// ---- Reusable input row ----------------------------------------------------
function InputRow({ label, value, onChange, min, max, step, suffix, format, inWords }) {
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

function clamp(n, min, max) {
  if (Number.isNaN(n)) return min
  return Math.min(Math.max(n, min), max)
}

// ---- Donut chart -----------------------------------------------------------
function Donut({ invested, returns }) {
  const total = invested + returns
  const investedPct = total > 0 ? invested / total : 1
  const radius = 70
  const circumference = 2 * Math.PI * radius
  const investedLen = circumference * investedPct

  return (
    <svg className="donut" viewBox="0 0 180 180" role="img" aria-label="Corpus split">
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

// ---- App -------------------------------------------------------------------
function App() {
  const [totalInvestment, setTotalInvestment] = useState(500000)
  const [monthlyWithdrawal, setMonthlyWithdrawal] = useState(10000)
  const [annualReturn, setAnnualReturn] = useState(8)
  const [years, setYears] = useState(5)

  const result = useMemo(
    () =>
      computeSwp({
        totalInvestment,
        monthlyWithdrawal,
        annualReturn,
        years,
      }),
    [totalInvestment, monthlyWithdrawal, annualReturn, years],
  )

  return (
    <div className="page">
      <header className="masthead">
        <h1>SWP Calculator</h1>
        <p>
          Estimate how a lump-sum investment lasts while you withdraw a fixed
          amount every month.
        </p>
      </header>

      <main className="card">
        <section className="inputs">
          <InputRow
            label="Total investment"
            value={totalInvestment}
            onChange={setTotalInvestment}
            min={10000}
            max={90000000}
            step={10000}
            suffix="₹"
            format={formatINR}
            inWords={rupeesInWords}
          />
          <InputRow
            label="Withdrawal per month"
            value={monthlyWithdrawal}
            onChange={setMonthlyWithdrawal}
            min={500}
            max={200000}
            step={500}
            suffix="₹"
            format={formatINR}
            inWords={rupeesInWords}
          />
          <InputRow
            label="Expected return rate (p.a.)"
            value={annualReturn}
            onChange={setAnnualReturn}
            min={1}
            max={30}
            step={0.1}
            suffix="%"
            format={(n) => `${n}%`}
            inWords={(n) => `${n} percent per annum`}
          />
          <InputRow
            label="Time period"
            value={years}
            onChange={setYears}
            min={1}
            max={40}
            step={1}
            suffix="Yr"
            format={(n) => `${n} Yr`}
            inWords={(n) => `${numberToIndianWords(n)} ${n === 1 ? 'Year' : 'Years'}`}
          />
        </section>

        <section className="results">
          <div className="chart-wrap">
            <Donut invested={totalInvestment} returns={result.finalValue} />
            <div className="legend">
              <span>
                <i className="dot invested" /> Total invested
              </span>
              <span>
                <i className="dot returns" /> Final value
              </span>
            </div>
          </div>

          <dl className="stats">
            <div>
              <dt>Total investment</dt>
              <dd>{formatINR(totalInvestment)}</dd>
            </div>
            <div>
              <dt>Total withdrawal</dt>
              <dd>{formatINR(result.totalWithdrawn)}</dd>
            </div>
            <div className="highlight">
              <dt>Final value</dt>
              <dd>{formatINR(result.finalValue)}</dd>
            </div>
          </dl>

          {result.depleted && (
            <p className="warning">
              ⚠ Your corpus runs out before the end of the period at this
              withdrawal rate.
            </p>
          )}
        </section>
      </main>

      {result.timeline.length > 0 && (
        <section className="breakdown">
          <h2>Year-by-year breakdown</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Year</th>
                  <th>Withdrawn so far</th>
                  <th>Balance</th>
                </tr>
              </thead>
              <tbody>
                {result.timeline.map((row) => (
                  <tr key={row.year}>
                    <td>{row.year}</td>
                    <td>{formatINR(row.withdrawnSoFar)}</td>
                    <td>{formatINR(row.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <footer className="foot">
        <p>
          For illustration only. Returns are assumed constant and compounded
          monthly; actual market returns vary.
        </p>
      </footer>
    </div>
  )
}

export default App
