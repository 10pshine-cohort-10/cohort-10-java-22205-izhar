const TOKEN_KEY = 'cms_auth_token'
const USER_ID_KEY = 'cms_user_id'

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (typeof token !== 'string' || !token.trim()) {
    throw new TypeError('A valid authentication token is required')
  }

  sessionStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY)
}

export function getUserId() {
  const userId = sessionStorage.getItem(USER_ID_KEY)
  return userId ? Number(userId) : null
}

export function setUserId(userId) {
  if (
    !Number.isSafeInteger(userId) ||
    userId <= 0
  ) {
    throw new TypeError('A valid user ID is required')
  }

  sessionStorage.setItem(USER_ID_KEY, String(userId))
}

export function clearUserId() {
  sessionStorage.removeItem(USER_ID_KEY)
}

export function clearAuthStorage() {
  clearToken()
  clearUserId()
}