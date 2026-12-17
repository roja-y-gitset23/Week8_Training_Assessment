import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
export default function Modal({ title = 'Dialog', onClose, children }) {
  const closeRef = useRef(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  useEffect(() => {
    const previous = document.activeElement
    closeRef.current.focus()
    const onKey = e => {
      if (e.key === 'Escape') onCloseRef.current()
      if (e.key === 'Tab') { e.preventDefault(); closeRef.current.focus() } // only one focusable control
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); previous?.focus() }
  }, [])
  return createPortal(
    <div className="backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <h2 id="modal-title">{title}</h2>
        {children}
        <button ref={closeRef} onClick={onClose}>Close</button>
      </div>
    </div>,
    document.getElementById('modal-root'),
  )
}