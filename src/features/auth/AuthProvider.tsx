import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import {
  createAuthModel,
  type AuthClient,
  type AuthModel,
  type AuthSnapshot,
} from './model'

type AuthContextValue = {
  snapshot: AuthSnapshot
  model: AuthModel
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({
  getClient,
  children,
}: {
  getClient: () => AuthClient | null
  children: ReactNode
}) {
  const model = useMemo(() => createAuthModel(getClient), [getClient])

  useEffect(() => model.start(), [model])

  const snapshot = useSyncExternalStore(
    model.subscribe,
    model.getSnapshot,
    model.getSnapshot,
  )

  const value = useMemo(() => ({ snapshot, model }), [snapshot, model])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/** Shared auth model from AuthProvider — status, signIn, signOut. */
export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return value
}
