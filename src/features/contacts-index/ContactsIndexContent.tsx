import { formatNextActionWhen } from '../../lib/locale'
import type { Contact, NextAction } from '../../domain/crm'

export function ContactsIndexContent({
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
        <button
          type="button"
          className="ghost"
          onClick={() => void onSignOut()}
          disabled={busy}
        >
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
          <li className="empty">
            {query.trim() ? 'No matches' : 'No contacts yet'}
          </li>
        ) : null}
      </ul>
    </main>
  )
}
