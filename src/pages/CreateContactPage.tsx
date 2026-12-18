import { useNavigate } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useCrm } from '../app/crm-context'
import { afterCreateContact } from '../app/navigation'
import {
  CreateContactContent,
  useCreateContact,
} from '../features/create-contact'
import { invalidateCompaniesIndex } from '../features/companies-index'
import { invalidateContactsIndex } from '../features/contacts-index'

export function CreateContactPage() {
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
    <CreateContactPageLoaded
      crm={crm}
      onCancel={() => {
        void navigate({ to: '/' })
      }}
      onCreated={() =>
        afterCreateContact({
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

function CreateContactPageLoaded({
  crm,
  onCancel,
  onCreated,
}: {
  crm: NonNullable<ReturnType<typeof useCrm>>
  onCancel: () => void
  onCreated: () => Promise<void>
}) {
  const { snapshot, model } = useCreateContact(crm)

  return (
    <CreateContactContent
      snapshot={snapshot}
      model={model}
      onCancel={onCancel}
      onCreated={onCreated}
    />
  )
}
