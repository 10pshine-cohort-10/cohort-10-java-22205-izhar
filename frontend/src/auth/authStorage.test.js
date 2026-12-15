import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import {
  getToken,
  setToken,
  clearToken,
  getUserId,
  setUserId,
  clearUserId,
  clearAuthStorage,
} from './authStorage'

describe('authStorage', () => {
  let storage

  beforeEach(() => {
    storage = new Map()

    vi.stubGlobal('sessionStorage', {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, String(value)),
      removeItem: (key) => storage.delete(key),
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns null when no token exists', () => {
    expect(getToken()).toBeNull()
  })

  it('stores and retrieves an authentication token', () => {
    setToken('test-jwt-token')

    expect(getToken()).toBe('test-jwt-token')
  })

  it('clears the stored authentication token', () => {
    setToken('test-jwt-token')
    clearToken()

    expect(getToken()).toBeNull()
  })

  it('rejects an empty token', () => {
    expect(() => setToken('')).toThrow(
      'A valid authentication token is required',
    )
  })

  it('rejects a non-string token', () => {
    expect(() => setToken(null)).toThrow(
      'A valid authentication token is required',
    )
  })

  it('stores and retrieves a user ID', () => {
    setUserId(25)

    expect(getUserId()).toBe(25)
  })

  it('returns null when no user ID exists', () => {
    expect(getUserId()).toBeNull()
  })

  it('rejects an invalid user ID', () => {
    expect(() => setUserId(0)).toThrow(
      'A valid user ID is required',
    )
  })

  it('clears the stored user ID', () => {
    setUserId(25)
    clearUserId()

    expect(getUserId()).toBeNull()
  })

  it('clears both token and user ID', () => {
    setToken('test-jwt-token')
    setUserId(25)

    clearAuthStorage()

    expect(getToken()).toBeNull()
    expect(getUserId()).toBeNull()
  })
})