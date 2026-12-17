import { afterAll, afterEach, beforeAll, expect, test } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse, delay } from 'msw'
import { setupServer } from 'msw/node'
import { handlers, page } from '../mocks/handlers.js'
import App from '../App.jsx'
import { postOnce } from '../api.js'

const server = setupServer(...handlers)
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
afterEach(() => { cleanup(); server.resetHandlers() })
afterAll(() => server.close())

async function signIn() {
  const user = userEvent.setup()
  render(<App />)
  await user.type(screen.getByLabelText('Email'), 'demo@test.com')
  await user.type(screen.getByLabelText('Password'), 'password123')
  await user.click(screen.getByText('Login'))
  return user
}

test('login body, query params and Authorization header', async () => {
  let body, url, auth
  server.use(
    http.post('*/api/auth/login', async ({ request }) => { body = await request.json(); return HttpResponse.json({ accessToken: 'token-1' }) }),
    http.get('*/api/orders', ({ request }) => { url = new URL(request.url); auth = request.headers.get('authorization'); return HttpResponse.json(page) }),
  )
  await signIn()
  await screen.findByText('Order 1')
  expect(body).toEqual({ email: 'demo@test.com', password: 'password123' })
  expect([url.searchParams.get('page'), url.searchParams.get('limit')]).toEqual(['1', '5'])
  expect(auth).toBe('Bearer token-1')
})

test('create and delete mutations', async () => {
  let body, key, deleted
  server.use(
    http.post('*/api/orders', async ({ request }) => { body = await request.json(); key = request.headers.get('idempotency-key'); return HttpResponse.json({}, { status: 201 }) }),
    http.delete('*/api/orders/:id', ({ params }) => { deleted = params.id; return new HttpResponse(null, { status: 204 }) }),
  )
  const user = await signIn()
  await user.type(await screen.findByLabelText('Order name'), 'New')
  await user.click(screen.getByText('Create'))
  await waitFor(() => expect(body).toEqual({ name: 'New' }))
  expect(key).toBeTruthy()
  await user.click(await screen.findByLabelText('Delete Order 1'))
  await waitFor(() => expect(deleted).toBe('1'))
})

test('401 refreshes and retries', async () => {
  const seen = []
  server.use(http.get('*/api/orders', ({ request }) => {
    seen.push(request.headers.get('authorization'))
    return seen.length === 1 ? new HttpResponse(null, { status: 401 }) : HttpResponse.json(page)
  }))
  await signIn()
  await screen.findByText('Order 1')
  expect(seen).toEqual(['Bearer token-1', 'Bearer token-2'])
})

test('500 shows an alert', async () => {
  server.use(http.get('*/api/orders', () => HttpResponse.json({ detail: 'Server failed' }, { status: 500 })))
  await signIn()
  expect((await screen.findByRole('alert')).textContent).toBe('Server failed')
})

test('503 is retried twice', async () => {
  let calls = 0
  server.use(http.get('*/api/orders', () => (++calls < 3 ? new HttpResponse(null, { status: 503 }) : HttpResponse.json(page))))
  await signIn()
  await screen.findByText('Order 1', {}, { timeout: 4000 })
  expect(calls).toBe(3)
})

test('429 starts cooldown', async () => {
  server.use(http.post('*/api/reports', () => HttpResponse.json({ message: 'Slow down' }, { status: 429, headers: { 'Retry-After': '30' } })))
  const user = await signIn()
  await user.click(await screen.findByText('Request report'))
  expect(await screen.findByText('Cooldown 30s')).toBeTruthy()
})

test('double submit sends one payment', async () => {
  let calls = 0
  server.use(http.post('*/api/payments', async () => { calls++; await delay(50); return HttpResponse.json({}, { status: 201 }) }))
  await Promise.all([postOnce('/payments', { orderId: 1 }), postOnce('/payments', { orderId: 1 })])
  expect(calls).toBe(1)
})