import axios from 'axios'
const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL, timeout: 5000 })
const messages = { 401: 'Please sign in again.', 404: 'Order not found.', 500: 'Server error. Try again.' }

api.interceptors.response.use(
  res => res,
  err => {
    const status = err.response?.status ?? 0
    const message = messages[status] ?? (err.code === 'ECONNABORTED' ? 'Request timed out.' : 'Network error.')
    return Promise.reject({ status, message })
  },
)

export const getOrders = ({ signal } = {}) => api.get('/orders', { signal }).then(r => r.data)
export const createOrder = title => api.post('/orders', { title }).then(r => r.data)
export const updateOrder = ({ id, ...patch }) => api.patch(`/orders/${id}`, patch).then(r => r.data)
export const deleteOrder = id => api.delete(`/orders/${id}`).then(r => r.data)