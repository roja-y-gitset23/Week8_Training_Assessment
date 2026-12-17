import { useState } from 'react'
import { authenticate } from '../services/api.js'

export default function AuthForm({ onAuth }) {
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  async function submit(e) {
    e.preventDefault()
    const mode = e.nativeEvent.submitter.value
    setErrors({})
    try {
      onAuth(await authenticate(mode, form))
    } catch (err) {
      const { status, data } = err.response ?? {}
      setErrors([400, 422].includes(status) ? data.errors : { form: 'Request failed. Try again.' })
    }
  }
  const field = (name, type) => (
    <div>
      <input type={type} placeholder={name} aria-label={name} value={form[name]} onChange={e => setForm({ ...form, [name]: e.target.value })} />
      {errors[name] && <span className="error">{errors[name]}</span>}
    </div>
  )
  return (
    <section>
      <form onSubmit={submit} noValidate>
        {field('email', 'email')}
        {field('password', 'password')}
        <button value="login">Login</button>
        <button value="register">Register</button>
        {errors.form && <p className="error">{errors.form}</p>}
      </form>
    </section>
  )
}