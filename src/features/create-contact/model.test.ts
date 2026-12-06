import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createCrm, createMemoryStore } from '../../domain/crm'
import { initLocale, t } from '../../lib/locale'
import { createCreateContactModel } from './model'

describe('createCreateContactModel', () => {
  beforeEach(() => {
    initLocale({ language: 'fa', dirRoot: { dir: '' } })
  })

  it('starts with empty drafts and no error', () => {
    const crm = createCrm(createMemoryStore())
    const model = createCreateContactModel(crm)

    expect(model.getSnapshot()).toEqual({
      name: '',
      phone: '',
      company: '',
      busy: false,
      error: null,
    })
  })

  it('notifies subscribers when drafts change', () => {
    const crm = createCrm(createMemoryStore())
    const model = createCreateContactModel(crm)
    const listener = vi.fn()
    const unsubscribe = model.subscribe(listener)

    model.setName('Sara N.')
    model.setPhone('+98 912 000 1111')
    model.setCompany('Tehran Materials')

    expect(listener).toHaveBeenCalledTimes(3)
    expect(model.getSnapshot()).toMatchObject({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
      company: 'Tehran Materials',
    })

    unsubscribe()
    model.setName('Other')
    expect(listener).toHaveBeenCalledTimes(3)
  })

  it('submits trimmed CreateContact input and returns the Contact', async () => {
    const crm = createCrm(createMemoryStore())
    const model = createCreateContactModel(crm)
    model.setName('  Sara N.  ')
    model.setPhone('  +98 912 000 1111  ')
    model.setCompany('  Tehran Materials  ')

    const contact = await model.submit()

    expect(contact).toEqual({
      id: expect.any(String),
      name: 'Sara N.',
      phone: '+98 912 000 1111',
      company: 'Tehran Materials',
    })
    expect(model.getSnapshot().busy).toBe(false)
    expect(model.getSnapshot().error).toBeNull()
    await expect(crm.listContacts()).resolves.toEqual([contact])
  })

  it('omits blank company on submit', async () => {
    const crm = createCrm(createMemoryStore())
    const createContact = vi.spyOn(crm, 'createContact')
    const model = createCreateContactModel(crm)
    model.setName('Sara N.')
    model.setPhone('+98 912 000 1111')
    model.setCompany('   ')

    await model.submit()

    expect(createContact).toHaveBeenCalledWith({
      name: 'Sara N.',
      phone: '+98 912 000 1111',
      company: undefined,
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

  it('uses catalog fallback when createContact throws a non-Error', async () => {
    const crm = createCrm(createMemoryStore())
    vi.spyOn(crm, 'createContact').mockRejectedValue('boom')
    const model = createCreateContactModel(crm)
    model.setName('Sara N.')
    model.setPhone('+98 912 000 1111')

    await expect(model.submit()).rejects.toThrow(
      t('createContact.errors.saveFailed'),
    )
    expect(model.getSnapshot().error).toBe(t('createContact.errors.saveFailed'))
  })

  it('clears prior error when submit is attempted again', async () => {
    const crm = createCrm(createMemoryStore())
    const createContact = vi.spyOn(crm, 'createContact')
    createContact.mockRejectedValueOnce(new Error('offline'))
    const model = createCreateContactModel(crm)
    model.setName('Sara N.')
    model.setPhone('+98 912 000 1111')

    await expect(model.submit()).rejects.toThrow('offline')
    createContact.mockResolvedValueOnce({
      id: 'c1',
      name: 'Sara N.',
      phone: '+98 912 000 1111',
      company: '',
    })

    await expect(model.submit()).resolves.toMatchObject({ id: 'c1' })
    expect(model.getSnapshot().error).toBeNull()
  })
})
