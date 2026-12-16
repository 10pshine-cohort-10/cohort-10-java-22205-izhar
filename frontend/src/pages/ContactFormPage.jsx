
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'

import {
  createContact,
  getContactById,
  updateContact,
} from '../services/contactService'

export default function ContactFormPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEditMode = Boolean(id)
  const mountedRef = useRef(false)

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [title, setTitle] = useState('')
  const [emails, setEmails] = useState([])
  const [phones, setPhones] = useState([])
  const [loading, setLoading] = useState(isEditMode)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [contactLoaded, setContactLoaded] = useState(!isEditMode)
  const [loadAttempt, setLoadAttempt] = useState(0)

  useEffect(() => {
    mountedRef.current = true

    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    if (!isEditMode) return undefined

    let cancelled = false

    async function loadContact() {
      setLoading(true)
      setError('')
      setContactLoaded(false)

      try {
        const contact = await getContactById(id)

        if (!cancelled) {
          setFirstName(contact.firstName ?? '')
          setLastName(contact.lastName ?? '')
          setTitle(contact.title ?? '')
          setEmails(
            (contact.emails ?? []).map((email) => ({
              emailAddress: email.emailAddress ?? '',
              label: email.label ?? '',
            })),
          )
          setPhones(
            (contact.phones ?? []).map((phone) => ({
              phoneNumber: phone.phoneNumber ?? '',
              label: phone.label ?? '',
            })),
          )
          setContactLoaded(true)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load contact.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadContact()

    return () => {
      cancelled = true
    }
  }, [id, isEditMode, loadAttempt])

  function updateEmail(index, field, value) {
    setEmails((current) =>
      current.map((email, i) =>
        i === index ? { ...email, [field]: value } : email,
      ),
    )
  }

  function updatePhone(index, field, value) {
    setPhones((current) =>
      current.map((phone, i) =>
        i === index ? { ...phone, [field]: value } : phone,
      ),
    )
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!firstName.trim() || !lastName.trim()) {
      setError('First name and last name cannot be empty.')
      return
    }

    const validEmails = emails.filter(
      (email) => email.emailAddress.trim() || email.label.trim(),
    )

    const validPhones = phones.filter(
      (phone) => phone.phoneNumber.trim() || phone.label.trim(),
    )

    const incompleteEmail = validEmails.some(
      (email) => !email.emailAddress.trim() || !email.label.trim(),
    )

    const incompletePhone = validPhones.some(
      (phone) => !phone.phoneNumber.trim() || !phone.label.trim(),
    )

    if (incompleteEmail || incompletePhone) {
      setError(
        'Please complete both the value and label for each email and phone.',
      )
      return
    }

    const payload = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      title: title.trim() || null,
      emails: validEmails.map((email) => ({
        emailAddress: email.emailAddress.trim(),
        label: email.label.trim(),
      })),
      phones: validPhones.map((phone) => ({
        phoneNumber: phone.phoneNumber.trim(),
        label: phone.label.trim(),
      })),
    }

    setSaving(true)

    try {
      if (isEditMode) {
        await updateContact(id, payload)

        if (mountedRef.current) {
          navigate(`/contacts/${encodeURIComponent(id)}`, { replace: true })
        }
      } else {
        await createContact(payload)

        if (mountedRef.current) {
          navigate('/contacts')
        }
      }
    } catch (err) {
      if (mountedRef.current) {
        setError(
          err.message ||
            `Unable to ${isEditMode ? 'update' : 'create'} contact. Please try again.`,
        )
      }
    } finally {
      if (mountedRef.current) {
        setSaving(false)
      }
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm text-slate-500" role="status">
          Loading contact...
        </p>
      </main>
    )
  }

  if (isEditMode && !contactLoaded) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-10">
        <div className="mx-auto max-w-3xl rounded-xl bg-white p-8">
          <p role="alert" className="text-sm text-red-700">
            {error || 'Unable to load contact.'}
          </p>

          <div className="mt-4 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => setLoadAttempt((attempt) => attempt + 1)}
              className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
            >
              Retry
            </button>

            <Link
              to="/contacts"
              className="inline-flex items-center font-medium text-blue-700"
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
        <header className="mb-8 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              {isEditMode ? 'Edit Contact' : 'Add Contact'}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {isEditMode
                ? 'Update the contact information below.'
                : 'Enter the contact information below.'}
            </p>
          </div>

          <Link
            to={isEditMode ? `/contacts/${encodeURIComponent(id)}` : '/contacts'}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white"
          >
            Cancel
          </Link>
        </header>

        <form
          onSubmit={handleSubmit}
          className="space-y-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <section>
            <h2 className="mb-5 text-lg font-semibold text-slate-900">
              Basic Information
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="firstName"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  First Name *
                </label>
                <input
                  id="firstName"
                  type="text"
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  maxLength={100}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label
                  htmlFor="lastName"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Last Name *
                </label>
                <input
                  id="lastName"
                  type="text"
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  maxLength={100}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="title"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Job Title
                </label>
                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  maxLength={100}
                  placeholder="e.g. Software Engineer"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-600"
                />
              </div>
            </div>
          </section>

          <section className="border-t border-slate-200 pt-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-slate-900">
                Email Addresses
              </h2>

              <button
                type="button"
                onClick={() =>
                  setEmails((current) => [
                    ...current,
                    { emailAddress: '', label: 'Work' },
                  ])
                }
                className="text-sm font-semibold text-blue-700 hover:text-blue-900"
              >
                + Add Email
              </button>
            </div>

            {emails.map((email, index) => (
              <div
                key={index}
                className="mb-4 grid gap-3 rounded-lg bg-slate-50 p-4 sm:grid-cols-[1fr_140px_auto]"
              >
                <div>
                  <label
                    htmlFor={`email-${index}`}
                    className="mb-1 block text-sm text-slate-600"
                  >
                    Email Address
                  </label>
                  <input
                    id={`email-${index}`}
                    type="email"
                    value={email.emailAddress}
                    onChange={(event) =>
                      updateEmail(index, 'emailAddress', event.target.value)
                    }
                    maxLength={255}
                    placeholder="name@example.com"
                    required={Boolean(email.label.trim())}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`email-label-${index}`}
                    className="mb-1 block text-sm text-slate-600"
                  >
                    Label
                  </label>
                  <input
                    id={`email-label-${index}`}
                    type="text"
                    value={email.label}
                    onChange={(event) =>
                      updateEmail(index, 'label', event.target.value)
                    }
                    maxLength={50}
                    placeholder="Work"
                    required={Boolean(email.emailAddress.trim())}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-blue-600"
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setEmails((current) =>
                      current.filter((_, i) => i !== index),
                    )
                  }
                  aria-label={`Remove email ${index + 1}`}
                  className="self-end rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            ))}

            {emails.length === 0 && (
              <p className="text-sm text-slate-500">
                No email addresses added. This section is optional.
              </p>
            )}
          </section>

          <section className="border-t border-slate-200 pt-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-slate-900">
                Phone Numbers
              </h2>

              <button
                type="button"
                onClick={() =>
                  setPhones((current) => [
                    ...current,
                    { phoneNumber: '', label: 'Mobile' },
                  ])
                }
                className="text-sm font-semibold text-blue-700 hover:text-blue-900"
              >
                + Add Phone
              </button>
            </div>

            {phones.map((phone, index) => (
              <div
                key={index}
                className="mb-4 grid gap-3 rounded-lg bg-slate-50 p-4 sm:grid-cols-[1fr_140px_auto]"
              >
                <div>
                  <label
                    htmlFor={`phone-${index}`}
                    className="mb-1 block text-sm text-slate-600"
                  >
                    Phone Number
                  </label>
                  <input
                    id={`phone-${index}`}
                    type="tel"
                    value={phone.phoneNumber}
                    onChange={(event) =>
                      updatePhone(index, 'phoneNumber', event.target.value)
                    }
                    maxLength={30}
                    placeholder="03001234567"
                    required={Boolean(phone.label.trim())}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`phone-label-${index}`}
                    className="mb-1 block text-sm text-slate-600"
                  >
                    Label
                  </label>
                  <input
                    id={`phone-label-${index}`}
                    type="text"
                    value={phone.label}
                    onChange={(event) =>
                      updatePhone(index, 'label', event.target.value)
                    }
                    maxLength={50}
                    placeholder="Mobile"
                    required={Boolean(phone.phoneNumber.trim())}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-blue-600"
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setPhones((current) =>
                      current.filter((_, i) => i !== index),
                    )
                  }
                  aria-label={`Remove phone ${index + 1}`}
                  className="self-end rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            ))}

            {phones.length === 0 && (
              <p className="text-sm text-slate-500">
                No phone numbers added. This section is optional.
              </p>
            )}
          </section>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-6">
            <Link
              to={isEditMode ? `/contacts/${encodeURIComponent(id)}` : '/contacts'}
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving
                ? 'Saving...'
                : isEditMode
                  ? 'Update Contact'
                  : 'Save Contact'}
            </button>
          </div>
        </form>
      </div>
    </main>
  )
}
