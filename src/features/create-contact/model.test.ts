import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createCrm, createMemoryStore } from '../../domain/crm'
import { initLocale, t } from '../../lib/locale'
import { createCreateContactModel } from './model'

describe('createCreateContactModel', () => {
  beforeEach(() => {
    initLocale({ language: 'fa', dirRoot: { dir: '' } })
  })

  it('starts with empty drafts, no Company link, and no error', () => {
    const crm = createCrm(createMemoryStore())
    const model = createCreateContactModel(crm)

    expect(model.getSnapshot()).toEqual({
      name: '',
      phone: '',
      companyId: null,
      companyName: '',
      companies: [],
      newCompanyName: '',
      creatingCompany: false,
      busy: false,
      error: null,
    })
  })

  it('loads Companies and selects an existing link', async () => {
    const crm = createCrm(createMemoryStore())
    const company = await crm.createCompany({ name: 'Tehran Materials' })
    const model = createCreateContactModel(crm)

    await model.loadCompanies()
    model.selectCompany(company.id)

    expect(model.getSnapshot().companies).toEqual([company])
    expect(model.getSnapshot().companyId).toBe(company.id)
    expect(model.getSnapshot().companyName).toBe('Tehran Materials')
  })

  it('creates a Company in-flow and links it', async () => {
    const crm = createCrm(createMemoryStore())
    const model = createCreateContactModel(crm)
    await model.loadCompanies()
    model.beginCreateCompany()
    model.setNewCompanyName('  Pars Steel  ')

    await model.createAndLinkCompany()

    const snap = model.getSnapshot()
    expect(snap.creatingCompany).toBe(false)
    expect(snap.companyId).toBeTruthy()
    expect(snap.companyName).toBe('Pars Steel')
    expect(snap.companies).toHaveLength(1)
    await expect(crm.listCompanies()).resolves.toHaveLength(1)
  })

  it('unlinks the selected Company', async () => {
    const crm = createCrm(createMemoryStore())
    const company = await crm.createCompany({ name: 'Tehran Materials' })
    const model = createCreateContactModel(crm)
    await model.loadCompanies()
    model.selectCompany(company.id)

    model.unlinkCompany()

    expect(model.getSnapshot().companyId).toBeNull()
    expect(model.getSnapshot().companyName).toBe('')
  })

  it('submits with companyId when linked', async () => {
    const crm = createCrm(createMemoryStore())
    const company = await crm.createCompany({ name: 'Tehran Materials' })
    const createContact = vi.spyOn(crm, 'createContact')
    const model = createCreateContactModel(crm)
    await model.loadCompanies()
    model.setName('Sara N.')
    model.setPhone('+98 912 000 1111')
    model.selectCompany(company.id)

    const contact = await model.submit()

    expect(createContact).toHaveBeenCalledWith({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
      companyId: company.id,
    })
    expect(contact.companyId).toBe(company.id)
  })

  it('submits with null companyId when unlinked', async () => {
    const crm = createCrm(createMemoryStore())
    const createContact = vi.spyOn(crm, 'createContact')
    const model = createCreateContactModel(crm)
    model.setName('Sara N.')
    model.setPhone('+98 912 000 1111')

    await model.submit()

    expect(createContact).toHaveBeenCalledWith({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
      companyId: null,
    })
  })

  it('sets error and rethrows when createContact fails', async () => {
    const crm = createCrm(createMemoryStore())
    vi.spyOn(crm, 'createContact').mockRejectedValue(new Error('offline'))
    const model = createCreateContactModel(crm)
    model.setName('Sara N.')
    model.setPhone('+98 912 000 1111')

    await expect(model.submit()).rejects.toThrow('offline')
    expect(model.getSnapshot().error).toBe('offline')
    expect(model.getSnapshot().busy).toBe(false)
  })

  it('uses catalog fallback when createCompany throws a non-Error', async () => {
    const crm = createCrm(createMemoryStore())
    vi.spyOn(crm, 'createCompany').mockRejectedValue('boom')
    const model = createCreateContactModel(crm)
    model.beginCreateCompany()
    model.setNewCompanyName('Pars Steel')

    await expect(model.createAndLinkCompany()).rejects.toThrow(
      t('createContact.errors.createCompanyFailed'),
    )
    expect(model.getSnapshot().error).toBe(
      t('createContact.errors.createCompanyFailed'),
    )
  })
})
