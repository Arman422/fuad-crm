import { useNavigate } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useCrm } from '../app/crm-context'
import { backToContacts } from '../app/navigation'
import {
  ContactDetailContent,
  useContactDetail,
} from '../features/contact-detail'
import { invalidateCompaniesIndex } from '../features/companies-index'
import { invalidateContactsIndex } from '../features/contacts-index'

export function ContactDetailPage({ contactId }: { contactId: string }) {
  const { t } = useTranslation()
  const crm = useCrm()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  if (!crm) {
    return (
      <main className="panel">
        <p className="lede">{t('shell.crmUnavailable')}</p>
      </main>
    )
  }

  return (
    <ContactDetailPageLoaded
      crm={crm}
      contactId={contactId}
      onBack={() =>
        backToContacts({
          invalidateIndex: async () => {
            await Promise.all([
              invalidateContactsIndex(queryClient),
              invalidateCompaniesIndex(queryClient),
            ])
          },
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
