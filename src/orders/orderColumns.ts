export interface OrderItem {
  product_id?: string | null
  product_name?: string | null
  gender?: string | null
  color?: string | null
  size?: string | null
  sku?: string | null
  quince_sku?: string | null
  quantity?: number | null
  exit_factory_date?: string | null
  unit_cost?: number | null
  total_cost?: number | null
  material_cost_usd?: number | null
  crafting_cost_usd?: number | null
  factory_oh_profit_usd?: number | null
  product_packaging_usd?: number | null
  hardware_usd?: number | null
  shipping_cost_usd?: number | null
}

export const STATUSES = ['new', 'acknowledged', 'in_production', 'ready', 'shipped', 'cancelled'] as const

export interface Order {
  _id: string
  ticket_id: string
  order_type: 'MTO' | 'MTS'
  order_id?: string | null
  customer_name?: string | null
  customer_phone?: string | null
  customer_address?: string | null
  email_srn?: number | null
  attachment_id?: string | null
  filename?: string | null
  item_count?: number | null
  parsed_at?: string | null
  status?: (typeof STATUSES)[number] | null
  items: OrderItem[]
}

export const DASH = '—'
const HOUR = 3_600_000
export const SLA_HOURS = 24 // assumed: the spec names no SLA

// ---- accessors ----

/** Integer cents, so long orders do not accumulate float error. A missing line makes the total unknown. */
export function orderValueCents(order: Order): number | null {
  if (!order.items.length || order.items.some((i) => i.total_cost == null)) return null
  return order.items.reduce((sum, i) => sum + Math.round(i.total_cost! * 100), 0)
}

export function units(order: Order): number | null {
  if (!order.items.length || order.items.some((i) => i.quantity == null)) return null
  return order.items.reduce((sum, i) => sum + i.quantity!, 0)
}

export function exitFactory(order: Order): string | null {
  return order.items.map((i) => i.exit_factory_date).filter((d): d is string => Boolean(d)).sort()[0] ?? null
}

/** The backend sends UTC without a zone suffix, which Date would otherwise read as local time. */
export function parsedAt(order: Order): number | null {
  const value = order.parsed_at
  if (!value) return null
  const time = Date.parse(/(Z|[+-]\d\d:?\d\d)$/.test(value) ? value : `${value}Z`)
  return Number.isNaN(time) ? null : time
}

export const reference = (order: Order): string | null =>
  (order.order_type === 'MTO' ? order.order_id : order.filename) ?? null

export const skuText = (sku?: string | null): string | null => (!sku || sku === 'NA' ? null : sku)

export const isMalformed = (order: Order): string | null => {
  if (order.order_type === 'MTS' && !order.attachment_id) return 'MTS order without an attachment'
  if (order.order_type === 'MTO' && !order.customer_name) return 'MTO order without a customer name'
  return null
}

const COUNTRIES = /^(united states|usa|us|india|canada|united kingdom|uk|australia)$/i

/** shortcut: last two comma parts before country and postcode; use structured address fields when the API has them. */
export function cityState(address?: string | null): string | null {
  const parts = (address ?? '')
    .split(',')
    .map((p) => p.trim().replace(/\s+\d{4,6}(-\d{4})?$/, ''))
    .filter((p) => p && !/^\d[\d\s-]*$/.test(p) && !COUNTRIES.test(p))
  return parts.length > 1 ? parts.slice(-2).join(', ') : null
}

// ---- formatters ----

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

export const formatMoney = (value: number | null | undefined) => (value == null ? DASH : money.format(value))
export const formatCents = (cents: number | null) => (cents == null ? DASH : money.format(cents / 100))
export const formatInt = (value: number | null | undefined) => (value == null ? DASH : value.toLocaleString('en-US'))
export const formatDay = (value: string | null | undefined, empty = DASH) =>
  value && !Number.isNaN(Date.parse(value)) ? day.format(new Date(value)) : empty
export const formatLocal = (time: number | null) =>
  time == null ? DASH : new Date(time).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
export const truncate = (text: string, max = 24) => (text.length > max ? `${text.slice(0, max - 1)}…` : text)
export const statusLabel = (status: string) => status.replace('_', ' ')

export function formatAge(time: number | null, now: number): string {
  if (time == null) return DASH
  const hours = Math.max(0, Math.floor((now - time) / HOUR))
  if (hours < 1) return '<1h'
  return hours < 24 ? `${hours}h` : `${Math.floor(hours / 24)}d ${hours % 24}h`
}

export function ageTone(time: number | null, now: number): 'neutral' | 'amber' | 'red' {
  if (time == null) return 'neutral'
  const hours = (now - time) / HOUR
  return hours > SLA_HOURS * 2 ? 'red' : hours > SLA_HOURS ? 'amber' : 'neutral'
}

// ---- columns ----

export type ColumnId =
  | 'ticket' | 'type' | 'party' | 'lines' | 'units' | 'order_value' | 'exit_factory'
  | 'age' | 'status' | 'reference' | 'received' | 'email_srn' | 'actions'

export interface Column {
  id: ColumnId
  label: string
  source: string
  /** Also the sort key: null always sorts last. */
  accessor: (order: Order) => string | number | null
  type: 'link' | 'badge' | 'text' | 'int' | 'money' | 'date' | 'age' | 'datetime' | 'actions'
  align: 'left' | 'right'
  width: number
  defaultVisible: boolean
  sortable: boolean
  firstDirection?: 'asc' | 'desc'
  /** Plain text for the cell and the CSV export. */
  formatter: (order: Order, now: number) => string
  nullRenderer: string
}

const column = (c: Omit<Column, 'align' | 'defaultVisible' | 'sortable' | 'nullRenderer'> & Partial<Column>): Column => ({
  align: 'left', defaultVisible: true, sortable: false, nullRenderer: DASH, ...c,
})

export const ORDER_COLUMNS: Column[] = [
  column({ id: 'ticket', label: 'Ticket', source: 'ticket_id', type: 'link', width: 260, sortable: true,
    accessor: (o) => o.ticket_id, formatter: (o) => o.ticket_id }),
  column({ id: 'type', label: 'Type', source: 'order_type', type: 'badge', width: 90, sortable: true,
    accessor: (o) => ['MTO', 'MTS'].indexOf(o.order_type), formatter: (o) => o.order_type }),
  column({ id: 'party', label: 'Customer', source: 'customer_name', type: 'text', width: 190, nullRenderer: 'Bulk stock',
    accessor: (o) => o.customer_name ?? null, formatter: (o) => o.customer_name || 'Bulk stock' }),
  column({ id: 'lines', label: 'PO', source: 'item_count', type: 'int', align: 'right', width: 64,
    accessor: (o) => o.item_count ?? null, formatter: (o) => formatInt(o.item_count) }),
  column({ id: 'units', label: 'Units', source: 'items.quantity', type: 'int', align: 'right', width: 68,
    accessor: units, formatter: (o) => formatInt(units(o)) }),
  column({ id: 'order_value', label: 'Order value', source: 'items.total_cost', type: 'money', align: 'right', width: 130,
    sortable: true, firstDirection: 'desc', accessor: orderValueCents, formatter: (o) => formatCents(orderValueCents(o)) }),
  column({ id: 'exit_factory', label: 'Exit factory', source: 'items.exit_factory_date', type: 'date', width: 130,
    sortable: true, nullRenderer: `${DASH} TBD`, accessor: exitFactory,
    formatter: (o) => formatDay(exitFactory(o), `${DASH} TBD`) }),
  column({ id: 'age', label: 'Age', source: 'parsed_at', type: 'age', width: 90, sortable: true,
    // Negated time: ascending then means youngest first without depending on "now".
    accessor: (o) => { const t = parsedAt(o); return t == null ? null : -t },
    formatter: (o, now) => formatAge(parsedAt(o), now) }),
  // TODO: wire to order.status once the backend has the field.
  column({ id: 'status', label: 'Status', source: 'status', type: 'badge', width: 130, sortable: true,
    nullRenderer: 'No status', accessor: (o) => (o.status ? STATUSES.indexOf(o.status) : null),
    formatter: (o) => (o.status ? statusLabel(o.status) : 'No status') }),
  column({ id: 'reference', label: 'Reference', source: 'order_id | filename', type: 'text', width: 160,
    defaultVisible: false, accessor: reference, formatter: (o) => reference(o) ?? DASH }),
  column({ id: 'received', label: 'Received', source: 'parsed_at', type: 'datetime', width: 160,
    defaultVisible: false, accessor: parsedAt, formatter: (o) => formatLocal(parsedAt(o)) }),
  column({ id: 'email_srn', label: 'Mailbox', source: 'email_srn', type: 'text', width: 90, defaultVisible: false,
    accessor: (o) => o.email_srn ?? null, formatter: (o) => (o.email_srn == null ? DASH : `#${o.email_srn}`) }),
  column({ id: 'actions', label: '', source: '', type: 'actions', width: 60,
    accessor: () => null, formatter: () => '', nullRenderer: '' }),
]

export const DEFAULT_VISIBLE: ColumnId[] = ORDER_COLUMNS.filter((c) => c.defaultVisible).map((c) => c.id)

// ---- sort and export ----

export interface Sort { id: ColumnId; dir: 'asc' | 'desc' }

export function nextSort(current: Sort | null, column: Column): Sort | null {
  const first = column.firstDirection ?? 'asc'
  if (current?.id !== column.id) return { id: column.id, dir: first }
  return current.dir === first ? { id: column.id, dir: first === 'asc' ? 'desc' : 'asc' } : null
}

export function sortOrders(orders: Order[], sort: Sort | null): Order[] {
  const column = ORDER_COLUMNS.find((c) => c.id === sort?.id && c.sortable)
  if (!column) return orders
  const sign = sort!.dir === 'asc' ? 1 : -1
  return [...orders].sort((a, b) => {
    const x = column.accessor(a)
    const y = column.accessor(b)
    if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1
    return sign * (x < y ? -1 : x > y ? 1 : 0)
  })
}

// Order data comes from emails, so stop spreadsheets from running it as a formula.
const csvCell = (text: string) => `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`

export function toCsv(orders: Order[], columns: Column[], now: number): string {
  const shown = columns.filter((c) => c.id !== 'actions')
  return [shown.map((c) => c.label), ...orders.map((o) => shown.map((c) => c.formatter(o, now)))]
    .map((row) => row.map(csvCell).join(','))
    .join('\r\n')
}
