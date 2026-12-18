import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it } from 'vitest'
import { initLocale, setLanguage, t } from '../../lib/locale'
import { CompanyDetailContent } from './CompanyDetailContent'
import type { CompanyDetailModel, CompanyDetailSnapshot } from './model'

function snapshot(
  partial: Partial<CompanyDetailSnapshot> = {},
): CompanyDetailSnapshot {
  return {
    status: 'ready',
    loadError: null,
    company: {
      id: 'co1',
      name: 'Tehran Materials',
      taxId: '123',
      address: 'Valiasr',
      notes: 'Key',
    },
    linkedContacts: [],
    name: 'Tehran Materials',
    taxId: '123',
    address: 'Valiasr',
    notes: 'Key',
    saveError: null,
    busy: false,
    ...partial,
  }
}

const model = {
  getSnapshot: () => snapshot(),
  subscribe: () => () => {},
  load: async () => {},
  setName: () => {},
  setTaxId: () => {},
  setAddress: () => {},
  setNotes: () => {},
  saveCompany: async () => {},
} satisfies CompanyDetailModel

describe('CompanyDetailContent locale chrome', () => {
  beforeEach(() => {
    initLocale({ language: 'fa', dirRoot: { dir: '' } })
  })

  it('renders Farsi company-detail chrome from the catalog', () => {
    const html = renderToStaticMarkup(
      createElement(CompanyDetailContent, {
        snapshot: snapshot(),
        model,
        onBack: () => {},
        onOpenContact: () => {},
      }),
    )

    expect(html).toContain('Tehran Materials')
    expect(html).toContain(t('companyDetail.back'))
    expect(html).toContain(t('companyDetail.lede'))
    expect(html).toContain(t('companyDetail.name'))
    expect(html).toContain(t('companyDetail.taxIdOptional'))
    expect(html).toContain(t('companyDetail.addressOptional'))
    expect(html).toContain(t('companyDetail.notesOptional'))
    expect(html).toContain(t('companyDetail.save'))
    expect(html).toContain(t('companyDetail.linkedPeople.title'))
    expect(html).toContain(t('companyDetail.linkedPeople.empty'))
  })

  it('renders linked Contacts', () => {
    const html = renderToStaticMarkup(
      createElement(CompanyDetailContent, {
        snapshot: snapshot({
          linkedContacts: [
            {
              id: 'c1',
              name: 'Sara N.',
              phone: '+98 912 000 1111',
              company: '',
              companyId: 'co1',
            },
          ],
        }),
        model,
        onBack: () => {},
        onOpenContact: () => {},
      }),
    )

    expect(html).toContain('Sara N.')
    expect(html).toContain('+98 912 000 1111')
  })

  it('renders English chrome when language is en', () => {
    setLanguage('en', { dirRoot: { dir: '' } })

    const html = renderToStaticMarkup(
      createElement(CompanyDetailContent, {
        snapshot: snapshot(),
        model,
        onBack: () => {},
        onOpenContact: () => {},
      }),
    )

    expect(html).toContain('Back')
    expect(html).toContain('Save company')
    expect(html).toContain('Linked people')
  })
})
