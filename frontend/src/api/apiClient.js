import { API_BASE_URL } from '../config/apiConfig'
import { getToken } from '../auth/authStorage'

let unauthorizedHandler = null

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === 'function' ? handler : null

  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null
    }
  }
}

export async function apiRequest(path, options = {}) {
  if (
    typeof path !== 'string' ||
    !path.trim() ||
    !path.startsWith('/') ||
    path.startsWith('//')
  ) {
    throw new Error('API request path must be a non-empty string')
  }

  const {
    method = 'GET',
    body,
    headers: customHeaders,
    auth = true,
    ...fetchOptions
  } = options

  const headers = new Headers(customHeaders)

  if (body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json')
  }

  if (auth && !headers.has('Authorization')) {
    const token = getToken()

    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }
  }

  const hasAuthorization = headers.has('Authorization')

  let response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...fetchOptions,
      method,
      headers,
      ...(body !== undefined
        ? {
            body:
              typeof body === 'string' ||
              body instanceof FormData
                ? body
                : JSON.stringify(body),
          }
        : {}),
    })
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw error
    }

    throw new ApiError(
      'Unable to connect to the server. Please check your connection.',
      0,
    )
  }

  let responseText

  try {
    responseText = await response.text()
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw error
    }

    throw new ApiError('Unable to read the server response.', 0)
  }

  let responseData = null

  if (responseText) {
    try {
      responseData = JSON.parse(responseText)
    } catch {
      responseData = responseText
    }
  }

  if (!response.ok) {
    if (
      response.status === 401 &&
      auth &&
      hasAuthorization &&
      unauthorizedHandler
    ) {
      unauthorizedHandler()
    }

    const message =
      typeof responseData === 'object' &&
      responseData !== null &&
      typeof responseData.message === 'string'
        ? responseData.message
        : typeof responseData === 'string' && responseData
          ? responseData
          : 'Something went wrong. Please try again.'

    throw new ApiError(message, response.status)
  }

  return responseData
}
