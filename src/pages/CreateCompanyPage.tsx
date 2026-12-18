import { useNavigate } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useCrm } from '../app/crm-context'
import { afterCreateCompany } from '../app/navigation'
import {
  CreateCompanyContent,
  useCreateCompany,
} from '../features/create-company'
import { invalidateCompaniesIndex } from '../features/companies-index'

export function CreateCompanyPage() {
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
    <CreateCompanyPageLoaded
      crm={crm}
      onCancel={() => {
        void navigate({ to: '/companies' })
      }}
      onCreated={() =>
        afterCreateCompany({
          invalidateIndex: () => invalidateCompaniesIndex(queryClient),
          goToCompanies: () => {
            void navigate({ to: '/companies' })
          },
        })
      }
    />
  )
}

function CreateCompanyPageLoaded({
  crm,
  onCancel,
  onCreated,
}: {
  crm: NonNullable<ReturnType<typeof useCrm>>
  onCancel: () => void
  onCreated: () => Promise<void>
}) {
  const { snapshot, model } = useCreateCompany(crm)

  return (
    <CreateCompanyContent
      snapshot={snapshot}
      model={model}
      onCancel={onCancel}
      onCreated={onCreated}
    />
  )
}
