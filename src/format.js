import { useEffect, useState } from 'react'

// ---- Formatting ------------------------------------------------------------
const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export const formatINR = (n) => inr.format(Math.round(n))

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

export function numberToIndianWords(num) {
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
export const rupeesInWords = (n) => `${numberToIndianWords(n)} Rupees`
export const yearsInWords = (n) =>
  `${numberToIndianWords(n)} ${n === 1 ? 'Year' : 'Years'}`

// Clamp a number into [min, max]. Either bound may be omitted, in which case
// that side is unbounded. A non-numeric input falls back to min (or 0).
export function clamp(n, min, max) {
  if (Number.isNaN(n)) return min ?? 0
  if (min != null) n = Math.max(n, min)
  if (max != null) n = Math.min(n, max)
  return n
}

// Debounce a value so downstream UI only reacts once the user pauses.
export function useDebounced(value, delay = 500) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])
  return debounced
}
