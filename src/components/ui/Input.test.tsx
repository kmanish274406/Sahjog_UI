import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Input } from './Input'

describe('Input', () => {
  it('keeps email input lowercase and disables capitalization helpers', async () => {
    const user = userEvent.setup()
    render(<Input label="Email" type="email" />)

    const email = screen.getByRole('textbox', { name: 'Email' })
    await user.type(email, 'Arvind@Example.com')

    expect(email).toHaveValue('arvind@example.com')
    expect(email).toHaveAttribute('autocapitalize', 'none')
    expect(email).toHaveAttribute('autocorrect', 'off')
    expect(email).toHaveAttribute('spellcheck', 'false')
  })

  it('preserves casing in non-email fields', async () => {
    const user = userEvent.setup()
    render(<Input label="Name" />)

    const name = screen.getByRole('textbox', { name: 'Name' })
    await user.type(name, 'Arvind')

    expect(name).toHaveValue('Arvind')
  })
})
