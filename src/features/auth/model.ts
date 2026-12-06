import { t } from '../../lib/locale'

export type AuthStatus = 'loading' | 'signedOut' | 'signedIn'

export type AuthSnapshot = {
  status: AuthStatus
  email: string | null
  busy: boolean
  error: string | null
  /** False when Supabase env is missing — login UI shows configure hint. */
  configured: boolean
}

export type AuthModel = {
  getSnapshot(): AuthSnapshot
  subscribe(listener: () => void): () => void
  /** Start listening to getSession + onAuthStateChange. Returns unsubscribe. */
  start(): () => void
  signIn(email: string, password: string): Promise<void>
  /** Auth only — caller clears React Query after this resolves. */
  signOut(): Promise<void>
}

/** Minimal auth surface of a Supabase client (keeps the model free of the full SDK type). */
export type AuthClient = {
  auth: {
    getSession(): Promise<{
      data: { session: { user: { email?: string | null } } | null }
    }>
    onAuthStateChange(
      cb: (
        event: string,
        session: { user: { email?: string | null } } | null,
      ) => void,
    ): { data: { subscription: { unsubscribe(): void } } }
    signInWithPassword(creds: {
      email: string
      password: string
    }): Promise<{ error: { message: string } | null }>
    signOut(): Promise<{ error: { message: string } | null }>
  }
}

function initialSnapshot(configured: boolean): AuthSnapshot {
  return {
    status: configured ? 'loading' : 'signedOut',
    email: null,
    busy: false,
    error: null,
    configured,
  }
}

/**
 * Deep auth module: session status + sign-in/out.
 * Pass `() => getSupabase()` in production; tests pass a fake client.
 */
export function createAuthModel(getClient: () => AuthClient | null): AuthModel {
  const configured = getClient() !== null
  let snapshot = initialSnapshot(configured)
  const listeners = new Set<() => void>()
  /** Bumped on every applied auth event so a late getSession cannot clobber sign-in. */
  let revision = 0

  function emit() {
    for (const listener of listeners) listener()
  }

  function patch(partial: Partial<AuthSnapshot>) {
    snapshot = { ...snapshot, ...partial }
    emit()
  }

  function applySession(
    session: { user: { email?: string | null } } | null,
  ) {
    revision += 1
    if (session) {
      patch({
        status: 'signedIn',
        email: session.user.email ?? null,
        error: null,
      })
    } else {
      patch({ status: 'signedOut', email: null })
    }
  }

  return {
    getSnapshot() {
      return snapshot
    },

    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },

    start() {
      const client = getClient()
      if (!client) {
        patch({ status: 'signedOut', configured: false })
        return () => {}
      }

      let cancelled = false
      const startedAt = revision
      void client.auth.getSession().then(({ data }) => {
        if (!cancelled && revision === startedAt) {
          applySession(data.session)
        }
      })

      const {
        data: { subscription },
      } = client.auth.onAuthStateChange((_event, session) => {
        applySession(session)
      })

      return () => {
        cancelled = true
        subscription.unsubscribe()
      }
    },

    async signIn(email, password) {
      const client = getClient()
      if (!client) throw new Error(t('auth.errors.notConfigured'))
      patch({ busy: true, error: null })
      try {
        const { error } = await client.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw new Error(error.message)
        patch({ busy: false, error: null })
      } catch (err) {
        const message =
          err instanceof Error ? err.message : t('auth.errors.signInFailed')
        patch({ busy: false, error: message })
        throw err instanceof Error ? err : new Error(message)
      }
    },

    async signOut() {
      const client = getClient()
      if (!client) return
      patch({ busy: true, error: null })
      try {
        const { error } = await client.auth.signOut()
        if (error) throw new Error(error.message)
        patch({ busy: false, error: null })
      } catch (err) {
        const message =
          err instanceof Error ? err.message : t('auth.errors.signOutFailed')
        patch({ busy: false, error: message })
        throw err instanceof Error ? err : new Error(message)
      }
    },
  }
}
