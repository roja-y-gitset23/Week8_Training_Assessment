import { useState } from 'react'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import OrderStats from './components/OrderStats.jsx'
import OrderPanel from './components/OrderPanel.jsx'
import PerfTable from './components/PerfTable.jsx'
import VirtualList from './components/VirtualList.jsx'
import CrashWidget from './components/CrashWidget.jsx'
import Modal from './components/Modal.jsx'

export default function App() {
  const [open, setOpen] = useState(false)
  const widgets = [OrderStats, OrderPanel, CrashWidget, PerfTable, VirtualList]
  return (
    <main>
      <h1>Order operations</h1>
      <button onClick={() => setOpen(true)}>Open modal</button>
      {widgets.map(Widget => (
        <ErrorBoundary key={Widget.name}><section><Widget /></section></ErrorBoundary>
      ))}
      {open && (
        <Modal title="Shift notes" onClose={() => setOpen(false)}>
          <p>Press Escape, click the backdrop, or use Close.</p>
        </Modal>
      )}
    </main>
  )
}