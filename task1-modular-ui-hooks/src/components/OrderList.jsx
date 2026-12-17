import Card from './Card.jsx'
import Badge from './Badge.jsx'
import s from './OrderList.module.css'
export default function OrderList({ items = [], onToggle = () => {} }) {
  if (items.length === 0) return <p className={s.empty}>No orders found. Change the search or filter, or add an order.</p>
  return (
    <div className={s.grid}>
      {items.map(o => (
        <Card key={o.id} title={o.title}>
          <p>#{o.id}: {o.note}</p>
          <div className={s.foot}>
            <Badge tone={o.done ? 'completed' : 'active'}>{o.done ? 'Completed' : 'Active'}</Badge>
            <button onClick={() => onToggle(o.id)}>{o.done ? 'Reopen' : 'Complete'}</button>
          </div>
        </Card>
      ))}
    </div>
  )
}