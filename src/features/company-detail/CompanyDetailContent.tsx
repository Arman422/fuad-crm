import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { CompanyDetailModel, CompanyDetailSnapshot } from './model'

export function CompanyDetailContent({
  snapshot,
  model,
  onBack,
  onOpenContact,
}: {
  snapshot: CompanyDetailSnapshot
  model: CompanyDetailModel
  onBack: () => void
  onOpenContact: (contactId: string) => void
}) {
  const { t } = useTranslation()
  const { busy } = snapshot

  function onSaveCompany(event: FormEvent) {
    event.preventDefault()
    void model.saveCompany()
  }

  if (snapshot.status === 'missing' || (snapshot.loadError && !snapshot.company)) {
    return (
      <main className="panel">
        <div className="list-head">
          <h1>{t('companyDetail.title')}</h1>
          <button type="button" className="ghost" onClick={onBack}>
            {t('companyDetail.back')}
          </button>
        </div>
        <p className="form-error">{snapshot.loadError}</p>
      </main>
    )
  }

  if (!snapshot.company) {
    return (
      <main className="panel">
        <p className="lede">{t('companyDetail.loading')}</p>
      </main>
    )
  }

  const company = snapshot.company

  return (
    <main className="panel">
      <div className="list-head">
        <h1>{company.name}</h1>
        <button type="button" className="ghost" onClick={onBack} disabled={busy}>
          {t('companyDetail.back')}
        </button>
      </div>
      <p className="lede">{t('companyDetail.lede')}</p>

      <form onSubmit={onSaveCompany}>
        <label className="field">
          <span>{t('companyDetail.name')}</span>
          <input
            type="text"
            value={snapshot.name}
            onChange={(e) => model.setName(e.target.value)}
            autoComplete="organization"
            required
          />
        </label>
        <label className="field">
          <span>{t('companyDetail.taxIdOptional')}</span>
          <input
            type="text"
            value={snapshot.taxId}
            onChange={(e) => model.setTaxId(e.target.value)}
            placeholder={t('companyDetail.taxIdPlaceholder')}
          />
        </label>
        <label className="field">
          <span>{t('companyDetail.addressOptional')}</span>
          <input
            type="text"
            value={snapshot.address}
            onChange={(e) => model.setAddress(e.target.value)}
            placeholder={t('companyDetail.addressPlaceholder')}
            autoComplete="street-address"
          />
        </label>
        <label className="field">
          <span>{t('companyDetail.notesOptional')}</span>
          <textarea
            value={snapshot.notes}
            onChange={(e) => model.setNotes(e.target.value)}
            placeholder={t('companyDetail.notesPlaceholder')}
            rows={3}
          />
        </label>
        {snapshot.saveError ? (
          <p className="form-error">{snapshot.saveError}</p>
        ) : null}
        <button type="submit" className="primary" disabled={busy}>
          {busy ? t('companyDetail.saving') : t('companyDetail.save')}
        </button>
      </form>

      <section className="notes-section">
        <h2 className="section-title">{t('companyDetail.linkedPeople.title')}</h2>
        <p className="lede">{t('companyDetail.linkedPeople.lede')}</p>
        <ul className="contact-list">
          {snapshot.linkedContacts.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                className="contact-row contact-row-button"
                onClick={() => onOpenContact(c.id)}
                disabled={busy}
              >
                <div>
                  <div className="name">{c.name}</div>
                  <div className="meta">{c.phone}</div>
                </div>
              </button>
            </li>
          ))}
          {snapshot.linkedContacts.length === 0 ? (
            <li className="empty">{t('companyDetail.linkedPeople.empty')}</li>
          ) : null}
        </ul>
      </section>
    </main>
  )
}
