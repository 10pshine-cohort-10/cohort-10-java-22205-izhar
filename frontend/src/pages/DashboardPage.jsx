
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'

import { useAuth } from '../auth/useAuth'
import { getContacts } from '../services/contactService'

export default function DashboardPage() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const [contacts, setContacts] = useState([])
  const [totalContacts, setTotalContacts] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function fetchDashboardData() {
      setLoading(true)
      setError('')

      try {
        const response = await getContacts({
          page: 0,
          size: 5,
          sort: 'firstName,asc',
        })

        if (!cancelled) {
          setContacts(response.content ?? [])
          setTotalContacts(response.totalElements ?? 0)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load dashboard information.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchDashboardData()

    return () => {
      cancelled = true
    }
  }, [retryCount])

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 font-semibold text-white">
                CM
              </div>
              <div>
                <h1 className="text-lg font-semibold text-slate-900">
                  Contact Management System
                </h1>
                <p className="text-sm text-slate-500">Dashboard</p>
              </div>
            </div>
          </div>

          <nav
            aria-label="Account actions"
            className="flex flex-wrap items-center gap-3"
          >
            <Link
              to="/change-password"
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Change Password
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
            >
              Sign out
            </button>
          </nav>
        </header>

        <section className="mt-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
              Overview
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Welcome to your dashboard
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Manage your personal contacts from one place.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4"
            >
              <p className="text-sm text-red-700">{error}</p>
              <button
                type="button"
                onClick={() => setRetryCount((count) => count + 1)}
                className="rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
              >
                Retry
              </button>
            </div>
          )}

          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-medium text-slate-500">
                Total contacts
              </p>

              {loading ? (
                <p
                  className="mt-3 text-3xl font-semibold text-slate-400"
                  aria-label="Loading contact count"
                >
                  ...
                </p>
              ) : error ? (
                <p className="mt-3 text-2xl font-semibold text-slate-500">
                  Unavailable
                </p>
              ) : (
                <p className="mt-3 text-3xl font-semibold text-slate-900">
                  {totalContacts}
                </p>
              )}

              <p className="mt-2 text-sm text-slate-500">
                Contacts in your account
              </p>

              <Link
                to="/contacts"
                className="mt-5 inline-block text-sm font-semibold text-blue-700 hover:text-blue-900"
              >
                View all contacts →
              </Link>
            </section>

            <section className="flex flex-col justify-between rounded-xl border border-blue-100 bg-blue-50 p-6">
              <div>
                <h3 className="text-lg font-semibold text-blue-950">
                  Add a new contact
                </h3>
                <p className="mt-2 text-sm leading-6 text-blue-800">
                  Save a person's name, email addresses, phone numbers and
                  professional details.
                </p>
              </div>

              <Link
                to="/contacts/new"
                className="mt-5 inline-flex w-fit items-center rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Add Contact
              </Link>
            </section>
          </div>
        </section>

        <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Your contacts
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                A quick overview of your saved contacts
              </p>
            </div>

            <Link
              to="/contacts"
              className="text-sm font-semibold text-blue-700 hover:text-blue-900"
            >
              View all
            </Link>
          </div>

          {loading ? (
            <p className="mt-6 text-sm text-slate-500">
              Loading your contacts...
            </p>
          ) : error ? (
            <p className="mt-6 text-sm text-slate-500">
              Contact preview is unavailable.
            </p>
          ) : contacts.length === 0 ? (
            <div className="mt-6 rounded-lg bg-slate-50 px-5 py-8 text-center">
              <h4 className="font-medium text-slate-800">
                No contacts yet
              </h4>
              <p className="mt-2 text-sm text-slate-500">
                Add your first contact to get started.
              </p>
              <Link
                to="/contacts/new"
                className="mt-4 inline-block text-sm font-semibold text-blue-700 hover:text-blue-900"
              >
                Create your first contact
              </Link>
            </div>
          ) : (
            <ul className="mt-5 divide-y divide-slate-100">
              {contacts.map((contact) => (
                <li
                  key={contact.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-4"
                >
                  <div>
                    <p className="font-medium text-slate-900">
                      {contact.firstName} {contact.lastName}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {contact.title || 'No title provided'}
                    </p>
                  </div>

                  <Link
                    to={`/contacts/${encodeURIComponent(contact.id)}`}
                    className="text-sm font-medium text-blue-700 hover:text-blue-900"
                  >
                    View details
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}
