import { useState } from 'react'
import { updateOrderItems } from '../api/openOrders.js'
import FixForm from '../components/FixForm.jsx'
import OrderCard from '../components/OrderCard.jsx'
import '../styles/Validate.css'
import { useOrders } from '../useOrders.js'
import { approve, loadRecords, saveRecords, stageOf } from '../validation.js'

const columns = [
  { key: 'price', title: 'Price Validation' },
  { key: 'due', title: 'Due Date Validation' },
  { key: 'flag', title: 'Flagged' },
]

export default function Validate() {
  const { orders, setOrders, error } = useOrders()
  const [records, setRecords] = useState(loadRecords)

  function setRecord(id, record) {
    const next = { ...records, [id]: record }
    saveRecords(next)
    setRecords(next)
  }

  async function fix(order, step, items) {
    const updated = await updateOrderItems(order.id, items)
    setOrders((list) => list.map((o) => (o.id === order.id ? updated : o)))
    setRecord(order.id, approve(updated, records[order.id], step))
  }

  if (error) return <p role="alert">Could not load orders: {error}</p>

  const staged = orders?.map((order) => ({ order, ...stageOf(order, records[order.id]) })).filter((s) => s.step !== 'done')

  return (
    <>
      <h1 className="orders-title">Validate</h1>
      {!orders && <p role="status">Loading orders…</p>}
      <div className="board">
        {columns.map((column) => {
          const cards = staged?.filter((s) => (s.issue ? 'flag' : s.step) === column.key) ?? []
          return (
            <section key={column.key} className={`board-column board-${column.key}`} aria-label={column.title}>
              <h2>{column.title} <span>{cards.length}</span></h2>
              {orders && !cards.length && <p className="board-empty">No orders</p>}
              {cards.map(({ order, step, issue }) => (
                <div key={order.id} className="board-item">
                  {issue && (
                    <p className="board-issue">
                      <strong>{step === 'price' ? 'Price check' : 'Due date check'}</strong> {issue}
                    </p>
                  )}
                  <OrderCard order={order}>
                    {issue ? (
                      <FixForm order={order} step={step} onSave={(items) => fix(order, step, items)} />
                    ) : (
                      <>
                        <button type="button" aria-label={`Flag ${order.poId}`} onClick={() => setRecord(order.id, { ...records[order.id], flag: step })}>Flag</button>
                        <button type="button" className="primary" aria-label={`Approve ${order.poId}`} onClick={() => setRecord(order.id, approve(order, records[order.id], step))}>Approve</button>
                      </>
                    )}
                  </OrderCard>
                </div>
              ))}
            </section>
          )
        })}
      </div>
    </>
  )
}
