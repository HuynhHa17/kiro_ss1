import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { errorMessage, login, register } from '../api/client'
import { ME_KEY, useAuth } from '../hooks/useAuth'
import { MIN_PASSWORD, validateAccount, type AccountErrors, type AccountForm } from '../lib/validation'

/** Only follow `?next=` to a path on this site, never to another origin. */
function safeNext(raw: string | null, fallback: string) {
  return raw && raw.startsWith('/') && !raw.startsWith('//') && !raw.startsWith('/\\') ? raw : fallback
}

export default function Auth({ mode }: { mode: 'login' | 'register' }) {
  const isRegister = mode === 'register'
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { user } = useAuth()
  const [form, setForm] = useState<AccountForm>({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState<AccountErrors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const nextParam = params.get('next')
  if (user && !busy) return <Navigate to={safeNext(nextParam, user.role === 'admin' ? '/admin' : '/')} replace />

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    const found = validateAccount(form, mode)
    setErrors(found)
    setServerError(null)
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      const body = { email: form.email.trim(), password: form.password }
      const me = isRegister ? await register({ ...body, name: form.name.trim() }) : await login(body)
      qc.setQueryData(ME_KEY, me)
      navigate(safeNext(nextParam, me.role === 'admin' ? '/admin' : '/'), { replace: true })
    } catch (err) {
      setServerError(errorMessage(err, isRegister ? 'Could not create your account.' : 'Could not sign you in.'))
      setForm((f) => ({ ...f, password: '' }))
    } finally {
      setBusy(false)
    }
  }

  const input = (key: keyof AccountForm, label: string, type: string, autoComplete: string, hint?: string) => (
    <div className="field">
      <label htmlFor={`a-${key}`}>{label}</label>
      <input
        id={`a-${key}`} className={`input${errors[key] ? ' invalid' : ''}`} type={type} autoComplete={autoComplete}
        value={form[key]} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `a-${key}-error` : undefined}
        maxLength={key === 'password' ? 128 : 255}
        onChange={(e) => {
          const value = e.target.value
          setForm((f) => ({ ...f, [key]: value }))
          if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
        }}
      />
      {errors[key] ? <span className="error-text" id={`a-${key}-error`}>{errors[key]}</span>
        : hint && <span className="hint">{hint}</span>}
    </div>
  )

  const swap = nextParam ? `?next=${encodeURIComponent(nextParam)}` : ''

  return (
    <div className="container auth">
      <aside className="auth-aside">
        <h2>An account keeps your orders in one place.</h2>
        <ul>
          <li>See whether each order is placed, on the way or delivered.</li>
          <li>Check out with your name and email already filled in.</li>
          <li>You can still buy without one. Guest checkout works the same.</li>
        </ul>
      </aside>

      <form className="card auth-form stack" onSubmit={submit} noValidate>
        <div>
          <h1>{isRegister ? 'Create an account' : 'Sign in'}</h1>
          <p className="muted">
            {isRegister ? 'Already have one? ' : 'New here? '}
            <Link to={(isRegister ? '/login' : '/register') + swap}>{isRegister ? 'Sign in' : 'Create an account'}</Link>
          </p>
        </div>
        {isRegister && input('name', 'Your name', 'text', 'name')}
        {input('email', 'Email', 'email', 'email')}
        {input('password', 'Password', 'password', isRegister ? 'new-password' : 'current-password',
          isRegister ? `At least ${MIN_PASSWORD} characters.` : undefined)}
        {serverError && <div className="alert" role="alert">{serverError}</div>}
        <button type="submit" className="btn accent block" disabled={busy}>
          {busy ? (isRegister ? 'Creating account…' : 'Signing in…') : (isRegister ? 'Create account' : 'Sign in')}
        </button>
      </form>
    </div>
  )
}
