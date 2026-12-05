import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import {
  createCrm,
  type Contact,
  type CreateContactInput,
  type Crm,
} from './domain/crm'
import { createSupabaseStore } from './domain/supabaseStore'
import { getSupabase, isSupabaseConfigured } from './lib/supabase'
import './App.css'

type View = 'list' | 'create'

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured)
  const [view, setView] = useState<View>('list')
  const [contacts, setContacts] = useState<Contact[]>([])
  const [query, setQuery] = useState('')
  const [listError, setListError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const crm = useMemo<Crm | null>(() => {
    const client = getSupabase()
    if (!client) return null
    return createCrm(createSupabaseStore(client))
  }, [])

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

  useEffect(() => {
    if (!session || !crm) return

    let cancelled = false

    const load = async () => {
      try {
        const rows = query.trim()
          ? await crm.searchContacts(query)
          : await crm.listContacts()
        if (!cancelled) {
          setContacts(rows)
          setListError(null)
        }
      } catch (err) {
        if (!cancelled) {
          setListError(err instanceof Error ? err.message : 'Could not load contacts')
        }
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [session, crm, query, view])

  async function handleSignIn(email: string, password: string) {
    const client = getSupabase()
    if (!client) throw new Error('Supabase is not configured')
    setBusy(true)
    try {
      const { error } = await client.auth.signInWithPassword({ email, password })
      if (error) throw error
      setView('list')
    } finally {
      setBusy(false)
    }
  }

  async function handleSignOut() {
    const client = getSupabase()
    if (!client) return
    setBusy(true)
    try {
      await client.auth.signOut()
      setContacts([])
      setListError(null)
      setQuery('')
      setView('list')
    } finally {
      setBusy(false)
    }
  }

  async function handleCreate(input: CreateContactInput) {
    if (!crm) throw new Error('CRM is not available')
    setBusy(true)
    try {
      await crm.createContact(input)
      setQuery('')
      setView('list')
    } finally {
      setBusy(false)
    }
  }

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
      ) : view === 'create' ? (
        <CreateContactPanel
          busy={busy}
          onCancel={() => setView('list')}
          onCreate={handleCreate}
        />
      ) : (
        <ContactsPanel
          contacts={contacts}
          query={query}
          error={listError}
          busy={busy}
          onQueryChange={setQuery}
          onAdd={() => setView('create')}
          onSignOut={handleSignOut}
        />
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

function ContactsPanel({
  contacts,
  query,
  error,
  busy,
  onQueryChange,
  onAdd,
  onSignOut,
}: {
  contacts: Contact[]
  query: string
  error: string | null
  busy: boolean
  onQueryChange: (value: string) => void
  onAdd: () => void
  onSignOut: () => Promise<void>
}) {
  return (
    <main className="panel">
      <div className="list-head">
        <h1>Contacts</h1>
        <button type="button" className="ghost" onClick={() => void onSignOut()} disabled={busy}>
          Sign out
        </button>
      </div>

      <label className="field">
        <span>Search</span>
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Name, phone, company…"
          autoComplete="off"
        />
      </label>

      <button type="button" className="primary" onClick={onAdd} disabled={busy}>
        Add contact
      </button>

      {error ? <p className="form-error">{error}</p> : null}

      <ul className="contact-list">
        {contacts.map((c) => (
          <li key={c.id}>
            <div className="contact-row">
              <div>
                <div className="name">{c.name}</div>
                <div className="meta">{c.phone}</div>
                {c.company ? <div className="meta">{c.company}</div> : null}
              </div>
            </div>
          </li>
        ))}
        {contacts.length === 0 && !error ? (
          <li className="empty">{query.trim() ? 'No matches' : 'No contacts yet'}</li>
        ) : null}
      </ul>
    </main>
  )
}

function CreateContactPanel({
  busy,
  onCancel,
  onCreate,
}: {
  busy: boolean
  onCancel: () => void
  onCreate: (input: CreateContactInput) => Promise<void>
}) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [company, setCompany] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    try {
      await onCreate({
        name: name.trim(),
        phone: phone.trim(),
        company: company.trim() || undefined,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save contact')
    }
  }

  return (
    <main className="panel">
      <div className="list-head">
        <h1>Add contact</h1>
        <button type="button" className="ghost" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
      </div>
      <p className="lede">Name and phone are enough. Company text is optional.</p>

      <form onSubmit={submit}>
        <label className="field">
          <span>Name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            autoComplete="name"
            required
          />
        </label>
        <label className="field">
          <span>Phone</span>
          <input
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+98 …"
            autoComplete="tel"
            required
          />
        </label>
        <label className="field">
          <span>Company (optional)</span>
          <input
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company"
          />
        </label>
        {error ? <p className="form-error">{error}</p> : null}
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save contact'}
        </button>
      </form>
    </main>
  )
}
