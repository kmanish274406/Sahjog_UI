import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { env } from '@/config/env'
import { queryClient } from '@/lib/query-client'
import type { AuthSession, AuthUser, Role } from '../types/auth.types'

interface AuthState {
  user: AuthUser | null
  /** Short-lived access token. */
  token: string | null
  /** Renews the access token; valid while the person keeps coming back (see env.idleLogoutMinutes). */
  refreshToken: string | null
  /** Last successful refresh-token rotation, used to renew during long active sessions. */
  lastRefreshAt: number
  /** The business (client) the person signs in to: sent with every call as X-Tenant-Id. */
  tenant: string
  setSession: (session: AuthSession) => void
  setTokens: (token: string, refreshToken: string) => void
  updateUser: (user: Partial<AuthUser>) => void
  setTenant: (tenant: string) => void
  clearSession: () => void
  clearPersistedTokens: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      refreshToken: null,
      lastRefreshAt: 0,
      tenant: env.defaultTenant,
      setSession: ({ user, token, refreshToken }) => {
        // Never let a previous user's cached data show up for the next one.
        queryClient.clear()
        set({ user, token, refreshToken, lastRefreshAt: Date.now() })
      },
      setTokens: (token, refreshToken) => set({ token, refreshToken, lastRefreshAt: Date.now() }),
      updateUser: (user) =>
        set((state) => ({ user: state.user ? { ...state.user, ...user } : null })),
      setTenant: (tenant) => set({ tenant: tenant.trim() || env.defaultTenant }),
      clearSession: () => {
        queryClient.clear()
        set({ user: null, token: null, refreshToken: null, lastRefreshAt: 0 })
      },
      clearPersistedTokens: () => set({ token: null, refreshToken: null, lastRefreshAt: 0 }),
    }),
    {
      name: 'sahjog-auth',
      partialize: (state) => ({
        user: state.user,
        tenant: state.tenant,
        token: null,
        refreshToken: null,
        lastRefreshAt: 0,
      }),
      onRehydrateStorage: () => (state) => state?.clearPersistedTokens(),
    },
  ),
)

/** The signed-in user's role, or null when signed out. */
export const useRole = (): Role | null => useAuthStore((state) => state.user?.role ?? null)
