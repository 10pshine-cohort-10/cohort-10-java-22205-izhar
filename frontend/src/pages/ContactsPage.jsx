
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import { useAuth } from '../auth/useAuth'
import { getContacts } from '../services/contactService'

export default function ContactsPage() {
  const { logout } = useAuth()

  const [contacts, setContacts] = useState([])
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function fetchContacts() {
      setLoading(true)
      setError('')

      try {
        const response = await getContacts({
          search: search.trim() || undefined,
          page,
          size: 10,
          sort: 'firstName,asc',
        })

        if (!cancelled) {
          const responseTotalPages = response.totalPages ?? 0
          const lastValidPage = Math.max(0, responseTotalPages - 1)

          if (page > lastValidPage) {
            setContacts([])
            setTotalPages(responseTotalPages)
            setTotalElements(response.totalElements ?? 0)
            setPage(lastValidPage)
            return
          }

          setContacts(response.content ?? [])
          setTotalPages(responseTotalPages)
          setTotalElements(response.totalElements ?? 0)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load contacts.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchContacts()

    return () => {
      cancelled = true
    }
  }, [search, page, retryCount])

  function handleSearch(event) {
    setSearch(event.target.value)
    setPage(0)
  }

  function handleRetry() {
    setRetryCount((count) => count + 1)
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Contacts
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage your personal contacts
            </p>
          </div>

          <div className="flex gap-3">
            <Link
              to="/dashboard"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white"
            >
              Dashboard
            </Link>

            <button
              type="button"
              onClick={logout}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
            >
              Sign out
            </button>
          </div>
        </header>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                All contacts
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {totalElements} contacts found
              </p>
            </div>

            <Link
              to="/contacts/new"
              className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
            >
              + Add contact
            </Link>
          </div>

          <label htmlFor="contact-search" className="sr-only">
            Search contacts
          </label>

          <input
            id="contact-search"
            type="search"
            value={search}
            onChange={handleSearch}
            placeholder="Search by first or last name..."
            maxLength={100}
            className="mb-6 w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />

          {loading && (
            <p className="py-10 text-center text-sm text-slate-500">
              Loading contacts...
            </p>
          )}

          {!loading && error && (
            <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
              <p role="alert">{error}</p>
              <button
                type="button"
                onClick={handleRetry}
                className="mt-3 font-semibold underline"
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && contacts.length === 0 && (
            <div className="rounded-lg bg-slate-50 px-4 py-12 text-center">
              <h3 className="font-medium text-slate-800">
                No contacts found
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                {search.trim()
                  ? 'Try another search term.'
                  : 'Your contacts will appear here once you add them.'}
              </p>

              {!search.trim() && (
                <Link
                  to="/contacts/new"
                  className="mt-4 inline-block font-semibold text-blue-700 hover:text-blue-800"
                >
                  Add your first contact
                </Link>
              )}
            </div>
          )}

          {!loading && !error && contacts.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th scope="col" className="px-3 py-3 font-medium">
                      Name
                    </th>
                    <th scope="col" className="px-3 py-3 font-medium">
                      Title
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {contacts.map((contact) => (
                    <tr
                      key={contact.id}
                      className="border-b border-slate-100 last:border-0"
                    >
                      <td className="px-3 py-4 font-medium text-slate-900">
                        <Link
                          to={`/contacts/${encodeURIComponent(contact.id)}`}
                          className="hover:text-blue-700 hover:underline"
                        >
                          {contact.firstName} {contact.lastName}
                        </Link>
                      </td>

                      <td className="px-3 py-4 text-slate-600">
                        {contact.title || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && !error && totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
              <p className="text-sm text-slate-500">
                Page {page + 1} of {totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={page + 1 >= totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
