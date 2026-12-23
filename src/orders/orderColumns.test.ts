import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ORDER_COLUMNS, cityState, formatAge, orderValueCents, skuText, sortOrders, toCsv, type Order } from './orderColumns.ts'

const col = (id: string) => ORDER_COLUMNS.find((c) => c.id === id)!
const order = (extra: Partial<Order> = {}): Order => ({ _id: '1', ticket_id: 'MTS-20261222115936-000001', order_type: 'MTS', items: [], ...extra })

test('there are 13 column definitions', () => assert.equal(ORDER_COLUMNS.length, 13))

test('no exit factory date renders null, otherwise the earliest date', () => {
  assert.equal(col('exit_factory').formatter(order({ items: [{ exit_factory_date: null }] }), 0), 'null')
  const dated = order({ items: [{ exit_factory_date: '2026-12-01' }, { exit_factory_date: null }, { exit_factory_date: '2026-11-12' }] })
  assert.equal(col('exit_factory').formatter(dated, 0), '12 Nov 2026')
})

test('SKU "NA" is uncatalogued', () => {
  assert.equal(skuText('NA'), null)
  assert.equal(skuText('LB1'), 'LB1')
})

test('order value is the sum of line totals, and unknown if one is missing', () => {
  const o = order({ items: [{ total_cost: 0.1 }, { total_cost: 0.2 }] })
  assert.equal(orderValueCents(o), 30)
  assert.equal(col('order_value').formatter(o, 0), '$0.30')
  assert.equal(col('order_value').formatter(order({ items: [{ total_cost: 1 }, { total_cost: null }] }), 0), '—')
})

test('sorting keeps nulls last', () => {
  const rows = [order({ _id: 'none' }), order({ _id: 'low', items: [{ total_cost: 1 }] }), order({ _id: 'high', items: [{ total_cost: 2 }] })]
  assert.deepEqual(sortOrders(rows, { id: 'order_value', dir: 'desc' }).map((o) => o._id), ['high', 'low', 'none'])
  assert.deepEqual(sortOrders(rows, { id: 'order_value', dir: 'asc' }).map((o) => o._id), ['low', 'high', 'none'])
})

test('parses city and state, and neutralises CSV formulas', () => {
  assert.equal(cityState('A B, 1915 La Quinta Ln, Evergreen, Colorado, United States, 80439'), 'Evergreen, Colorado')
  assert.match(toCsv([order({ customer_name: '=1+1' })], [col('party')], 0), /"'=1\+1"/)
})

test('age reads as hours ago', () => {
  const hour = 3_600_000
  assert.equal(formatAge(0, hour / 2), 'less than 1 hour ago')
  assert.equal(formatAge(0, hour), '1 hour ago')
  assert.equal(formatAge(0, 52 * hour), '52 hours ago')
})
