import { useNavigate } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { useCrm } from '../app/crm-context'
import { backToContacts } from '../app/navigation'
import { ContactDetailContent } from '../features/contact-detail/ContactDetailContent'
import { useContactDetail } from '../features/contact-detail/useContactDetail'
import { invalidateContactsIndex } from '../features/contacts-index/invalidateContactsIndex'

export function ContactDetailPage({ contactId }: { contactId: string }) {
  const crm = useCrm()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  if (!crm) {
    return (
      <main className="panel">
        <p className="lede">CRM is not available.</p>
      </main>
    )
  }

  return (
    <ContactDetailPageLoaded
      crm={crm}
      contactId={contactId}
      onBack={() =>
        backToContacts({
          invalidateIndex: () => invalidateContactsIndex(queryClient),
          goToContacts: () => {
            void navigate({ to: '/' })
          },
        })
      }
    />
  )
}

function ContactDetailPageLoaded({
  crm,
  contactId,
  onBack,
}: {
  crm: NonNullable<ReturnType<typeof useCrm>>
  contactId: string
  onBack: () => void
}) {
  const { snapshot, model } = useContactDetail(crm, contactId)

  return (
    <ContactDetailContent snapshot={snapshot} model={model} onBack={onBack} />
  )
}
