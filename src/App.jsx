import { useEffect, useState } from 'react'
import './App.css'
import SwpCalculator from './SwpCalculator'
import SipCalculator from './SipCalculator'

const TABS = [
  { id: 'swp', label: 'SWP', Component: SwpCalculator },
  { id: 'sip', label: 'SIP', Component: SipCalculator },
]

// Read the active tab id from the URL hash (e.g. #sip), defaulting to swp.
function tabFromHash() {
  const id = window.location.hash.replace('#', '')
  return TABS.some((t) => t.id === id) ? id : 'swp'
}

function App() {
  const [active, setActive] = useState(tabFromHash)

  // Keep state in sync with back/forward navigation and manual hash edits.
  useEffect(() => {
    const onHashChange = () => setActive(tabFromHash())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const ActiveCalculator =
    TABS.find((t) => t.id === active)?.Component ?? SwpCalculator

  return (
    <div className="page">
      <nav className="menu" aria-label="Calculators">
        {TABS.map((tab) => (
          <a
            key={tab.id}
            href={`#${tab.id}`}
            className={`menu-item${active === tab.id ? ' active' : ''}`}
            aria-current={active === tab.id ? 'page' : undefined}
          >
            {tab.label}
          </a>
        ))}
      </nav>

      <ActiveCalculator />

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
