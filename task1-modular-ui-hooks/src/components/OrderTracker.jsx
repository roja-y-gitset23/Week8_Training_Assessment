import { useEffect, useRef, useState } from 'react'
import useFetch from '../hooks/useFetch.js'
import useDebounce from '../hooks/useDebounce.js'
import useLocalStorage from '../hooks/useLocalStorage.js'
import OrderList from './OrderList.jsx'
import Spinner from './Spinner.jsx'

export default function OrderTracker() {
  const [items, setItems] = useState([])
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useLocalStorage('orderDraft', '')
  const [formError, setFormError] = useState('')
  const searchRef = useRef(null)
  const resultsRef = useRef(null)
  const q = useDebounce(query.trim().toLowerCase(), 400)
  const { data, loading, error, refetch } = useFetch(q ? `/orders?q=${encodeURIComponent(q)}` : '/orders')

  useEffect(() => { searchRef.current.focus() }, [])
  // add only unseen orders, so local status changes are kept
  useEffect(() => {
    if (data) setItems(prev => [...prev, ...data.filter(d => !prev.some(p => p.id === d.id))])
  }, [data])

  const matched = items.filter(o => `${o.title} ${o.note}`.toLowerCase().includes(q))
  const completed = matched.filter(o => o.done).length
  const counts = { total: matched.length, active: matched.length - completed, completed }
  const visible = matched.filter(o => filter === 'all' || o.done === (filter === 'completed'))
  const summary = `Rendered ${visible.length} order cards | Derived counts: total ${counts.total}, active ${counts.active}, completed ${counts.completed}`

  useEffect(() => { if (!loading) console.log(summary) }, [summary, loading])

  function addOrder(e) {
    e.preventDefault()
    const title = draft.trim()
    if (!title) return setFormError('Enter an order name.')
    if (items.some(o => o.title.toLowerCase() === title.toLowerCase())) return setFormError('That order already exists.')
    setItems(prev => [...prev, { id: Math.max(1000, ...prev.map(o => o.id)) + 1, title, note: 'New order', done: false }])
    setDraft('')
    setFormError('')
  }
  const toggle = id => setItems(prev => prev.map(o => (o.id === id ? { ...o, done: !o.done } : o)))
  function showResults(e) {
    e.preventDefault()
    resultsRef.current.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <form onSubmit={showResults}>
        <input ref={searchRef} aria-label="Search orders" placeholder="Search orders" value={query} onChange={e => setQuery(e.target.value)} />
        <button type="submit">Go to results</button>
      </form>
      <form onSubmit={addOrder}>
        <input aria-label="New order name" placeholder="New order name" value={draft} onChange={e => { setDraft(e.target.value); setFormError('') }} />
        <button type="submit">Add order</button>
      </form>
      {formError && <p className="error" role="alert">{formError}</p>}
      <div className="row">
        {['all', 'active', 'completed'].map(f => (
          <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>
      <section ref={resultsRef}>
        <p>{summary}</p>
        {loading && <Spinner />}
        {error && <p className="error">{error} <button onClick={refetch}>Retry</button></p>}
        {!loading && !error && <OrderList items={visible} onToggle={toggle} />}
      </section>
    </>
  )
}