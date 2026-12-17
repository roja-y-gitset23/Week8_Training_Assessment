import axios from 'axios'
export const baseURL = import.meta.env.VITE_API_URL
let accessToken = null // memory only; refresh token is an httpOnly cookie
let refreshing = null
let onExpired = () => {}
export const getToken = () => accessToken
export const setOnExpired = fn => { onExpired = fn }
export const api = axios.create({ baseURL, withCredentials: true, timeout: 10000 })

api.interceptors.request.use(config => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  return config
})

// one shared promise, so parallel 401s wait for a single refresh
export function refresh() {
  refreshing ??= axios.post(`${baseURL}/auth/refresh`, null, { withCredentials: true, timeout: 10000 })
    .then(res => { accessToken = res.data.accessToken; return res.data })
    .finally(() => { refreshing = null })
  return refreshing
}

api.interceptors.response.use(res => res, async error => {
  const { config, response } = error
  if (response?.status !== 401 || config._retried || config.url.startsWith('/auth/')) throw error
  config._retried = true
  const first = !refreshing
  try {
    await refresh()
  } catch {
    accessToken = null
    onExpired()
    throw error
  }
  if (first) console.log('Expired token (401) -> POST /api/auth/refresh -> 200 OK (queued requests retried)')
  return api(config)
})

export async function authenticate(mode, body) {
  const { data } = await api.post(`/auth/${mode}`, body)
  accessToken = data.accessToken
  return data.user
}
export async function logout() {
  try { await api.post('/auth/logout') } finally { accessToken = null }
}