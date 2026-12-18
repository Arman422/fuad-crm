import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createCrm, createMemoryStore } from '../../domain/crm'
import { initLocale, t } from '../../lib/locale'
import { createCreateCompanyModel } from './model'

describe('createCreateCompanyModel', () => {
  beforeEach(() => {
    initLocale({ language: 'fa', dirRoot: { dir: '' } })
  })

  it('starts with empty drafts and no error', () => {
    const crm = createCrm(createMemoryStore())
    const model = createCreateCompanyModel(crm)

    expect(model.getSnapshot()).toEqual({
      name: '',
      taxId: '',
      address: '',
      notes: '',
      busy: false,
      error: null,
    })
  })

  it('notifies subscribers when drafts change', () => {
    const crm = createCrm(createMemoryStore())
    const model = createCreateCompanyModel(crm)
    const listener = vi.fn()
    const unsubscribe = model.subscribe(listener)

    model.setName('Tehran Materials')
    model.setTaxId('123')
    model.setAddress('Valiasr')
    model.setNotes('Key account')

    expect(listener).toHaveBeenCalledTimes(4)
    expect(model.getSnapshot()).toMatchObject({
      name: 'Tehran Materials',
      taxId: '123',
      address: 'Valiasr',
      notes: 'Key account',
    })

    unsubscribe()
    model.setName('Other')
    expect(listener).toHaveBeenCalledTimes(4)
  })

  it('submits trimmed CreateCompany input and returns the Company', async () => {
    const crm = createCrm(createMemoryStore())
    const model = createCreateCompanyModel(crm)
    model.setName('  Tehran Materials  ')
    model.setTaxId('  123  ')
    model.setAddress('  Valiasr  ')
    model.setNotes('  Buys rebar  ')

    const company = await model.submit()

    expect(company).toEqual({
      id: expect.any(String),
      name: 'Tehran Materials',
      taxId: '123',
      address: 'Valiasr',
      notes: 'Buys rebar',
    })
    expect(model.getSnapshot().busy).toBe(false)
    expect(model.getSnapshot().error).toBeNull()
    await expect(crm.listCompanies()).resolves.toEqual([company])
  })

  it('creates with name only, omitting blank optional fields', async () => {
    const crm = createCrm(createMemoryStore())
    const createCompany = vi.spyOn(crm, 'createCompany')
    const model = createCreateCompanyModel(crm)
    model.setName('Pars Steel')
    model.setTaxId('   ')
    model.setAddress('')
    model.setNotes('  ')

    await model.submit()

    expect(createCompany).toHaveBeenCalledWith({
      name: 'Pars Steel',
      taxId: undefined,
      address: undefined,
      notes: undefined,
    })
  })

  it('sets error and rethrows when createCompany fails', async () => {
    const crm = createCrm(createMemoryStore())
    vi.spyOn(crm, 'createCompany').mockRejectedValue(new Error('offline'))
    const model = createCreateCompanyModel(crm)
    model.setName('Pars Steel')

    await expect(model.submit()).rejects.toThrow('offline')
    expect(model.getSnapshot().error).toBe('offline')
    expect(model.getSnapshot().busy).toBe(false)
  })

  it('uses catalog fallback when createCompany throws a non-Error', async () => {
    const crm = createCrm(createMemoryStore())
    vi.spyOn(crm, 'createCompany').mockRejectedValue('boom')
    const model = createCreateCompanyModel(crm)
    model.setName('Pars Steel')

    await expect(model.submit()).rejects.toThrow(
      t('createCompany.errors.saveFailed'),
    )
    expect(model.getSnapshot().error).toBe(t('createCompany.errors.saveFailed'))
  })
})
