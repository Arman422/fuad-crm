import type { Crm } from '../domain/crm'
import { ContactDetailContent } from '../features/contact-detail/ContactDetailContent'
import { useContactDetail } from '../features/contact-detail/useContactDetail'

export function ContactDetailPage({
  crm,
  contactId,
  onBack,
}: {
  crm: Crm
  contactId: string
  onBack: () => void
}) {
  const { snapshot, model } = useContactDetail(crm, contactId)

  return (
    <ContactDetailContent
      snapshot={snapshot}
      model={model}
      onBack={onBack}
    />
  )
}
