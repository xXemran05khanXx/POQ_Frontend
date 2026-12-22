import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fetchOpenOrders, toPurchaseOrder } from './openOrders.js'

test('maps an MTS document without order_id or customer', () => {
  const order = toPurchaseOrder({ ticket_id: 'MTS-20261204101500-000002', order_type: 'MTS', items: [{ total_cost: 5 }] })
  assert.equal(order.poId, 'MTS-20261204101500-000002')
  assert.equal(order.receivedDate, '2026-12-04')
  assert.equal(order.customer, null)
  assert.equal(order.items[0].totalCost, 5)
})

test('maps an MTO customer and survives missing fields', () => {
  const order = toPurchaseOrder({ order_id: '123', order_type: 'MTO', customer_name: 'A' })
  assert.equal(order.poId, '123')
  assert.equal(order.customer.name, 'A')
  assert.equal(order.receivedDate, null)
  assert.deepEqual(order.items, [])
})

test('fetches every page', async (t) => {
  const urls = []
  t.mock.method(globalThis, 'fetch', async (url) => {
    urls.push(url)
    return Response.json(Array(urls.length === 1 ? 100 : 3).fill({}))
  })
  assert.equal((await fetchOpenOrders()).length, 103)
  assert.match(urls[1], /skip=100&limit=100/)
})
