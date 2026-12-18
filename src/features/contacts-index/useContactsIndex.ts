import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import type { Crm } from '../../domain/crm'
import { t } from '../../lib/locale'
import {
  contactsIndexQueryKey,
  loadContactsIndex,
  type ContactsIndexData,
} from './loadContactsIndex'

const SEARCH_DEBOUNCE_MS = 300

const EMPTY_DATA: ContactsIndexData = {
  contacts: [],
  nextByContact: {},
  companyNameById: {},
}

export function useContactsIndex(crm: Crm) {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query)
    }, SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [query])

  const result = useQuery({
    queryKey: contactsIndexQueryKey(debouncedQuery),
    queryFn: () => loadContactsIndex(crm, debouncedQuery),
  })

  const data = result.data ?? EMPTY_DATA

  return {
    query,
    setQuery,
    contacts: data.contacts,
    nextByContact: data.nextByContact,
    companyNameById: data.companyNameById,
    error: result.error
      ? result.error instanceof Error
        ? result.error.message
        : t('contactsIndex.errors.loadFailed')
      : null,
    isPending: result.isPending,
    isFetching: result.isFetching,
  }
}
