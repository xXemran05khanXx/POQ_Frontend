import '../styles/Nav.css'
import { pages } from '../routes.js'

export default function Nav({ current }) {
  return (
    <nav className="nav">
      <a className="nav-brand" href={pages[0].hash}>POQ</a>
      <div className="nav-links">
        {pages.map((page) => (
          <a key={page.hash} href={page.hash} aria-current={page === current ? 'page' : undefined}>
            {page.name}
          </a>
        ))}
      </div>
    </nav>
  )
}
