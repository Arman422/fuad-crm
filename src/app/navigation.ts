import { appPaths } from './paths'

export function openContactPath(contactId: string): string {
  return appPaths.contactDetail(contactId)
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
