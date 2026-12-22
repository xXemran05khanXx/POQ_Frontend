import '../styles/FilterBar.css'

// Search is not wired to the list yet.
export default function FilterBar() {
  return (
    <div className="filter-bar">
      <input type="search" placeholder="Search" aria-label="Search orders" />
    </div>
  )
}
