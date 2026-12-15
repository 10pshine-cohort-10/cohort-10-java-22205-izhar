import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import { getToken } from '../auth/authStorage'
import { apiRequest, setUnauthorizedHandler } from './apiClient'

vi.mock('../auth/authStorage', () => ({
  getToken: vi.fn(),
}))

vi.mock('../config/apiConfig', () => ({
  API_BASE_URL: '/api',
}))

beforeEach(() => {
  vi.mocked(getToken).mockReturnValue(null)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe('apiRequest', () => {
  it('sends JSON requests with the correct headers', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: 1 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    vi.stubGlobal('fetch', mockFetch)

    const result = await apiRequest('/contacts', {
      method: 'POST',
      body: { firstName: 'Izhar' },
    })

    expect(result).toEqual({ id: 1 })

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/contacts',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ firstName: 'Izhar' }),
      }),
    )

    const requestHeaders = mockFetch.mock.calls[0][1].headers

    expect(requestHeaders.get('Content-Type')).toBe('application/json')
  })

  it('automatically attaches the stored JWT token', async () => {
    vi.mocked(getToken).mockReturnValue('test-jwt-token')

    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: 1 }), { status: 200 }),
    )

    vi.stubGlobal('fetch', mockFetch)

    await apiRequest('/contacts')

    const requestHeaders = mockFetch.mock.calls[0][1].headers

    expect(requestHeaders.get('Authorization')).toBe(
      'Bearer test-jwt-token',
    )
  })

  it('does not attach a token to public requests', async () => {
    vi.mocked(getToken).mockReturnValue('test-jwt-token')

    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ token: 'new-token' }), {
        status: 200,
      }),
    )

    vi.stubGlobal('fetch', mockFetch)

    await apiRequest('/auth/login', {
      method: 'POST',
      body: { email: 'test@example.com', password: 'Password123' },
      auth: false,
    })

    const requestHeaders = mockFetch.mock.calls[0][1].headers

    expect(requestHeaders.has('Authorization')).toBe(false)
  })

  it('preserves an explicitly provided Authorization header', async () => {
    vi.mocked(getToken).mockReturnValue('stored-token')

    const mockFetch = vi.fn().mockResolvedValue(
      new Response(null, { status: 204 }),
    )

    vi.stubGlobal('fetch', mockFetch)

    await apiRequest('/contacts', {
      headers: {
        Authorization: 'Bearer custom-token',
      },
    })

    const requestHeaders = mockFetch.mock.calls[0][1].headers

    expect(requestHeaders.get('Authorization')).toBe(
      'Bearer custom-token',
    )
  })

  it('parses successful JSON responses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: 'Success' }), {
          status: 200,
        }),
      ),
    )

    await expect(apiRequest('/contacts')).resolves.toEqual({
      message: 'Success',
    })
  })

  it('handles empty 204 responses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(null, { status: 204 }),
      ),
    )

    await expect(
      apiRequest('/contacts/1', { method: 'DELETE' }),
    ).resolves.toBeNull()
  })

  it('throws ApiError for HTTP errors', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            status: 401,
            message: 'Authentication is required',
          }),
          { status: 401 },
        ),
      ),
    )

    await expect(apiRequest('/contacts')).rejects.toMatchObject({
      name: 'ApiError',
      status: 401,
      message: 'Authentication is required',
    })
  })

  it('calls the unauthorized handler for authenticated 401 responses', async () => {
    const unauthorizedHandler = vi.fn()
    const removeHandler = setUnauthorizedHandler(unauthorizedHandler)

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            status: 401,
            message: 'Authentication is required',
          }),
          { status: 401 },
        ),
      ),
    )

    try {
      await expect(
        apiRequest('/contacts', {
          headers: {
            Authorization: 'Bearer expired-token',
          },
        }),
      ).rejects.toMatchObject({
        name: 'ApiError',
        status: 401,
      })

      expect(unauthorizedHandler).toHaveBeenCalledTimes(1)
    } finally {
      removeHandler()
    }
  })

  it('does not call the unauthorized handler for public 401 responses', async () => {
    const unauthorizedHandler = vi.fn()
    const removeHandler = setUnauthorizedHandler(unauthorizedHandler)

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            status: 401,
            message: 'Invalid credentials',
          }),
          { status: 401 },
        ),
      ),
    )

    try {
      await expect(
        apiRequest('/auth/login', {
          method: 'POST',
          body: { email: 'test@example.com', password: 'WrongPassword' },
          auth: false,
        }),
      ).rejects.toMatchObject({
        name: 'ApiError',
        status: 401,
      })

      expect(unauthorizedHandler).not.toHaveBeenCalled()
    } finally {
      removeHandler()
    }
  })

  it('converts response body read failures into ApiError', async () => {
    const response = {
      ok: true,
      status: 200,
      headers: new Headers(),
      text: vi.fn().mockRejectedValue(new TypeError('Response body failed')),
    }

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(response),
    )

    await expect(apiRequest('/contacts')).rejects.toMatchObject({
      name: 'ApiError',
      status: 0,
    })
  })

  it('handles network failures', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new TypeError('Network error')),
    )

    await expect(apiRequest('/contacts')).rejects.toMatchObject({
      name: 'ApiError',
      status: 0,
      message: 'Unable to connect to the server. Please check your connection.',
    })
  })

  it('preserves request cancellation errors', async () => {
    const abortError = new DOMException(
      'The request was aborted.',
      'AbortError',
    )

    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(abortError),
    )

    await expect(apiRequest('/contacts')).rejects.toBe(abortError)
  })

  it('rejects invalid request paths', async () => {
    await expect(apiRequest('')).rejects.toThrow(
      'API request path must be a non-empty string',
    )
  })

  it('parses plain-text responses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response('Plain text response', { status: 200 }),
      ),
    )

    await expect(apiRequest('/status')).resolves.toBe(
      'Plain text response',
    )
  })
})
