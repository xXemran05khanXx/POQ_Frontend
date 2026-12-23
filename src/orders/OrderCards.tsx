import { useState } from 'react'
import {
  ORDER_COLUMNS, ageTone, cityState, formatAge, isMalformed, parsedAt, reference, sortOrders, toCsv,
  type ColumnId, type Order, type Sort,
} from './orderColumns.ts'
import OrderDialog from './OrderDialog.tsx'
import Icon, { type IconName } from './Icon.tsx'
import '../styles/OrderCard.css'
import './OrderCards.css'

interface Props {
  rows: Order[]
  sort: Sort | null
  onSortChange: (sort: Sort | null) => void
  /** Ticket opened from the URL. */
  openTicket?: string
  now?: number
}

const FIELDS: [ColumnId, IconName, string][] = [
  ['lines', 'list', 'PO'],
  ['units', 'box', 'Units'],
  ['exit_factory', 'calendar', 'Exit factory'],
]
const column = (id: ColumnId) => ORDER_COLUMNS.find((c) => c.id === id)!

const SORTS: [string, string][] = [
  ['', 'Default order'],
  ['order_value:desc', 'Value: high to low'],
  ['order_value:asc', 'Value: low to high'],
  ['exit_factory:asc', 'Exit factory: soonest'],
  ['exit_factory:desc', 'Exit factory: latest'],
  ['age:asc', 'Age: newest'],
  ['age:desc', 'Age: oldest'],
  ['ticket:asc', 'Ticket: A to Z'],
]

const localDay = (time: number) => new Date(time).toLocaleDateString('en-CA') // YYYY-MM-DD

function download(csv: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
  link.download = 'open-orders.csv'
  link.click()
  URL.revokeObjectURL(link.href)
}

export default function OrderCards({ rows, sort, onSortChange, openTicket, now = Date.now() }: Props) {
  const [search, setSearch] = useState('')
  const [type, setType] = useState<'All' | 'MTO' | 'MTS'>('All')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [selected, setSelected] = useState<Order | undefined>(() => rows.find((o) => o.ticket_id === openTicket))

  const query = search.trim().toLowerCase()
  const shown = sortOrders(rows.filter((o) => {
    if (type !== 'All' && o.order_type !== type) return false
    const time = parsedAt(o)
    if ((from || to) && time == null) return false
    if (from && localDay(time!) < from) return false
    if (to && localDay(time!) > to) return false
    return !query || [o.customer_name, o.ticket_id, reference(o)].some((v) => v?.toLowerCase().includes(query))
  }), sort)

  return (
    <div className="orders">
      <div className="tabs" role="group" aria-label="Order type">
        {(['All', 'MTO', 'MTS'] as const).map((value) => (
          <button key={value} type="button" aria-pressed={type === value} onClick={() => setType(value)}>{value}</button>
        ))}
      </div>

      <div className="toolbar">
        <input type="search" placeholder="Search order…" aria-label="Search by customer, ticket or reference" value={search} onChange={(e) => setSearch(e.target.value)} />
        <label>From <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label>To <input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
        <span className="spacer" />
        <select aria-label="Sort by" value={sort ? `${sort.id}:${sort.dir}` : ''}
          onChange={(e) => {
            const [id, dir] = e.target.value.split(':')
            onSortChange(id ? { id: id as ColumnId, dir: dir as Sort['dir'] } : null)
          }}>
          {SORTS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <button type="button" disabled={!shown.length} onClick={() => download(toCsv(shown, ORDER_COLUMNS, now))}>Export</button>
      </div>

      {!shown.length && <p>No orders match.</p>}
      <div className="order-grid">
        {shown.map((o) => {
          const problem = isMalformed(o)
          const place = o.order_type === 'MTS'
            ? (o.email_srn == null ? null : `email_srn ${o.email_srn}`)
            : cityState(o.customer_address)
          const bulk = o.order_type === 'MTS'
          return (
            <article key={o._id} className={`order-card order-card-${o.order_type.toLowerCase()}`}>
              <header className="card-head">
                <span className="avatar"><Icon name={bulk ? 'stock' : 'user'} /></span>
                <div className="card-title">
                  <h2>{o.customer_name || 'Bulk stock'}</h2>
                  <p className="card-line">
                    <Icon name={bulk ? 'mail' : 'pin'} />
                    {place ?? 'Location not available'}
                  </p>
                </div>
                <span className={`order-type order-type-${o.order_type.toLowerCase()}`}>{o.order_type}</span>
              </header>

              {problem && <p className="card-warning">{problem}</p>}

              <div className="card-value">
                <span className={`badge age-${ageTone(parsedAt(o), now)}`} title="Time since the order was parsed">
                  <Icon name="clock" />{formatAge(parsedAt(o), now)}
                </span>
                <div>
                  <span>Order value</span>
                  <strong>{column('order_value').formatter(o, now)}</strong>
                </div>
              </div>

              <dl className="card-stats">
                {FIELDS.map(([id, icon, label]) => (
                  <div key={id}>
                    <dt><Icon name={icon} /><span>{label}</span></dt>
                    <dd className={column(id).formatter(o, now) === 'null' ? 'is-null' : undefined}>{column(id).formatter(o, now)}</dd>
                  </div>
                ))}
              </dl>

              <footer className="card-foot">
                <span className="card-ticket">{o.ticket_id}</span>
                <button type="button" className="card-action" aria-label={`Details for ${o.ticket_id}`} onClick={() => setSelected(o)}>
                  <Icon name="eye" />Details
                </button>
              </footer>
            </article>
          )
        })}
      </div>

      {selected && <OrderDialog key={selected._id} order={selected} onClose={() => setSelected(undefined)} />}
    </div>
  )
}
