import { useEffect, useState } from 'react'
import { api, postOnce } from './api.js'
import { getErrorMessage } from './errors.js'

export default function Orders() {
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [version, setVersion] = useState(0)
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    api.get('/orders', { params: { page, limit: 5 }, signal: controller.signal })
      .then(r => setData(r.data))
      .catch(e => { if (!controller.signal.aborted) setMessage(getErrorMessage(e)) })
    return () => controller.abort()
  }, [page, version])

  useEffect(() => {
    if (!cooldown) return
    const timer = setTimeout(() => setCooldown(c => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  async function run(action) {
    setMessage('')
    try {
      await action()
      setVersion(v => v + 1)
    } catch (e) {
      if (e.cooldown) {
        setCooldown(e.cooldown)
        console.log(`POST (429) -> Cooldown ${e.cooldown}s`)
      }
      setMessage(getErrorMessage(e))
    }
  }

  return (
    <main>
      <h1>Orders</h1>
      {message && <p role="alert">{message}</p>}
      <form onSubmit={e => { e.preventDefault(); run(async () => { await postOnce('/orders', { name }); setName('') }) }}>
        <input aria-label="Order name" value={name} onChange={e => setName(e.target.value)} />
        <button>Create</button>
      </form>
      {!data ? <p>Loading…</p> : (
        <ul>{data.items.map(o => (
          <li key={o.id}>{o.name} <button aria-label={`Delete ${o.name}`} onClick={() => run(() => api.delete(`/orders/${o.id}`))}>Delete</button></li>
        ))}</ul>
      )}
      <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
      <span> Page {page} of {data?.totalPages ?? 1} </span>
      <button disabled={page >= (data?.totalPages ?? 1)} onClick={() => setPage(page + 1)}>Next</button>
      <p>
        <button onClick={() => run(async () => { await postOnce('/payments', { orderId: 1 }); console.log('POST /api/payments -> Idempotency-Key sent once') })}>Pay</button>
        <button disabled={cooldown > 0} onClick={() => run(() => api.post('/reports'))}>
          {cooldown ? `Cooldown ${cooldown}s` : 'Request report'}
        </button>
      </p>
    </main>
  )
}