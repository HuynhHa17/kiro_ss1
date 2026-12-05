import { useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchMe, logout, type User } from '../api/client'

export const ME_KEY = ['me'] as const

/** Who is using the store: a guest (user = null), a customer or an admin. */
export function useAuth() {
  const { data, isLoading } = useQuery({ queryKey: ME_KEY, queryFn: fetchMe, staleTime: 60_000, retry: false })
  const user: User | null = data ?? null
  return { user, isLoading, isAdmin: user?.role === 'admin', isGuest: !isLoading && !user }
}

export function useSignOut() {
  const qc = useQueryClient()
  return async () => {
    try { await logout() } finally {
      qc.setQueryData(ME_KEY, null)
      // Drop anything fetched with the old account's rights.
      qc.removeQueries({ queryKey: ['orders'] })
      qc.removeQueries({ queryKey: ['my-orders'] })
      qc.removeQueries({ queryKey: ['overview'] })
    }
  }
}
