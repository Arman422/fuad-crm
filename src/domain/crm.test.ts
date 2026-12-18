import { describe, expect, it } from 'vitest'
import {
  CALL_ACTIVITY_LABEL,
  createCrm,
  createMemoryStore,
  phoneDialHref,
} from './crm'

function freshCrm() {
  return createCrm(createMemoryStore())
}

describe('shared CRM domain API', () => {
  it('creates a Contact with name and phone and blank company text', async () => {
    const crm = freshCrm()

    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })

    expect(contact.id).toBeTruthy()
    expect(contact.name).toBe('Sara N.')
    expect(contact.phone).toBe('+98 912 000 1111')
    expect(contact.company).toBe('')
  })

  it('creates a Contact with optional company text filled', async () => {
    const crm = freshCrm()

    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
      company: 'Tehran Materials',
    })

    expect(contact.company).toBe('Tehran Materials')
  })

  it('lists created Contacts in the shared pool', async () => {
    const crm = freshCrm()
    await crm.createContact({ name: 'Sara N.', phone: '+98 912 000 1111' })
    await crm.createContact({
      name: 'Mehdi K.',
      phone: '+98 935 222 3333',
      company: 'Pars Steel',
    })

    const listed = await crm.listContacts()

    expect(listed).toHaveLength(2)
    expect(listed.map((c) => c.name)).toEqual(['Sara N.', 'Mehdi K.'])
  })

  it('searches Contacts by name', async () => {
    const crm = freshCrm()
    await crm.createContact({ name: 'Sara N.', phone: '+98 912 000 1111' })
    await crm.createContact({ name: 'Mehdi K.', phone: '+98 935 222 3333' })

    const found = await crm.searchContacts('sara')

    expect(found).toHaveLength(1)
    expect(found[0]?.name).toBe('Sara N.')
  })

  it('searches Contacts by phone', async () => {
    const crm = freshCrm()
    await crm.createContact({ name: 'Sara N.', phone: '+98 912 000 1111' })
    await crm.createContact({ name: 'Mehdi K.', phone: '+98 935 222 3333' })

    const found = await crm.searchContacts('935 222')

    expect(found).toHaveLength(1)
    expect(found[0]?.name).toBe('Mehdi K.')
  })

  it('searches Contacts by phone case-insensitively', async () => {
    const crm = freshCrm()
    await crm.createContact({ name: 'Sara N.', phone: 'Ext-ABC-9' })

    const found = await crm.searchContacts('ext-abc')

    expect(found).toHaveLength(1)
    expect(found[0]?.phone).toBe('Ext-ABC-9')
  })

  it('searches Contacts by company text', async () => {
    const crm = freshCrm()
    await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
      company: 'Tehran Materials',
    })
    await crm.createContact({ name: 'Mehdi K.', phone: '+98 935 222 3333' })

    const found = await crm.searchContacts('tehran')

    expect(found).toHaveLength(1)
    expect(found[0]?.name).toBe('Sara N.')
  })

  it('returns all Contacts when search query is blank', async () => {
    const crm = freshCrm()
    await crm.createContact({ name: 'Sara N.', phone: '+98 912 000 1111' })
    await crm.createContact({ name: 'Mehdi K.', phone: '+98 935 222 3333' })

    const found = await crm.searchContacts('   ')

    expect(found).toHaveLength(2)
  })

  it('updates a Contact name, phone, and optional company text', async () => {
    const crm = freshCrm()
    const created = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })

    const updated = await crm.updateContact(created.id, {
      name: 'Sara Nazari',
      phone: '+98 912 999 0000',
      company: 'Tehran Materials',
    })

    expect(updated.id).toBe(created.id)
    expect(updated.name).toBe('Sara Nazari')
    expect(updated.phone).toBe('+98 912 999 0000')
    expect(updated.company).toBe('Tehran Materials')

    const listed = await crm.listContacts()
    expect(listed).toEqual([updated])
  })

  it('keeps matching company text independent across Contacts', async () => {
    const crm = freshCrm()
    const sara = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
      company: 'Tehran Materials',
    })
    const mehdi = await crm.createContact({
      name: 'Mehdi K.',
      phone: '+98 935 222 3333',
      company: 'Tehran Materials',
    })

    await crm.updateContact(sara.id, {
      name: sara.name,
      phone: sara.phone,
      company: 'Pars Steel',
    })

    const stillMehdi = await crm.getContact(mehdi.id)
    expect(stillMehdi?.company).toBe('Tehran Materials')
  })

  it('adds more than one Note on a Contact', async () => {
    const crm = freshCrm()
    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })

    const first = await crm.addNote(contact.id, 'Met at exhibition')
    const second = await crm.addNote(contact.id, 'Wants samples next week')

    const notes = await crm.listNotes(contact.id)

    expect(notes).toHaveLength(2)
    expect(notes.map((n) => n.body)).toEqual([
      'Met at exhibition',
      'Wants samples next week',
    ])
    expect(first.contactId).toBe(contact.id)
    expect(second.contactId).toBe(contact.id)
    expect(first.id).not.toBe(second.id)
  })

  it('edits an existing Contact Note', async () => {
    const crm = freshCrm()
    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })
    const note = await crm.addNote(contact.id, 'Met at exhibition')

    const updated = await crm.updateNote(note.id, 'Met at Tehran exhibition')

    expect(updated.id).toBe(note.id)
    expect(updated.body).toBe('Met at Tehran exhibition')
    expect(await crm.listNotes(contact.id)).toEqual([updated])
  })

  it('clears an existing Contact Note', async () => {
    const crm = freshCrm()
    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })
    const keep = await crm.addNote(contact.id, 'Keep this')
    const drop = await crm.addNote(contact.id, 'Remove this')

    await crm.clearNote(drop.id)

    const notes = await crm.listNotes(contact.id)
    expect(notes).toEqual([keep])
  })

  it('logs an Activity on a Contact with a timestamp and no label or note', async () => {
    const crm = freshCrm()
    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })
    const occurredAt = new Date('2026-03-01T10:00:00.000Z')

    const activity = await crm.logActivity(contact.id, { occurredAt })

    expect(activity.id).toBeTruthy()
    expect(activity.contactId).toBe(contact.id)
    expect(activity.occurredAt).toEqual(occurredAt)
    expect(activity.label).toBe('')
    expect(activity.note).toBe('')
  })

  it('logs an Activity with a free-form Label and optional Note', async () => {
    const crm = freshCrm()
    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })
    const occurredAt = new Date('2026-03-02T14:30:00.000Z')

    const activity = await crm.logActivity(contact.id, {
      occurredAt,
      label: 'site walkthrough',
      note: 'Discussed delivery windows',
    })

    expect(activity.label).toBe('site walkthrough')
    expect(activity.note).toBe('Discussed delivery windows')
    expect(await crm.listActivities(contact.id)).toEqual([activity])
  })

  it('accepts common Label suggestions without locking a kind enum', async () => {
    const crm = freshCrm()
    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })

    for (const label of ['call', 'visit', 'message', 'custom follow-up']) {
      const activity = await crm.logActivity(contact.id, {
        occurredAt: new Date('2026-03-03T09:00:00.000Z'),
        label,
      })
      expect(activity.label).toBe(label)
    }

    const listed = await crm.listActivities(contact.id)
    expect(listed.map((a) => a.label)).toEqual([
      'call',
      'visit',
      'message',
      'custom follow-up',
    ])
  })

  it('lists Activities for a Contact in occurred-at time order', async () => {
    const crm = freshCrm()
    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })

    const later = await crm.logActivity(contact.id, {
      occurredAt: new Date('2026-03-05T18:00:00.000Z'),
      label: 'message',
    })
    const earlier = await crm.logActivity(contact.id, {
      occurredAt: new Date('2026-03-04T09:00:00.000Z'),
      label: 'visit',
      note: 'Dropped samples',
    })

    const listed = await crm.listActivities(contact.id)

    expect(listed).toEqual([earlier, later])
  })

  it('keeps Activities many-per-Contact and scoped to that Contact', async () => {
    const crm = freshCrm()
    const sara = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })
    const mehdi = await crm.createContact({
      name: 'Mehdi K.',
      phone: '+98 935 222 3333',
    })

    await crm.logActivity(sara.id, {
      occurredAt: new Date('2026-03-06T10:00:00.000Z'),
      label: 'call',
    })
    await crm.logActivity(sara.id, {
      occurredAt: new Date('2026-03-06T11:00:00.000Z'),
    })
    await crm.logActivity(mehdi.id, {
      occurredAt: new Date('2026-03-06T12:00:00.000Z'),
      label: 'visit',
    })

    expect(await crm.listActivities(sara.id)).toHaveLength(2)
    expect(await crm.listActivities(mehdi.id)).toHaveLength(1)
  })

  it('logs a call Activity with Label prefilled to "call"', async () => {
    const crm = freshCrm()
    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })
    const occurredAt = new Date('2026-03-07T09:15:00.000Z')

    const activity = await crm.logCallActivity(contact.id, { occurredAt })

    expect(activity.contactId).toBe(contact.id)
    expect(activity.occurredAt).toEqual(occurredAt)
    expect(activity.label).toBe(CALL_ACTIVITY_LABEL)
    expect(activity.note).toBe('')
    expect(await crm.listActivities(contact.id)).toEqual([activity])
  })

  it('lets the teammate change the prefilled call Label before logging', async () => {
    const crm = freshCrm()
    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })

    const activity = await crm.logCallActivity(contact.id, {
      occurredAt: new Date('2026-03-07T10:00:00.000Z'),
      label: 'follow-up call',
    })

    expect(activity.label).toBe('follow-up call')
  })

  it('lets the teammate clear the prefilled call Label', async () => {
    const crm = freshCrm()
    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })

    const activity = await crm.logCallActivity(contact.id, {
      occurredAt: new Date('2026-03-07T10:30:00.000Z'),
      label: '',
    })

    expect(activity.label).toBe('')
  })

  it('logs a call Activity with an optional Note', async () => {
    const crm = freshCrm()
    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })

    const activity = await crm.logCallActivity(contact.id, {
      occurredAt: new Date('2026-03-07T11:00:00.000Z'),
      note: 'Left a voicemail about samples',
    })

    expect(activity.label).toBe(CALL_ACTIVITY_LABEL)
    expect(activity.note).toBe('Left a voicemail about samples')
  })

  it('builds a tel: href from a Contact phone for dialing', () => {
    expect(phoneDialHref('+98 912 000 1111')).toBe('tel:+989120001111')
    expect(phoneDialHref('  021-1234  ')).toBe('tel:021-1234')
  })

  it('sets a Next action with natural-language what and when on a Contact', async () => {
    const crm = freshCrm()
    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })
    const when = new Date('2026-03-12T00:00:00.000Z')

    const next = await crm.setNextAction(contact.id, {
      what: 'Call about samples',
      when,
    })

    expect(next.id).toBeTruthy()
    expect(next.contactId).toBe(contact.id)
    expect(next.what).toBe('Call about samples')
    expect(next.when).toEqual(when)
    expect(await crm.getOpenNextAction(contact.id)).toEqual(next)
  })

  it('updates the open Next action on a Contact', async () => {
    const crm = freshCrm()
    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })
    const created = await crm.setNextAction(contact.id, {
      what: 'Call about samples',
      when: new Date('2026-03-12T00:00:00.000Z'),
    })
    const when = new Date('2026-03-15T00:00:00.000Z')

    const updated = await crm.updateNextAction(contact.id, {
      what: 'Visit site with samples',
      when,
    })

    expect(updated.id).toBe(created.id)
    expect(updated.what).toBe('Visit site with samples')
    expect(updated.when).toEqual(when)
    expect(await crm.getOpenNextAction(contact.id)).toEqual(updated)
  })

  it('clears the open Next action on a Contact', async () => {
    const crm = freshCrm()
    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })
    await crm.setNextAction(contact.id, {
      what: 'Call about samples',
      when: new Date('2026-03-12T00:00:00.000Z'),
    })

    await crm.clearNextAction(contact.id)

    expect(await crm.getOpenNextAction(contact.id)).toBeNull()
  })

  it('refuses a second open Next action on the same Contact', async () => {
    const crm = freshCrm()
    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })
    await crm.setNextAction(contact.id, {
      what: 'Call about samples',
      when: new Date('2026-03-12T00:00:00.000Z'),
    })

    await expect(
      crm.setNextAction(contact.id, {
        what: 'Send quote',
        when: new Date('2026-03-13T00:00:00.000Z'),
      }),
    ).rejects.toThrow(/already has an open Next action/)

    expect(await crm.getOpenNextAction(contact.id)).toMatchObject({
      what: 'Call about samples',
    })
  })

  it('allows one open Next action per Contact independently', async () => {
    const crm = freshCrm()
    const sara = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })
    const mehdi = await crm.createContact({
      name: 'Mehdi K.',
      phone: '+98 935 222 3333',
    })

    await crm.setNextAction(sara.id, {
      what: 'Call about samples',
      when: new Date('2026-03-12T00:00:00.000Z'),
    })
    await crm.setNextAction(mehdi.id, {
      what: 'Send quote',
      when: new Date('2026-03-14T00:00:00.000Z'),
    })

    const open = await crm.listOpenNextActions()
    expect(open).toHaveLength(2)
    expect(open.map((n) => n.contactId).sort()).toEqual(
      [sara.id, mehdi.id].sort(),
    )
  })

  it('lists open Next actions so the Contact list can show a when cue', async () => {
    const crm = freshCrm()
    const withAction = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })
    await crm.createContact({
      name: 'Mehdi K.',
      phone: '+98 935 222 3333',
    })
    const when = new Date('2026-03-12T00:00:00.000Z')
    await crm.setNextAction(withAction.id, {
      what: 'Call about samples',
      when,
    })

    const open = await crm.listOpenNextActions()

    expect(open).toHaveLength(1)
    expect(open[0]?.contactId).toBe(withAction.id)
    expect(open[0]?.when).toEqual(when)
  })

  it('creates a Company with name only and blank optional dossier fields', async () => {
    const crm = freshCrm()

    const company = await crm.createCompany({ name: 'Tehran Materials' })

    expect(company.id).toBeTruthy()
    expect(company.name).toBe('Tehran Materials')
    expect(company.taxId).toBe('')
    expect(company.address).toBe('')
    expect(company.notes).toBe('')
  })

  it('creates a Company with optional tax ID, address, and notes', async () => {
    const crm = freshCrm()

    const company = await crm.createCompany({
      name: 'Pars Steel',
      taxId: '12345678901',
      address: 'Valiasr St.',
      notes: 'Buys rebar',
    })

    expect(company.taxId).toBe('12345678901')
    expect(company.address).toBe('Valiasr St.')
    expect(company.notes).toBe('Buys rebar')
  })

  it('lists created Companies in the shared pool', async () => {
    const crm = freshCrm()
    await crm.createCompany({ name: 'Tehran Materials' })
    await crm.createCompany({ name: 'Pars Steel' })

    const listed = await crm.listCompanies()

    expect(listed).toHaveLength(2)
    expect(listed.map((c) => c.name)).toEqual([
      'Tehran Materials',
      'Pars Steel',
    ])
  })

  it('searches Companies by name', async () => {
    const crm = freshCrm()
    await crm.createCompany({ name: 'Tehran Materials' })
    await crm.createCompany({ name: 'Pars Steel' })

    const found = await crm.searchCompanies('tehran')

    expect(found).toHaveLength(1)
    expect(found[0]?.name).toBe('Tehran Materials')
  })

  it('returns all Companies when search query is blank', async () => {
    const crm = freshCrm()
    await crm.createCompany({ name: 'Tehran Materials' })
    await crm.createCompany({ name: 'Pars Steel' })

    const found = await crm.searchCompanies('   ')

    expect(found).toHaveLength(2)
  })

  it('updates a Company name and optional dossier fields', async () => {
    const crm = freshCrm()
    const created = await crm.createCompany({ name: 'Tehran Materials' })

    const updated = await crm.updateCompany(created.id, {
      name: 'Tehran Materials Co.',
      taxId: '111',
      address: 'Jordan',
      notes: 'Key account',
    })

    expect(updated.id).toBe(created.id)
    expect(updated.name).toBe('Tehran Materials Co.')
    expect(updated.taxId).toBe('111')
    expect(updated.address).toBe('Jordan')
    expect(updated.notes).toBe('Key account')
    await expect(crm.getCompany(created.id)).resolves.toEqual(updated)
  })

  it('throws when updating a missing Company', async () => {
    const crm = freshCrm()

    await expect(
      crm.updateCompany('missing-id', { name: 'Nope' }),
    ).rejects.toThrow('Company not found: missing-id')
  })

  it('creates a Contact with no Company link by default', async () => {
    const crm = freshCrm()

    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })

    expect(contact.companyId).toBeNull()
  })

  it('creates a Contact linked to an existing Company', async () => {
    const crm = freshCrm()
    const company = await crm.createCompany({ name: 'Tehran Materials' })

    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
      companyId: company.id,
    })

    expect(contact.companyId).toBe(company.id)
  })

  it('links and unlinks a Contact to a Company', async () => {
    const crm = freshCrm()
    const company = await crm.createCompany({ name: 'Pars Steel' })
    const contact = await crm.createContact({
      name: 'Mehdi K.',
      phone: '+98 935 222 3333',
    })

    const linked = await crm.linkContactToCompany(contact.id, company.id)
    expect(linked.companyId).toBe(company.id)

    const unlinked = await crm.unlinkContactFromCompany(contact.id)
    expect(unlinked.companyId).toBeNull()
  })

  it('updates a Contact to change or clear the Company link', async () => {
    const crm = freshCrm()
    const a = await crm.createCompany({ name: 'A Co' })
    const b = await crm.createCompany({ name: 'B Co' })
    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
      companyId: a.id,
    })

    const moved = await crm.updateContact(contact.id, {
      name: contact.name,
      phone: contact.phone,
      companyId: b.id,
    })
    expect(moved.companyId).toBe(b.id)

    const cleared = await crm.updateContact(contact.id, {
      name: contact.name,
      phone: contact.phone,
      companyId: null,
    })
    expect(cleared.companyId).toBeNull()
  })

  it('lists Contacts linked to a Company', async () => {
    const crm = freshCrm()
    const company = await crm.createCompany({ name: 'Tehran Materials' })
    const other = await crm.createCompany({ name: 'Pars Steel' })
    const sara = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
      companyId: company.id,
    })
    await crm.createContact({
      name: 'Mehdi K.',
      phone: '+98 935 222 3333',
      companyId: other.id,
    })
    await crm.createContact({
      name: 'Reza K.',
      phone: '+98 912 222 3333',
    })

    const linked = await crm.listContactsForCompany(company.id)

    expect(linked).toEqual([sara])
  })

  it('throws when linking to a missing Company', async () => {
    const crm = freshCrm()
    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })

    await expect(
      crm.linkContactToCompany(contact.id, 'missing-co'),
    ).rejects.toThrow('Company not found: missing-co')
  })

  it('preserves legacy free-text company when update omits company', async () => {
    const crm = freshCrm()
    const company = await crm.createCompany({ name: 'Pars Steel' })
    const contact = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
      company: 'Tehran Materials',
    })

    const updated = await crm.updateContact(contact.id, {
      name: 'Sara Nazari',
      phone: contact.phone,
      companyId: company.id,
    })

    expect(updated.company).toBe('Tehran Materials')
    expect(updated.companyId).toBe(company.id)
  })
})
