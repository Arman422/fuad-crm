import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useShellActions } from '../app/shell-actions-context'
import { useCrm } from '../app/crm-context'
import { ContactsIndexContent } from '../features/contacts-index/ContactsIndexContent'
import { useContactsIndex } from '../features/contacts-index/useContactsIndex'

export function ContactsPage() {
  const crm = useCrm()
  const navigate = useNavigate()
  const { onSignOut } = useShellActions()
  const [busy, setBusy] = useState(false)

  if (!crm) {
    return (
      <main className="panel">
        <p className="lede">CRM is not available.</p>
      </main>
    )
  }

  return (
    <ContactsPageLoaded
      crm={crm}
      busy={busy}
      setBusy={setBusy}
      onSignOut={onSignOut}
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
  setBusy,
  onSignOut,
  onOpen,
  onAdd,
}: {
  crm: NonNullable<ReturnType<typeof useCrm>>
  busy: boolean
  setBusy: (value: boolean) => void
  onSignOut: () => Promise<void>
  onOpen: (id: string) => void
  onAdd: () => void
}) {
  const index = useContactsIndex(crm)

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
      contacts={index.contacts}
      nextByContact={index.nextByContact}
      query={index.query}
      error={index.error}
      busy={busy}
      onQueryChange={index.setQuery}
      onOpen={onOpen}
      onAdd={onAdd}
      onSignOut={handleSignOut}
    />
  )
}
