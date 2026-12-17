import { useEffect, useState } from 'react'
import { logout, refresh, setOnExpired } from './services/api.js'
import HealthBanner from './components/HealthBanner.jsx'
import AuthForm from './components/AuthForm.jsx'
import ItemsTable from './components/ItemsTable.jsx'
import Uploader from './components/Uploader.jsx'

export default function App() {
  const [user, setUser] = useState(null)
  const clear = () => {
    setUser(null) // unmounting the widgets drops their cached data
    window.history.replaceState(null, '', '/')
  }
  useEffect(() => {
    setOnExpired(clear)
    refresh().then(d => setUser(d.user)).catch(() => {})
  }, [])

  return (
    <main>
      <h1>Order operations</h1>
      <HealthBanner />
      {!user ? <AuthForm onAuth={setUser} /> : (
        <>
          <p>{user.email} <button onClick={() => logout().finally(clear)}>Logout</button></p>
          <ItemsTable />
          <Uploader />
        </>
      )}
    </main>
  )
}