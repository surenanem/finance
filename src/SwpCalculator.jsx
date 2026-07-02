import { useMemo, useState } from 'react'
import { Donut, InputRow } from './components'
import { formatINR, rupeesInWords, yearsInWords } from './format'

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

export default function SwpCalculator() {
  const [totalInvestment, setTotalInvestment] = useState(500000)
  const [monthlyWithdrawal, setMonthlyWithdrawal] = useState(10000)
  const [annualReturn, setAnnualReturn] = useState(8)
  const [years, setYears] = useState(5)

  const result = useMemo(
    () =>
      computeSwp({ totalInvestment, monthlyWithdrawal, annualReturn, years }),
    [totalInvestment, monthlyWithdrawal, annualReturn, years],
  )

  return (
    <>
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
            inWords={yearsInWords}
          />
        </section>

        <section className="results">
          <div className="chart-wrap">
            <Donut
              invested={totalInvestment}
              returns={result.finalValue}
              label="Investment vs final value"
            />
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
    </>
  )
}
