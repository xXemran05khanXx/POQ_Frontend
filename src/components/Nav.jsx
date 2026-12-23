import { useState } from 'react'
import '../styles/Nav.css'
import { pages } from '../routes.js'

export default function Nav({ current }) {
  const [open, setOpen] = useState(false)
  // On narrow screens the sidebar covers the content, so picking a page closes it.
  const closeIfNarrow = () => window.matchMedia('(max-width: 40rem)').matches && setOpen(false)

  return (
    <>
      <header className="topbar">
        <button type="button" className="menu-button" aria-label="Menu" aria-expanded={open} aria-controls="sidebar" onClick={() => setOpen(!open)}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
        <a className="nav-brand" href={pages[0].hash} onClick={closeIfNarrow}>POQ</a>
      </header>

      <nav id="sidebar" className={open ? 'sidebar open' : 'sidebar'}>
        {pages.map((page) => (
          <a key={page.hash} href={page.hash} aria-current={page === current ? 'page' : undefined} onClick={closeIfNarrow}>
            {page.name}
          </a>
        ))}
      </nav>
    </>
  )
}
