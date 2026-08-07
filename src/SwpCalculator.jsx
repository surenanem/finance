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
// where r = annualReturn / 12. To keep purchasing power roughly constant, the
// withdrawal itself is stepped up once a year by the inflation rate. We
// simulate month by month so we can also report how much was actually
// withdrawn if the corpus runs out early.
function computeSwp({
  totalInvestment,
  monthlyWithdrawal,
  annualReturn,
  inflationRate,
  years,
}) {
  const months = Math.round(years * 12)
  const r = annualReturn / 100 / 12

  let balance = totalInvestment
  let totalWithdrawn = 0
  let withdrawal = monthlyWithdrawal
  let monthsCompleted = months
  const timeline = []

  for (let m = 1; m <= months; m++) {
    // Step up the withdrawal amount at the start of every year after the first.
    if (m > 1 && (m - 1) % 12 === 0) {
      withdrawal *= 1 + inflationRate / 100
    }

    balance = balance * (1 + r)

    // Withdraw the (inflation-adjusted) amount, but never more than what's left.
    const actualWithdrawal = Math.min(withdrawal, Math.max(balance, 0))
    balance -= actualWithdrawal
    totalWithdrawn += actualWithdrawal

    if (m % 12 === 0 || m === months) {
      timeline.push({
        year: Math.ceil(m / 12),
        balance: Math.max(balance, 0),
        withdrawnSoFar: totalWithdrawn,
        monthlyWithdrawal: withdrawal,
      })
    }

    if (balance <= 0) {
      balance = 0
      monthsCompleted = m
      break
    }
  }

  return {
    finalValue: Math.max(balance, 0),
    totalWithdrawn,
    timeline,
    depleted: balance <= 0 && monthsCompleted < months,
  }
}

export default function SwpCalculator() {
  const [totalInvestment, setTotalInvestment] = useState(10000000)
  const [monthlyWithdrawal, setMonthlyWithdrawal] = useState(100000)
  const [annualReturn, setAnnualReturn] = useState(13)
  const [inflationRate, setInflationRate] = useState(4)
  const [years, setYears] = useState(5)

  const result = useMemo(
    () =>
      computeSwp({
        totalInvestment,
        monthlyWithdrawal,
        annualReturn,
        inflationRate,
        years,
      }),
    [totalInvestment, monthlyWithdrawal, annualReturn, inflationRate, years],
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
            step={10000}
            suffix="₹"
            inWords={rupeesInWords}
          />
          <InputRow
            label="Withdrawal per month"
            value={monthlyWithdrawal}
            onChange={setMonthlyWithdrawal}
            step={500}
            suffix="₹"
            inWords={rupeesInWords}
          />
          <InputRow
            label="Expected return rate (p.a.)"
            value={annualReturn}
            onChange={setAnnualReturn}
            step={0.1}
            suffix="%"
            inWords={(n) => `${n} percent per annum`}
          />
          <InputRow
            label="Inflation rate (p.a.)"
            value={inflationRate}
            onChange={setInflationRate}
            step={0.1}
            suffix="%"
            inWords={(n) => `${n} percent per annum`}
          />
          <InputRow
            label="Time period"
            value={years}
            onChange={setYears}
            step={1}
            suffix="Yr"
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
                  <th>Monthly withdrawal</th>
                  <th>Withdrawn so far</th>
                  <th>Balance</th>
                </tr>
              </thead>
              <tbody>
                {result.timeline.map((row) => (
                  <tr key={row.year}>
                    <td>{row.year}</td>
                    <td>{formatINR(row.monthlyWithdrawal)}</td>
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
