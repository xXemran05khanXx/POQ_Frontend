import { useEffect, useState } from 'react'
import { fetchOrderDocs, toPurchaseOrder } from '../api/openOrders.js'
import OrderCards from '../orders/OrderCards.tsx'
import { loadRecords, stageOf } from '../validation.js'

function loadSort() {
  const params = new URLSearchParams(window.location.search)
  const id = params.get('sort')
  return id ? { id, dir: params.get('dir') === 'desc' ? 'desc' : 'asc' } : null
}

export default function OpenOrders() {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState(null)
  const [sort, setSort] = useState(loadSort)
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    let controller
    function load() {
      controller?.abort() // a slower, older response must not overwrite a newer one
      controller = new AbortController()
      const { signal } = controller
      fetchOrderDocs(signal)
        .then((docs) => {
          const records = loadRecords()
          // Validated orders live on Track Orders.
          setRows(docs.filter((doc) => stageOf(toPurchaseOrder(doc), records[doc._id]).step !== 'done'))
          setError(null)
        })
        .catch((err) => {
          if (!signal.aborted) setError(err.message)
        })
    }
    load()
    const events = new EventSource('/api/v1/events/orders')
    events.onmessage = load
    events.onopen = load // catches anything missed while disconnected
    const timer = setInterval(() => setNow(Date.now()), 60_000)
    return () => {
      events.close()
      controller.abort()
      clearInterval(timer)
    }
  }, [])

  function changeSort(next) {
    const url = new URL(window.location.href)
    url.searchParams.delete('sort')
    url.searchParams.delete('dir')
    if (next) {
      url.searchParams.set('sort', next.id)
      url.searchParams.set('dir', next.dir)
    }
    window.history.replaceState(null, '', url)
    setSort(next)
  }

  const openTicket = decodeURIComponent(window.location.hash.split('/')[1] ?? '')

  return (
    <>
      <h1 className="orders-title">Open Orders</h1>
      {error && <p role="alert">Could not load orders: {error}</p>}
      {!error && !rows && <p role="status">Loading orders…</p>}
      {rows && (
        <OrderCards rows={rows} sort={sort} now={now} openTicket={openTicket} onSortChange={changeSort} />
      )}
    </>
  )
}
