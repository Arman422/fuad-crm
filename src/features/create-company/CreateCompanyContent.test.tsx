import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it } from 'vitest'
import { initLocale, setLanguage, t } from '../../lib/locale'
import { CreateCompanyContent } from './CreateCompanyContent'
import type { CreateCompanyModel, CreateCompanySnapshot } from './model'

function snapshot(
  partial: Partial<CreateCompanySnapshot> = {},
): CreateCompanySnapshot {
  return {
    name: '',
    taxId: '',
    address: '',
    notes: '',
    busy: false,
    error: null,
    ...partial,
  }
}

const model = {
  getSnapshot: () => snapshot(),
  subscribe: () => () => {},
  setName: () => {},
  setTaxId: () => {},
  setAddress: () => {},
  setNotes: () => {},
  submit: async () => ({
    id: 'co1',
    name: 'A',
    taxId: '',
    address: '',
    notes: '',
  }),
} satisfies CreateCompanyModel

describe('CreateCompanyContent locale chrome', () => {
  beforeEach(() => {
    initLocale({ language: 'fa', dirRoot: { dir: '' } })
  })

  it('renders Farsi create-company chrome from the catalog', () => {
    const html = renderToStaticMarkup(
      createElement(CreateCompanyContent, {
        snapshot: snapshot(),
        model,
        onCancel: () => {},
        onCreated: () => {},
      }),
    )

    expect(html).toContain(t('createCompany.title'))
    expect(html).toContain(t('createCompany.cancel'))
    expect(html).toContain(t('createCompany.lede'))
    expect(html).toContain(t('createCompany.name'))
    expect(html).toContain(t('createCompany.taxIdOptional'))
    expect(html).toContain(t('createCompany.addressOptional'))
    expect(html).toContain(t('createCompany.notesOptional'))
    expect(html).toContain(t('createCompany.save'))
  })

  it('renders English chrome when language is en', () => {
    setLanguage('en', { dirRoot: { dir: '' } })

    const html = renderToStaticMarkup(
      createElement(CreateCompanyContent, {
        snapshot: snapshot(),
        model,
        onCancel: () => {},
        onCreated: () => {},
      }),
    )

    expect(html).toContain('Add company')
    expect(html).toContain('Save company')
    expect(html).toContain('Cancel')
  })
})
