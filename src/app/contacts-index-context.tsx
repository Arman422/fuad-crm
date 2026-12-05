import { createContext, useContext, type ReactNode } from 'react'
import type {
  ContactsIndexModel,
  ContactsIndexSnapshot,
} from '../features/contacts-index/model'

type ContactsIndexContextValue = {
  model: ContactsIndexModel
  snapshot: ContactsIndexSnapshot
  onSignOut: () => Promise<void>
}

const ContactsIndexContext = createContext<ContactsIndexContextValue | null>(
  null,
)

export function ContactsIndexProvider({
  value,
  children,
}: {
  value: ContactsIndexContextValue
  children: ReactNode
}) {
  return (
    <ContactsIndexContext.Provider value={value}>
      {children}
    </ContactsIndexContext.Provider>
  )
}

export function useContactsIndexContext(): ContactsIndexContextValue {
  const value = useContext(ContactsIndexContext)
  if (!value) {
    throw new Error(
      'useContactsIndexContext must be used within ContactsIndexProvider',
    )
  }
  return value
}
