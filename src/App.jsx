import { useSyncExternalStore } from 'react'
import Nav from './components/Nav.jsx'
import { pages } from './routes.js'

function subscribe(onChange) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export default function App() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  // Unknown or empty hash falls back to the first page.
  const current = pages.find((page) => page.hash === hash.split('/')[0]) ?? pages[0]

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', textAlign: 'center' }}>
      <Nav current={current} />
      <main style={{ marginTop: '2rem' }}>
        <current.Page />
      </main>
    </div>
  )
}
