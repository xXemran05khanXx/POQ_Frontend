import { Fragment, useState, type ReactNode, type ToggleEvent } from 'react'
import {
  ORDER_COLUMNS, DEFAULT_VISIBLE, STATUSES, ageTone, cityState, formatDay, exitFactory, isMalformed, nextSort, parsedAt,
  reference, sortOrders, statusLabel, toCsv, truncate, type Column, type ColumnId, type Order, type Sort,
} from './orderColumns.ts'
import OrderDetail from './OrderDetail.tsx'
import { Missing, orDash } from './Missing.tsx'
import './OrdersTable.css'

interface Props {
  rows: Order[]
  sort: Sort | null
  visible: ColumnId[]
  onSortChange: (sort: Sort | null) => void
  onVisibleChange: (visible: ColumnId[]) => void
  /** Ticket opened from the URL. */
  openTicket?: string
  now?: number
}

/** Popovers render above the scroll container, so they need placing under their button. */
function placeMenu(event: ToggleEvent<HTMLDivElement>) {
  if (event.newState !== 'open') return
  const menu = event.currentTarget
  const button = document.querySelector(`[popovertarget="${menu.id}"]`)!.getBoundingClientRect()
  menu.style.top = `${Math.max(8, Math.min(button.bottom + 4, window.innerHeight - menu.offsetHeight - 8))}px`
  menu.style.left = `${Math.max(8, button.right - menu.offsetWidth)}px`
}

const localDay = (time: number) => new Date(time).toLocaleDateString('en-CA') // YYYY-MM-DD

function download(csv: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
  link.download = 'open-orders.csv'
  link.click()
  URL.revokeObjectURL(link.href)
}

export default function OrdersTable({ rows, sort, visible, onSortChange, onVisibleChange, openTicket, now = Date.now() }: Props) {
  const [search, setSearch] = useState('')
  const [type, setType] = useState<'All' | 'MTO' | 'MTS'>('All')
  const [status, setStatus] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [toggled, setToggled] = useState<Record<string, boolean>>({})

  const columns = ORDER_COLUMNS.filter((c) => c.id === 'actions' || visible.includes(c.id))
  const query = search.trim().toLowerCase()
  const shown = sortOrders(rows.filter((o) => {
    if (type !== 'All' && o.order_type !== type) return false
    if (status && (o.status ?? 'none') !== status) return false
    const time = parsedAt(o)
    if ((from || to) && time == null) return false
    if (from && localDay(time!) < from) return false
    if (to && localDay(time!) > to) return false
    return !query || [o.customer_name, o.ticket_id, reference(o)].some((v) => v?.toLowerCase().includes(query))
  }), sort)

  const width = columns.reduce((sum, c) => sum + c.width, 0)
  const isOpen = (o: Order) => toggled[o._id] ?? o.ticket_id === openTicket
  const toggle = (o: Order) => setToggled({ ...toggled, [o._id]: !isOpen(o) })

  function cell(c: Column, o: Order): ReactNode {
    const text = c.formatter(o, now)
    switch (c.id) {
      case 'ticket': {
        const problem = isMalformed(o)
        return (
          <>
            {problem && <span className="dot" role="img" aria-label={problem} title={problem} />}
            <a className="mono" href={`#open-orders/${encodeURIComponent(o.ticket_id)}`} title={o.ticket_id}
              onClick={() => setToggled({ ...toggled, [o._id]: true })}>
              {o.ticket_id}
            </a>
          </>
        )
      }
      case 'type':
        return <span className={`badge badge-${o.order_type.toLowerCase()}`}>{text}</span>
      case 'party': {
        const second = o.order_type === 'MTS'
          ? (o.email_srn == null ? null : `email_srn ${o.email_srn}`)
          : cityState(o.customer_address)
        return (
          <>
            <div title={text}>{text}</div>
            <small>{second ?? <Missing />}</small>
          </>
        )
      }
      case 'age': {
        const time = parsedAt(o)
        return time == null ? <Missing /> : <span className={`badge age-${ageTone(time, now)}`} title={new Date(time).toLocaleString()}>{text}</span>
      }
      case 'status':
        return <span className="badge">{text}</span>
      case 'exit_factory':
        return exitFactory(o) ? formatDay(exitFactory(o)) : text
      case 'reference': {
        const value = reference(o)
        if (!value) return <Missing />
        return o.order_type === 'MTS' ? <span title={value}>📎 {truncate(value)}</span> : value
      }
      case 'received': {
        const time = parsedAt(o)
        return time == null ? <Missing /> : <span title={new Date(time).toISOString()}>{text}</span>
      }
      case 'actions': {
        const menu = `actions-${o._id}`
        return (
          <>
            <button type="button" className="icon" popoverTarget={menu} aria-label={`Actions for ${o.ticket_id}`}>⋮</button>
            <div id={menu} popover="auto" className="menu" onToggle={placeMenu}>
              <button type="button" popoverTarget={menu} popoverTargetAction="hide" onClick={() => toggle(o)}>Open</button>
              {/* Disabled until the backend can do these. */}
              {['Assign', 'Mark shipped', 'Download attachment', 'View email thread'].map((label) => (
                <button key={label} type="button" disabled title="Not supported yet">{label}</button>
              ))}
            </div>
          </>
        )
      }
      default:
        return orDash(text)
    }
  }

  const sticky = (c: Column, index: number) =>
    [c.align === 'right' ? 'num' : '', index === 0 ? 'pin-left' : '', c.id === 'actions' ? 'pin-right' : ''].join(' ').trim() || undefined

  return (
    <div className="orders">
      <div className="tabs" role="group" aria-label="Order type">
        {(['All', 'MTO', 'MTS'] as const).map((value) => (
          <button key={value} type="button" aria-pressed={type === value} onClick={() => setType(value)}>{value}</button>
        ))}
      </div>

      <div className="toolbar">
        <input type="search" placeholder="Search order…" aria-label="Search by customer, ticket or reference" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="none">No status</option>
          {STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </select>
        <label>From <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label>To <input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
        <span className="spacer" />
        <button type="button" popoverTarget="column-chooser">Columns</button>
        <div id="column-chooser" popover="auto" className="menu" onToggle={placeMenu}>
          {ORDER_COLUMNS.filter((c) => c.id !== 'actions').map((c) => (
            <label key={c.id}>
              <input type="checkbox" checked={visible.includes(c.id)}
                disabled={visible.length === 1 && visible.includes(c.id)}
                onChange={(e) => onVisibleChange(e.target.checked ? [...visible, c.id] : visible.filter((id) => id !== c.id))} />
              {c.label}
            </label>
          ))}
          <button type="button" onClick={() => onVisibleChange(DEFAULT_VISIBLE)}>Reset to default</button>
        </div>
        <button type="button" disabled={!shown.length} onClick={() => download(toCsv(shown, columns, now))}>Export</button>
      </div>

      <div className="table-scroll">
        <table className="orders-table" style={{ minWidth: width }}>
          <colgroup>{columns.map((c) => <col key={c.id} style={{ width: c.width }} />)}</colgroup>
          <thead>
            <tr>
              {columns.map((c, index) => {
                const active = sort?.id === c.id ? sort.dir : null
                return (
                  <th key={c.id} scope="col" className={sticky(c, index)}
                    aria-label={c.id === 'actions' ? 'Row actions' : undefined}
                    aria-sort={active ? (active === 'asc' ? 'ascending' : 'descending') : undefined}>
                    {c.sortable ? (
                      <button type="button" onClick={() => onSortChange(nextSort(sort, c))}>
                        {c.label}
                        {active && <span aria-hidden="true"> {active === 'asc' ? '▲' : '▼'}</span>}
                      </button>
                    ) : c.label}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {shown.map((o) => (
              <Fragment key={o._id}>
                <tr className={isOpen(o) ? 'open' : undefined}>
                  {columns.map((c, index) => (
                    <td key={c.id} className={sticky(c, index)}>
                      {index === 0 && (
                        <button type="button" className="icon" aria-expanded={isOpen(o)} aria-label={`Line items of ${o.ticket_id}`} onClick={() => toggle(o)}>
                          {isOpen(o) ? '▾' : '▸'}
                        </button>
                      )}
                      {cell(c, o)}
                    </td>
                  ))}
                </tr>
                {isOpen(o) && (
                  <tr className="detail-row">
                    <td colSpan={columns.length}><OrderDetail order={o} /></td>
                  </tr>
                )}
              </Fragment>
            ))}
            {!shown.length && (
              <tr><td colSpan={columns.length}>No orders match.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
