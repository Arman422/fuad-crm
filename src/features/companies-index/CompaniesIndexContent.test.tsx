import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it } from 'vitest'
import { initLocale, setLanguage, t } from '../../lib/locale'
import { CompaniesIndexContent } from './CompaniesIndexContent'

const noop = () => {}
const asyncNoop = async () => {}

describe('CompaniesIndexContent locale chrome', () => {
  beforeEach(() => {
    initLocale({ language: 'fa', dirRoot: { dir: '' } })
  })

  it('renders Farsi companies-index chrome from the catalog', () => {
    const html = renderToStaticMarkup(
      createElement(CompaniesIndexContent, {
        companies: [],
        query: '',
        error: null,
        busy: false,
        onQueryChange: noop,
        onOpen: noop,
        onAdd: noop,
        onSignOut: asyncNoop,
      }),
    )

    expect(html).toContain(t('companiesIndex.title'))
    expect(html).toContain(t('companiesIndex.signOut'))
    expect(html).toContain(t('companiesIndex.search'))
    expect(html).toContain(t('companiesIndex.searchPlaceholder'))
    expect(html).toContain(t('companiesIndex.addCompany'))
    expect(html).toContain(t('companiesIndex.empty'))
  })

  it('renders the no-matches empty state for a non-empty query', () => {
    const html = renderToStaticMarkup(
      createElement(CompaniesIndexContent, {
        companies: [],
        query: 'zzz',
        error: null,
        busy: false,
        onQueryChange: noop,
        onOpen: noop,
        onAdd: noop,
        onSignOut: asyncNoop,
      }),
    )

    expect(html).toContain(t('companiesIndex.noMatches'))
  })

  it('renders English chrome when language is en', () => {
    setLanguage('en', { dirRoot: { dir: '' } })

    const html = renderToStaticMarkup(
      createElement(CompaniesIndexContent, {
        companies: [],
        query: '',
        error: null,
        busy: false,
        onQueryChange: noop,
        onOpen: noop,
        onAdd: noop,
        onSignOut: asyncNoop,
      }),
    )

    expect(html).toContain('Companies')
    expect(html).toContain('Add company')
    expect(html).toContain('No companies yet')
  })
})
