import { formatCents, formatDay, formatInt, formatMoney, orderValueCents, skuText, units, type Order, type OrderItem } from './orderColumns.ts'
import { Missing, orDash } from './Missing.tsx'

const COSTS: [keyof OrderItem, string][] = [
  ['material_cost_usd', 'Material'],
  ['crafting_cost_usd', 'Crafting'],
  ['factory_oh_profit_usd', 'Factory OH + profit'],
  ['product_packaging_usd', 'Packaging'],
  ['hardware_usd', 'Hardware'],
  ['shipping_cost_usd', 'Shipping'],
]

export default function OrderDetail({ order }: { order: Order }) {
  const total = orderValueCents(order)
  const count = units(order)

  return (
    <div className="order-detail">
      <p>Average unit cost: {total != null && count ? formatCents(total / count) : <Missing />}</p>
      <table>
        <thead>
          <tr>
            {['Product', 'SKU', 'Quince SKU', 'Variant', 'Exit factory'].map((h) => <th key={h} scope="col">{h}</th>)}
            {['Qty', 'Unit cost', 'Total cost'].map((h) => <th key={h} scope="col" className="num">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {order.items.map((item, index) => {
            const footprint = COSTS.filter(([key]) => item[key] != null)
            return [
              <tr key={index}>
                <td>
                  {orDash(item.product_name)}
                  {item.product_id == null && <span className="tag">uncatalogued</span>}
                </td>
                <td>{skuText(item.sku) ?? <Missing label="uncatalogued" />}</td>
                <td>{orDash(item.quince_sku)}</td>
                <td>{orDash([item.gender, item.color, item.size].filter(Boolean).join(' · '))}</td>
                <td>{orDash(formatDay(item.exit_factory_date))}</td>
                <td className="num">{orDash(formatInt(item.quantity))}</td>
                <td className="num">{orDash(formatMoney(item.unit_cost))}</td>
                <td className="num">{orDash(formatMoney(item.total_cost))}</td>
              </tr>,
              <tr key={`${index}-costs`} className="footprint">
                <td colSpan={8}>
                  {footprint.length
                    ? COSTS.map(([key, label]) => <span key={key}>{label} {orDash(formatMoney(item[key] as number | null | undefined))}</span>)
                    : 'Footprint not provided'}
                </td>
              </tr>,
            ]
          })}
        </tbody>
      </table>
    </div>
  )
}
