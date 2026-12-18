import { describe, expect, it } from 'vitest'
import { createCrm, createMemoryStore } from '../../domain/crm'
import {
  contactsIndexQueryKey,
  loadContactsIndex,
} from './loadContactsIndex'

async function seeded() {
  const crm = createCrm(createMemoryStore())
  const tehran = await crm.createCompany({ name: 'Tehran Materials' })
  const pars = await crm.createCompany({ name: 'Pars Steel' })
  const sara = await crm.createContact({
    name: 'Sara N.',
    phone: '+98 912 000 1111',
    companyId: tehran.id,
  })
  const reza = await crm.createContact({
    name: 'Reza K.',
    phone: '+98 912 222 3333',
    companyId: pars.id,
  })
  const next = await crm.setNextAction(sara.id, {
    what: 'Send samples',
    when: new Date('2026-03-10T00:00:00.000Z'),
  })
  return { crm, tehran, pars, sara, reza, next }
}

describe('contactsIndexQueryKey', () => {
  it('nests the search query under a shared contacts-index prefix', () => {
    expect(contactsIndexQueryKey('')).toEqual(['contacts-index', ''])
    expect(contactsIndexQueryKey('sara')).toEqual(['contacts-index', 'sara'])
  })
})

describe('loadContactsIndex', () => {
  it('loads contacts and maps open Next actions by contact id', async () => {
    const { crm, tehran, pars, sara, reza, next } = await seeded()

    const result = await loadContactsIndex(crm, '')

    expect(result.contacts).toEqual([sara, reza])
    expect(result.nextByContact).toEqual({ [sara.id]: next })
    expect(result.nextByContact[reza.id]).toBeUndefined()
    expect(result.companyNameById).toEqual({
      [tehran.id]: 'Tehran Materials',
      [pars.id]: 'Pars Steel',
    })
  })

  it('searches when the query is non-empty', async () => {
    const { crm, sara } = await seeded()

    const result = await loadContactsIndex(crm, 'sara')

    expect(result.contacts).toEqual([sara])
  })

  it('searches Contacts by linked Company name after free-text cutover', async () => {
    const { crm, tehran, sara } = await seeded()

    const result = await loadContactsIndex(crm, 'tehran')

    expect(result.contacts).toEqual([sara])
    expect(result.companyNameById[tehran.id]).toBe('Tehran Materials')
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
