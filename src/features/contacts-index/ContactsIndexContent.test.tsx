import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it } from 'vitest'
import { initLocale, setLanguage, t } from '../../lib/locale'
import { ContactsIndexContent } from './ContactsIndexContent'

const noop = () => {}
const asyncNoop = async () => {}

describe('ContactsIndexContent locale chrome', () => {
  beforeEach(() => {
    initLocale({ language: 'fa', dirRoot: { dir: '' } })
  })

  it('renders Farsi contacts-index chrome from the catalog', () => {
    const html = renderToStaticMarkup(
      createElement(ContactsIndexContent, {
        contacts: [],
        nextByContact: {},
        companyNameById: {},
        query: '',
        error: null,
        busy: false,
        onQueryChange: noop,
        onOpen: noop,
        onAdd: noop,
        onSignOut: asyncNoop,
      }),
    )

    expect(html).toContain(t('contactsIndex.title'))
    expect(html).toContain(t('contactsIndex.signOut'))
    expect(html).toContain(t('contactsIndex.search'))
    expect(html).toContain(t('contactsIndex.searchPlaceholder'))
    expect(html).toContain(t('contactsIndex.addContact'))
    expect(html).toContain(t('contactsIndex.empty'))
  })

  it('renders the no-matches empty state for a non-empty query', () => {
    const html = renderToStaticMarkup(
      createElement(ContactsIndexContent, {
        contacts: [],
        nextByContact: {},
        companyNameById: {},
        query: 'zzz',
        error: null,
        busy: false,
        onQueryChange: noop,
        onOpen: noop,
        onAdd: noop,
        onSignOut: asyncNoop,
      }),
    )

    expect(html).toContain(t('contactsIndex.noMatches'))
  })

  it('renders linked Company name from companyNameById, not free-text', () => {
    const html = renderToStaticMarkup(
      createElement(ContactsIndexContent, {
        contacts: [
          {
            id: 'c1',
            name: 'Sara N.',
            phone: '+98 912 000 1111',
            companyId: 'co1',
          },
        ],
        nextByContact: {},
        companyNameById: { co1: 'Tehran Materials' },
        query: '',
        error: null,
        busy: false,
        onQueryChange: noop,
        onOpen: noop,
        onAdd: noop,
        onSignOut: asyncNoop,
      }),
    )

    expect(html).toContain('Sara N.')
    expect(html).toContain('Tehran Materials')
  })

  it('renders English chrome when language is en', () => {
    setLanguage('en', { dirRoot: { dir: '' } })

    const html = renderToStaticMarkup(
      createElement(ContactsIndexContent, {
        contacts: [],
        nextByContact: {},
        companyNameById: {},
        query: '',
        error: null,
        busy: false,
        onQueryChange: noop,
        onOpen: noop,
        onAdd: noop,
        onSignOut: asyncNoop,
      }),
    )

    expect(html).toContain('Contacts')
    expect(html).toContain('Add contact')
    expect(html).toContain('No contacts yet')
  })
})
