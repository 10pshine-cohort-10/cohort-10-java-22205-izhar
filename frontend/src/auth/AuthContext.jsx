
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import { AuthContext } from './authContext'
import {
  getToken,
  getUserId,
  setToken,
  setUserId,
  clearAuthStorage,
} from './authStorage'
import { setUnauthorizedHandler } from '../api/apiClient'
import {
  registerUser,
  loginUser,
  changePassword as changePasswordRequest,
} from '../services/authService'

function getInitialSession() {
  const storedToken = getToken()
  const storedUserId = getUserId()

  if (!storedToken || !storedUserId) {
    if (storedToken || storedUserId) {
      clearAuthStorage()
    }

    return { token: null, userId: null }
  }

  return { token: storedToken, userId: storedUserId }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(getInitialSession)
  const authGeneration = useRef(0)

  const { token, userId } = session
  const isAuthenticated = Boolean(token && userId)

  const establishSession = useCallback((response) => {
    if (
      !response ||
      typeof response.token !== 'string' ||
      !response.token.trim() ||
      !Number.isSafeInteger(response.userId) ||
      response.userId <= 0
    ) {
      throw new Error('Invalid authentication response')
    }

    setToken(response.token)
    setUserId(response.userId)
    setSession({
      token: response.token,
      userId: response.userId,
    })

    return response
  }, [])

  const authenticate = useCallback(async (request, payload) => {
    const generation = ++authGeneration.current
    const response = await request(payload)

    if (generation !== authGeneration.current) {
      throw new Error('Authentication request was cancelled.')
    }

    return establishSession(response)
  }, [establishSession])

  const register = useCallback(
    (payload) => authenticate(registerUser, payload),
    [authenticate],
  )

  const login = useCallback(
    (payload) => authenticate(loginUser, payload),
    [authenticate],
  )

  const logout = useCallback(() => {
    authGeneration.current += 1

    try {
      clearAuthStorage()
    } finally {
      setSession({ token: null, userId: null })
    }
  }, [])

  useEffect(() => {
    return setUnauthorizedHandler(logout)
  }, [logout])

  const changePassword = useCallback(async (payload) => {
    const response = await changePasswordRequest(payload)
    logout()
    return response
  }, [logout])

  const value = useMemo(() => ({
    token,
    userId,
    isAuthenticated,
    register,
    login,
    logout,
    changePassword,
  }), [
    token,
    userId,
    isAuthenticated,
    register,
    login,
    logout,
    changePassword,
  ])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
