import type { ContactsIndexModel } from '../features/contacts-index/model'
import { appPaths } from './paths'

export function openContactPath(contactId: string): string {
  return appPaths.contactDetail(contactId)
}

export async function afterCreateContact({
  index,
  goToContacts,
}: {
  index: Pick<ContactsIndexModel, 'setQuery' | 'invalidate'>
  goToContacts: () => void
}): Promise<void> {
  index.setQuery('')
  await index.invalidate()
  goToContacts()
}

export function backToContacts({
  index,
  goToContacts,
}: {
  index: Pick<ContactsIndexModel, 'invalidate'>
  goToContacts: () => void
}): void {
  void index.invalidate()
  goToContacts()
}
