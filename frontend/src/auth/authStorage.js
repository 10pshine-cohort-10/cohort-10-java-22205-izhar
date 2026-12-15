const TOKEN_KEY = 'cms_auth_token'
const USER_ID_KEY = 'cms_user_id'

let memoryToken = null
let memoryUserId = null

export function getToken() {
  try {
    const token = sessionStorage.getItem(TOKEN_KEY)
    return token ?? memoryToken
  } catch {
    return memoryToken
  }
}

export function setToken(token) {
  if (typeof token !== 'string' || !token.trim()) {
    throw new TypeError('A valid authentication token is required')
  }

  memoryToken = token

  try {
    sessionStorage.setItem(TOKEN_KEY, token)
  } catch {
    // Keep the token in memory when browser storage is unavailable.
  }
}

export function clearToken() {
  memoryToken = null

  try {
    sessionStorage.removeItem(TOKEN_KEY)
  } catch {
    // Memory state is already cleared.
  }
}

export function getUserId() {
  try {
    const storedUserId = sessionStorage.getItem(USER_ID_KEY)
    const userId = storedUserId ?? memoryUserId

    if (userId === null || userId === undefined) {
      return null
    }

    const parsedUserId = Number(userId)

    return Number.isSafeInteger(parsedUserId) && parsedUserId > 0
      ? parsedUserId
      : null
  } catch {
    return memoryUserId
  }
}

export function setUserId(userId) {
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new TypeError('A valid user ID is required')
  }

  memoryUserId = userId

  try {
    sessionStorage.setItem(USER_ID_KEY, String(userId))
  } catch {
    // Keep the user ID in memory when browser storage is unavailable.
  }
}

export function clearUserId() {
  memoryUserId = null

  try {
    sessionStorage.removeItem(USER_ID_KEY)
  } catch {
    // Memory state is already cleared.
  }
}

export function clearAuthStorage() {
  clearToken()
  clearUserId()
}