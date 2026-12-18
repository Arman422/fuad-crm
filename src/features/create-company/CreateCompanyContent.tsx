import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type {
  CreateCompanyModel,
  CreateCompanySnapshot,
} from './model'

export function CreateCompanyContent({
  snapshot,
  model,
  onCancel,
  onCreated,
}: {
  snapshot: CreateCompanySnapshot
  model: CreateCompanyModel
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
        <h1>{t('createCompany.title')}</h1>
        <button
          type="button"
          className="ghost"
          onClick={onCancel}
          disabled={snapshot.busy}
        >
          {t('createCompany.cancel')}
        </button>
      </div>
      <p className="lede">{t('createCompany.lede')}</p>

      <form onSubmit={submit}>
        <label className="field">
          <span>{t('createCompany.name')}</span>
          <input
            type="text"
            value={snapshot.name}
            onChange={(e) => model.setName(e.target.value)}
            placeholder={t('createCompany.namePlaceholder')}
            autoComplete="organization"
            required
          />
        </label>
        <label className="field">
          <span>{t('createCompany.taxIdOptional')}</span>
          <input
            type="text"
            value={snapshot.taxId}
            onChange={(e) => model.setTaxId(e.target.value)}
            placeholder={t('createCompany.taxIdPlaceholder')}
          />
        </label>
        <label className="field">
          <span>{t('createCompany.addressOptional')}</span>
          <input
            type="text"
            value={snapshot.address}
            onChange={(e) => model.setAddress(e.target.value)}
            placeholder={t('createCompany.addressPlaceholder')}
            autoComplete="street-address"
          />
        </label>
        <label className="field">
          <span>{t('createCompany.notesOptional')}</span>
          <textarea
            value={snapshot.notes}
            onChange={(e) => model.setNotes(e.target.value)}
            placeholder={t('createCompany.notesPlaceholder')}
            rows={3}
          />
        </label>
        {snapshot.error ? <p className="form-error">{snapshot.error}</p> : null}
        <button type="submit" className="primary" disabled={snapshot.busy}>
          {snapshot.busy ? t('createCompany.saving') : t('createCompany.save')}
        </button>
      </form>
    </main>
  )
}
