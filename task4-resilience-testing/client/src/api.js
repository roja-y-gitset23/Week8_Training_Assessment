import axios from 'axios'
const baseURL = import.meta.env.VITE_API_URL
let token = null, refreshing = null
export const api = axios.create({ baseURL, withCredentials: true, timeout: 10000 })

api.interceptors.request.use(c => { if (token) c.headers.Authorization = `Bearer ${token}`; return c })

function refresh() {
  refreshing ??= axios.post(`${baseURL}/auth/refresh`, null, { withCredentials: true })
    .then(r => { token = r.data.accessToken })
    .finally(() => { refreshing = null })
  return refreshing
}

api.interceptors.response.use(res => {
  if (res.config.retries) console.log(`${res.config.method.toUpperCase()} /api${res.config.url} (503) -> Retried ${res.config.retries}x -> ${res.status} OK`)
  return res
}, async error => {
  const { config, response } = error
  const status = response?.status
  if (status === 401 && !config.refreshed && !config.url.startsWith('/auth/')) {
    config.refreshed = true
    await refresh()
    return api(config)
  }
  const safe = ['get', 'delete'].includes(config.method) || config.headers['Idempotency-Key']
  if ([502, 503].includes(status) && safe && (config.retries ?? 0) < 3) {
    config.retries = (config.retries ?? 0) + 1
    await new Promise(r => setTimeout(r, 500 * 2 ** (config.retries - 1)))
    return api(config)
  }
  if (status === 429) error.cooldown = Number(response.headers['retry-after']) || 30
  throw error
})

export async function login(body) { token = (await api.post('/auth/login', body)).data.accessToken }
export async function logout() { try { await api.post('/auth/logout') } finally { token = null } }

const pending = new Map() // in-flight guard
export function postOnce(url, body) {
  const id = url + JSON.stringify(body)
  if (!pending.has(id)) {
    const request = api.post(url, body, { headers: { 'Idempotency-Key': crypto.randomUUID() } })
      .finally(() => pending.delete(id))
    pending.set(id, request)
  }
  return pending.get(id)
}