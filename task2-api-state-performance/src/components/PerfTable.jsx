import { memo, useCallback, useEffect, useMemo, useState } from 'react'
const rows = Array.from({ length: 1000 }, (_, i) => ({ id: i + 1, name: `Item ${i + 1}`, amount: (i * 37) % 1000 }))

function Row({ row, selected, onSelect }) {
  return (
    <tr onClick={() => onSelect(row.id)} aria-selected={selected}>
      <td>{selected ? '✓ ' : ''}{row.id}</td><td>{row.name}</td><td>{row.amount}</td>
    </tr>
  )
}
const MemoRow = memo(Row)

export default function PerfTable() {
  const [seconds, setSeconds] = useState(0)
  const [filter, setFilter] = useState('')
  const [sort, setSort] = useState('id')
  const [selected, setSelected] = useState(null)
  const [optimised, setOptimised] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => setSeconds(s => s + 1), 1000)
    return () => clearInterval(timer)
  }, [])

  const visible = useMemo(
    () => rows.filter(r => r.name.toLowerCase().includes(filter.toLowerCase())).sort((a, b) => a[sort] - b[sort]),
    [filter, sort],
  )
  const select = useCallback(id => setSelected(id), [])
  const memoRows = useMemo(
    () => visible.map(r => <MemoRow key={r.id} row={r} selected={r.id === selected} onSelect={select} />),
    [visible, selected, select],
  )

  return (
    <>
      <p>Timer: {seconds}s</p>
      <label><input type="checkbox" checked={optimised} onChange={e => setOptimised(e.target.checked)} /> Memoization on</label>
      <input aria-label="Filter rows" placeholder="Filter rows" value={filter} onChange={e => setFilter(e.target.value)} />
      <select aria-label="Sort by" value={sort} onChange={e => setSort(e.target.value)}>
        <option value="id">Sort by ID</option><option value="amount">Sort by amount</option>
      </select>
      <div className="scroll">
        <table>
          <thead><tr><th>ID</th><th>Name</th><th>Amount</th></tr></thead>
          <tbody>
            {optimised ? memoRows : visible.map(r => <Row key={r.id} row={r} selected={r.id === selected} onSelect={id => setSelected(id)} />)}
          </tbody>
        </table>
      </div>
    </>
  )
}