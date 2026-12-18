import { describe, expect, it } from 'vitest'
import { appPaths, matchAppPath } from './paths'

describe('appPaths', () => {
  it('builds the agreed Contact URLs', () => {
    expect(appPaths.contacts).toBe('/')
    expect(appPaths.contactCreate).toBe('/contacts/new')
    expect(appPaths.contactDetail('sara')).toBe('/contacts/sara')
  })

  it('builds the agreed Company URLs', () => {
    expect(appPaths.companies).toBe('/companies')
    expect(appPaths.companyCreate).toBe('/companies/new')
    expect(appPaths.companyDetail('tehran')).toBe('/companies/tehran')
  })
})

describe('matchAppPath', () => {
  it('matches the contacts index', () => {
    expect(matchAppPath('/')).toEqual({ name: 'contacts' })
  })

  it('matches contact create', () => {
    expect(matchAppPath('/contacts/new')).toEqual({ name: 'contact-create' })
  })

  it('matches contact detail and exposes contactId', () => {
    expect(matchAppPath('/contacts/sara')).toEqual({
      name: 'contact-detail',
      contactId: 'sara',
    })
  })

  it('matches the companies index', () => {
    expect(matchAppPath('/companies')).toEqual({ name: 'companies' })
  })

  it('matches company create', () => {
    expect(matchAppPath('/companies/new')).toEqual({ name: 'company-create' })
  })

  it('matches company detail and exposes companyId', () => {
    expect(matchAppPath('/companies/tehran')).toEqual({
      name: 'company-detail',
      companyId: 'tehran',
    })
  })

  it('returns null for unknown paths', () => {
    expect(matchAppPath('/nope')).toBeNull()
    expect(matchAppPath('/contacts')).toBeNull()
    expect(matchAppPath('/contacts/')).toBeNull()
    expect(matchAppPath('/companies/')).toBeNull()
  })
})
