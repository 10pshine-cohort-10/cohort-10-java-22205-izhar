import { apiRequest } from '../api/apiClient'

export function getContacts(params = {}) {
  const query = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value))
    }
  })

  const queryString = query.toString()
  const path = queryString
    ? `/contacts?${queryString}`
    : '/contacts'

  return apiRequest(path)
}

export function getContactById(id) {
  return apiRequest(`/contacts/${encodeURIComponent(id)}`)
}

export function createContact(payload) {
  return apiRequest('/contacts', {
    method: 'POST',
    body: payload,
  })
}

export function updateContact(id, payload) {
  return apiRequest(`/contacts/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: payload,
  })
}

export function deleteContact(id) {
  return apiRequest(`/contacts/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}