import { API_BASE_URL } from '../config/apiConfig'
import { getToken } from '../auth/authStorage'

export class ApiError extends Error {
  constructor(status, message, errors = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

export async function apiRequest(path, options = {}) {
  if (typeof path !== 'string' || !path.trim()) {
    throw new TypeError('API request path must be a non-empty string')
  }

  const {
    method = 'GET',
    headers = {},
    body,
    auth = true,
    ...fetchOptions
  } = options

  const normalizedPath = path.startsWith('/')
    ? path
    : `/${path}`

  const requestHeaders = new Headers(headers)

  if (auth && !requestHeaders.has('Authorization')) {
    const token = getToken()

    if (token) {
      requestHeaders.set('Authorization', `Bearer ${token}`)
    }
  }

  let requestBody = body

  if (body !== undefined && body !== null) {
    if (body instanceof FormData) {
      // Let the browser set the multipart Content-Type boundary.
    } else if (typeof body === 'object') {
      requestBody = JSON.stringify(body)

      if (!requestHeaders.has('Content-Type')) {
        requestHeaders.set('Content-Type', 'application/json')
      }
    }
  }

  let response

  try {
    response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
      ...fetchOptions,
      method,
      headers: requestHeaders,
      body: requestBody,
    })
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw error
    }

    throw new ApiError(
      0,
      'Unable to connect to the server. Please check your connection.',
    )
  }

  const responseText = await response.text()
  let responseData = null

  if (responseText) {
    try {
      responseData = JSON.parse(responseText)
    } catch {
      responseData = responseText
    }
  }

  if (!response.ok) {
    const message =
      typeof responseData?.message === 'string'
        ? responseData.message
        : `Request failed with status ${response.status}`

    throw new ApiError(
      response.status,
      message,
      responseData?.errors ?? null,
    )
  }

  return responseData
}