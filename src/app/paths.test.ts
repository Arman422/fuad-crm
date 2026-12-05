import { describe, expect, it } from 'vitest'
import { appPaths, matchAppPath } from './paths'

describe('appPaths', () => {
  it('builds the agreed Contact URLs', () => {
    expect(appPaths.contacts).toBe('/')
    expect(appPaths.contactCreate).toBe('/contacts/new')
    expect(appPaths.contactDetail('sara')).toBe('/contacts/sara')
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

  it('returns null for unknown paths', () => {
    expect(matchAppPath('/nope')).toBeNull()
    expect(matchAppPath('/contacts')).toBeNull()
    expect(matchAppPath('/contacts/')).toBeNull()
  })
})
