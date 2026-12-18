import { describe, expect, it, vi } from 'vitest'
import { appPaths } from './paths'
import {
  afterCreateCompany,
  afterCreateContact,
  backToCompanies,
  backToContacts,
  openCompanyPath,
  openContactPath,
} from './navigation'

describe('navigation intents', () => {
  it('openContactPath builds the Contact detail URL', () => {
    expect(openContactPath('c1')).toBe(appPaths.contactDetail('c1'))
  })

  it('openCompanyPath builds the Company detail URL', () => {
    expect(openCompanyPath('co1')).toBe(appPaths.companyDetail('co1'))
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

  it('afterCreateCompany invalidates the companies index, then goes to companies', async () => {
    const goToCompanies = vi.fn()
    const invalidateIndex = vi.fn().mockResolvedValue(undefined)

    await afterCreateCompany({
      invalidateIndex,
      goToCompanies,
    })

    expect(invalidateIndex).toHaveBeenCalledOnce()
    expect(goToCompanies).toHaveBeenCalledOnce()
    expect(goToCompanies).toHaveBeenCalledAfter(invalidateIndex)
  })

  it('backToContacts invalidates the contacts index and goes to contacts', () => {
    const goToContacts = vi.fn()
    const invalidateIndex = vi.fn().mockResolvedValue(undefined)

    backToContacts({ invalidateIndex, goToContacts })

    expect(invalidateIndex).toHaveBeenCalledOnce()
    expect(goToContacts).toHaveBeenCalledOnce()
  })

  it('backToCompanies invalidates the companies index and goes to companies', () => {
    const goToCompanies = vi.fn()
    const invalidateIndex = vi.fn().mockResolvedValue(undefined)

    backToCompanies({ invalidateIndex, goToCompanies })

    expect(invalidateIndex).toHaveBeenCalledOnce()
    expect(goToCompanies).toHaveBeenCalledOnce()
  })
})
