import { describe, expect, it } from 'vitest'
import { createCrm, createMemoryStore } from '../../domain/crm'
import {
  contactsIndexQueryKey,
  loadContactsIndex,
} from './loadContactsIndex'

async function seeded() {
  const crm = createCrm(createMemoryStore())
  const sara = await crm.createContact({
    name: 'Sara N.',
    phone: '+98 912 000 1111',
    company: 'Tehran Materials',
  })
  const reza = await crm.createContact({
    name: 'Reza K.',
    phone: '+98 912 222 3333',
    company: 'Pars Steel',
  })
  const next = await crm.setNextAction(sara.id, {
    what: 'Send samples',
    when: new Date('2026-03-10T00:00:00.000Z'),
  })
  return { crm, sara, reza, next }
}

describe('contactsIndexQueryKey', () => {
  it('nests the search query under a shared contacts-index prefix', () => {
    expect(contactsIndexQueryKey('')).toEqual(['contacts-index', ''])
    expect(contactsIndexQueryKey('sara')).toEqual(['contacts-index', 'sara'])
  })
})

describe('loadContactsIndex', () => {
  it('loads contacts and maps open Next actions by contact id', async () => {
    const { crm, sara, reza, next } = await seeded()

    const result = await loadContactsIndex(crm, '')

    expect(result.contacts).toEqual([sara, reza])
    expect(result.nextByContact).toEqual({ [sara.id]: next })
    expect(result.nextByContact[reza.id]).toBeUndefined()
  })

  it('searches when the query is non-empty', async () => {
    const { crm, sara } = await seeded()

    const result = await loadContactsIndex(crm, 'sara')

    expect(result.contacts).toEqual([sara])
  })

  it('propagates Crm load failures', async () => {
    const crm = createCrm(createMemoryStore())
    const broken = {
      ...crm,
      async listContacts() {
        throw new Error('boom')
      },
    }

    await expect(loadContactsIndex(broken, '')).rejects.toThrow('boom')
  })
})
