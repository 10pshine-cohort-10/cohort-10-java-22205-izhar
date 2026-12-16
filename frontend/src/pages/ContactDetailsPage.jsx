
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'

import { getContactById, deleteContact } from '../services/contactService'

export default function ContactDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const mountedRef = useRef(false)

  const [contact, setContact] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [loadAttempt, setLoadAttempt] = useState(0)

  useEffect(() => {
    mountedRef.current = true

    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function fetchContact() {
      setLoading(true)
      setError('')
      setContact(null)

      try {
        const response = await getContactById(id)

        if (!cancelled) {
          setContact(response)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load contact details.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchContact()

    return () => {
      cancelled = true
    }
  }, [id, loadAttempt])

  async function handleDelete() {
    setDeleting(true)
    setError('')

    try {
      await deleteContact(id)

      if (mountedRef.current) {
        navigate('/contacts', { replace: true })
      }
    } catch (err) {
      if (mountedRef.current) {
        setError(err.message || 'Unable to delete contact.')
        setDeleting(false)
        setConfirmDelete(false)
      }
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm text-slate-500" role="status">
          Loading contact details...
        </p>
      </main>
    )
  }

  if (error && !contact) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-8">
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>

          <div className="mt-5 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => setLoadAttempt((attempt) => attempt + 1)}
              className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
            >
              Retry
            </button>

            <Link
              to="/contacts"
              className="inline-flex items-center font-medium text-blue-700 hover:text-blue-800"
            >
              Back to contacts
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Contact details
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              View your contact information
            </p>
          </div>

          <Link
            to="/contacts"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white"
          >
            Back to contacts
          </Link>
        </header>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                {contact.firstName} {contact.lastName}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {contact.title || 'No title provided'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                to={`/contacts/${encodeURIComponent(id)}/edit`}
                className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
              >
                Edit contact
              </Link>

              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                disabled={deleting}
                className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
              >
                Delete contact
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-4 text-sm text-red-700">
              {error}
            </p>
          )}

          {confirmDelete && (
            <div
              role="group"
              aria-labelledby="delete-confirmation-title"
              className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4"
            >
              <p
                id="delete-confirmation-title"
                className="text-sm font-medium text-red-800"
              >
                Are you sure you want to delete this contact?
              </p>

              <div className="mt-3 flex gap-3">
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800 disabled:opacity-50"
                >
                  {deleting ? 'Deleting...' : 'Yes, delete'}
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  disabled={deleting}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="mt-7">
            <h3 className="font-semibold text-slate-900">
              Email addresses
            </h3>

            {contact.emails?.length > 0 ? (
              <ul className="mt-3 space-y-3">
                {contact.emails.map((email) => (
                  <li
                    key={email.id ?? `${email.emailAddress}-${email.label}`}
                    className="flex flex-wrap justify-between gap-2 rounded-lg bg-slate-50 px-4 py-3"
                  >
                    <span className="break-all text-sm text-slate-800">
                      {email.emailAddress}
                    </span>
                    <span className="text-sm text-slate-500">
                      {email.label}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-slate-500">
                No email addresses added.
              </p>
            )}
          </div>

          <div className="mt-7">
            <h3 className="font-semibold text-slate-900">
              Phone numbers
            </h3>

            {contact.phones?.length > 0 ? (
              <ul className="mt-3 space-y-3">
                {contact.phones.map((phone) => (
                  <li
                    key={phone.id ?? `${phone.phoneNumber}-${phone.label}`}
                    className="flex flex-wrap justify-between gap-2 rounded-lg bg-slate-50 px-4 py-3"
                  >
                    <span className="text-sm text-slate-800">
                      {phone.phoneNumber}
                    </span>
                    <span className="text-sm text-slate-500">
                      {phone.label}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-slate-500">
                No phone numbers added.
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
