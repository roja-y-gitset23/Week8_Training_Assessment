import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import jwt from 'jsonwebtoken'

const { JWT_SECRET, ALLOWED_ORIGINS = '', DEMO_FAILURES } = process.env
const app = express()
app.use(cors({ origin: ALLOWED_ORIGINS.split(','), credentials: true }), express.json(), cookieParser())
app.use((req, res, next) => { res.on('finish', () => console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode}`)); next() })

let orders = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, name: `Order ${i + 1}` }))
let failures = DEMO_FAILURES === 'true' ? 2 : 0
const replies = new Map() // Idempotency-Key -> saved response
const sign = (type, expiresIn) => jwt.sign({ type }, JWT_SECRET, { expiresIn })
const valid = (token, type) => { try { return jwt.verify(token, JWT_SECRET).type === type } catch { return false } }
const cookie = { httpOnly: true, sameSite: 'lax', secure: true, path: '/api/auth' }

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {}
  if (email !== 'demo@test.com' || password !== 'password123') return res.status(400).json({ detail: 'Wrong email or password' })
  res.cookie('refresh', sign('refresh', '1d'), cookie).json({ accessToken: sign('access', '60s') })
})
app.post('/api/auth/refresh', (req, res) =>
  valid(req.cookies.refresh, 'refresh') ? res.json({ accessToken: sign('access', '60s') }) : res.status(401).json({ message: 'Please log in' }))
app.post('/api/auth/logout', (req, res) => res.clearCookie('refresh', cookie).status(204).end())

app.use('/api', (req, res, next) =>
  valid(req.headers.authorization?.split(' ')[1], 'access') ? next() : res.status(401).json({ message: 'Token expired' }))

function once(req, res, create) {
  const key = req.get('Idempotency-Key')
  if (!key) return res.status(400).json({ message: 'Idempotency-Key required' })
  if (!replies.has(key)) replies.set(key, create())
  res.status(201).json(replies.get(key))
}
app.get('/api/orders', (req, res) => {
  if (failures > 0) { failures--; return res.status(503).json({ message: 'Temporarily unavailable' }) }
  const page = Math.max(1, Number(req.query.page) || 1), limit = Number(req.query.limit) || 5
  res.json({ items: orders.slice((page - 1) * limit, page * limit), page, totalPages: Math.max(1, Math.ceil(orders.length / limit)) })
})
app.post('/api/orders', (req, res) => {
  if (!req.body?.name) return res.status(422).json({ errors: [{ message: 'Name is required' }] })
  once(req, res, () => {
    const order = { id: Math.max(0, ...orders.map(o => o.id)) + 1, name: req.body.name }
    orders.push(order)
    return order
  })
})
app.delete('/api/orders/:id', (req, res) => { orders = orders.filter(o => o.id !== Number(req.params.id)); res.status(204).end() })
app.post('/api/payments', (req, res) => once(req, res, () => ({ paymentId: Date.now() })))
app.post('/api/reports', (req, res) => res.set('Retry-After', '30').status(429).json({ message: 'Too many requests' }))

app.listen(4000, () => console.log('API on http://localhost:4000'))