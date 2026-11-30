import { useState } from 'react'
import axios from 'axios'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import FormField, { inputClass } from '../components/FormField'
import { getErrorMessage } from '../utils/errors'

function validate(form) {
  const errors = {}
  if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = 'Enter a valid email address.'
  if (form.password.length < 8) errors.password = 'Use at least 8 characters.'
  if (form.confirm !== form.password) errors.confirm = 'The passwords do not match.'
  return errors
}

export default function RegisterPage() {
  const { isAuthenticated, login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isAuthenticated) return <Navigate to="/" replace />

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSubmitting(true)
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/auth/register`, {
        email: form.email,
        password: form.password,
      })
      login(res.data.access_token)
    } catch (err) {
      setServerError(getErrorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="font-serif text-3xl font-bold">Create an account</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <FormField label="Email" htmlFor="email" error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            className={inputClass}
          />
        </FormField>
        <FormField label="Password" htmlFor="password" error={errors.password} hint="At least 8 characters.">
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
            className={inputClass}
          />
        </FormField>
        <FormField label="Confirm password" htmlFor="confirm" error={errors.confirm}>
          <input
            id="confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            value={form.confirm}
            onChange={handleChange}
            className={inputClass}
          />
        </FormField>
        {serverError && (
          <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-800" role="alert">
            {serverError}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white disabled:opacity-50"
        >
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="mt-4 text-sm text-slate-600">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold underline">
          Log in
        </Link>
      </p>
    </div>
  )
}