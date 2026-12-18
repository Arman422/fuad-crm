import { useEffect, useMemo, useSyncExternalStore } from 'react'
import type { Crm } from '../../domain/crm'
import { createCreateContactModel } from './model'

export function useCreateContact(crm: Crm) {
  const model = useMemo(() => createCreateContactModel(crm), [crm])

  useEffect(() => {
    void model.loadCompanies()
  }, [model])

  const snapshot = useSyncExternalStore(
    model.subscribe,
    model.getSnapshot,
    model.getSnapshot,
  )
  return { snapshot, model }
}
