import { useMemo, useState } from 'react'
import { Donut, InputRow } from './components'
import { formatINR, rupeesInWords, yearsInWords } from './format'

// ---- SIP maths -------------------------------------------------------------
//
// A Systematic Investment Plan (SIP) invests a fixed amount at the start of
// every month; the running balance compounds monthly at the expected rate:
//
//   balanceₙ = (balanceₙ₋₁ + P) × (1 + i)        where i = annualReturn / 12
//
// which is the standard SIP future-value formula
//   FV = P × [((1 + i)ⁿ − 1) / i] × (1 + i)
// evaluated month by month so we can also emit a yearly timeline.
function computeSip({ monthlyInvestment, annualReturn, years }) {
  const months = Math.round(years * 12)
  const i = annualReturn / 100 / 12

  let balance = 0
  const timeline = []

  for (let m = 1; m <= months; m++) {
    balance = (balance + monthlyInvestment) * (1 + i)

    if (m % 12 === 0 || m === months) {
      const investedSoFar = monthlyInvestment * m
      timeline.push({
        year: Math.ceil(m / 12),
        investedSoFar,
        balance,
        returns: balance - investedSoFar,
      })
    }
  }

  const invested = monthlyInvestment * months
  return {
    invested,
    totalValue: balance,
    estimatedReturns: balance - invested,
    timeline,
  }
}

export default function SipCalculator() {
  const [monthlyInvestment, setMonthlyInvestment] = useState(10000)
  const [annualReturn, setAnnualReturn] = useState(12)
  const [years, setYears] = useState(10)

  const result = useMemo(
    () => computeSip({ monthlyInvestment, annualReturn, years }),
    [monthlyInvestment, annualReturn, years],
  )

  return (
    <>
      <header className="masthead">
        <h1>SIP Calculator</h1>
        <p>
          Estimate the future value of a fixed amount invested every month over
          time.
        </p>
      </header>

      <main className="card">
        <section className="inputs">
          <InputRow
            label="Monthly investment"
            value={monthlyInvestment}
            onChange={setMonthlyInvestment}
            min={500}
            max={1000000}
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
              invested={result.invested}
              returns={result.estimatedReturns}
              label="Invested vs estimated returns"
            />
            <div className="legend">
              <span>
                <i className="dot invested" /> Invested amount
              </span>
              <span>
                <i className="dot returns" /> Est. returns
              </span>
            </div>
          </div>

          <dl className="stats">
            <div>
              <dt>Invested amount</dt>
              <dd>{formatINR(result.invested)}</dd>
            </div>
            <div>
              <dt>Est. returns</dt>
              <dd>{formatINR(result.estimatedReturns)}</dd>
            </div>
            <div className="highlight">
              <dt>Total value</dt>
              <dd>{formatINR(result.totalValue)}</dd>
            </div>
          </dl>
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
                  <th>Invested</th>
                  <th>Est. returns</th>
                  <th>Total value</th>
                </tr>
              </thead>
              <tbody>
                {result.timeline.map((row) => (
                  <tr key={row.year}>
                    <td>{row.year}</td>
                    <td>{formatINR(row.investedSoFar)}</td>
                    <td>{formatINR(row.returns)}</td>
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
