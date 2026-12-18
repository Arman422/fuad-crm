import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it } from 'vitest'
import { initLocale, setLanguage, t } from '../../lib/locale'
import { CreateContactContent } from './CreateContactContent'
import type { CreateContactModel, CreateContactSnapshot } from './model'

function snapshot(
  partial: Partial<CreateContactSnapshot> = {},
): CreateContactSnapshot {
  return {
    name: '',
    phone: '',
    companyId: null,
    companyName: '',
    companies: [],
    newCompanyName: '',
    creatingCompany: false,
    busy: false,
    error: null,
    ...partial,
  }
}

const model = {
  getSnapshot: () => snapshot(),
  subscribe: () => () => {},
  loadCompanies: async () => {},
  setName: () => {},
  setPhone: () => {},
  selectCompany: () => {},
  setNewCompanyName: () => {},
  beginCreateCompany: () => {},
  cancelCreateCompany: () => {},
  createAndLinkCompany: async () => {},
  unlinkCompany: () => {},
  submit: async () => ({
    id: 'c1',
    name: 'A',
    phone: '1',
    company: '',
    companyId: null,
  }),
} satisfies CreateContactModel

describe('CreateContactContent locale chrome', () => {
  beforeEach(() => {
    initLocale({ language: 'fa', dirRoot: { dir: '' } })
  })

  it('renders Farsi create-contact chrome from the catalog', () => {
    const html = renderToStaticMarkup(
      createElement(CreateContactContent, {
        snapshot: snapshot(),
        model,
        onCancel: () => {},
        onCreated: () => {},
      }),
    )

    expect(html).toContain(t('createContact.title'))
    expect(html).toContain(t('createContact.cancel'))
    expect(html).toContain(t('createContact.lede'))
    expect(html).toContain(t('createContact.name'))
    expect(html).toContain(t('createContact.phone'))
    expect(html).toContain(t('createContact.linkedCompany'))
    expect(html).toContain(t('createContact.save'))
  })

  it('renders English chrome when language is en', () => {
    setLanguage('en', { dirRoot: { dir: '' } })

    const html = renderToStaticMarkup(
      createElement(CreateContactContent, {
        snapshot: snapshot(),
        model,
        onCancel: () => {},
        onCreated: () => {},
      }),
    )

    expect(html).toContain('Add contact')
    expect(html).toContain('Save contact')
    expect(html).toContain('Cancel')
  })
})
