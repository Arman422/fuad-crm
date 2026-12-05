import { createContext, useContext, type ReactNode } from 'react'

type ShellActions = {
  onSignOut: () => Promise<void>
}

const ShellActionsContext = createContext<ShellActions | null>(null)

export function ShellActionsProvider({
  value,
  children,
}: {
  value: ShellActions
  children: ReactNode
}) {
  return (
    <ShellActionsContext.Provider value={value}>
      {children}
    </ShellActionsContext.Provider>
  )
}

export function useShellActions(): ShellActions {
  const value = useContext(ShellActionsContext)
  if (!value) {
    throw new Error('useShellActions must be used within ShellActionsProvider')
  }
  return value
}
