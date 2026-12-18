import type { Contact, Crm, NextAction } from '../../domain/crm'

export type ContactsIndexData = {
  contacts: Contact[]
  nextByContact: Record<string, NextAction>
  /** Linked Company names by Company id (for list display). */
  companyNameById: Record<string, string>
}

export const contactsIndexQueryKeyRoot = ['contacts-index'] as const

export function contactsIndexQueryKey(query: string) {
  return [...contactsIndexQueryKeyRoot, query] as const
}

function indexOpenNextActions(
  openNext: NextAction[],
): Record<string, NextAction> {
  const byContact: Record<string, NextAction> = {}
  for (const next of openNext) {
    byContact[next.contactId] = next
  }
  return byContact
}

/** Load Contact list (+ search) with open Next actions indexed by Contact id. */
export async function loadContactsIndex(
  crm: Crm,
  query: string,
): Promise<ContactsIndexData> {
  const [contacts, openNext, companies] = await Promise.all([
    query.trim() ? crm.searchContacts(query) : crm.listContacts(),
    crm.listOpenNextActions(),
    crm.listCompanies(),
  ])
  const companyNameById: Record<string, string> = {}
  for (const company of companies) {
    companyNameById[company.id] = company.name
  }
  return {
    contacts,
    nextByContact: indexOpenNextActions(openNext),
    companyNameById,
  }
}
