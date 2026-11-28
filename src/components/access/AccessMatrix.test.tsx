import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { AccessPermissionDto } from '@/api/types'
import { AccessMatrix } from './AccessMatrix'

const catalog: AccessPermissionDto[] = [
  {
    accessId: 'BOOKING_VIEW',
    module: 'Bookings',
    resource: 'Bookings',
    action: 'view',
    label: 'View bookings',
    sortOrder: 1,
    platformOnly: false,
    active: true,
  },
  {
    accessId: 'BOOKING_EDIT',
    module: 'Bookings',
    resource: 'Bookings',
    action: 'edit',
    label: 'Edit bookings',
    sortOrder: 2,
    platformOnly: false,
    active: true,
  },
  {
    accessId: 'USER_VIEW',
    module: 'Users',
    resource: 'Users',
    action: 'view',
    label: 'View users',
    sortOrder: 3,
    platformOnly: false,
    active: true,
  },
]

describe('AccessMatrix', () => {
  it('shows partial selections and accurate grant counts', () => {
    render(
      <AccessMatrix catalog={catalog} granted={new Set(['BOOKING_VIEW'])} onChange={vi.fn()} />,
    )

    expect(screen.getByText('1 of 3 granted')).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Every permission on Bookings' })).toHaveProperty(
      'indeterminate',
      true,
    )
    expect(
      screen.getByRole('checkbox', { name: 'Every permission under Bookings' }),
    ).toHaveProperty('indeterminate', true)
  })

  it('selects and clears all permissions for the visible search results', () => {
    const onChange = vi.fn()
    render(<AccessMatrix catalog={catalog} granted={new Set()} onChange={onChange} />)

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search screens' }), {
      target: { value: 'Users' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Select all' }))
    expect(onChange).toHaveBeenLastCalledWith(new Set(['USER_VIEW']))

    fireEvent.click(screen.getByRole('button', { name: 'Clear all' }))
    expect(onChange).toHaveBeenLastCalledWith(new Set())
  })

  it('keeps locked permissions granted when clearing a group', () => {
    const onChange = vi.fn()
    render(
      <AccessMatrix
        catalog={catalog}
        granted={new Set(['BOOKING_VIEW', 'BOOKING_EDIT'])}
        lockedAccessIds={['BOOKING_VIEW']}
        onChange={onChange}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Clear all' }))
    expect(onChange).toHaveBeenLastCalledWith(new Set(['BOOKING_VIEW']))
  })
})
