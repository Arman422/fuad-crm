import { beforeEach, describe, expect, it, vi } from 'vitest'
import { initLocale, t } from '../../lib/locale'
import { createAuthModel } from './model'

type FakeSession = { user: { email?: string | null } } | null

function createFakeClient(options: {
  initialSession?: FakeSession
  failSignInWith?: string
  failSignOutWith?: string
} = {}) {
  let session: FakeSession = options.initialSession ?? null
  const listeners = new Set<(session: FakeSession) => void>()

  return {
    auth: {
      async getSession() {
        return { data: { session } }
      },
      onAuthStateChange(cb: (event: string, session: FakeSession) => void) {
        const listener = (next: FakeSession) => cb('change', next)
        listeners.add(listener)
        return {
          data: {
            subscription: {
              unsubscribe() {
                listeners.delete(listener)
              },
            },
          },
        }
      },
      async signInWithPassword(creds: { email: string; password: string }) {
        if (options.failSignInWith) {
          return { error: { message: options.failSignInWith } }
        }
        session = { user: { email: creds.email } }
        for (const listener of listeners) listener(session)
        return { error: null }
      },
      async signOut() {
        if (options.failSignOutWith) {
          return { error: { message: options.failSignOutWith } }
        }
        session = null
        for (const listener of listeners) listener(session)
        return { error: null }
      },
    },
  }
}

describe('createAuthModel', () => {
  beforeEach(() => {
    initLocale({ language: 'fa', dirRoot: { dir: '' } })
  })

  it('starts signedOut and unconfigured when getClient returns null', () => {
    const model = createAuthModel(() => null)

    expect(model.getSnapshot()).toEqual({
      status: 'signedOut',
      email: null,
      busy: false,
      error: null,
      configured: false,
    })
  })

  it('starts loading when a client is available', () => {
    const client = createFakeClient()
    const model = createAuthModel(() => client)

    expect(model.getSnapshot()).toMatchObject({
      status: 'loading',
      configured: true,
      email: null,
    })
  })

  it('applies session from getSession on start', async () => {
    const client = createFakeClient({
      initialSession: { user: { email: 'team@example.com' } },
    })
    const model = createAuthModel(() => client)
    const stop = model.start()

    await vi.waitFor(() => {
      expect(model.getSnapshot()).toMatchObject({
        status: 'signedIn',
        email: 'team@example.com',
      })
    })

    stop()
  })

  it('updates snapshot when auth state changes after sign-in', async () => {
    const client = createFakeClient()
    const model = createAuthModel(() => client)
    model.start()

    await model.signIn('a@b.com', 'secret')

    await vi.waitFor(() => {
      expect(model.getSnapshot()).toMatchObject({
        status: 'signedIn',
        email: 'a@b.com',
        busy: false,
        error: null,
      })
    })
  })

  it('does not let a late getSession overwrite a successful sign-in', async () => {
    let resolveGetSession!: (value: {
      data: { session: FakeSession }
    }) => void
    const listeners = new Set<(session: FakeSession) => void>()
    let session: FakeSession = null

    const client = {
      auth: {
        getSession() {
          return new Promise<{ data: { session: FakeSession } }>((resolve) => {
            resolveGetSession = resolve
          })
        },
        onAuthStateChange(cb: (event: string, session: FakeSession) => void) {
          const listener = (next: FakeSession) => cb('change', next)
          listeners.add(listener)
          return {
            data: {
              subscription: {
                unsubscribe() {
                  listeners.delete(listener)
                },
              },
            },
          }
        },
        async signInWithPassword(creds: { email: string; password: string }) {
          session = { user: { email: creds.email } }
          for (const listener of listeners) listener(session)
          return { error: null }
        },
        async signOut() {
          session = null
          for (const listener of listeners) listener(session)
          return { error: null }
        },
      },
    }

    const model = createAuthModel(() => client)
    model.start()
    await model.signIn('a@b.com', 'secret')
    expect(model.getSnapshot().status).toBe('signedIn')

    resolveGetSession({ data: { session: null } })
    await Promise.resolve()

    expect(model.getSnapshot()).toMatchObject({
      status: 'signedIn',
      email: 'a@b.com',
    })
  })

  it('sets error and rethrows when sign-in fails', async () => {
    const client = createFakeClient({ failSignInWith: 'Invalid login' })
    const model = createAuthModel(() => client)
    model.start()

    await expect(model.signIn('a@b.com', 'bad')).rejects.toThrow('Invalid login')
    expect(model.getSnapshot()).toMatchObject({
      busy: false,
      error: 'Invalid login',
      status: 'signedOut',
    })
  })

  it('uses catalog fallbacks for unconfigured and non-Error sign-in failures', async () => {
    const unconfigured = createAuthModel(() => null)
    await expect(unconfigured.signIn('a@b.com', 'x')).rejects.toThrow(
      t('auth.errors.notConfigured'),
    )

    const client = createFakeClient()
    client.auth.signInWithPassword = async () => {
      throw 'boom'
    }
    const model = createAuthModel(() => client)
    model.start()

    await expect(model.signIn('a@b.com', 'x')).rejects.toThrow(
      t('auth.errors.signInFailed'),
    )
    expect(model.getSnapshot().error).toBe(t('auth.errors.signInFailed'))
  })

  it('signOut clears session via auth state change and stays pure', async () => {
    const client = createFakeClient({
      initialSession: { user: { email: 'team@example.com' } },
    })
    const model = createAuthModel(() => client)
    model.start()
    await vi.waitFor(() => {
      expect(model.getSnapshot().status).toBe('signedIn')
    })

    await model.signOut()

    expect(model.getSnapshot()).toMatchObject({
      status: 'signedOut',
      email: null,
      busy: false,
      error: null,
    })
  })

  it('sets busy while signOut runs and clears afterward', async () => {
    let resolveSignOut!: () => void
    const listeners = new Set<(session: FakeSession) => void>()
    let session: FakeSession = { user: { email: 'team@example.com' } }

    const client = {
      auth: {
        async getSession() {
          return { data: { session } }
        },
        onAuthStateChange(cb: (event: string, session: FakeSession) => void) {
          const listener = (next: FakeSession) => cb('change', next)
          listeners.add(listener)
          return {
            data: {
              subscription: {
                unsubscribe() {
                  listeners.delete(listener)
                },
              },
            },
          }
        },
        async signInWithPassword() {
          return { error: null }
        },
        signOut() {
          return new Promise<{ error: null }>((resolve) => {
            resolveSignOut = () => {
              session = null
              for (const listener of listeners) listener(session)
              resolve({ error: null })
            }
          })
        },
      },
    }

    const model = createAuthModel(() => client)
    model.start()
    await vi.waitFor(() => {
      expect(model.getSnapshot().status).toBe('signedIn')
    })

    const pending = model.signOut()
    expect(model.getSnapshot().busy).toBe(true)

    resolveSignOut()
    await pending

    expect(model.getSnapshot()).toMatchObject({
      status: 'signedOut',
      busy: false,
      error: null,
    })
  })

  it('uses catalog fallback for non-Error sign-out failures', async () => {
    const client = createFakeClient({
      initialSession: { user: { email: 'team@example.com' } },
    })
    client.auth.signOut = async () => {
      throw 'boom'
    }
    const model = createAuthModel(() => client)
    model.start()
    await vi.waitFor(() => {
      expect(model.getSnapshot().status).toBe('signedIn')
    })

    await expect(model.signOut()).rejects.toThrow(t('auth.errors.signOutFailed'))
    expect(model.getSnapshot().error).toBe(t('auth.errors.signOutFailed'))
  })

  it('sets error and rethrows when sign-out fails', async () => {
    const client = createFakeClient({
      initialSession: { user: { email: 'team@example.com' } },
      failSignOutWith: 'Network down',
    })
    const model = createAuthModel(() => client)
    model.start()
    await vi.waitFor(() => {
      expect(model.getSnapshot().status).toBe('signedIn')
    })

    await expect(model.signOut()).rejects.toThrow('Network down')
    expect(model.getSnapshot()).toMatchObject({
      busy: false,
      error: 'Network down',
      status: 'signedIn',
    })
  })

  it('notifies subscribers on snapshot changes', async () => {
    const client = createFakeClient()
    const model = createAuthModel(() => client)
    model.start()
    const listener = vi.fn()
    model.subscribe(listener)

    await model.signIn('a@b.com', 'secret')

    expect(listener).toHaveBeenCalled()
  })
})
