
import { useState } from 'react'
import { useNavigate } from 'react-router'

import { useAuth } from '../auth/useAuth'

const SUCCESS_MESSAGE =
  'Your password has been changed. Please sign in again.'

function validatePassword(currentPassword, newPassword, confirmPassword) {
  if (!currentPassword || !newPassword || !confirmPassword) {
    return 'Please complete all password fields.'
  }

  if (newPassword.length < 8 || newPassword.length > 72) {
    return 'New password must be between 8 and 72 characters.'
  }

  const passwordBytes = new TextEncoder().encode(newPassword).length

  if (passwordBytes > 72) {
    return 'New password must not exceed 72 UTF-8 bytes.'
  }

  if (newPassword === currentPassword) {
    return 'New password must be different from your current password.'
  }

  if (newPassword !== confirmPassword) {
    return 'New password and confirmation do not match.'
  }

  return ''
}

export default function ChangePasswordPage() {
  const { changePassword } = useAuth()
  const navigate = useNavigate()

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPasswords, setShowPasswords] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const validationError = validatePassword(
      currentPassword,
      newPassword,
      confirmPassword,
    )

    if (validationError) {
      setError(validationError)
      return
    }

    try {
      setIsSubmitting(true)

      await changePassword({
        currentPassword,
        newPassword,
      })

      navigate('/login', {
        replace: true,
        state: { message: SUCCESS_MESSAGE },
      })
    } catch (err) {
      setError(err.message || 'Unable to change your password. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <header className="mb-8">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-700 font-semibold text-white">
            CM
          </div>

          <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
            Account security
          </p>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            Change password
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Update your account password. You will need to sign in again
            after the change.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="currentPassword"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Current password
            </label>

            <input
              id="currentPassword"
              type={showPasswords ? 'text' : 'password'}
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              maxLength={72}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="newPassword"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              New password
            </label>

            <input
              id="newPassword"
              type={showPasswords ? 'text' : 'password'}
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              maxLength={72}
              required
              aria-describedby="password-requirements"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />

            <p
              id="password-requirements"
              className="mt-2 text-xs leading-5 text-slate-500"
            >
              Use 8–72 characters and no more than 72 UTF-8 bytes.
            </p>
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Confirm new password
            </label>

            <input
              id="confirmPassword"
              type={showPasswords ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              maxLength={72}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <button
              type="button"
              onClick={() => setShowPasswords((visible) => !visible)}
              aria-pressed={showPasswords}
              className="text-sm font-medium text-blue-700 hover:text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {showPasswords ? 'Hide passwords' : 'Show passwords'}
            </button>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            {isSubmitting ? 'Updating password...' : 'Update password'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="mt-6 w-full text-center text-sm font-medium text-slate-600 transition hover:text-slate-900"
        >
          Back to dashboard
        </button>
      </section>
    </main>
  )
}
