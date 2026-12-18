import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type {
  CreateContactModel,
  CreateContactSnapshot,
} from './model'

export function CreateContactContent({
  snapshot,
  model,
  onCancel,
  onCreated,
}: {
  snapshot: CreateContactSnapshot
  model: CreateContactModel
  onCancel: () => void
  onCreated: () => void | Promise<void>
}) {
  const { t } = useTranslation()

  async function submit(event: FormEvent) {
    event.preventDefault()
    try {
      await model.submit()
      await onCreated()
    } catch {
      // Error is on the snapshot; stay on the form.
    }
  }

  return (
    <main className="panel">
      <div className="list-head">
        <h1>{t('createContact.title')}</h1>
        <button
          type="button"
          className="ghost"
          onClick={onCancel}
          disabled={snapshot.busy}
        >
          {t('createContact.cancel')}
        </button>
      </div>
      <p className="lede">{t('createContact.lede')}</p>

      <form onSubmit={submit}>
        <label className="field">
          <span>{t('createContact.name')}</span>
          <input
            type="text"
            value={snapshot.name}
            onChange={(e) => model.setName(e.target.value)}
            placeholder={t('createContact.namePlaceholder')}
            autoComplete="name"
            required
          />
        </label>
        <label className="field">
          <span>{t('createContact.phone')}</span>
          <input
            type="tel"
            inputMode="tel"
            value={snapshot.phone}
            onChange={(e) => model.setPhone(e.target.value)}
            placeholder={t('createContact.phonePlaceholder')}
            autoComplete="tel"
            required
          />
        </label>

        <fieldset className="field company-link">
          <legend>{t('createContact.linkedCompany')}</legend>
          {snapshot.creatingCompany ? (
            <>
              <label className="field">
                <span>{t('createContact.newCompanyName')}</span>
                <input
                  type="text"
                  value={snapshot.newCompanyName}
                  onChange={(e) => model.setNewCompanyName(e.target.value)}
                  placeholder={t('createContact.newCompanyPlaceholder')}
                  autoComplete="organization"
                />
              </label>
              <div className="call-actions">
                <button
                  type="button"
                  className="primary"
                  disabled={snapshot.busy || !snapshot.newCompanyName.trim()}
                  onClick={() => void model.createAndLinkCompany()}
                >
                  {t('createContact.createAndLink')}
                </button>
                <button
                  type="button"
                  className="ghost"
                  disabled={snapshot.busy}
                  onClick={() => model.cancelCreateCompany()}
                >
                  {t('createContact.cancelCreateCompany')}
                </button>
              </div>
            </>
          ) : (
            <>
              <label className="field">
                <span>{t('createContact.pickCompany')}</span>
                <select
                  value={snapshot.companyId ?? ''}
                  onChange={(e) =>
                    model.selectCompany(e.target.value || null)
                  }
                  disabled={snapshot.busy}
                >
                  <option value="">{t('createContact.noCompany')}</option>
                  {snapshot.companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <div className="call-actions">
                <button
                  type="button"
                  className="ghost"
                  disabled={snapshot.busy}
                  onClick={() => model.beginCreateCompany()}
                >
                  {t('createContact.createCompany')}
                </button>
                {snapshot.companyId ? (
                  <button
                    type="button"
                    className="ghost"
                    disabled={snapshot.busy}
                    onClick={() => model.unlinkCompany()}
                  >
                    {t('createContact.unlink')}
                  </button>
                ) : null}
              </div>
            </>
          )}
        </fieldset>

        {snapshot.error ? <p className="form-error">{snapshot.error}</p> : null}
        <button type="submit" className="primary" disabled={snapshot.busy}>
          {snapshot.busy ? t('createContact.saving') : t('createContact.save')}
        </button>
      </form>
    </main>
  )
}
