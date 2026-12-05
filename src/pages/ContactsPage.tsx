import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useContactsIndexContext } from '../app/contacts-index-context'
import { ContactsIndexContent } from '../features/contacts-index/ContactsIndexContent'

export function ContactsPage() {
  const navigate = useNavigate()
  const { model, snapshot, onSignOut } = useContactsIndexContext()
  const [busy, setBusy] = useState(false)

  async function handleSignOut() {
    setBusy(true)
    try {
      await onSignOut()
    } finally {
      setBusy(false)
    }
  }

  return (
    <ContactsIndexContent
      snapshot={snapshot}
      model={model}
      busy={busy}
      onOpen={(id) => {
        void navigate({
          to: '/contacts/$contactId',
          params: { contactId: id },
        })
      }}
      onAdd={() => {
        void navigate({ to: '/contacts/new' })
      }}
      onSignOut={handleSignOut}
    />
  )
}
