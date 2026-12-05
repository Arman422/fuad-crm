import { describe, expect, it, vi } from 'vitest'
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

  it('afterCreateContact invalidates the contacts index, then goes to contacts', async () => {
    const goToContacts = vi.fn()
    const invalidateIndex = vi.fn().mockResolvedValue(undefined)

    await afterCreateContact({
      invalidateIndex,
      goToContacts,
    })

    expect(invalidateIndex).toHaveBeenCalledOnce()
    expect(goToContacts).toHaveBeenCalledOnce()
    expect(goToContacts).toHaveBeenCalledAfter(invalidateIndex)
  })

  it('backToContacts invalidates the contacts index and goes to contacts', () => {
    const goToContacts = vi.fn()
    const invalidateIndex = vi.fn().mockResolvedValue(undefined)

    backToContacts({ invalidateIndex, goToContacts })

    expect(invalidateIndex).toHaveBeenCalledOnce()
    expect(goToContacts).toHaveBeenCalledOnce()
  })
})
