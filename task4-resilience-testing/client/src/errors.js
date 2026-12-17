export function getErrorMessage(error) {
  const data = error.response?.data
  if (typeof data?.detail === 'string') return data.detail
  const list = data?.detail ?? data?.errors
  if (list) return Object.values(list).map(e => e.msg ?? e.message ?? e).join(', ')
  return data?.message ?? 'Network error. Try again.'
}