import { useTranslation } from 'react-i18next'
import type { Company } from '../../domain/crm'

export function CompaniesIndexContent({
  companies,
  query,
  error,
  busy,
  onQueryChange,
  onOpen,
  onAdd,
  onSignOut,
}: {
  companies: Company[]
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
        <h1>{t('companiesIndex.title')}</h1>
        <button
          type="button"
          className="ghost"
          onClick={() => void onSignOut()}
          disabled={busy}
        >
          {t('companiesIndex.signOut')}
        </button>
      </div>

      <label className="field">
        <span>{t('companiesIndex.search')}</span>
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={t('companiesIndex.searchPlaceholder')}
          autoComplete="off"
        />
      </label>

      <button type="button" className="primary" onClick={onAdd} disabled={busy}>
        {t('companiesIndex.addCompany')}
      </button>

      {error ? <p className="form-error">{error}</p> : null}

      <ul className="contact-list">
        {companies.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              className="contact-row contact-row-button"
              onClick={() => onOpen(c.id)}
              disabled={busy}
            >
              <div>
                <div className="name">{c.name}</div>
                {c.taxId ? <div className="meta">{c.taxId}</div> : null}
              </div>
            </button>
          </li>
        ))}
        {companies.length === 0 && !error ? (
          <li className="empty">
            {query.trim()
              ? t('companiesIndex.noMatches')
              : t('companiesIndex.empty')}
          </li>
        ) : null}
      </ul>
    </main>
  )
}
