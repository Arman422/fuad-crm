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
        <label className="field">
          <span>{t('createContact.companyOptional')}</span>
          <input
            type="text"
            value={snapshot.company}
            onChange={(e) => model.setCompany(e.target.value)}
            placeholder={t('createContact.companyPlaceholder')}
          />
        </label>
        {snapshot.error ? <p className="form-error">{snapshot.error}</p> : null}
        <button type="submit" className="primary" disabled={snapshot.busy}>
          {snapshot.busy ? t('createContact.saving') : t('createContact.save')}
        </button>
      </form>
    </main>
  )
}
