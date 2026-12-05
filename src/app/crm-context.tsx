import { createContext, useContext, type ReactNode } from 'react'
import type { Crm } from '../domain/crm'

const CrmContext = createContext<Crm | null | undefined>(undefined)

export function CrmProvider({
  crm,
  children,
}: {
  crm: Crm | null
  children: ReactNode
}) {
  return <CrmContext.Provider value={crm}>{children}</CrmContext.Provider>
}

/** Read the root Crm (or null if unavailable). Requires CrmProvider. */
export function useCrm(): Crm | null {
  const crm = useContext(CrmContext)
  if (crm === undefined) {
    throw new Error('useCrm must be used within CrmProvider')
  }
  return crm
}
