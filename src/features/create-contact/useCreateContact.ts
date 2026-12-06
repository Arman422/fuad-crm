import { useMemo, useSyncExternalStore } from 'react'
import type { Crm } from '../../domain/crm'
import { createCreateContactModel } from './model'

export function useCreateContact(crm: Crm) {
  const model = useMemo(() => createCreateContactModel(crm), [crm])
  const snapshot = useSyncExternalStore(
    model.subscribe,
    model.getSnapshot,
    model.getSnapshot,
  )
  return { snapshot, model }
}
