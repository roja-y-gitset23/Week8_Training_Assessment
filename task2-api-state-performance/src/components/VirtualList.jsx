import { useState } from 'react'
const TOTAL = 5000, ROW = 30, HEIGHT = 300, EXTRA = 5
export default function VirtualList() {
  const [top, setTop] = useState(0)
  const start = Math.max(0, Math.floor(top / ROW) - EXTRA)
  const end = Math.min(TOTAL, Math.ceil((top + HEIGHT) / ROW) + EXTRA)
  return (
    <>
      <p>{TOTAL} items, {end - start} in the DOM</p>
      <div className="scroll" tabIndex={0} onScroll={e => setTop(e.currentTarget.scrollTop)}>
        <div style={{ height: TOTAL * ROW, position: 'relative' }}>
          {Array.from({ length: end - start }, (_, i) => start + i).map(n => (
            <div key={n} style={{ position: 'absolute', top: n * ROW, height: ROW }}>Event {n + 1}</div>
          ))}
        </div>
      </div>
    </>
  )
}