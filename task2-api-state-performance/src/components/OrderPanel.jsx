import { useState } from 'react'
import { useOrderMutations, useOrders } from '../query/orders.js'
export default function OrderPanel() {
  const { data = [], isPending, error, refetch } = useOrders()
  const { create, remove, toggle } = useOrderMutations()
  const [title, setTitle] = useState('')
  const failure = toggle.error || create.error || remove.error
  function submit(e) {
    e.preventDefault()
    if (!title.trim()) return
    create.mutate(title.trim(), { onSuccess: () => setTitle('') })
  }
  if (isPending) return <p>Loading orders…</p>
  if (error) return <p className="error">{error.message} <button onClick={() => refetch()}>Retry</button></p>
  return (
    <>
      <form onSubmit={submit}>
        <input aria-label="New order" value={title} onChange={e => setTitle(e.target.value)} />
        <button>Add order</button>
      </form>
      {failure && <p className="error" role="alert">{failure.message} Change not saved.</p>}
      {data.length === 0 && <p>No orders. Add one above.</p>}
      <ul>
        {data.map(o => (
          <li key={o.id}>
            <label><input type="checkbox" checked={o.done} onChange={() => toggle.mutate({ id: o.id, done: !o.done })} /> #{o.id} {o.title}</label>
            <button onClick={() => remove.mutate(o.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </>
  )
}