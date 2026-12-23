import { useOrders } from '../useOrders.js'
import { loadRecords, stageOf } from '../validation.js'
import OrderCard from './OrderCard.jsx'

export default function OrderList({ validated, empty }) {
  const { orders, error } = useOrders()
  const records = loadRecords()
  const shown = orders?.filter((order) => (stageOf(order, records[order.id]).step === 'done') === validated)

  if (error) return <p role="alert">Could not load orders: {error}</p>
  if (!shown) return <p role="status">Loading orders…</p>
  if (!shown.length) return <p>{empty}</p>
  return (
    <div className="order-grid">
      {shown.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
    </div>
  )
}
