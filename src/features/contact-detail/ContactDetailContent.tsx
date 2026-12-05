import type { FormEvent } from 'react'
import { phoneDialHref } from '../../domain/crm'
import {
  formatNextActionWhen,
  formatOccurredAt,
} from '../../lib/dates'
import type { ContactDetailModel, ContactDetailSnapshot } from './model'

const ACTIVITY_LABEL_SUGGESTIONS = ['call', 'visit', 'message'] as const

export function ContactDetailContent({
  snapshot,
  model,
  onBack,
}: {
  snapshot: ContactDetailSnapshot
  model: ContactDetailModel
  onBack: () => void
}) {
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
          <h1>Contact</h1>
          <button type="button" className="ghost" onClick={onBack}>
            Back
          </button>
        </div>
        <p className="form-error">{snapshot.loadError}</p>
      </main>
    )
  }

  if (!snapshot.contact) {
    return (
      <main className="panel">
        <p className="lede">Loading contact…</p>
      </main>
    )
  }

  const contact = snapshot.contact

  return (
    <main className="panel">
      <div className="list-head">
        <h1>{contact.name}</h1>
        <button type="button" className="ghost" onClick={onBack} disabled={busy}>
          Back
        </button>
      </div>
      <p className="lede">
        Edit name, phone, and optional company text. Dial from the CRM, then
        intentionally log the call — or any other activity — so the team shares
        one picture.
      </p>

      <div className="call-actions">
        <a className="primary inline" href={phoneDialHref(contact.phone)}>
          Call
        </a>
        <button
          type="button"
          className="ghost"
          disabled={busy}
          onClick={prepareCallLog}
        >
          Log call
        </button>
      </div>
      <p className="hint call-hint">
        Dial opens the phone. Log call prefills the activity Label — change or
        clear it before saving. Nothing is imported from the device call log.
      </p>

      <form onSubmit={onSaveContact}>
        <label className="field">
          <span>Name</span>
          <input
            type="text"
            value={snapshot.name}
            onChange={(e) => model.setName(e.target.value)}
            autoComplete="name"
            required
          />
        </label>
        <label className="field">
          <span>Phone</span>
          <input
            type="tel"
            inputMode="tel"
            value={snapshot.phone}
            onChange={(e) => model.setPhone(e.target.value)}
            autoComplete="tel"
            required
          />
        </label>
        <label className="field">
          <span>Company (optional)</span>
          <input
            type="text"
            value={snapshot.company}
            onChange={(e) => model.setCompany(e.target.value)}
            placeholder="Company"
          />
        </label>
        {snapshot.saveError ? (
          <p className="form-error">{snapshot.saveError}</p>
        ) : null}
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save contact'}
        </button>
      </form>

      <section className="notes-section">
        <h2 className="section-title">Next action</h2>
        <p className="lede">
          At most one open next action for now — what to do, and when (on or by a
          date).
        </p>
        <form onSubmit={onSaveNextAction} className="note-add">
          <label className="field">
            <span>What</span>
            <input
              type="text"
              value={snapshot.nextWhat}
              onChange={(e) => model.setNextWhat(e.target.value)}
              placeholder="Call about samples…"
              autoComplete="off"
              required
            />
          </label>
          <label className="field">
            <span>When</span>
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
              {snapshot.nextAction ? 'Update next action' : 'Set next action'}
            </button>
            {snapshot.nextAction ? (
              <button
                type="button"
                className="ghost"
                disabled={busy}
                onClick={() => void model.clearNextAction()}
              >
                Clear
              </button>
            ) : null}
          </div>
        </form>
        {snapshot.nextError ? (
          <p className="form-error">{snapshot.nextError}</p>
        ) : null}
        {snapshot.nextAction ? (
          <p className="meta">
            Open: {snapshot.nextAction.what} ·{' '}
            {formatNextActionWhen(snapshot.nextAction.when)}
          </p>
        ) : (
          <p className="empty">No open next action</p>
        )}
      </section>

      <section className="notes-section" id="log-activity">
        <h2 className="section-title">Activities</h2>
        <form onSubmit={onLogActivity} className="note-add">
          <label className="field">
            <span>When</span>
            <input
              type="datetime-local"
              value={snapshot.occurredAt}
              onChange={(e) => model.setOccurredAt(e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span>Label (optional)</span>
            <input
              type="text"
              value={snapshot.activityLabel}
              onChange={(e) => model.setActivityLabel(e.target.value)}
              placeholder="What happened…"
              list="activity-label-suggestions"
              autoComplete="off"
            />
            <datalist id="activity-label-suggestions">
              {ACTIVITY_LABEL_SUGGESTIONS.map((suggestion) => (
                <option key={suggestion} value={suggestion} />
              ))}
            </datalist>
          </label>
          <div className="suggestion-row" aria-label="Label suggestions">
            {ACTIVITY_LABEL_SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className="ghost"
                disabled={busy}
                onClick={() => model.setActivityLabel(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
          <label className="field">
            <span>Note (optional)</span>
            <textarea
              value={snapshot.activityNote}
              onChange={(e) => model.setActivityNote(e.target.value)}
              placeholder="Detail for this activity…"
              rows={2}
            />
          </label>
          <button
            type="submit"
            className="primary"
            disabled={busy || !snapshot.occurredAt}
          >
            Log activity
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
                <div className="activity-label muted">No label</div>
              )}
              {activity.note ? (
                <p className="note-body">{activity.note}</p>
              ) : null}
            </li>
          ))}
          {snapshot.activities.length === 0 ? (
            <li className="empty">No activities yet</li>
          ) : null}
        </ul>
      </section>

      <section className="notes-section">
        <h2 className="section-title">Notes</h2>
        <form onSubmit={onAddNote} className="note-add">
          <label className="field">
            <span>New note</span>
            <textarea
              value={snapshot.newNote}
              onChange={(e) => model.setNewNote(e.target.value)}
              placeholder="Context for the team…"
              rows={3}
            />
          </label>
          <button
            type="submit"
            className="primary"
            disabled={busy || !snapshot.newNote.trim()}
          >
            Add note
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
                    <span>Edit note</span>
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
                      Save note
                    </button>
                    <button
                      type="button"
                      className="ghost"
                      disabled={busy}
                      onClick={() => model.cancelEditNote()}
                    >
                      Cancel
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
                      Edit
                    </button>
                    <button
                      type="button"
                      className="ghost"
                      disabled={busy}
                      onClick={() => void model.clearNote(note.id)}
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
          {snapshot.notes.length === 0 ? (
            <li className="empty">No notes yet</li>
          ) : null}
        </ul>
      </section>
    </main>
  )
}
