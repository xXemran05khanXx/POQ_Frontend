import { useEffect, useState } from 'react'
import { fetchOpenOrders } from '../api/openOrders.js'
import FilterBar from '../components/FilterBar.jsx'
import OrderCard from '../components/OrderCard.jsx'

export default function OpenOrders() {
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    fetchOpenOrders(controller.signal)
      .then(setOrders)
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message)
      })
    return () => controller.abort()
  }, [])

  return (
    <>
      <h1>Open Orders</h1>
      <FilterBar />
      {error && <p role="alert">Could not load orders: {error}</p>}
      {!error && !orders && <p role="status">Loading orders…</p>}
      {orders?.length === 0 && <p>No open orders.</p>}
      <div className="order-grid">
        {orders?.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </div>
    </>
  )
}
