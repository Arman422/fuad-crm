import { useEffect, useMemo, useSyncExternalStore } from 'react'
import type { Crm } from '../../domain/crm'
import { createCompanyDetailModel } from './model'

export function useCompanyDetail(crm: Crm, companyId: string) {
  const model = useMemo(
    () => createCompanyDetailModel(crm, companyId),
    [crm, companyId],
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
