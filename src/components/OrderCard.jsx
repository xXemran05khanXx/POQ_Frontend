import { useRef } from 'react'
import '../styles/OrderCard.css'

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
// UTC keeps a date-only value from shifting a day in western time zones.
const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })
const formatDate = (value) => date.format(new Date(value))

const sum = (items, key) => items.reduce((total, item) => total + item[key], 0)

export default function OrderCard({ order: { poId, type, items } }) {
  const dialog = useRef(null)

  const header = (
    <header className="order-header">
      <h2>{poId}</h2>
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
        <dd>{sum(items, 'quantity').toLocaleString('en-US')}</dd>
      </div>
      <div>
        <dt>Total cost</dt>
        <dd>{money.format(sum(items, 'totalCost'))}</dd>
      </div>
    </dl>
  )

  return (
    <article className="order-card">
      {header}
      <ul className="order-items">
        {items.map((item) => (
          <li key={item.sku}>
            <div className="order-line">
              <h3>{item.productName}</h3>
              <strong>{money.format(item.totalCost)}</strong>
            </div>
            <p>{item.sku} · {item.quinceSku}</p>
            <p>Qty {item.quantity.toLocaleString('en-US')} · Exit factory {formatDate(item.exitFactoryDate)}</p>
          </li>
        ))}
      </ul>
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
              {items.map((item) => (
                <tr key={item.sku}>
                  <td>{item.productName}</td>
                  <td>{item.sku}</td>
                  <td>{item.quinceSku}</td>
                  <td>{item.quantity.toLocaleString('en-US')}</td>
                  <td>{money.format(item.totalCost)}</td>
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
