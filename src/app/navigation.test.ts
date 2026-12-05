import { describe, expect, it, vi } from 'vitest'
import { createCrm, createMemoryStore } from '../domain/crm'
import { createContactsIndexModel } from '../features/contacts-index/model'
import { appPaths } from './paths'
import {
  afterCreateContact,
  backToContacts,
  openContactPath,
} from './navigation'

describe('navigation intents', () => {
  it('openContactPath builds the Contact detail URL', () => {
    expect(openContactPath('c1')).toBe(appPaths.contactDetail('c1'))
  })

  it('afterCreateContact clears search, invalidates index, then goes to contacts', async () => {
    const crm = createCrm(createMemoryStore())
    await crm.createContact({ name: 'A', phone: '1' })
    const index = createContactsIndexModel(crm)
    await index.load()
    index.setQuery('A')

    const goToContacts = vi.fn()
    const invalidate = vi.spyOn(index, 'invalidate')

    await afterCreateContact({
      index,
      goToContacts,
    })

    expect(index.getSnapshot().query).toBe('')
    expect(invalidate).toHaveBeenCalledOnce()
    expect(goToContacts).toHaveBeenCalledOnce()
    expect(goToContacts).toHaveBeenCalledAfter(invalidate)
  })

  it('backToContacts invalidates index and goes to contacts', async () => {
    const crm = createCrm(createMemoryStore())
    const index = createContactsIndexModel(crm)
    const goToContacts = vi.fn()
    const invalidate = vi.spyOn(index, 'invalidate').mockResolvedValue()

    backToContacts({ index, goToContacts })

    expect(invalidate).toHaveBeenCalledOnce()
    expect(goToContacts).toHaveBeenCalledOnce()
  })
})
