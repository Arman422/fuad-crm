import type { Company, Crm } from '../../domain/crm'

export type CompaniesIndexData = {
  companies: Company[]
}

export const companiesIndexQueryKeyRoot = ['companies-index'] as const

export function companiesIndexQueryKey(query: string) {
  return [...companiesIndexQueryKeyRoot, query] as const
}

/** Load Company list (+ search) for the Companies index. */
export async function loadCompaniesIndex(
  crm: Crm,
  query: string,
): Promise<CompaniesIndexData> {
  const companies = query.trim()
    ? await crm.searchCompanies(query)
    : await crm.listCompanies()
  return { companies }
}
