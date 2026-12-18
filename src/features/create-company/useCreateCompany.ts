import { useMemo, useSyncExternalStore } from 'react'
import type { Crm } from '../../domain/crm'
import { createCreateCompanyModel } from './model'

export function useCreateCompany(crm: Crm) {
  const model = useMemo(() => createCreateCompanyModel(crm), [crm])
  const snapshot = useSyncExternalStore(
    model.subscribe,
    model.getSnapshot,
    model.getSnapshot,
  )
  return { snapshot, model }
}
