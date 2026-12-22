import { useRef } from 'react'
import '../styles/OrderCard.css'

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
// UTC keeps a date-only value from shifting a day in western time zones.
const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })

// Parsed emails can lack values, so show a dash instead of a wrong number or a crash.
const formatDate = (value) => (value && !Number.isNaN(Date.parse(value)) ? date.format(new Date(value)) : '—')
const formatMoney = (value) => (value == null ? '—' : money.format(value))
const formatNumber = (value) => (value == null ? '—' : value.toLocaleString('en-US'))

// A total with a missing part is unknown, not smaller.
const sum = (items, key) =>
  items.some((item) => item[key] == null) ? null : items.reduce((total, item) => total + Number(item[key]), 0)

export default function OrderCard({ order: { poId, type, receivedDate, customer, items } }) {
  const dialog = useRef(null)

  const header = (
    <header className="order-header">
      <div>
        <h2>{poId}</h2>
        {customer && (
          <p className="order-customer">
            {customer.name}
            <br />
            {customer.address}
          </p>
        )}
      </div>
      <span className={`order-type order-type-${type.toLowerCase()}`}>{type}</span>
    </header>
  )
  const totals = (
    <dl className="order-totals">
      <div>
        <dt>Items</dt>
        <dd>{items.length}</dd>
      </div>
      <div>
        <dt>Quantity</dt>
        <dd>{formatNumber(sum(items, 'quantity'))}</dd>
      </div>
      <div>
        <dt>Total price</dt>
        <dd>{formatMoney(sum(items, 'totalCost'))}</dd>
      </div>
      <div>
        <dt>Received date</dt>
        <dd>{formatDate(receivedDate)}</dd>
      </div>
    </dl>
  )

  return (
    <article className={`order-card order-card-${type.toLowerCase()}`}>
      {header}
      {totals}
      <div className="order-actions">
        <button type="button" aria-label={`Details for ${poId}`} onClick={() => dialog.current.showModal()}>Details</button>
        <button type="button" className="primary" aria-label={`Validate ${poId}`}>Validate</button>
      </div>

      <dialog ref={dialog} className="order-dialog" aria-label={`Order details for ${poId}`}>
        {header}
        <div className="order-table">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Quince SKU</th>
                <th>Quantity</th>
                <th>Total cost</th>
                <th>Exit factory</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={index}>
                  <td>{item.productName}</td>
                  <td>{item.sku}</td>
                  <td>{item.quinceSku}</td>
                  <td>{formatNumber(item.quantity)}</td>
                  <td>{formatMoney(item.totalCost)}</td>
                  <td>{formatDate(item.exitFactoryDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {totals}
        <form method="dialog" className="order-actions">
          <button>Close</button>
        </form>
      </dialog>
    </article>
  )
}
