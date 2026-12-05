import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import type { Session } from '@supabase/supabase-js'
import { createCrm } from './domain/crm'
import { createSupabaseStore } from './domain/supabaseStore'
import { CrmProvider } from './app/crm-context'
import { createAppQueryClient } from './app/query-client'
import { createAppRouter } from './app/router'
import { ShellActionsProvider } from './app/shell-actions-context'
import { getSupabase, isSupabaseConfigured } from './lib/supabase'
import './App.css'

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured)
  const [busy, setBusy] = useState(false)

  const crm = useMemo(() => {
    const client = getSupabase()
    if (!client) return null
    return createCrm(createSupabaseStore(client))
  }, [])

  const queryClient = useMemo(() => createAppQueryClient(), [])
  const router = useMemo(() => createAppRouter(), [])

  useEffect(() => {
    const client = getSupabase()
    if (!client) return

    let cancelled = false
    client.auth.getSession().then(({ data }) => {
      if (!cancelled) {
        setSession(data.session)
        setAuthReady(true)
      }
    })

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      setAuthReady(true)
    })

    return () => {
      cancelled = true
      subscription.unsubscribe()
    }
  }, [])

  async function handleSignIn(email: string, password: string) {
    const client = getSupabase()
    if (!client) throw new Error('Supabase is not configured')
    setBusy(true)
    try {
      const { error } = await client.auth.signInWithPassword({ email, password })
      if (error) throw error
    } finally {
      setBusy(false)
    }
  }

  const handleSignOut = useCallback(async () => {
    const client = getSupabase()
    if (!client) return
    await client.auth.signOut()
    queryClient.clear()
  }, [queryClient])

  return (
    <div className="app">
      <header className="topbar">
        <strong className="brand">Fuad CRM</strong>
        <span className={`badge ${isSupabaseConfigured ? 'ok' : 'warn'}`}>
          {isSupabaseConfigured ? 'Supabase ready' : 'Offline stub'}
        </span>
      </header>

      {!authReady ? (
        <main className="panel">
          <p className="lede">Checking session…</p>
        </main>
      ) : !session ? (
        <LoginPanel
          configured={isSupabaseConfigured}
          busy={busy}
          onSignIn={handleSignIn}
        />
      ) : (
        <QueryClientProvider client={queryClient}>
          <CrmProvider crm={crm}>
            <ShellActionsProvider value={{ onSignOut: handleSignOut }}>
              <RouterProvider router={router} />
            </ShellActionsProvider>
          </CrmProvider>
        </QueryClientProvider>
      )}
    </div>
  )
}

function LoginPanel({
  configured,
  busy,
  onSignIn,
}: {
  configured: boolean
  busy: boolean
  onSignIn: (email: string, password: string) => Promise<void>
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    try {
      await onSignIn(email.trim(), password)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed')
    }
  }

  return (
    <main className="panel">
      <h1>Sign in</h1>
      <p className="lede">
        Shared contacts for the team. Accounts are admin-provisioned — there is
        no public signup.
      </p>

      {!configured ? (
        <p className="hint">
          Copy <code>.env.example</code> to <code>.env</code> and set{' '}
          <code>VITE_SUPABASE_URL</code> / <code>VITE_SUPABASE_ANON_KEY</code>,
          then apply <code>supabase/migrations</code> and invite teammates in
          the Auth dashboard.
        </p>
      ) : (
        <form onSubmit={submit}>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <button type="submit" className="primary" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      )}
    </main>
  )
}
