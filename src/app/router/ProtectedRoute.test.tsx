import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { api } from '@/api'
import type { SettingsDto } from '@/api/types'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { ProtectedRoute } from './ProtectedRoute'

const settings = (features: SettingsDto['features']): SettingsDto => ({
  platformFee: 0,
  defaultCommission: 0,
  cancelPercents: [],
  paymentMethods: {},
  onlinePayments: false,
  paymentProvider: '',
  couponCode: '',
  couponAmount: 0,
  referrerReward: 0,
  refereeReward: 0,
  features,
})

function renderProtectedRole(features: SettingsDto['features']) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  vi.spyOn(api.catalog, 'settings').mockResolvedValue(settings(features))
  vi.spyOn(api.auth, 'access').mockResolvedValue([])
  useAuthStore.setState({
    user: { id: 1, name: 'Customer', role: 'customer' },
    token: 'test-token',
    tenant: 'sahjog',
  })

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<ProtectedRoute />}>
            <Route index element={<div>Private workspace</div>} />
          </Route>
          <Route path="/login" element={<div>Sign-in options</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )

  return queryClient
}

afterEach(() => {
  vi.restoreAllMocks()
  useAuthStore.setState({ user: null, token: null })
})

describe('ProtectedRoute web-role access', () => {
  it('refuses a role whose client web-login switch is off', async () => {
    const queryClient = renderProtectedRole({})

    expect(await screen.findByText('Sign-in options')).toBeInTheDocument()
    expect(screen.queryByText('Private workspace')).not.toBeInTheDocument()

    queryClient.clear()
  })

  it('allows a role when its client web-login switch is enabled', async () => {
    const queryClient = renderProtectedRole({ webCustomerLogin: true })

    expect(await screen.findByText('Private workspace')).toBeInTheDocument()
    expect(screen.queryByText('Sign-in options')).not.toBeInTheDocument()

    queryClient.clear()
  })
})
