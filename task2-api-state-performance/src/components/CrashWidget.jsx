import { useState } from 'react'
export default function CrashWidget() {
  const [crash, setCrash] = useState(false)
  if (crash) throw new Error('Simulated error')
  return <button onClick={() => setCrash(true)}>Simulate widget crash</button>
}