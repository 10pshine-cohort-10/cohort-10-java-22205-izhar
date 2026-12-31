
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import ChangePasswordPage from './ChangePasswordPage'
import { useAuth } from '../auth/useAuth'
import { useNavigate } from 'react-router'

vi.mock('../auth/useAuth', () => ({
  useAuth: vi.fn(),
}))

vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    useNavigate: vi.fn(),
  }
})

describe('ChangePasswordPage', () => {
  let changePassword
  let navigate

  beforeEach(() => {
    vi.clearAllMocks()

    changePassword = vi.fn().mockResolvedValue({})
    navigate = vi.fn()

    useAuth.mockReturnValue({ changePassword })
    useNavigate.mockReturnValue(navigate)
  })

  async function fillPasswordForm(
    user,
    {
      currentPassword = 'CurrentPass123',
      newPassword = 'NewPassword123',
      confirmPassword = newPassword,
    } = {},
  ) {
    await user.type(screen.getByLabelText('Current password'), currentPassword)
    await user.type(screen.getByLabelText('New password'), newPassword)
    await user.type(
      screen.getByLabelText('Confirm new password'),
      confirmPassword,
    )
  }

  it('renders all password fields', () => {
    render(<ChangePasswordPage />)

    expect(screen.getByLabelText('Current password')).toBeTruthy()
    expect(screen.getByLabelText('New password')).toBeTruthy()
    expect(screen.getByLabelText('Confirm new password')).toBeTruthy()
  })

  it('rejects a new password shorter than eight characters', async () => {
    const user = userEvent.setup()

    render(<ChangePasswordPage />)

    await fillPasswordForm(user, {
      newPassword: 'Short12',
      confirmPassword: 'Short12',
    })

    await user.click(screen.getByRole('button', { name: 'Update password' }))

    expect(screen.getByRole('alert').textContent).toContain(
      'between 8 and 72 characters',
    )
    expect(changePassword).not.toHaveBeenCalled()
  })

  it('rejects a password exceeding 72 UTF-8 bytes', async () => {
    const user = userEvent.setup()

    render(<ChangePasswordPage />)

    const oversizedPassword = 'é'.repeat(37)

    await fillPasswordForm(user, {
      newPassword: oversizedPassword,
      confirmPassword: oversizedPassword,
    })

    await user.click(screen.getByRole('button', { name: 'Update password' }))

    expect(screen.getByRole('alert').textContent).toContain(
      '72 UTF-8 bytes',
    )
    expect(changePassword).not.toHaveBeenCalled()
  })

  it('rejects a password matching the current password', async () => {
    const user = userEvent.setup()

    render(<ChangePasswordPage />)

    await fillPasswordForm(user, {
      currentPassword: 'SamePassword123',
      newPassword: 'SamePassword123',
    })

    await user.click(screen.getByRole('button', { name: 'Update password' }))

    expect(screen.getByRole('alert').textContent).toContain(
      'different from your current password',
    )
    expect(changePassword).not.toHaveBeenCalled()
  })

  it('rejects mismatched password confirmation', async () => {
    const user = userEvent.setup()

    render(<ChangePasswordPage />)

    await fillPasswordForm(user, {
      newPassword: 'NewPassword123',
      confirmPassword: 'DifferentPassword123',
    })

    await user.click(screen.getByRole('button', { name: 'Update password' }))

    expect(screen.getByRole('alert').textContent).toContain(
      'do not match',
    )
    expect(changePassword).not.toHaveBeenCalled()
  })

  it('changes the password and redirects to login', async () => {
    const user = userEvent.setup()

    render(<ChangePasswordPage />)

    await fillPasswordForm(user)

    await user.click(screen.getByRole('button', { name: 'Update password' }))

    await waitFor(() => {
      expect(changePassword).toHaveBeenCalledWith({
        currentPassword: 'CurrentPass123',
        newPassword: 'NewPassword123',
      })
    })

    expect(navigate).toHaveBeenCalledWith('/login', {
      replace: true,
      state: {
        message: 'Your password has been changed. Please sign in again.',
      },
    })
  })

  it('displays an API error without redirecting', async () => {
    const user = userEvent.setup()

    changePassword.mockRejectedValue(
      new Error('Current password is incorrect.'),
    )

    render(<ChangePasswordPage />)

    await fillPasswordForm(user)

    await user.click(screen.getByRole('button', { name: 'Update password' }))

    expect(await screen.findByRole('alert')).toHaveProperty(
      'textContent',
      'Current password is incorrect.',
    )

    expect(navigate).not.toHaveBeenCalled()
  })

  it('toggles password visibility', async () => {
    const user = userEvent.setup()

    render(<ChangePasswordPage />)

    const currentPassword = screen.getByLabelText('Current password')

    expect(currentPassword.type).toBe('password')

    await user.click(screen.getByRole('button', { name: 'Show passwords' }))

    expect(currentPassword.type).toBe('text')

    await user.click(screen.getByRole('button', { name: 'Hide passwords' }))

    expect(currentPassword.type).toBe('password')
  })
})
