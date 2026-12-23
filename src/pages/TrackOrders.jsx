import OrderList from '../components/OrderList.jsx'

export default function TrackOrders() {
  return (
    <>
      <h1>Track Orders</h1>
      <OrderList validated empty="No validated orders yet." />
    </>
  )
}
