import { http, HttpResponse } from 'msw'
export const page = { items: [{ id: 1, name: 'Order 1' }], page: 1, totalPages: 2 }
export const handlers = [
  http.post('*/api/auth/login', () => HttpResponse.json({ accessToken: 'token-1' })),
  http.post('*/api/auth/refresh', () => HttpResponse.json({ accessToken: 'token-2' })),
  http.get('*/api/orders', () => HttpResponse.json(page)),
  http.post('*/api/orders', () => HttpResponse.json({ id: 2, name: 'New' }, { status: 201 })),
  http.delete('*/api/orders/:id', () => new HttpResponse(null, { status: 204 })),
]