import { describe, expect, it } from 'vitest'
import { createCrm, createMemoryStore } from './crm'
import {
  migrateFreeTextCompanies,
  normalizeCompanyMatchKey,
} from './migrateFreeTextCompanies'

describe('normalizeCompanyMatchKey', () => {
  it('trims and lowercases for match-or-create', () => {
    expect(normalizeCompanyMatchKey('  Tehran Materials  ')).toBe(
      'tehran materials',
    )
  })
})

describe('migrateFreeTextCompanies', () => {
  it('match-or-creates Companies and links unlinked Contacts', async () => {
    const crm = createCrm(createMemoryStore())
    const sara = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
    })
    const mehdi = await crm.createContact({
      name: 'Mehdi K.',
      phone: '+98 935 222 3333',
    })
    const blank = await crm.createContact({
      name: 'Blank',
      phone: '+98 900 000 0000',
    })

    const result = await migrateFreeTextCompanies(crm, [
      {
        contactId: sara.id,
        companyText: '  Tehran Materials  ',
        companyId: null,
      },
      {
        contactId: mehdi.id,
        companyText: 'tehran materials',
        companyId: null,
      },
      { contactId: blank.id, companyText: '   ', companyId: null },
    ])

    expect(result.createdCompanyNames).toEqual(['Tehran Materials'])
    expect(result.linkedContactIds.sort()).toEqual([sara.id, mehdi.id].sort())

    const companies = await crm.listCompanies()
    expect(companies).toHaveLength(1)
    expect(companies[0]?.name).toBe('Tehran Materials')

    await expect(crm.getContact(sara.id)).resolves.toMatchObject({
      companyId: companies[0]!.id,
    })
    await expect(crm.getContact(mehdi.id)).resolves.toMatchObject({
      companyId: companies[0]!.id,
    })
    await expect(crm.getContact(blank.id)).resolves.toMatchObject({
      companyId: null,
    })
  })

  it('leaves already-linked Contacts alone and reuses existing Companies', async () => {
    const crm = createCrm(createMemoryStore())
    const existing = await crm.createCompany({ name: 'Pars Steel' })
    const linked = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
      companyId: existing.id,
    })
    const unlinked = await crm.createContact({
      name: 'Mehdi K.',
      phone: '+98 935 222 3333',
    })

    const result = await migrateFreeTextCompanies(crm, [
      {
        contactId: linked.id,
        companyText: 'Other Text',
        companyId: existing.id,
      },
      {
        contactId: unlinked.id,
        companyText: 'pars steel',
        companyId: null,
      },
    ])

    expect(result.createdCompanyNames).toEqual([])
    expect(result.linkedContactIds).toEqual([unlinked.id])
    await expect(crm.listCompanies()).resolves.toHaveLength(1)
    await expect(crm.getContact(linked.id)).resolves.toMatchObject({
      companyId: existing.id,
    })
    await expect(crm.getContact(unlinked.id)).resolves.toMatchObject({
      companyId: existing.id,
    })
  })

  it('keeps near-duplicate names as separate Companies', async () => {
    const crm = createCrm(createMemoryStore())
    const a = await crm.createContact({
      name: 'A',
      phone: '1',
    })
    const b = await crm.createContact({
      name: 'B',
      phone: '2',
    })

    await migrateFreeTextCompanies(crm, [
      { contactId: a.id, companyText: 'Tehran Materials', companyId: null },
      { contactId: b.id, companyText: 'Tehran Material', companyId: null },
    ])

    const companies = await crm.listCompanies()
    expect(companies.map((c) => c.name).sort()).toEqual([
      'Tehran Material',
      'Tehran Materials',
    ])
  })
})
