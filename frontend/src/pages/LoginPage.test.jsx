import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import LoginPage from './LoginPage'
import { useAuth } from '../auth/useAuth'
import { useLocation, useNavigate } from 'react-router'

vi.mock('../auth/useAuth', () => ({
  useAuth: vi.fn(),
}))

vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    Link: ({ to, children, ...props }) => (
      <a href={to} {...props}>
        {children}
      </a>
    ),
    useLocation: vi.fn(),
    useNavigate: vi.fn(),
  }
})

describe('LoginPage', () => {
  let login
  let navigate

  beforeEach(() => {
    vi.clearAllMocks()

    login = vi.fn().mockResolvedValue({})
    navigate = vi.fn()

    useAuth.mockReturnValue({ login })
    useNavigate.mockReturnValue(navigate)

    useLocation.mockReturnValue({
      state: {
        from: { pathname: '/change-password' },
        message: 'Your password has been changed. Please sign in again.',
      },
    })
  })

  async function submitLogin() {
    const user = userEvent.setup()

    render(<LoginPage />)

    await user.type(
      screen.getByLabelText(/email or phone/i),
      'user@example.com',
    )

    await user.type(
      screen.getByLabelText(/^password$/i),
      'SomeValidPassword123!',
    )

    await user.click(
      screen.getByRole('button', { name: 'Sign in' }),
    )

    await waitFor(() => {
      expect(login).toHaveBeenCalledTimes(1)
    })
  }

  it('redirects to dashboard after login when previous path was change-password', async () => {
    await submitLogin()

    expect(navigate).toHaveBeenCalledWith('/dashboard', {
      replace: true,
    })
  })

  it('preserves a valid saved destination after login', async () => {
    useLocation.mockReturnValue({
      state: {
        from: { pathname: '/contacts' },
      },
    })

    await submitLogin()

    expect(navigate).toHaveBeenCalledWith('/contacts', {
      replace: true,
    })
  })

  it('displays the password change success message', () => {
    render(<LoginPage />)

    expect(screen.getByRole('status').textContent).toContain(
      'Your password has been changed',
    )
  })
})