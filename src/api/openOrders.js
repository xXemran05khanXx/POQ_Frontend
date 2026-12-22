// Field names follow the open_orders documents written by the POQ backend.

// ticket_id is <MTO|MTS>-<received YYYYMMDDHHMMSS>-<sequence>.
function receivedDate(doc) {
  const match = /-(\d{4})(\d{2})(\d{2})\d{6}-/.exec(doc.ticket_id ?? '')
  return match ? `${match[1]}-${match[2]}-${match[3]}` : (doc.received_time ?? null)
}

export function toPurchaseOrder(doc) {
  const { customer_name: name, customer_address: address } = doc
  return {
    id: doc.id ?? doc._id ?? doc.ticket_id,
    poId: doc.order_id ?? doc.ticket_id,
    type: doc.order_type,
    receivedDate: receivedDate(doc),
    customer: doc.order_type === 'MTO' && (name || address) ? { name, address } : null,
    items: (doc.items ?? []).map((item) => ({
      productName: item.product_name,
      sku: item.sku,
      quinceSku: item.quince_sku,
      quantity: item.quantity,
      totalCost: item.total_cost,
      exitFactoryDate: item.exit_factory_date,
    })),
  }
}

const PAGE_SIZE = 100 // the backend's maximum

export async function fetchOpenOrders(signal) {
  const orders = []
  for (let skip = 0; ; skip += PAGE_SIZE) {
    const response = await fetch(`/api/v1/open-orders/?skip=${skip}&limit=${PAGE_SIZE}`, { signal })
    if (!response.ok) throw new Error(`Server returned ${response.status}`)
    const page = await response.json()
    if (!Array.isArray(page)) throw new Error('Expected a list of orders')
    orders.push(...page)
    if (page.length < PAGE_SIZE) return orders.map(toPurchaseOrder)
  }
}
