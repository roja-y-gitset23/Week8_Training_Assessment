import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createOrder, deleteOrder, getOrders, updateOrder } from '../services/api.js'
const key = ['orders']

export const useOrders = () => useQuery({ queryKey: key, queryFn: getOrders })

export function useOrderMutations() {
  const client = useQueryClient()
  const invalidate = () => client.invalidateQueries({ queryKey: key })
  const create = useMutation({ mutationFn: createOrder, onSettled: invalidate })
  const remove = useMutation({ mutationFn: deleteOrder, onSettled: invalidate })
  const toggle = useMutation({
    mutationFn: updateOrder,
    onMutate: async ({ id, done }) => {
      await client.cancelQueries({ queryKey: key })
      const previous = client.getQueryData(key)
      client.setQueryData(key, old => old.map(o => (o.id === id ? { ...o, done } : o)))
      return { previous }
    },
    onError: (err, { id }, context) => {
      client.setQueryData(key, context.previous)
      console.warn(`PATCH /orders/${id} (${err.status}) -> Optimistic change rolled back`)
    },
    onSettled: invalidate,
  })
  return { create, remove, toggle }
}