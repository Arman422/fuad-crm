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
})
