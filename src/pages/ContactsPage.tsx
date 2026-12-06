import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useCrm } from '../app/crm-context'
import { useAuth } from '../features/auth'
import {
  ContactsIndexContent,
  useContactsIndex,
} from '../features/contacts-index'

export function ContactsPage() {
  const crm = useCrm()
  const navigate = useNavigate()
  const { model: auth } = useAuth()
  const queryClient = useQueryClient()
  const [busy, setBusy] = useState(false)

  if (!crm) {
    return (
      <main className="panel">
        <p className="lede">CRM is not available.</p>
      </main>
    )
  }

  async function handleSignOut() {
    setBusy(true)
    try {
      await auth.signOut()
      queryClient.clear()
    } finally {
      setBusy(false)
    }
  }

  return (
    <ContactsPageLoaded
      crm={crm}
      busy={busy}
      onSignOut={handleSignOut}
      onOpen={(id) => {
        void navigate({
          to: '/contacts/$contactId',
          params: { contactId: id },
        })
      }}
      onAdd={() => {
        void navigate({ to: '/contacts/new' })
      }}
    />
  )
}

function ContactsPageLoaded({
  crm,
  busy,
  onSignOut,
  onOpen,
  onAdd,
}: {
  crm: NonNullable<ReturnType<typeof useCrm>>
  busy: boolean
  onSignOut: () => Promise<void>
  onOpen: (id: string) => void
  onAdd: () => void
}) {
  const index = useContactsIndex(crm)

  return (
    <ContactsIndexContent
      contacts={index.contacts}
      nextByContact={index.nextByContact}
      query={index.query}
      error={index.error}
      busy={busy}
      onQueryChange={index.setQuery}
      onOpen={onOpen}
      onAdd={onAdd}
      onSignOut={onSignOut}
    />
  )
}
