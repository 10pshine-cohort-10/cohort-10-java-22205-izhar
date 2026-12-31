
import { Link, Navigate, Route, Routes } from 'react-router'

import { useAuth } from './auth/useAuth'
import ProtectedRoute from './auth/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import ContactsPage from './pages/ContactsPage'
import ContactFormPage from './pages/ContactFormPage'
import ContactDetailsPage from './pages/ContactDetailsPage'
import ChangePasswordPage from './pages/ChangePasswordPage'

function HomePage() {
  const { isAuthenticated } = useAuth()

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-12">
      <section className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
        <header className="mb-12 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 font-semibold text-white">
              CM
            </div>
            <span className="font-semibold tracking-tight text-slate-900">
              Contact Management System
            </span>
          </div>

          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
            Foundation
          </span>
        </header>

        <div className="max-w-xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-blue-700">
            React application
          </p>

          <h1 className="text-3xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            A better foundation for managing contacts.
          </h1>

          <p className="mt-5 text-base leading-7 text-slate-600">
            Manage your contacts through a secure and simple application.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/login"
              className="rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
            >
              Sign in
            </Link>

            <Link
              to="/register"
              className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Create account
            </Link>
          </div>

          <div className="mt-10 border-t border-slate-100 pt-6">
            <p className="text-sm font-medium text-slate-800">
              Current foundation
            </p>

            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li>✓ React application initialized</li>
              <li>✓ Vite development environment configured</li>
              <li>✓ Routing foundation configured</li>
              <li>✓ Tailwind CSS styling system configured</li>
              <li>✓ Backend API proxy configured</li>
            </ul>
          </div>
        </div>
      </section>
    </main>
  )
}

function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
      <div className="text-center">
        <h1 className="text-3xl font-semibold text-slate-900">
          Page not found
        </h1>

        <p className="mt-3 text-slate-600">
          The requested page does not exist.
        </p>

        <Link
          to="/"
          className="mt-5 inline-block font-medium text-blue-700 hover:text-blue-800"
        >
          Back to home
        </Link>
      </div>
    </main>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/change-password"
        element={
          <ProtectedRoute>
            <ChangePasswordPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/contacts"
        element={
          <ProtectedRoute>
            <ContactsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/contacts/new"
        element={
          <ProtectedRoute>
            <ContactFormPage key="create" />
          </ProtectedRoute>
        }
      />

      <Route
        path="/contacts/:id/edit"
        element={
          <ProtectedRoute>
            <ContactFormPage key="edit" />
          </ProtectedRoute>
        }
      />

      <Route
        path="/contacts/:id"
        element={
          <ProtectedRoute>
            <ContactDetailsPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
