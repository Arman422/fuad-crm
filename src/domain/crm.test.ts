import { describe, expect, it } from 'vitest'
import { createCrm, createMemoryStore } from './crm'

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
})
