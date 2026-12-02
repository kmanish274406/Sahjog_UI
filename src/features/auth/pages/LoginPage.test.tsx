import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '@/api'
import type { ContentDto, SettingsDto } from '@/api/types'
import { useAuthStore } from '../store/auth.store'
import { LoginPage } from './LoginPage'

const banners: ContentDto[] = [
  {
    id: 1,
    section: 'banner',
    code: 'main',
    title: 'Welcome home',
    text: 'Trusted experts',
    icon: '',
    sortOrder: 1,
    active: true,
  },
  {
    id: 2,
    section: 'banner',
    code: 'quick',
    title: 'Book in minutes',
    text: 'Pick a time',
    icon: '',
    sortOrder: 2,
    active: true,
  },
  {
    id: 3,
    section: 'banner',
    code: 'hidden',
    title: 'Hidden banner',
    text: '',
    icon: '',
    sortOrder: 3,
    active: false,
  },
]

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

describe('login landing banners', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    useAuthStore.setState({ user: null })
    vi.spyOn(api.catalog, 'content').mockResolvedValue(banners)
    vi.spyOn(api.catalog, 'settings').mockResolvedValue(settings({}))
  })

  it('shows active server banners and lets the visitor navigate them', async () => {
    const user = userEvent.setup()
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })

    const { unmount } = render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </QueryClientProvider>,
    )

    expect(await screen.findByRole('heading', { name: 'Welcome home' })).toBeInTheDocument()
    expect(screen.queryByText('Hidden banner')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Next banner' }))
    expect(screen.getByRole('heading', { name: 'Book in minutes' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Get Started' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Admin & Platform owner' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Vendor' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Technician' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Customer' })).not.toBeInTheDocument()

    unmount()
    queryClient.clear()
  })

  it('uses one admin and platform-owner sign-in with a shared credential form', async () => {
    const user = userEvent.setup()
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </QueryClientProvider>,
    )

    await user.click(await screen.findByRole('button', { name: 'Admin & Platform owner' }))
    expect(screen.getByLabelText('Business code')).toHaveValue('1')
    expect(screen.getByLabelText('Email')).toHaveValue('admin@sahjog.in')
    await user.click(screen.getByRole('button', { name: 'Platform owner' }))
    expect(screen.queryByLabelText('Business code')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveValue('')
    expect(screen.getByLabelText('Password')).toHaveValue('')

    queryClient.clear()
  })

  it('shows other web roles only when the platform owner enables them for the client', async () => {
    vi.spyOn(api.catalog, 'settings').mockResolvedValue(settings({ webVendorLogin: true }))
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </QueryClientProvider>,
    )

    expect(await screen.findByRole('button', { name: 'Vendor' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Technician' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Get Started' })).not.toBeInTheDocument()

    queryClient.clear()
  })
})
