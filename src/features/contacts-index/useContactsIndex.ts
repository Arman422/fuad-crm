import { useEffect, useMemo, useSyncExternalStore } from 'react'
import type { Crm } from '../../domain/crm'
import {
  createContactsIndexModel,
  type ContactsIndexSnapshot,
} from './model'

const EMPTY_SNAPSHOT: ContactsIndexSnapshot = {
  status: 'idle',
  contacts: [],
  nextByContact: {},
  query: '',
  error: null,
}

export function useContactsIndex(crm: Crm | null, enabled: boolean) {
  const model = useMemo(
    () => (crm ? createContactsIndexModel(crm) : null),
    [crm],
  )

  useEffect(() => {
    if (enabled && model) void model.load()
  }, [enabled, model])

  const snapshot = useSyncExternalStore(
    (onStoreChange) =>
      model ? model.subscribe(onStoreChange) : () => {},
    () => model?.getSnapshot() ?? EMPTY_SNAPSHOT,
    () => model?.getSnapshot() ?? EMPTY_SNAPSHOT,
  )

  return { model, snapshot }
}
