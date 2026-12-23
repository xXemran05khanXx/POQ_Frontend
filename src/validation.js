export const STEPS = ['price', 'due']

// An approval remembers the values it was given for, so changed data needs a new approval.
export const signature = {
  price: (order) => JSON.stringify(order.items.map((i) => [i.quantity, i.unitCost, i.totalCost])),
  due: (order) => JSON.stringify(order.items.map((i) => i.exitFactoryDate)),
}

const issues = {
  price(order) {
    if (!order.items.length) return 'No items on this order'
    if (order.items.some((i) => !(i.quantity > 0 && i.unitCost > 0 && i.totalCost > 0))) return 'Price or quantity is missing'
    if (order.items.some((i) => Math.abs(i.quantity * i.unitCost - i.totalCost) > 0.01)) return 'Total does not match quantity × unit cost'
    return null
  },
  due(order) {
    if (order.items.some((i) => !i.exitFactoryDate)) return 'Due date is missing'
    // Both are YYYY-MM-DD, so text order is date order.
    if (order.items.some((i) => i.exitFactoryDate < order.receivedDate)) return 'Due date is before the received date'
    return null
  },
}

export function stageOf(order, record = {}) {
  const step = STEPS.find((s) => record[s] !== signature[s](order))
  if (!step) return { step: 'done', issue: null }
  return { step, issue: issues[step](order) ?? (record.flag === step ? 'Flagged manually' : null) }
}

export const approve = (order, record, step) => ({ ...record, [step]: signature[step](order), flag: null })

// shortcut: approvals live in this browser only; move them to the backend once orders have a status field.
const KEY = 'poq-validation'

export function loadRecords() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {}
  } catch {
    return {}
  }
}

export const saveRecords = (records) => localStorage.setItem(KEY, JSON.stringify(records))
