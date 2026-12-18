import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { phoneDialHref } from '../../domain/crm'
import { formatNextActionWhen, formatOccurredAt } from '../../lib/locale'
import type { ContactDetailModel, ContactDetailSnapshot } from './model'

const ACTIVITY_LABEL_KEYS = ['call', 'visit', 'message'] as const

export function ContactDetailContent({
  snapshot,
  model,
  onBack,
}: {
  snapshot: ContactDetailSnapshot
  model: ContactDetailModel
  onBack: () => void
}) {
  const { t } = useTranslation()
  const { busy } = snapshot

  function prepareCallLog() {
    model.prepareCallLog()
    document.getElementById('log-activity')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  function onSaveContact(event: FormEvent) {
    event.preventDefault()
    void model.saveContact()
  }

  function onSaveNextAction(event: FormEvent) {
    event.preventDefault()
    void model.saveNextAction()
  }

  function onLogActivity(event: FormEvent) {
    event.preventDefault()
    void model.logActivity()
  }

  function onAddNote(event: FormEvent) {
    event.preventDefault()
    void model.addNote()
  }

  if (snapshot.status === 'missing' || (snapshot.loadError && !snapshot.contact)) {
    return (
      <main className="panel">
        <div className="list-head">
          <h1>{t('contactDetail.title')}</h1>
          <button type="button" className="ghost" onClick={onBack}>
            {t('contactDetail.back')}
          </button>
        </div>
        <p className="form-error">{snapshot.loadError}</p>
      </main>
    )
  }

  if (!snapshot.contact) {
    return (
      <main className="panel">
        <p className="lede">{t('contactDetail.loading')}</p>
      </main>
    )
  }

  const contact = snapshot.contact

  return (
    <main className="panel">
      <div className="list-head">
        <h1>{contact.name}</h1>
        <button type="button" className="ghost" onClick={onBack} disabled={busy}>
          {t('contactDetail.back')}
        </button>
      </div>
      <p className="lede">{t('contactDetail.lede')}</p>

      <div className="call-actions">
        <a className="primary inline" href={phoneDialHref(contact.phone)}>
          {t('contactDetail.call')}
        </a>
        <button
          type="button"
          className="ghost"
          disabled={busy}
          onClick={prepareCallLog}
        >
          {t('contactDetail.logCall')}
        </button>
      </div>
      <p className="hint call-hint">{t('contactDetail.callHint')}</p>

      <form onSubmit={onSaveContact}>
        <label className="field">
          <span>{t('contactDetail.name')}</span>
          <input
            type="text"
            value={snapshot.name}
            onChange={(e) => model.setName(e.target.value)}
            autoComplete="name"
            required
          />
        </label>
        <label className="field">
          <span>{t('contactDetail.phone')}</span>
          <input
            type="tel"
            inputMode="tel"
            value={snapshot.phone}
            onChange={(e) => model.setPhone(e.target.value)}
            autoComplete="tel"
            required
          />
        </label>
        <fieldset className="field company-link">
          <legend>{t('contactDetail.linkedCompany')}</legend>
          {snapshot.creatingCompany ? (
            <>
              <label className="field">
                <span>{t('contactDetail.newCompanyName')}</span>
                <input
                  type="text"
                  value={snapshot.newCompanyName}
                  onChange={(e) => model.setNewCompanyName(e.target.value)}
                  placeholder={t('contactDetail.newCompanyPlaceholder')}
                  autoComplete="organization"
                  disabled={busy}
                />
              </label>
              <div className="call-actions">
                <button
                  type="button"
                  className="primary"
                  disabled={busy || !snapshot.newCompanyName.trim()}
                  onClick={() => void model.createAndLinkCompany()}
                >
                  {t('contactDetail.createAndLink')}
                </button>
                <button
                  type="button"
                  className="ghost"
                  disabled={busy}
                  onClick={() => model.cancelCreateCompany()}
                >
                  {t('contactDetail.cancelCreateCompany')}
                </button>
              </div>
            </>
          ) : (
            <>
              <label className="field">
                <span>{t('contactDetail.pickCompany')}</span>
                <select
                  value={snapshot.companyId ?? ''}
                  onChange={(e) =>
                    model.selectCompany(e.target.value || null)
                  }
                  disabled={busy}
                >
                  <option value="">{t('contactDetail.noCompany')}</option>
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
                  disabled={busy}
                  onClick={() => model.beginCreateCompany()}
                >
                  {t('contactDetail.createCompany')}
                </button>
                {snapshot.companyId ? (
                  <button
                    type="button"
                    className="ghost"
                    disabled={busy}
                    onClick={() => model.unlinkCompany()}
                  >
                    {t('contactDetail.unlink')}
                  </button>
                ) : null}
              </div>
            </>
          )}
        </fieldset>
        {snapshot.saveError ? (
          <p className="form-error">{snapshot.saveError}</p>
        ) : null}
        <button type="submit" className="primary" disabled={busy}>
          {busy ? t('contactDetail.saving') : t('contactDetail.save')}
        </button>
      </form>

      <section className="notes-section">
        <h2 className="section-title">{t('contactDetail.nextAction.title')}</h2>
        <p className="lede">{t('contactDetail.nextAction.lede')}</p>
        <form onSubmit={onSaveNextAction} className="note-add">
          <label className="field">
            <span>{t('contactDetail.nextAction.what')}</span>
            <input
              type="text"
              value={snapshot.nextWhat}
              onChange={(e) => model.setNextWhat(e.target.value)}
              placeholder={t('contactDetail.nextAction.whatPlaceholder')}
              autoComplete="off"
              required
            />
          </label>
          <label className="field">
            <span>{t('contactDetail.nextAction.when')}</span>
            <input
              type="date"
              value={snapshot.nextWhen}
              onChange={(e) => model.setNextWhen(e.target.value)}
              required
            />
          </label>
          <div className="note-actions">
            <button
              type="submit"
              className="primary inline"
              disabled={busy || !snapshot.nextWhat.trim() || !snapshot.nextWhen}
            >
              {snapshot.nextAction
                ? t('contactDetail.nextAction.update')
                : t('contactDetail.nextAction.set')}
            </button>
            {snapshot.nextAction ? (
              <button
                type="button"
                className="ghost"
                disabled={busy}
                onClick={() => void model.clearNextAction()}
              >
                {t('contactDetail.nextAction.clear')}
              </button>
            ) : null}
          </div>
        </form>
        {snapshot.nextError ? (
          <p className="form-error">{snapshot.nextError}</p>
        ) : null}
        {snapshot.nextAction ? (
          <p className="meta">
            {t('contactDetail.nextAction.openPrefix')} {snapshot.nextAction.what}{' '}
            · {formatNextActionWhen(snapshot.nextAction.when)}
          </p>
        ) : (
          <p className="empty">{t('contactDetail.nextAction.empty')}</p>
        )}
      </section>

      <section className="notes-section" id="log-activity">
        <h2 className="section-title">{t('contactDetail.activities.title')}</h2>
        <form onSubmit={onLogActivity} className="note-add">
          <label className="field">
            <span>{t('contactDetail.activities.when')}</span>
            <input
              type="datetime-local"
              value={snapshot.occurredAt}
              onChange={(e) => model.setOccurredAt(e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span>{t('contactDetail.activities.labelOptional')}</span>
            <input
              type="text"
              value={snapshot.activityLabel}
              onChange={(e) => model.setActivityLabel(e.target.value)}
              placeholder={t('contactDetail.activities.labelPlaceholder')}
              list="activity-label-suggestions"
              autoComplete="off"
            />
            <datalist id="activity-label-suggestions">
              {ACTIVITY_LABEL_KEYS.map((key) => (
                <option
                  key={key}
                  value={t(`contactDetail.activityLabels.${key}`)}
                />
              ))}
            </datalist>
          </label>
          <div
            className="suggestion-row"
            aria-label={t('contactDetail.activities.labelSuggestionsAria')}
          >
            {ACTIVITY_LABEL_KEYS.map((key) => {
              const label = t(`contactDetail.activityLabels.${key}`)
              return (
                <button
                  key={key}
                  type="button"
                  className="ghost"
                  disabled={busy}
                  onClick={() => model.setActivityLabel(label)}
                >
                  {label}
                </button>
              )
            })}
          </div>
          <label className="field">
            <span>{t('contactDetail.activities.noteOptional')}</span>
            <textarea
              value={snapshot.activityNote}
              onChange={(e) => model.setActivityNote(e.target.value)}
              placeholder={t('contactDetail.activities.notePlaceholder')}
              rows={2}
            />
          </label>
          <button
            type="submit"
            className="primary"
            disabled={busy || !snapshot.occurredAt}
          >
            {t('contactDetail.activities.log')}
          </button>
        </form>
        {snapshot.activityError ? (
          <p className="form-error">{snapshot.activityError}</p>
        ) : null}

        <ul className="note-list">
          {snapshot.activities.map((activity) => (
            <li key={activity.id} className="note-item">
              <div className="activity-when">
                {formatOccurredAt(activity.occurredAt)}
              </div>
              {activity.label ? (
                <div className="activity-label">{activity.label}</div>
              ) : (
                <div className="activity-label muted">
                  {t('contactDetail.activities.noLabel')}
                </div>
              )}
              {activity.note ? (
                <p className="note-body">{activity.note}</p>
              ) : null}
            </li>
          ))}
          {snapshot.activities.length === 0 ? (
            <li className="empty">{t('contactDetail.activities.empty')}</li>
          ) : null}
        </ul>
      </section>

      <section className="notes-section">
        <h2 className="section-title">{t('contactDetail.notes.title')}</h2>
        <form onSubmit={onAddNote} className="note-add">
          <label className="field">
            <span>{t('contactDetail.notes.newNote')}</span>
            <textarea
              value={snapshot.newNote}
              onChange={(e) => model.setNewNote(e.target.value)}
              placeholder={t('contactDetail.notes.placeholder')}
              rows={3}
            />
          </label>
          <button
            type="submit"
            className="primary"
            disabled={busy || !snapshot.newNote.trim()}
          >
            {t('contactDetail.notes.add')}
          </button>
        </form>
        {snapshot.noteError ? (
          <p className="form-error">{snapshot.noteError}</p>
        ) : null}

        <ul className="note-list">
          {snapshot.notes.map((note) => (
            <li key={note.id} className="note-item">
              {snapshot.editingNoteId === note.id ? (
                <div>
                  <label className="field">
                    <span>{t('contactDetail.notes.editNote')}</span>
                    <textarea
                      value={snapshot.editingBody}
                      onChange={(e) => model.setEditingBody(e.target.value)}
                      rows={3}
                    />
                  </label>
                  <div className="note-actions">
                    <button
                      type="button"
                      className="primary inline"
                      disabled={busy || !snapshot.editingBody.trim()}
                      onClick={() => void model.saveNoteEdit()}
                    >
                      {t('contactDetail.notes.save')}
                    </button>
                    <button
                      type="button"
                      className="ghost"
                      disabled={busy}
                      onClick={() => model.cancelEditNote()}
                    >
                      {t('contactDetail.notes.cancel')}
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
                      onClick={() => model.beginEditNote(note.id)}
                    >
                      {t('contactDetail.notes.edit')}
                    </button>
                    <button
                      type="button"
                      className="ghost"
                      disabled={busy}
                      onClick={() => void model.clearNote(note.id)}
                    >
                      {t('contactDetail.notes.clear')}
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
          {snapshot.notes.length === 0 ? (
            <li className="empty">{t('contactDetail.notes.empty')}</li>
          ) : null}
        </ul>
      </section>
    </main>
  )
}
