import { useCallback, useEffect, useState } from 'react'
import { api } from '../services/api.js'

export default function HealthBanner() {
  const [state, setState] = useState('checking')
  const check = useCallback(async () => {
    setState('checking')
    try {
      const { data, status } = await api.get('/health')
      console.log(`GET /api/health -> ${status} OK { status: '${data.status}', db: '${data.db}' }`)
      setState('online')
    } catch {
      setState('offline')
    }
  }, [])
  useEffect(() => { check() }, [check])

  if (state === 'offline') return <p className="error" role="alert">Server unreachable. <button onClick={check}>Retry</button></p>
  return <p>API: {state}</p>
}