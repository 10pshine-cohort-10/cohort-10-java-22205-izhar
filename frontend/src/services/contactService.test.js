import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiRequest } from '../api/apiClient'
import {
  getContacts,
  getContactById,
  createContact,
  updateContact,
  deleteContact,
} from './contactService'

vi.mock('../api/apiClient', () => ({
  apiRequest: vi.fn(),
}))

describe('contactService', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('fetches contacts with search and pagination parameters', () => {
    getContacts({ search: 'Izhar', page: 0, size: 10 })

    expect(apiRequest).toHaveBeenCalledWith(
      '/contacts?search=Izhar&page=0&size=10',
    )
  })

  it('fetches a contact by ID', () => {
    getContactById(5)

    expect(apiRequest).toHaveBeenCalledWith('/contacts/5')
  })

  it('creates a contact', () => {
    const payload = {
      firstName: 'Izhar',
      lastName: 'Memon',
      title: 'Software Engineer',
      emails: [],
      phones: [],
    }

    createContact(payload)

    expect(apiRequest).toHaveBeenCalledWith('/contacts', {
      method: 'POST',
      body: payload,
    })
  })

  it('updates a contact', () => {
    const payload = {
      firstName: 'Izhar',
      lastName: 'Memon',
      title: 'Developer',
      emails: [],
      phones: [],
    }

    updateContact(5, payload)

    expect(apiRequest).toHaveBeenCalledWith('/contacts/5', {
      method: 'PUT',
      body: payload,
    })
  })

  it('deletes a contact', () => {
    deleteContact(5)

    expect(apiRequest).toHaveBeenCalledWith('/contacts/5', {
      method: 'DELETE',
    })
  })
})