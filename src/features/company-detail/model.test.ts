import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createCrm, createMemoryStore } from '../../domain/crm'
import { initLocale, t } from '../../lib/locale'
import { createCompanyDetailModel } from './model'

async function seededCompany() {
  const crm = createCrm(createMemoryStore())
  const company = await crm.createCompany({
    name: 'Tehran Materials',
    taxId: '123',
    address: 'Valiasr',
    notes: 'Key account',
  })
  return { crm, company }
}

describe('createCompanyDetailModel', () => {
  beforeEach(() => {
    initLocale({ language: 'fa', dirRoot: { dir: '' } })
  })

  it('loads Company dossier fields into drafts', async () => {
    const { crm, company } = await seededCompany()
    const model = createCompanyDetailModel(crm, company.id)

    await model.load()
    const snap = model.getSnapshot()

    expect(snap.status).toBe('ready')
    expect(snap.company).toEqual(company)
    expect(snap.linkedContacts).toEqual([])
    expect(snap.name).toBe('Tehran Materials')
    expect(snap.taxId).toBe('123')
    expect(snap.address).toBe('Valiasr')
    expect(snap.notes).toBe('Key account')
  })

  it('loads Contacts linked to the Company', async () => {
    const { crm, company } = await seededCompany()
    const sara = await crm.createContact({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
      companyId: company.id,
    })
    await crm.createContact({
      name: 'Other',
      phone: '+98 900 000 0000',
    })
    const model = createCompanyDetailModel(crm, company.id)

    await model.load()

    expect(model.getSnapshot().linkedContacts).toEqual([sara])
  })

  it('marks missing Companies', async () => {
    const crm = createCrm(createMemoryStore())
    const model = createCompanyDetailModel(crm, 'missing-id')

    await model.load()
    const snap = model.getSnapshot()

    expect(snap.status).toBe('missing')
    expect(snap.loadError).toBe(t('companyDetail.errors.notFound'))
  })

  it('saves trimmed dossier fields through updateCompany', async () => {
    const { crm, company } = await seededCompany()
    const model = createCompanyDetailModel(crm, company.id)
    await model.load()

    model.setName('  Tehran Materials Co.  ')
    model.setTaxId('  999  ')
    model.setAddress('  Jordan  ')
    model.setNotes('  Updated  ')
    await model.saveCompany()

    const snap = model.getSnapshot()
    expect(snap.saveError).toBeNull()
    expect(snap.company).toMatchObject({
      name: 'Tehran Materials Co.',
      taxId: '999',
      address: 'Jordan',
      notes: 'Updated',
    })
    await expect(crm.getCompany(company.id)).resolves.toMatchObject({
      name: 'Tehran Materials Co.',
      taxId: '999',
      address: 'Jordan',
      notes: 'Updated',
    })
  })

  it('sets saveError when updateCompany fails', async () => {
    const { crm, company } = await seededCompany()
    vi.spyOn(crm, 'updateCompany').mockRejectedValue(new Error('offline'))
    const model = createCompanyDetailModel(crm, company.id)
    await model.load()

    await model.saveCompany()

    expect(model.getSnapshot().saveError).toBe('offline')
  })

  it('uses catalog fallback when updateCompany throws a non-Error', async () => {
    const { crm, company } = await seededCompany()
    vi.spyOn(crm, 'updateCompany').mockRejectedValue('boom')
    const model = createCompanyDetailModel(crm, company.id)
    await model.load()

    await model.saveCompany()

    expect(model.getSnapshot().saveError).toBe(
      t('companyDetail.errors.saveFailed'),
    )
  })
})
