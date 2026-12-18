import { appPaths } from './paths'

export function openContactPath(contactId: string): string {
  return appPaths.contactDetail(contactId)
}

export function openCompanyPath(companyId: string): string {
  return appPaths.companyDetail(companyId)
}

export async function afterCreateContact({
  invalidateIndex,
  goToContacts,
}: {
  invalidateIndex: () => Promise<unknown>
  goToContacts: () => void
}): Promise<void> {
  await invalidateIndex()
  goToContacts()
}

export async function afterCreateCompany({
  invalidateIndex,
  goToCompanies,
}: {
  invalidateIndex: () => Promise<unknown>
  goToCompanies: () => void
}): Promise<void> {
  await invalidateIndex()
  goToCompanies()
}

export function backToContacts({
  invalidateIndex,
  goToContacts,
}: {
  invalidateIndex: () => Promise<unknown>
  goToContacts: () => void
}): void {
  void invalidateIndex()
  goToContacts()
}

export function backToCompanies({
  invalidateIndex,
  goToCompanies,
}: {
  invalidateIndex: () => Promise<unknown>
  goToCompanies: () => void
}): void {
  void invalidateIndex()
  goToCompanies()
}
