import { useState } from 'react'
import { login, logout } from './api.js'
import { getErrorMessage } from './errors.js'
import Orders from './Orders.jsx'

export default function App() {
  const [signedIn, setSignedIn] = useState(false)
  const [error, setError] = useState('')
  async function submit(e) {
    e.preventDefault()
    try {
      await login(Object.fromEntries(new FormData(e.target)))
      setSignedIn(true)
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }
  if (signedIn) return <><button onClick={() => logout().finally(() => setSignedIn(false))}>Logout</button><Orders /></>
  return (
    <form onSubmit={submit}>
      <input name="email" aria-label="Email" placeholder="Email" />
      <input name="password" aria-label="Password" placeholder="Password" type="password" />
      <button>Login</button>
      {error && <p role="alert">{error}</p>}
    </form>
  )
}