import { apiRequest } from '../api/apiClient'

export function registerUser(payload) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: payload,
    auth: false,
  })
}

export function loginUser(payload) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: payload,
    auth: false,
  })
}

export function changePassword(payload) {
  return apiRequest('/auth/change-password', {
    method: 'PUT',
    body: payload,
  })
}