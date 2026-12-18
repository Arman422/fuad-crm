import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import type { Crm } from '../../domain/crm'
import { t } from '../../lib/locale'
import {
  companiesIndexQueryKey,
  loadCompaniesIndex,
  type CompaniesIndexData,
} from './loadCompaniesIndex'

const SEARCH_DEBOUNCE_MS = 300

const EMPTY_DATA: CompaniesIndexData = {
  companies: [],
}

export function useCompaniesIndex(crm: Crm) {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query)
    }, SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [query])

  const result = useQuery({
    queryKey: companiesIndexQueryKey(debouncedQuery),
    queryFn: () => loadCompaniesIndex(crm, debouncedQuery),
  })

  const data = result.data ?? EMPTY_DATA

  return {
    query,
    setQuery,
    companies: data.companies,
    error: result.error
      ? result.error instanceof Error
        ? result.error.message
        : t('companiesIndex.errors.loadFailed')
      : null,
    isPending: result.isPending,
    isFetching: result.isFetching,
  }
}
