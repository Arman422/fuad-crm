import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import {
  CALL_ACTIVITY_LABEL,
  createCrm,
  phoneDialHref,
  type Activity,
  type Contact,
  type CreateContactInput,
  type Crm,
  type NextAction,
  type Note,
  type UpdateContactInput,
} from './domain/crm'
import { createSupabaseStore } from './domain/supabaseStore'
import { getSupabase, isSupabaseConfigured } from './lib/supabase'
import './App.css'

const ACTIVITY_LABEL_SUGGESTIONS = ['call', 'visit', 'message'] as const

function toDatetimeLocalValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function toDateInputValue(date: Date): string {
  return date.toISOString().slice(0, 10)
}

function fromDateInputValue(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`)
}

function formatOccurredAt(date: Date): string {
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function formatNextActionWhen(date: Date): string {
  return date.toLocaleDateString(undefined, {
    dateStyle: 'medium',
    timeZone: 'UTC',
  })
}

type View = 'list' | 'create' | 'detail'

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured)
  const [view, setView] = useState<View>('list')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [contacts, setContacts] = useState<Contact[]>([])
  const [nextByContact, setNextByContact] = useState<Record<string, NextAction>>(
    {},
  )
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
        const [rows, openNext] = await Promise.all([
          query.trim() ? crm.searchContacts(query) : crm.listContacts(),
          crm.listOpenNextActions(),
        ])
        if (!cancelled) {
          setContacts(rows)
          const byContact: Record<string, NextAction> = {}
          for (const next of openNext) {
            byContact[next.contactId] = next
          }
          setNextByContact(byContact)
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
      setNextByContact({})
      setListError(null)
      setQuery('')
      setSelectedId(null)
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

  function openContact(id: string) {
    setSelectedId(id)
    setView('detail')
  }

  function backToList() {
    setSelectedId(null)
    setView('list')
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
      ) : view === 'detail' && selectedId && crm ? (
        <ContactDetailPanel
          contactId={selectedId}
          crm={crm}
          busy={busy}
          setBusy={setBusy}
          onBack={backToList}
        />
      ) : (
        <ContactsPanel
          contacts={contacts}
          nextByContact={nextByContact}
          query={query}
          error={listError}
          busy={busy}
          onQueryChange={setQuery}
          onOpen={openContact}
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
  nextByContact,
  query,
  error,
  busy,
  onQueryChange,
  onOpen,
  onAdd,
  onSignOut,
}: {
  contacts: Contact[]
  nextByContact: Record<string, NextAction>
  query: string
  error: string | null
  busy: boolean
  onQueryChange: (value: string) => void
  onOpen: (id: string) => void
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
        {contacts.map((c) => {
          const next = nextByContact[c.id]
          return (
            <li key={c.id}>
              <button
                type="button"
                className="contact-row contact-row-button"
                onClick={() => onOpen(c.id)}
                disabled={busy}
              >
                <div>
                  <div className="name">{c.name}</div>
                  <div className="meta">{c.phone}</div>
                  {c.company ? <div className="meta">{c.company}</div> : null}
                </div>
                {next ? (
                  <div className="cues">
                    <span className="next-when">
                      {formatNextActionWhen(next.when)}
                    </span>
                  </div>
                ) : null}
              </button>
            </li>
          )
        })}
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

function ContactDetailPanel({
  contactId,
  crm,
  busy,
  setBusy,
  onBack,
}: {
  contactId: string
  crm: Crm
  busy: boolean
  setBusy: (value: boolean) => void
  onBack: () => void
}) {
  const [contact, setContact] = useState<Contact | null>(null)
  const [notes, setNotes] = useState<Note[]>([])
  const [activities, setActivities] = useState<Activity[]>([])
  const [nextAction, setNextAction] = useState<NextAction | null>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [company, setCompany] = useState('')
  const [newNote, setNewNote] = useState('')
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null)
  const [editingBody, setEditingBody] = useState('')
  const [nextWhat, setNextWhat] = useState('')
  const [nextWhen, setNextWhen] = useState(() => toDateInputValue(new Date()))
  const [occurredAt, setOccurredAt] = useState(() => toDatetimeLocalValue(new Date()))
  const [activityLabel, setActivityLabel] = useState('')
  const [activityNote, setActivityNote] = useState('')
  const [loggingCall, setLoggingCall] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [noteError, setNoteError] = useState<string | null>(null)
  const [nextError, setNextError] = useState<string | null>(null)
  const [activityError, setActivityError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        const [row, noteRows, activityRows, openNext] = await Promise.all([
          crm.getContact(contactId),
          crm.listNotes(contactId),
          crm.listActivities(contactId),
          crm.getOpenNextAction(contactId),
        ])
        if (cancelled) return
        if (!row) {
          setLoadError('Contact not found')
          setContact(null)
          setNotes([])
          setActivities([])
          setNextAction(null)
          return
        }
        setContact(row)
        setName(row.name)
        setPhone(row.phone)
        setCompany(row.company)
        setNotes(noteRows)
        setActivities(activityRows)
        setNextAction(openNext)
        setNextWhat(openNext?.what ?? '')
        setNextWhen(
          openNext ? toDateInputValue(openNext.when) : toDateInputValue(new Date()),
        )
        setLoadError(null)
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Could not load contact')
        }
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [contactId, crm])

  async function saveContact(event: FormEvent) {
    event.preventDefault()
    setSaveError(null)
    setBusy(true)
    try {
      const input: UpdateContactInput = {
        name: name.trim(),
        phone: phone.trim(),
        company: company.trim() || undefined,
      }
      const updated = await crm.updateContact(contactId, input)
      setContact(updated)
      setName(updated.name)
      setPhone(updated.phone)
      setCompany(updated.company)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not save contact')
    } finally {
      setBusy(false)
    }
  }

  async function addNote(event: FormEvent) {
    event.preventDefault()
    const body = newNote.trim()
    if (!body) return
    setNoteError(null)
    setBusy(true)
    try {
      const note = await crm.addNote(contactId, body)
      setNotes((prev) => [...prev, note])
      setNewNote('')
    } catch (err) {
      setNoteError(err instanceof Error ? err.message : 'Could not add note')
    } finally {
      setBusy(false)
    }
  }

  async function saveNoteEdit(noteId: string) {
    const body = editingBody.trim()
    if (!body) return
    setNoteError(null)
    setBusy(true)
    try {
      const updated = await crm.updateNote(noteId, body)
      setNotes((prev) => prev.map((n) => (n.id === noteId ? updated : n)))
      setEditingNoteId(null)
      setEditingBody('')
    } catch (err) {
      setNoteError(err instanceof Error ? err.message : 'Could not update note')
    } finally {
      setBusy(false)
    }
  }

  async function clearNote(noteId: string) {
    setNoteError(null)
    setBusy(true)
    try {
      await crm.clearNote(noteId)
      setNotes((prev) => prev.filter((n) => n.id !== noteId))
      if (editingNoteId === noteId) {
        setEditingNoteId(null)
        setEditingBody('')
      }
    } catch (err) {
      setNoteError(err instanceof Error ? err.message : 'Could not clear note')
    } finally {
      setBusy(false)
    }
  }

  async function saveNextAction(event: FormEvent) {
    event.preventDefault()
    const what = nextWhat.trim()
    if (!what || !nextWhen) return
    setNextError(null)
    setBusy(true)
    try {
      const input = { what, when: fromDateInputValue(nextWhen) }
      const saved = nextAction
        ? await crm.updateNextAction(contactId, input)
        : await crm.setNextAction(contactId, input)
      setNextAction(saved)
      setNextWhat(saved.what)
      setNextWhen(toDateInputValue(saved.when))
    } catch (err) {
      setNextError(err instanceof Error ? err.message : 'Could not save next action')
    } finally {
      setBusy(false)
    }
  }

  async function clearNextAction() {
    setNextError(null)
    setBusy(true)
    try {
      await crm.clearNextAction(contactId)
      setNextAction(null)
      setNextWhat('')
      setNextWhen(toDateInputValue(new Date()))
    } catch (err) {
      setNextError(err instanceof Error ? err.message : 'Could not clear next action')
    } finally {
      setBusy(false)
    }
  }

  function prepareCallLog() {
    setOccurredAt(toDatetimeLocalValue(new Date()))
    setActivityLabel(CALL_ACTIVITY_LABEL)
    setLoggingCall(true)
    setActivityError(null)
    document.getElementById('log-activity')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  async function logActivity(event: FormEvent) {
    event.preventDefault()
    if (!occurredAt) return
    setActivityError(null)
    setBusy(true)
    try {
      const when = new Date(occurredAt)
      const note = activityNote.trim() || undefined
      const activity = loggingCall
        ? await crm.logCallActivity(contactId, {
            occurredAt: when,
            label: activityLabel.trim(),
            note,
          })
        : await crm.logActivity(contactId, {
            occurredAt: when,
            label: activityLabel.trim() || undefined,
            note,
          })
      setActivities((prev) =>
        [...prev, activity].sort(
          (a, b) => a.occurredAt.getTime() - b.occurredAt.getTime(),
        ),
      )
      setOccurredAt(toDatetimeLocalValue(new Date()))
      setActivityLabel('')
      setActivityNote('')
      setLoggingCall(false)
    } catch (err) {
      setActivityError(err instanceof Error ? err.message : 'Could not log activity')
    } finally {
      setBusy(false)
    }
  }

  if (loadError && !contact) {
    return (
      <main className="panel">
        <div className="list-head">
          <h1>Contact</h1>
          <button type="button" className="ghost" onClick={onBack}>
            Back
          </button>
        </div>
        <p className="form-error">{loadError}</p>
      </main>
    )
  }

  if (!contact) {
    return (
      <main className="panel">
        <p className="lede">Loading contact…</p>
      </main>
    )
  }

  return (
    <main className="panel">
      <div className="list-head">
        <h1>{contact.name}</h1>
        <button type="button" className="ghost" onClick={onBack} disabled={busy}>
          Back
        </button>
      </div>
      <p className="lede">
        Edit name, phone, and optional company text. Dial from the CRM, then
        intentionally log the call — or any other activity — so the team shares
        one picture.
      </p>

      <div className="call-actions">
        <a className="primary inline" href={phoneDialHref(contact.phone)}>
          Call
        </a>
        <button
          type="button"
          className="ghost"
          disabled={busy}
          onClick={prepareCallLog}
        >
          Log call
        </button>
      </div>
      <p className="hint call-hint">
        Dial opens the phone. Log call prefills the activity Label — change or
        clear it before saving. Nothing is imported from the device call log.
      </p>

      <form onSubmit={saveContact}>
        <label className="field">
          <span>Name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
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
        {saveError ? <p className="form-error">{saveError}</p> : null}
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save contact'}
        </button>
      </form>

      <section className="notes-section">
        <h2 className="section-title">Next action</h2>
        <p className="lede">
          At most one open next action for now — what to do, and when (on or by a
          date).
        </p>
        <form onSubmit={saveNextAction} className="note-add">
          <label className="field">
            <span>What</span>
            <input
              type="text"
              value={nextWhat}
              onChange={(e) => setNextWhat(e.target.value)}
              placeholder="Call about samples…"
              autoComplete="off"
              required
            />
          </label>
          <label className="field">
            <span>When</span>
            <input
              type="date"
              value={nextWhen}
              onChange={(e) => setNextWhen(e.target.value)}
              required
            />
          </label>
          <div className="note-actions">
            <button
              type="submit"
              className="primary inline"
              disabled={busy || !nextWhat.trim() || !nextWhen}
            >
              {nextAction ? 'Update next action' : 'Set next action'}
            </button>
            {nextAction ? (
              <button
                type="button"
                className="ghost"
                disabled={busy}
                onClick={() => void clearNextAction()}
              >
                Clear
              </button>
            ) : null}
          </div>
        </form>
        {nextError ? <p className="form-error">{nextError}</p> : null}
        {nextAction ? (
          <p className="meta">
            Open: {nextAction.what} · {formatNextActionWhen(nextAction.when)}
          </p>
        ) : (
          <p className="empty">No open next action</p>
        )}
      </section>

      <section className="notes-section" id="log-activity">
        <h2 className="section-title">Activities</h2>
        <form onSubmit={logActivity} className="note-add">
          <label className="field">
            <span>When</span>
            <input
              type="datetime-local"
              value={occurredAt}
              onChange={(e) => setOccurredAt(e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span>Label (optional)</span>
            <input
              type="text"
              value={activityLabel}
              onChange={(e) => setActivityLabel(e.target.value)}
              placeholder="What happened…"
              list="activity-label-suggestions"
              autoComplete="off"
            />
            <datalist id="activity-label-suggestions">
              {ACTIVITY_LABEL_SUGGESTIONS.map((suggestion) => (
                <option key={suggestion} value={suggestion} />
              ))}
            </datalist>
          </label>
          <div className="suggestion-row" aria-label="Label suggestions">
            {ACTIVITY_LABEL_SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className="ghost"
                disabled={busy}
                onClick={() => setActivityLabel(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
          <label className="field">
            <span>Note (optional)</span>
            <textarea
              value={activityNote}
              onChange={(e) => setActivityNote(e.target.value)}
              placeholder="Detail for this activity…"
              rows={2}
            />
          </label>
          <button type="submit" className="primary" disabled={busy || !occurredAt}>
            Log activity
          </button>
        </form>
        {activityError ? <p className="form-error">{activityError}</p> : null}

        <ul className="note-list">
          {activities.map((activity) => (
            <li key={activity.id} className="note-item">
              <div className="activity-when">{formatOccurredAt(activity.occurredAt)}</div>
              {activity.label ? (
                <div className="activity-label">{activity.label}</div>
              ) : (
                <div className="activity-label muted">No label</div>
              )}
              {activity.note ? <p className="note-body">{activity.note}</p> : null}
            </li>
          ))}
          {activities.length === 0 ? (
            <li className="empty">No activities yet</li>
          ) : null}
        </ul>
      </section>

      <section className="notes-section">
        <h2 className="section-title">Notes</h2>
        <form onSubmit={addNote} className="note-add">
          <label className="field">
            <span>New note</span>
            <textarea
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Context for the team…"
              rows={3}
            />
          </label>
          <button type="submit" className="primary" disabled={busy || !newNote.trim()}>
            Add note
          </button>
        </form>
        {noteError ? <p className="form-error">{noteError}</p> : null}

        <ul className="note-list">
          {notes.map((note) => (
            <li key={note.id} className="note-item">
              {editingNoteId === note.id ? (
                <div>
                  <label className="field">
                    <span>Edit note</span>
                    <textarea
                      value={editingBody}
                      onChange={(e) => setEditingBody(e.target.value)}
                      rows={3}
                    />
                  </label>
                  <div className="note-actions">
                    <button
                      type="button"
                      className="primary inline"
                      disabled={busy || !editingBody.trim()}
                      onClick={() => void saveNoteEdit(note.id)}
                    >
                      Save note
                    </button>
                    <button
                      type="button"
                      className="ghost"
                      disabled={busy}
                      onClick={() => {
                        setEditingNoteId(null)
                        setEditingBody('')
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="note-body">{note.body}</p>
                  <div className="note-actions">
                    <button
                      type="button"
                      className="ghost"
                      disabled={busy}
                      onClick={() => {
                        setEditingNoteId(note.id)
                        setEditingBody(note.body)
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="ghost"
                      disabled={busy}
                      onClick={() => void clearNote(note.id)}
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
          {notes.length === 0 ? (
            <li className="empty">No notes yet</li>
          ) : null}
        </ul>
      </section>
    </main>
  )
}
