import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it } from 'vitest'
import { initLocale, setLanguage, t } from '../../lib/locale'
import { LoginContent } from './LoginContent'
import type { AuthModel, AuthSnapshot } from './model'

function snapshot(partial: Partial<AuthSnapshot> = {}): AuthSnapshot {
  return {
    status: 'signedOut',
    email: null,
    busy: false,
    error: null,
    configured: true,
    ...partial,
  }
}

const model = {
  getSnapshot: () => snapshot(),
  subscribe: () => () => {},
  start: () => () => {},
  signIn: async () => {},
  signOut: async () => {},
} satisfies AuthModel

describe('LoginContent locale chrome', () => {
  beforeEach(() => {
    initLocale({ language: 'fa', dirRoot: { dir: '' } })
  })

  it('renders Farsi auth chrome from the catalog', () => {
    const html = renderToStaticMarkup(
      createElement(LoginContent, { snapshot: snapshot(), model }),
    )

    expect(html).toContain(t('auth.signIn'))
    expect(html).toContain(t('auth.lede'))
    expect(html).toContain(t('auth.email'))
    expect(html).toContain(t('auth.password'))
    expect(html).toContain(t('auth.emailPlaceholder'))
  })

  it('renders the configure hint when Supabase is unconfigured', () => {
    const html = renderToStaticMarkup(
      createElement(LoginContent, {
        snapshot: snapshot({ configured: false }),
        model,
      }),
    )

    expect(html).toContain(t('auth.configureHint'))
  })

  it('renders English auth chrome when language is en', () => {
    setLanguage('en', { dirRoot: { dir: '' } })

    const html = renderToStaticMarkup(
      createElement(LoginContent, { snapshot: snapshot(), model }),
    )

    expect(html).toContain('Sign in')
    expect(html).toContain('Email')
    expect(html).toContain('Password')
  })
})
