import type { Crm } from './crm'

/** Normalize free-text / Company names for match-or-create (trim + casefold). */
export function normalizeCompanyMatchKey(name: string): string {
  return name.trim().toLowerCase()
}

export type FreeTextCompanySeed = {
  contactId: string
  companyText: string
  companyId: string | null
}

export type FreeTextCompanyMigrationResult = {
  linkedContactIds: string[]
  createdCompanyNames: string[]
}

/**
 * Match-or-create Companies from free-text seeds and link Contacts.
 * Skips blank text and Contacts that already have a Company link.
 * Near-duplicate names that do not normalize-equal stay separate.
 */
export async function migrateFreeTextCompanies(
  crm: Crm,
  seeds: FreeTextCompanySeed[],
): Promise<FreeTextCompanyMigrationResult> {
  const companies = await crm.listCompanies()
  const byKey = new Map(
    companies.map((c) => [normalizeCompanyMatchKey(c.name), c] as const),
  )

  const linkedContactIds: string[] = []
  const createdCompanyNames: string[] = []

  for (const seed of seeds) {
    if (seed.companyId) continue
    const trimmed = seed.companyText.trim()
    if (!trimmed) continue

    const key = normalizeCompanyMatchKey(trimmed)
    let company = byKey.get(key)
    if (!company) {
      company = await crm.createCompany({ name: trimmed })
      byKey.set(key, company)
      createdCompanyNames.push(company.name)
    }

    await crm.linkContactToCompany(seed.contactId, company.id)
    linkedContactIds.push(seed.contactId)
  }

  return { linkedContactIds, createdCompanyNames }
}
