import { formatNextActionWhen } from '../../lib/dates'
import type { ContactsIndexModel, ContactsIndexSnapshot } from './model'

export function ContactsIndexContent({
  snapshot,
  model,
  busy,
  onOpen,
  onAdd,
  onSignOut,
}: {
  snapshot: ContactsIndexSnapshot
  model: ContactsIndexModel
  busy: boolean
  onOpen: (id: string) => void
  onAdd: () => void
  onSignOut: () => Promise<void>
}) {
  const { contacts, nextByContact, query, error } = snapshot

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
          onChange={(e) => model.setQuery(e.target.value)}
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
