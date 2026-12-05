import { useNavigate } from '@tanstack/react-router'
import { useContactsIndexContext } from '../app/contacts-index-context'
import { useCrm } from '../app/crm-context'
import { backToContacts } from '../app/navigation'
import { ContactDetailContent } from '../features/contact-detail/ContactDetailContent'
import { useContactDetail } from '../features/contact-detail/useContactDetail'

export function ContactDetailPage({ contactId }: { contactId: string }) {
  const crm = useCrm()
  const navigate = useNavigate()
  const { model: index } = useContactsIndexContext()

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
          index,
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
