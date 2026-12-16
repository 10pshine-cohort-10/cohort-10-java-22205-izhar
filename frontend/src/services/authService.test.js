import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiRequest } from '../api/apiClient'
import {
  registerUser,
  loginUser,
  changePassword,
} from './authService'

vi.mock('../api/apiClient', () => ({
  apiRequest: vi.fn(),
}))

describe('authService', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('registers a user without authentication', () => {
    const payload = {
      email: 'test@example.com',
      phone: null,
      password: 'Password123',
    }

    registerUser(payload)

    expect(apiRequest).toHaveBeenCalledWith('/auth/register', {
      method: 'POST',
      body: payload,
      auth: false,
    })
  })

  it('logs in a user without authentication', () => {
    const payload = {
      email: 'test@example.com',
      phone: null,
      password: 'Password123',
    }

    loginUser(payload)

    expect(apiRequest).toHaveBeenCalledWith('/auth/login', {
      method: 'POST',
      body: payload,
      auth: false,
    })
  })

  it('changes password using centralized authentication', () => {
    const payload = {
      currentPassword: 'OldPassword123',
      newPassword: 'NewPassword123',
    }

    changePassword(payload)

    expect(apiRequest).toHaveBeenCalledWith('/auth/change-password', {
      method: 'PUT',
      body: payload,
    })
  })
})