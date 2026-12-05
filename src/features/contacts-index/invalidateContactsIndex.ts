import type { QueryClient } from '@tanstack/react-query'
import { contactsIndexQueryKeyRoot } from './loadContactsIndex'

/** Invalidate every contacts-index query (all search keys). */
export function invalidateContactsIndex(queryClient: QueryClient) {
  return queryClient.invalidateQueries({ queryKey: contactsIndexQueryKeyRoot })
}
