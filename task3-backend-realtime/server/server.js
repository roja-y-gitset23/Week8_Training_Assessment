import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import jwt from 'jsonwebtoken'
import multer from 'multer'
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'node:http'
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { Server } from 'socket.io'

const { ACCESS_SECRET, REFRESH_SECRET, CLIENT_ORIGIN } = process.env
const users = new Map(), sessions = new Set() // in-memory store
const items = Array.from({ length: 57 }, (_, i) => ({ id: i + 1, name: `Order ${i + 1}`, amount: (i * 37) % 500, status: 'new', version: 1 }))
const app = express()
app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }), express.json(), cookieParser())
app.use((req, res, next) => {
  res.on('finish', () => console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode}`))
  next()
})

const access = email => jwt.sign({ email }, ACCESS_SECRET, { expiresIn: '30s' }) // short for demo
const cookie = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/api/auth' }
function startSession(res, email, status = 200) {
  const token = jwt.sign({ email }, REFRESH_SECRET, { expiresIn: '1d' })
  sessions.add(token)
  res.cookie('refresh', token, cookie).status(status).json({ accessToken: access(email), user: { email } })
}
function auth(req, res, next) {
  try {
    req.user = jwt.verify(req.headers.authorization?.split(' ')[1], ACCESS_SECRET)
    next()
  } catch {
    res.status(401).json({ message: 'Token expired or missing' })
  }
}

app.get('/api/health', (req, res) => res.json({ status: 'ok', db: 'connected' }))

app.post('/api/auth/register', (req, res) => {
  const { email = '', password = '' } = req.body || {}
  const errors = {}
  if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Enter a valid email.'
  if (password.length < 8) errors.password = 'Use at least 8 characters.'
  if (Object.keys(errors).length) return res.status(400).json({ errors })
  if (users.has(email)) return res.status(422).json({ errors: { email: 'Email already registered.' } })
  const salt = randomBytes(16)
  users.set(email, { salt, hash: scryptSync(password, salt, 32) })
  startSession(res, email, 201)
})
app.post('/api/auth/login', (req, res) => {
  const { email = '', password = '' } = req.body || {}
  const u = users.get(email)
  if (!u || !timingSafeEqual(u.hash, scryptSync(password, u.salt, 32)))
    return res.status(422).json({ errors: { password: 'Wrong email or password.' } })
  startSession(res, email)
})
app.post('/api/auth/refresh', (req, res) => {
  const token = req.cookies.refresh
  try {
    if (!sessions.has(token)) throw new Error('revoked')
    const { email } = jwt.verify(token, REFRESH_SECRET)
    res.json({ accessToken: access(email), user: { email } })
  } catch {
    res.status(401).json({ message: 'Please log in' })
  }
})
app.post('/api/auth/logout', (req, res) => {
  sessions.delete(req.cookies.refresh)
  res.clearCookie('refresh', cookie).status(204).end()
})

app.get('/api/items', auth, (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1)
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10))
  const search = String(req.query.search || '').toLowerCase()
  const sort = String(req.query.sort || 'id')
  const key = sort.replace('-', ''), dir = sort.startsWith('-') ? -1 : 1
  const found = items.filter(i => i.name.toLowerCase().includes(search))
    .sort((a, b) => ((key === 'amount' ? a.amount - b.amount : a.id - b.id) * dir))
  res.json({ items: found.slice((page - 1) * limit, page * limit), total: found.length, page, totalPages: Math.max(1, Math.ceil(found.length / limit)) })
})

fs.mkdirSync('uploads', { recursive: true })
const upload = multer({
  storage: multer.diskStorage({ destination: 'uploads', filename: (req, f, cb) => cb(null, Date.now() + path.extname(f.originalname).toLowerCase()) }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, f, cb) => {
    const ok = /\.(png|jpe?g|pdf)$/i.test(f.originalname) && ['image/png', 'image/jpeg', 'application/pdf'].includes(f.mimetype)
    cb(ok ? null : new Error('Only PNG, JPG or PDF.'), ok)
  },
})
app.use('/uploads', express.static('uploads'))
app.post('/api/upload', auth, upload.single('file'), (req, res) =>
  req.file ? res.status(201).json({ url: `/uploads/${req.file.filename}` }) : res.status(400).json({ message: 'No file.' }))
app.use((err, req, res, next) => res.status(422).json({ message: err.message }))

const server = createServer(app)
const io = new Server(server, { cors: { origin: CLIENT_ORIGIN, credentials: true } })
io.use((socket, next) => {
  try { jwt.verify(socket.handshake.auth.token, ACCESS_SECRET); next() } catch { next(new Error('unauthorized')) }
})
let eventId = 0
setInterval(() => {
  const item = items[Math.floor(Math.random() * 10)]
  item.status = ['packed', 'shipped', 'delayed'][eventId % 3]
  item.version++
  io.emit('order', { eventId: `${Date.now()}-${++eventId}`, item: { ...item } })
}, 5000)
server.listen(4000, () => console.log('API on http://localhost:4000'))