import { useTranslation } from 'react-i18next'
import { formatNextActionWhen } from '../../lib/locale'
import type { Contact, NextAction } from '../../domain/crm'

export function ContactsIndexContent({
  contacts,
  nextByContact,
  companyNameById,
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
  companyNameById: Record<string, string>
  query: string
  error: string | null
  busy: boolean
  onQueryChange: (value: string) => void
  onOpen: (id: string) => void
  onAdd: () => void
  onSignOut: () => Promise<void>
}) {
  const { t } = useTranslation()

  return (
    <main className="panel">
      <div className="list-head">
        <h1>{t('contactsIndex.title')}</h1>
        <button
          type="button"
          className="ghost"
          onClick={() => void onSignOut()}
          disabled={busy}
        >
          {t('contactsIndex.signOut')}
        </button>
      </div>

      <label className="field">
        <span>{t('contactsIndex.search')}</span>
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={t('contactsIndex.searchPlaceholder')}
          autoComplete="off"
        />
      </label>

      <button type="button" className="primary" onClick={onAdd} disabled={busy}>
        {t('contactsIndex.addContact')}
      </button>

      {error ? <p className="form-error">{error}</p> : null}

      <ul className="contact-list">
        {contacts.map((c) => {
          const next = nextByContact[c.id]
          const linkedName = c.companyId
            ? companyNameById[c.companyId]
            : undefined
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
                  {linkedName ? <div className="meta">{linkedName}</div> : null}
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
            {query.trim()
              ? t('contactsIndex.noMatches')
              : t('contactsIndex.empty')}
          </li>
        ) : null}
      </ul>
    </main>
  )
}
