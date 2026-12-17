import { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { getToken, refresh } from '../services/api.js'

export default function useLiveOrders() {
  const [status, setStatus] = useState('disconnected')
  const [live, setLive] = useState({})
  const seen = useRef(new Set())

  useEffect(() => {
    let timer, delay = 1000
    const socket = io({ auth: cb => cb({ token: getToken() }), reconnectionDelay: 1000, reconnectionDelayMax: 10000 })
    socket.on('connect', () => { delay = 1000; setStatus('connected') })
    socket.on('disconnect', () => setStatus(socket.active ? 'reconnecting' : 'disconnected'))
    socket.io.on('reconnect_attempt', () => setStatus('reconnecting'))
    socket.on('connect_error', () => {
      setStatus('reconnecting')
      if (socket.active) return // socket.io retries by itself
      timer = setTimeout(async () => { // token rejected: refresh, then retry with backoff
        try { await refresh() } catch { /* retry later */ }
        socket.connect()
      }, delay)
      delay = Math.min(delay * 2, 10000)
    })
    socket.on('order', ({ eventId, item }) => {
      if (seen.current.has(eventId)) return
      seen.current.add(eventId)
      setLive(prev => ({ ...prev, [item.id]: item }))
    })
    return () => {
      clearTimeout(timer)
      socket.io.off()
      socket.off()
      socket.disconnect()
    }
  }, [])

  return { status, live }
}