import {
  type Activity,
  type Company,
  type Contact,
  type Crm,
  type NextAction,
  type Note,
} from '../../domain/crm'
import {
  fromDateInputValue,
  toDateInputValue,
  toDatetimeLocalValue,
} from '../../lib/dates'
import { t } from '../../lib/locale'

export type ContactDetailStatus = 'idle' | 'loading' | 'ready' | 'missing' | 'error'

export type ContactDetailSnapshot = {
  status: ContactDetailStatus
  loadError: string | null
  contact: Contact | null
  notes: Note[]
  activities: Activity[]
  nextAction: NextAction | null
  name: string
  phone: string
  companyId: string | null
  companyName: string
  companies: Company[]
  newCompanyName: string
  creatingCompany: boolean
  newNote: string
  editingNoteId: string | null
  editingBody: string
  nextWhat: string
  nextWhen: string
  occurredAt: string
  activityLabel: string
  activityNote: string
  loggingCall: boolean
  saveError: string | null
  noteError: string | null
  nextError: string | null
  activityError: string | null
  busy: boolean
}

export type ContactDetailModel = {
  getSnapshot(): ContactDetailSnapshot
  subscribe(listener: () => void): () => void
  load(): Promise<void>
  setName(value: string): void
  setPhone(value: string): void
  selectCompany(companyId: string | null): void
  setNewCompanyName(value: string): void
  beginCreateCompany(): void
  cancelCreateCompany(): void
  createAndLinkCompany(): Promise<void>
  unlinkCompany(): void
  setNewNote(value: string): void
  beginEditNote(noteId: string): void
  cancelEditNote(): void
  setEditingBody(value: string): void
  setNextWhat(value: string): void
  setNextWhen(value: string): void
  setOccurredAt(value: string): void
  setActivityLabel(value: string): void
  setActivityNote(value: string): void
  saveContact(): Promise<void>
  addNote(): Promise<void>
  saveNoteEdit(): Promise<void>
  clearNote(noteId: string): Promise<void>
  saveNextAction(): Promise<void>
  clearNextAction(): Promise<void>
  prepareCallLog(): void
  logActivity(): Promise<void>
}

function initialSnapshot(): ContactDetailSnapshot {
  return {
    status: 'idle',
    loadError: null,
    contact: null,
    notes: [],
    activities: [],
    nextAction: null,
    name: '',
    phone: '',
    companyId: null,
    companyName: '',
    companies: [],
    newCompanyName: '',
    creatingCompany: false,
    newNote: '',
    editingNoteId: null,
    editingBody: '',
    nextWhat: '',
    nextWhen: toDateInputValue(new Date()),
    occurredAt: toDatetimeLocalValue(new Date()),
    activityLabel: '',
    activityNote: '',
    loggingCall: false,
    saveError: null,
    noteError: null,
    nextError: null,
    activityError: null,
    busy: false,
  }
}

export function createContactDetailModel(
  crm: Crm,
  contactId: string,
): ContactDetailModel {
  let snapshot = initialSnapshot()
  const listeners = new Set<() => void>()

  function emit() {
    for (const listener of listeners) listener()
  }

  function patch(partial: Partial<ContactDetailSnapshot>) {
    snapshot = { ...snapshot, ...partial }
    emit()
  }

  async function withBusy(run: () => Promise<void>): Promise<void> {
    patch({ busy: true })
    try {
      await run()
    } finally {
      patch({ busy: false })
    }
  }

  return {
    getSnapshot() {
      return snapshot
    },

    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },

    async load() {
      patch({ status: 'loading', loadError: null })
      try {
        const [row, noteRows, activityRows, openNext, companies] =
          await Promise.all([
            crm.getContact(contactId),
            crm.listNotes(contactId),
            crm.listActivities(contactId),
            crm.getOpenNextAction(contactId),
            crm.listCompanies(),
          ])
        if (!row) {
          patch({
            status: 'missing',
            contact: null,
            notes: [],
            activities: [],
            nextAction: null,
            loadError: t('contactDetail.errors.notFound'),
          })
          return
        }
        const companyName = row.companyId
          ? (companies.find((c) => c.id === row.companyId)?.name ?? '')
          : ''
        patch({
          status: 'ready',
          contact: row,
          notes: noteRows,
          activities: activityRows,
          nextAction: openNext,
          name: row.name,
          phone: row.phone,
          companyId: row.companyId,
          companyName,
          companies,
          nextWhat: openNext?.what ?? '',
          nextWhen: openNext
            ? toDateInputValue(openNext.when)
            : toDateInputValue(new Date()),
          loadError: null,
        })
      } catch (err) {
        patch({
          status: 'error',
          loadError:
            err instanceof Error
              ? err.message
              : t('contactDetail.errors.loadFailed'),
        })
      }
    },

    setName(value) {
      patch({ name: value })
    },
    setPhone(value) {
      patch({ phone: value })
    },
    selectCompany(companyId) {
      const companyName = companyId
        ? (snapshot.companies.find((c) => c.id === companyId)?.name ?? '')
        : ''
      patch({
        companyId,
        companyName,
        creatingCompany: false,
        newCompanyName: '',
      })
    },
    setNewCompanyName(value) {
      patch({ newCompanyName: value })
    },
    beginCreateCompany() {
      patch({ creatingCompany: true, newCompanyName: '', saveError: null })
    },
    cancelCreateCompany() {
      patch({ creatingCompany: false, newCompanyName: '' })
    },
    async createAndLinkCompany() {
      const name = snapshot.newCompanyName.trim()
      if (!name) return
      patch({ saveError: null })
      await withBusy(async () => {
        try {
          const company = await crm.createCompany({ name })
          const companies = [...snapshot.companies, company]
          patch({
            companies,
            companyId: company.id,
            companyName: company.name,
            creatingCompany: false,
            newCompanyName: '',
            saveError: null,
          })
        } catch (err) {
          patch({
            saveError:
              err instanceof Error
                ? err.message
                : t('contactDetail.errors.createCompanyFailed'),
          })
        }
      })
    },
    unlinkCompany() {
      patch({ companyId: null, companyName: '', creatingCompany: false })
    },
    setNewNote(value) {
      patch({ newNote: value })
    },
    beginEditNote(noteId) {
      const note = snapshot.notes.find((n) => n.id === noteId)
      if (!note) return
      patch({ editingNoteId: noteId, editingBody: note.body })
    },
    cancelEditNote() {
      patch({ editingNoteId: null, editingBody: '' })
    },
    setEditingBody(value) {
      patch({ editingBody: value })
    },
    setNextWhat(value) {
      patch({ nextWhat: value })
    },
    setNextWhen(value) {
      patch({ nextWhen: value })
    },
    setOccurredAt(value) {
      patch({ occurredAt: value })
    },
    setActivityLabel(value) {
      patch({ activityLabel: value })
    },
    setActivityNote(value) {
      patch({ activityNote: value })
    },

    async saveContact() {
      patch({ saveError: null })
      await withBusy(async () => {
        try {
          const updated = await crm.updateContact(contactId, {
            name: snapshot.name.trim(),
            phone: snapshot.phone.trim(),
            companyId: snapshot.companyId,
          })
          patch({
            contact: updated,
            name: updated.name,
            phone: updated.phone,
            companyId: updated.companyId,
            companyName: updated.companyId
              ? (snapshot.companies.find((c) => c.id === updated.companyId)
                  ?.name ?? snapshot.companyName)
              : '',
            saveError: null,
          })
        } catch (err) {
          patch({
            saveError:
              err instanceof Error
                ? err.message
                : t('contactDetail.errors.saveFailed'),
          })
        }
      })
    },

    async addNote() {
      const body = snapshot.newNote.trim()
      if (!body) return
      patch({ noteError: null })
      await withBusy(async () => {
        try {
          const note = await crm.addNote(contactId, body)
          patch({
            notes: [...snapshot.notes, note],
            newNote: '',
            noteError: null,
          })
        } catch (err) {
          patch({
            noteError:
              err instanceof Error
                ? err.message
                : t('contactDetail.errors.addNoteFailed'),
          })
        }
      })
    },

    async saveNoteEdit() {
      const noteId = snapshot.editingNoteId
      const body = snapshot.editingBody.trim()
      if (!noteId || !body) return
      patch({ noteError: null })
      await withBusy(async () => {
        try {
          const updated = await crm.updateNote(noteId, body)
          patch({
            notes: snapshot.notes.map((n) =>
              n.id === noteId ? updated : n,
            ),
            editingNoteId: null,
            editingBody: '',
            noteError: null,
          })
        } catch (err) {
          patch({
            noteError:
              err instanceof Error
                ? err.message
                : t('contactDetail.errors.updateNoteFailed'),
          })
        }
      })
    },

    async clearNote(noteId) {
      patch({ noteError: null })
      await withBusy(async () => {
        try {
          await crm.clearNote(noteId)
          const editingNoteId =
            snapshot.editingNoteId === noteId ? null : snapshot.editingNoteId
          patch({
            notes: snapshot.notes.filter((n) => n.id !== noteId),
            editingNoteId,
            editingBody: editingNoteId ? snapshot.editingBody : '',
            noteError: null,
          })
        } catch (err) {
          patch({
            noteError:
              err instanceof Error
                ? err.message
                : t('contactDetail.errors.clearNoteFailed'),
          })
        }
      })
    },

    async saveNextAction() {
      const what = snapshot.nextWhat.trim()
      if (!what || !snapshot.nextWhen) return
      patch({ nextError: null })
      await withBusy(async () => {
        try {
          const input = {
            what,
            when: fromDateInputValue(snapshot.nextWhen),
          }
          const saved = snapshot.nextAction
            ? await crm.updateNextAction(contactId, input)
            : await crm.setNextAction(contactId, input)
          patch({
            nextAction: saved,
            nextWhat: saved.what,
            nextWhen: toDateInputValue(saved.when),
            nextError: null,
          })
        } catch (err) {
          patch({
            nextError:
              err instanceof Error
                ? err.message
                : t('contactDetail.errors.saveNextActionFailed'),
          })
        }
      })
    },

    async clearNextAction() {
      patch({ nextError: null })
      await withBusy(async () => {
        try {
          await crm.clearNextAction(contactId)
          patch({
            nextAction: null,
            nextWhat: '',
            nextWhen: toDateInputValue(new Date()),
            nextError: null,
          })
        } catch (err) {
          patch({
            nextError:
              err instanceof Error
                ? err.message
                : t('contactDetail.errors.clearNextActionFailed'),
          })
        }
      })
    },

    prepareCallLog() {
      patch({
        occurredAt: toDatetimeLocalValue(new Date()),
        activityLabel: t('contactDetail.activityLabels.call'),
        loggingCall: true,
        activityError: null,
      })
    },

    async logActivity() {
      if (!snapshot.occurredAt) return
      patch({ activityError: null })
      await withBusy(async () => {
        try {
          const when = new Date(snapshot.occurredAt)
          const note = snapshot.activityNote.trim() || undefined
          const activity = snapshot.loggingCall
            ? await crm.logCallActivity(contactId, {
                occurredAt: when,
                label: snapshot.activityLabel.trim(),
                note,
              })
            : await crm.logActivity(contactId, {
                occurredAt: when,
                label: snapshot.activityLabel.trim() || undefined,
                note,
              })
          patch({
            activities: [...snapshot.activities, activity].sort(
              (a, b) => a.occurredAt.getTime() - b.occurredAt.getTime(),
            ),
            occurredAt: toDatetimeLocalValue(new Date()),
            activityLabel: '',
            activityNote: '',
            loggingCall: false,
            activityError: null,
          })
        } catch (err) {
          patch({
            activityError:
              err instanceof Error
                ? err.message
                : t('contactDetail.errors.logActivityFailed'),
          })
        }
      })
    },
  }
}
