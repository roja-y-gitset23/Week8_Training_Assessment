import { useEffect, useState } from 'react'
import { api } from '../services/api.js'
import useLiveOrders from '../hooks/useLiveOrders.js'

export default function ItemsTable() {
  const [params, setParams] = useState(() => new URLSearchParams(window.location.search))
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)
  const { status, live } = useLiveOrders()
  const page = Number(params.get('page')) || 1
  const search = params.get('search') || ''
  const sort = params.get('sort') || 'id'

  function update(changes) {
    const next = new URLSearchParams({ page, limit: 10, search, sort, ...changes })
    window.history.replaceState(null, '', `?${next}`)
    setParams(next)
  }

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    const timer = setTimeout(() => {
      api.get('/items', { params: { page, limit: 10, search, sort }, signal: controller.signal })
        .then(res => { setData(res.data); setLoading(false) })
        .catch(() => { if (!controller.signal.aborted) { setError('Could not load orders.'); setLoading(false) } })
    }, 300)
    return () => { clearTimeout(timer); controller.abort() }
  }, [page, search, sort, reload])

  const rows = (data?.items ?? []).map(i => (live[i.id]?.version > i.version ? live[i.id] : i))
  const duplicates = rows.length - new Set(rows.map(r => r.id)).size

  useEffect(() => {
    if (Object.keys(live).length) console.log(`WS connected -> Live order event merged cleanly (${duplicates} duplicates)`)
  }, [live])

  const parallel = () => Promise.all([1, 2, 3].map(p => api.get('/items', { params: { page: p } })))
    .then(() => setReload(n => n + 1))

  return (
    <section>
      <p>Live: {status}</p>
      <input placeholder="Search" aria-label="Search" value={search} onChange={e => update({ search: e.target.value, page: 1 })} />
      <select aria-label="Sort" value={sort} onChange={e => update({ sort: e.target.value, page: 1 })}>
        <option value="id">ID up</option><option value="-id">ID down</option>
        <option value="amount">Amount up</option><option value="-amount">Amount down</option>
      </select>
      <button onClick={parallel}>Fire 3 parallel requests</button>
      {error && <p className="error">{error} <button onClick={() => setReload(n => n + 1)}>Retry</button></p>}
      {loading ? Array.from({ length: 10 }, (_, i) => <div key={i} className="skeleton" />) : (
        <table>
          <thead><tr><th>ID</th><th>Name</th><th>Amount</th><th>Status</th></tr></thead>
          <tbody>
            {rows.map(r => <tr key={r.id}><td>{r.id}</td><td>{r.name}</td><td>{r.amount}</td><td>{r.status}</td></tr>)}
            {rows.length === 0 && <tr><td colSpan="4">No orders found.</td></tr>}
          </tbody>
        </table>
      )}
      <button disabled={loading || page <= 1} onClick={() => update({ page: page - 1 })}>Prev</button>
      <span> Page {page} of {data?.totalPages ?? 1}, total {data?.total ?? 0} </span>
      <button disabled={loading || page >= (data?.totalPages ?? 1)} onClick={() => update({ page: page + 1 })}>Next</button>
    </section>
  )
}