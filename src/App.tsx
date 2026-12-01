import { useState } from 'react'
import { getSupabase, isSupabaseConfigured } from './lib/supabase'
import './App.css'

type View = 'login' | 'list'

const SAMPLE_CONTACTS = [
  { id: '1', name: 'Sara N.', phone: '+98 912 000 1111', company: 'Tehran Materials', status: 'customer' as const, followUp: '2026-03-05' },
  { id: '2', name: 'Mehdi K.', phone: '+98 935 222 3333', company: '', status: 'lead' as const, followUp: '2026-03-08' },
  { id: '3', name: 'Exhibition contact', phone: '+98 901 444 5555', company: '', status: null, followUp: null },
]

export default function App() {
  const [view, setView] = useState<View>('login')
  const [query, setQuery] = useState('')
  const supabaseReady = isSupabaseConfigured
  // Touch client factory so the import stays wired; no network call without env.
  void getSupabase

  const filtered = SAMPLE_CONTACTS.filter((c) => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return (
      c.name.toLowerCase().includes(q) ||
      c.phone.includes(q) ||
      c.company.toLowerCase().includes(q)
    )
  })

  return (
    <div className="app">
      <header className="topbar">
        <strong className="brand">Fuad CRM</strong>
        <span className={`badge ${supabaseReady ? 'ok' : 'warn'}`}>
          {supabaseReady ? 'Supabase ready' : 'Offline stub'}
        </span>
      </header>

      {view === 'login' ? (
        <main className="panel">
          <h1>Sign in</h1>
          <p className="lede">
            Shared contacts and notes for the team. Auth will use Supabase
            magic link or password — stubbed for now.
          </p>
          <label className="field">
            <span>Email</span>
            <input type="email" placeholder="you@example.com" autoComplete="email" />
          </label>
          <button type="button" className="primary" onClick={() => setView('list')}>
            Continue (stub)
          </button>
          <p className="hint">
            Copy <code>.env.example</code> to <code>.env</code> and set{' '}
            <code>VITE_SUPABASE_URL</code> / <code>VITE_SUPABASE_ANON_KEY</code> when
            ready. Build works without them.
          </p>
        </main>
      ) : (
        <main className="panel">
          <div className="list-head">
            <h1>Contacts</h1>
            <button type="button" className="ghost" onClick={() => setView('login')}>
              Sign out
            </button>
          </div>
          <label className="field">
            <span>Search</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Name, phone, company…"
            />
          </label>
          <ul className="contact-list">
            {filtered.map((c) => (
              <li key={c.id}>
                <div className="contact-row">
                  <div>
                    <div className="name">{c.name}</div>
                    <div className="meta">{c.phone}</div>
                    {c.company ? <div className="meta">{c.company}</div> : null}
                  </div>
                  <div className="cues">
                    {c.status ? <span className="pill">{c.status}</span> : null}
                    {c.followUp ? <span className="follow">Follow-up {c.followUp}</span> : null}
                  </div>
                </div>
              </li>
            ))}
            {filtered.length === 0 ? <li className="empty">No matches</li> : null}
          </ul>
          <p className="hint">
            Detail / notes / add-edit screens come next. For clickable demos with
            the business owner, open{' '}
            <a href="/prototypes/">/prototypes/</a>.
          </p>
        </main>
      )}
    </div>
  )
}
