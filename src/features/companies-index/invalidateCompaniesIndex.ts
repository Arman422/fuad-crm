import type { QueryClient } from '@tanstack/react-query'
import { companiesIndexQueryKeyRoot } from './loadCompaniesIndex'

/** Invalidate every companies-index query (all search keys). */
export function invalidateCompaniesIndex(queryClient: QueryClient) {
  return queryClient.invalidateQueries({ queryKey: companiesIndexQueryKeyRoot })
}
