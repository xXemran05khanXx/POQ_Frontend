import { useRef, useState } from 'react'

const newTotal = (item, quantity, unitCost) => {
  const total = Math.round(quantity * unitCost * 10000) / 10000
  return Math.abs(total - item.total_cost) > 0.01 ? total : item.total_cost
}

export default function FixForm({ order, step, onSave }) {
  const dialog = useRef(null)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const data = new FormData(event.target)
    // Spread the raw item so fields this form does not show are not erased.
    const items = order.items.map(({ raw }, index) => {
      if (step === 'due') return { ...raw, exit_factory_date: data.get(`date-${index}`) }
      const quantity = Number(data.get(`quantity-${index}`))
      const unitCost = Number(data.get(`unit-${index}`))
      return { ...raw, quantity, unit_cost: unitCost, total_cost: newTotal(raw, quantity, unitCost) }
    })
    setSaving(true)
    setError(null)
    try {
      await onSave(items)
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <>
      <button type="button" className="primary" aria-label={`Resolve ${order.poId}`} onClick={() => dialog.current.showModal()}>Resolve</button>
      <dialog ref={dialog} className="order-dialog" aria-label={`Resolve ${order.poId}`}>
        <h2>{order.poId}: {step === 'price' ? 'price' : 'due date'}</h2>
        <form onSubmit={submit}>
          {order.items.map((item, index) => (
            <fieldset key={index} className="fix-item">
              <legend>{item.productName} ({item.sku})</legend>
              {step === 'price' ? (
                <>
                  <label>Quantity <input name={`quantity-${index}`} type="number" min="1" step="1" required defaultValue={item.quantity ?? ''} /></label>
                  <label>Unit cost (USD) <input name={`unit-${index}`} type="number" min="0.0001" step="any" required defaultValue={item.unitCost ?? ''} /></label>
                </>
              ) : (
                <label>Due date <input name={`date-${index}`} type="date" min={order.receivedDate ?? undefined} required defaultValue={item.exitFactoryDate ?? ''} /></label>
              )}
            </fieldset>
          ))}
          {error && <p role="alert">Could not save: {error}</p>}
          <div className="order-actions">
            <button type="button" onClick={() => dialog.current.close()}>Cancel</button>
            <button className="primary" disabled={saving}>Save and approve</button>
          </div>
        </form>
      </dialog>
    </>
  )
}
