import { useEffect, useMemo, useSyncExternalStore } from 'react'
import type { Crm } from '../../domain/crm'
import { createContactDetailModel } from './model'

export function useContactDetail(crm: Crm, contactId: string) {
  const model = useMemo(
    () => createContactDetailModel(crm, contactId),
    [crm, contactId],
  )

  useEffect(() => {
    void model.load()
  }, [model])

  const snapshot = useSyncExternalStore(
    model.subscribe,
    model.getSnapshot,
    model.getSnapshot,
  )

  return { snapshot, model }
}
