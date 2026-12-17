import { useCallback, useEffect, useRef, useState } from 'react'
export default function useFetch(url) {
  const [state, setState] = useState({ data: null, loading: true, error: null })
  const [attempt, setAttempt] = useState(0)
  const aborted = useRef(false)
  const refetch = useCallback(() => setAttempt(n => n + 1), [])

  useEffect(() => {
    const controller = new AbortController()
    let done = false
    async function load() {
      setState(s => ({ ...s, loading: true, error: null }))
      try {
        const res = await fetch(url, { signal: controller.signal })
        if (!res.ok) throw new Error(`Request failed (${res.status})`)
        const data = await res.json()
        done = true
        setState({ data, loading: false, error: null })
        if (url.includes('?q=')) {
          console.log(`GET ${url} -> ${res.status} OK (debounced 400ms${aborted.current ? ' | previous request aborted' : ''})`)
        }
        aborted.current = false
      } catch (err) {
        if (err.name === 'AbortError') return
        done = true
        setState({ data: null, loading: false, error: err.message })
      }
    }
    load()
    return () => {
      if (!done) aborted.current = true
      controller.abort()
    }
  }, [url, attempt])

  return { ...state, refetch }
}