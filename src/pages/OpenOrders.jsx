import FilterBar from '../components/FilterBar.jsx'
import OrderCard from '../components/OrderCard.jsx'
import { openOrders } from '../data/openOrders.js'

export default function OpenOrders() {
  return (
    <>
      <h1>Open Orders</h1>
      <FilterBar />
      <div className="order-grid">
        {openOrders.map((order) => (
          <OrderCard key={order.poId} order={order} />
        ))}
      </div>
    </>
  )
}
