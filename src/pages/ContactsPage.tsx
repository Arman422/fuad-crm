import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useCrm } from '../app/crm-context'
import { useAuth } from '../features/auth'
import {
  ContactsIndexContent,
  useContactsIndex,
} from '../features/contacts-index'

export function ContactsPage() {
  const { t } = useTranslation()
  const crm = useCrm()
  const navigate = useNavigate()
  const { snapshot, model: auth } = useAuth()
  const queryClient = useQueryClient()

  if (!crm) {
    return (
      <main className="panel">
        <p className="lede">{t('shell.crmUnavailable')}</p>
      </main>
    )
  }

  async function handleSignOut() {
    await auth.signOut()
    queryClient.clear()
  }

  return (
    <ContactsPageLoaded
      crm={crm}
      busy={snapshot.busy}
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
      companyNameById={index.companyNameById}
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
