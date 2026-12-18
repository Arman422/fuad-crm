import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createCrm, createMemoryStore } from '../../domain/crm'
import { toDateInputValue } from '../../lib/dates'
import { initLocale, t } from '../../lib/locale'
import { createContactDetailModel } from './model'

async function seeded() {
  const crm = createCrm(createMemoryStore())
  const company = await crm.createCompany({ name: 'Tehran Materials' })
  const contact = await crm.createContact({
    name: 'Sara N.',
    phone: '+98 912 000 1111',
    companyId: company.id,
  })
  const note = await crm.addNote(contact.id, 'Met at exhibition')
  const occurredAt = new Date('2026-03-01T10:00:00.000Z')
  const activity = await crm.logActivity(contact.id, {
    occurredAt,
    label: 'visit',
    note: 'Walked the yard',
  })
  const next = await crm.setNextAction(contact.id, {
    what: 'Send samples',
    when: new Date('2026-03-10T00:00:00.000Z'),
  })
  return { crm, company, contact, note, activity, next }
}

describe('createContactDetailModel', () => {
  beforeEach(() => {
    initLocale({ language: 'fa', dirRoot: { dir: '' } })
  })

  it('loads Contact, Notes, Activities, and open Next action into the snapshot and drafts', async () => {
    const { crm, company, contact, note, activity, next } = await seeded()
    const model = createContactDetailModel(crm, contact.id)

    expect(model.getSnapshot().status).toBe('idle')

    await model.load()

    const snap = model.getSnapshot()
    expect(snap.status).toBe('ready')
    expect(snap.contact).toEqual(contact)
    expect(snap.notes).toEqual([note])
    expect(snap.activities).toEqual([activity])
    expect(snap.nextAction).toEqual(next)
    expect(snap.name).toBe('Sara N.')
    expect(snap.phone).toBe('+98 912 000 1111')
    expect(snap.companyId).toBe(company.id)
    expect(snap.companyName).toBe('Tehran Materials')
    expect(snap.nextWhat).toBe('Send samples')
    expect(snap.nextWhen).toBe(toDateInputValue(next.when))
    expect(snap.loadError).toBeNull()
  })

  it('marks missing when Contact is not found', async () => {
    const crm = createCrm(createMemoryStore())
    const model = createContactDetailModel(crm, 'missing-id')

    await model.load()

    const snap = model.getSnapshot()
    expect(snap.status).toBe('missing')
    expect(snap.contact).toBeNull()
    expect(snap.loadError).toBe(t('contactDetail.errors.notFound'))
  })

  it('uses catalog fallbacks when mutations throw non-Errors', async () => {
    const { crm, contact } = await seeded()
    vi.spyOn(crm, 'updateContact').mockRejectedValue('boom')
    const model = createContactDetailModel(crm, contact.id)
    await model.load()

    await model.saveContact()

    expect(model.getSnapshot().saveError).toBe(
      t('contactDetail.errors.saveFailed'),
    )
  })

  it('notifies subscribers when drafts change', async () => {
    const { crm, contact } = await seeded()
    const model = createContactDetailModel(crm, contact.id)
    await model.load()

    const listener = vi.fn()
    const unsubscribe = model.subscribe(listener)
    model.setName('Sara Nazari')

    expect(listener).toHaveBeenCalled()
    expect(model.getSnapshot().name).toBe('Sara Nazari')

    unsubscribe()
    model.setName('Other')
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('saves Contact edits and Company link from drafts', async () => {
    const { crm, contact } = await seeded()
    const other = await crm.createCompany({ name: 'Pars Steel' })
    const model = createContactDetailModel(crm, contact.id)
    await model.load()

    model.setName('Sara Nazari')
    model.setPhone('+98 912 999 0000')
    model.selectCompany(other.id)
    await model.saveContact()

    const snap = model.getSnapshot()
    expect(snap.saveError).toBeNull()
    expect(snap.contact?.name).toBe('Sara Nazari')
    expect(snap.contact?.phone).toBe('+98 912 999 0000')
    expect(snap.contact?.companyId).toBe(other.id)
    expect(snap.companyName).toBe('Pars Steel')
    expect(await crm.getContact(contact.id)).toEqual(snap.contact)
  })

  it('unlinks Company on save when cleared', async () => {
    const { crm, contact } = await seeded()
    const model = createContactDetailModel(crm, contact.id)
    await model.load()

    model.unlinkCompany()
    await model.saveContact()

    expect(model.getSnapshot().contact?.companyId).toBeNull()
    expect(model.getSnapshot().companyName).toBe('')
  })

  it('creates a Company in-flow and selects it before save', async () => {
    const { crm, contact } = await seeded()
    const model = createContactDetailModel(crm, contact.id)
    await model.load()

    model.beginCreateCompany()
    model.setNewCompanyName('New Co')
    await model.createAndLinkCompany()

    expect(model.getSnapshot().companyName).toBe('New Co')
    expect(model.getSnapshot().companyId).toBeTruthy()
    await model.saveContact()
    expect(model.getSnapshot().contact?.companyId).toBe(
      model.getSnapshot().companyId,
    )
  })

  it('adds, edits, and clears Notes', async () => {
    const { crm, contact } = await seeded()
    const model = createContactDetailModel(crm, contact.id)
    await model.load()

    model.setNewNote('Follow up Friday')
    await model.addNote()

    expect(model.getSnapshot().notes).toHaveLength(2)
    expect(model.getSnapshot().newNote).toBe('')
    expect(model.getSnapshot().notes.map((n) => n.body)).toContain(
      'Follow up Friday',
    )

    const toEdit = model.getSnapshot().notes[0]!
    model.beginEditNote(toEdit.id)
    expect(model.getSnapshot().editingNoteId).toBe(toEdit.id)
    expect(model.getSnapshot().editingBody).toBe(toEdit.body)

    model.setEditingBody('Met at Tehran exhibition')
    await model.saveNoteEdit()

    expect(model.getSnapshot().editingNoteId).toBeNull()
    expect(
      model.getSnapshot().notes.find((n) => n.id === toEdit.id)?.body,
    ).toBe('Met at Tehran exhibition')

    await model.clearNote(toEdit.id)
    expect(
      model.getSnapshot().notes.find((n) => n.id === toEdit.id),
    ).toBeUndefined()
  })

  it('sets, updates, and clears the open Next action from drafts', async () => {
    const crm = createCrm(createMemoryStore())
    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })
    const model = createContactDetailModel(crm, contact.id)
    await model.load()

    expect(model.getSnapshot().nextAction).toBeNull()

    model.setNextWhat('Call about samples')
    model.setNextWhen('2026-04-01')
    await model.saveNextAction()

    expect(model.getSnapshot().nextAction?.what).toBe('Call about samples')
    expect(model.getSnapshot().nextWhen).toBe('2026-04-01')

    model.setNextWhat('Visit site')
    await model.saveNextAction()
    expect(model.getSnapshot().nextAction?.what).toBe('Visit site')

    await model.clearNextAction()
    expect(model.getSnapshot().nextAction).toBeNull()
    expect(model.getSnapshot().nextWhat).toBe('')
  })

  it('prepareCallLog prefills call Label and loggingCall without touching DOM', async () => {
    const { crm, contact } = await seeded()
    const model = createContactDetailModel(crm, contact.id)
    await model.load()

    model.setActivityLabel('visit')
    model.prepareCallLog()

    const snap = model.getSnapshot()
    expect(snap.loggingCall).toBe(true)
    expect(snap.activityLabel).toBe(t('contactDetail.activityLabels.call'))
    expect(snap.occurredAt.length).toBeGreaterThan(0)
    expect(snap.activityError).toBeNull()
  })

  it('logs a normal Activity and a call Activity from prepareCallLog', async () => {
    const { crm, contact } = await seeded()
    const model = createContactDetailModel(crm, contact.id)
    await model.load()

    model.setOccurredAt('2026-03-05T12:00')
    model.setActivityLabel('message')
    model.setActivityNote('Sent price list')
    await model.logActivity()

    expect(model.getSnapshot().activities).toHaveLength(2)
    expect(model.getSnapshot().activityLabel).toBe('')
    expect(model.getSnapshot().loggingCall).toBe(false)

    model.prepareCallLog()
    model.setOccurredAt('2026-03-05T13:00')
    model.setActivityNote('Discussed delivery')
    await model.logActivity()

    const last = model.getSnapshot().activities.at(-1)
    expect(last?.label).toBe(t('contactDetail.activityLabels.call'))
    expect(last?.note).toBe('Discussed delivery')
    expect(model.getSnapshot().loggingCall).toBe(false)
  })

  it('sets busy while a mutation runs and clears afterward', async () => {
    const { crm, contact } = await seeded()
    let release!: () => void
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })

    const slowCrm = {
      ...crm,
      async updateContact(
        id: string,
        input: {
          name: string
          phone: string
          company?: string
          companyId?: string | null
        },
      ) {
        await gate
        return crm.updateContact(id, input)
      },
    }

    const model = createContactDetailModel(slowCrm, contact.id)
    await model.load()
    model.setName('Busy check')

    const pending = model.saveContact()
    expect(model.getSnapshot().busy).toBe(true)

    release()
    await pending
    expect(model.getSnapshot().busy).toBe(false)
  })
})
