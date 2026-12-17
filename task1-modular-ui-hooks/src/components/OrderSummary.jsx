import useFetch from '../hooks/useFetch.js'
export default function OrderSummary() {
  const { data, loading, error, refetch } = useFetch('/orders')
  if (loading) return <p>Loading server total…</p>
  if (error) return <p>{error} <button onClick={refetch}>Retry</button></p>
  return <p>Orders on server: {data?.length ?? 0}</p>
}