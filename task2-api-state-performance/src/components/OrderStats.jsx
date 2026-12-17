import { useOrders } from '../query/orders.js'
export default function OrderStats() {
  const { data = [], isFetching } = useOrders()
  const done = data.filter(o => o.done).length
  return <p>Total {data.length}, active {data.length - done}, completed {done}{isFetching && ' (refreshing)'}</p>
}