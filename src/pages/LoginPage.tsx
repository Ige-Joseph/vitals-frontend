import { AuthLayout } from '@/components/auth/AuthLayout'
import { Icon } from '@/components/ui/Icon'
import React, { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuthStore } from '@/store/auth.store'
import { Button, Input, PasswordVisibilityIcon, StatusBanner } from '@/components/ui'
import { ApiError } from '@/lib/api'
import { AuthDivider, GoogleButton } from '@/components/auth/GoogleButton'

export function LoginPage() {
  const { login, isLoading } = useAuthStore()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [email, setEmail] = useState(params.get('email') ?? '')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const notice = params.get('notice') === 'email_exists'
    ? 'You already have a Vitals account with this email address. Sign in with your password to continue.'
    : ''

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      await login(email, password)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')
    }
  }

  return (
    <AuthLayout immersive>
          {/* Mobile logo */}


          <h1 style={{ fontFamily: 'var(--font-headline)', fontWeight: 800, fontSize: '1.75rem', color: 'var(--on-surface)', marginBottom: '0.375rem' }}>Welcome back</h1>
          <p style={{ color: 'var(--on-surface-variant)', fontSize: '0.9375rem', marginBottom: '2rem' }}>
            Sign in to continue your health journey.
          </p>

          {notice && !error && <div style={{ marginBottom: '1.25rem' }}><StatusBanner type="info" message={notice} /></div>}
          {error && <div style={{ marginBottom: '1.25rem' }}><StatusBanner type="error" message={error} /></div>}

          <GoogleButton onError={setError} />
          <AuthDivider />

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              icon="mail"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
            <Input
              label="Password"
              type={showPw ? 'text' : 'password'}
              placeholder="Your password"
              icon="lock"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              rightElement={
                <button type="button" aria-label={showPw ? 'Hide password' : 'Show password'} onClick={() => setShowPw(p => !p)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--outline)', display: 'flex' }}>
                  <PasswordVisibilityIcon visible={showPw} />
                </button>
              }
            />

            <div style={{ textAlign: 'right', marginTop: '-0.25rem' }}>
              <Link to="/forgot-password" style={{ fontSize: '0.875rem', color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }}>Forgot password?</Link>
            </div>

            <Button type="submit" size="lg" loading={isLoading} style={{ marginTop: '0.5rem', width: '100%' }}>
              Sign in
            </Button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: 'var(--on-surface-variant)' }}>
            Don't have an account?{' '}
            <Link to="/signup" style={{ color: 'var(--primary)', fontWeight: 700, textDecoration: 'none' }}>Create one</Link>
          </p>
        </AuthLayout>
  )
}
