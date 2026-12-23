import { test } from 'node:test'
import assert from 'node:assert/strict'
import { approve, stageOf } from './validation.js'

const item = { quantity: 2, unitCost: 5, totalCost: 10, exitFactoryDate: '2027-01-10' }
const order = { receivedDate: '2026-12-01', items: [item] }

test('moves from price to due date to done', () => {
  assert.deepEqual(stageOf(order), { step: 'price', issue: null })
  const priced = approve(order, {}, 'price')
  assert.equal(stageOf(order, priced).step, 'due')
  assert.equal(stageOf(order, approve(order, priced, 'due')).step, 'done')
})

test('flags bad or missing data and manual flags', () => {
  const wrongTotal = { ...order, items: [{ ...item, totalCost: 11 }] }
  assert.match(stageOf(wrongTotal).issue, /does not match/)
  const noDate = { ...order, items: [{ ...item, exitFactoryDate: null }] }
  assert.match(stageOf(noDate, approve(noDate, {}, 'price')).issue, /missing/)
  assert.equal(stageOf(order, { flag: 'price' }).issue, 'Flagged manually')
})

test('changed values need a new approval', () => {
  const done = approve(order, approve(order, {}, 'price'), 'due')
  const changed = { ...order, items: [{ ...item, unitCost: 6, totalCost: 12 }] }
  assert.equal(stageOf(changed, done).step, 'price')
})
