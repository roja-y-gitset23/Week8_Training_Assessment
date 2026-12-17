import { useEffect, useRef, useState } from 'react'
import { api } from '../services/api.js'

export default function Uploader() {
  const [percent, setPercent] = useState(0)
  const [message, setMessage] = useState('')
  const [url, setUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const controller = useRef(null)
  useEffect(() => () => controller.current?.abort(), [])

  async function upload(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setUrl(''); setPercent(0); setMessage('')
    if (!['image/png', 'image/jpeg', 'application/pdf'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      console.warn(`Invalid ${file.name.slice(file.name.lastIndexOf('.'))} blocked client-side`)
      return setMessage('Choose a PNG, JPG or PDF up to 2 MB.')
    }
    const body = new FormData()
    body.append('file', file)
    controller.current = new AbortController()
    setBusy(true)
    try {
      const { data } = await api.post('/upload', body, {
        signal: controller.current.signal,
        timeout: 0,
        onUploadProgress: p => setPercent(Math.round((p.loaded / p.total) * 100)),
      })
      setUrl(data.url)
      console.log(`POST /api/upload (${file.name}) -> 100% uploaded`)
    } catch (err) {
      setMessage(controller.current.signal.aborted ? 'Upload cancelled.' : err.response?.data?.message ?? 'Upload failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section>
      <input type="file" aria-label="Upload file" onChange={upload} disabled={busy} />
      {busy && <button onClick={() => controller.current.abort()}>Cancel</button>}
      <progress max="100" value={percent} /> {percent}%
      {message && <p className="error">{message}</p>}
      {url && <p>Uploaded: <a href={url} target="_blank" rel="noreferrer">{url}</a></p>}
    </section>
  )
}