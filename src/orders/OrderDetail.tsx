import { formatDay, formatInt, formatMoney, skuText, type Order } from './orderColumns.ts'
import { Missing, orDash } from './Missing.tsx'

export default function OrderDetail({ order }: { order: Order }) {
  return (
    <div className="order-detail">
      <table>
        <thead>
          <tr>
            {['Product', 'SKU', 'Quince SKU', 'Variant', 'Exit factory'].map((h) => <th key={h} scope="col">{h}</th>)}
            {['Qty', 'Unit cost', 'Total cost'].map((h) => <th key={h} scope="col" className="num">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {order.items.map((item, index) => (
            <tr key={index}>
              <td>{orDash(item.product_name)}</td>
              <td>{skuText(item.sku) ?? <Missing label="uncatalogued" />}</td>
              <td>{orDash(item.quince_sku)}</td>
              <td>{orDash([item.gender, item.color, item.size].filter(Boolean).join(' · '))}</td>
              <td>{orDash(formatDay(item.exit_factory_date))}</td>
              <td className="num">{orDash(formatInt(item.quantity))}</td>
              <td className="num">{orDash(formatMoney(item.unit_cost))}</td>
              <td className="num">{orDash(formatMoney(item.total_cost))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
