import { useNavigate } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useCrm } from '../app/crm-context'
import { backToCompanies } from '../app/navigation'
import {
  CompanyDetailContent,
  useCompanyDetail,
} from '../features/company-detail'
import { invalidateCompaniesIndex } from '../features/companies-index'

export function CompanyDetailPage({ companyId }: { companyId: string }) {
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
    <CompanyDetailPageLoaded
      crm={crm}
      companyId={companyId}
      onBack={() =>
        backToCompanies({
          invalidateIndex: () => invalidateCompaniesIndex(queryClient),
          goToCompanies: () => {
            void navigate({ to: '/companies' })
          },
        })
      }
    />
  )
}

function CompanyDetailPageLoaded({
  crm,
  companyId,
  onBack,
}: {
  crm: NonNullable<ReturnType<typeof useCrm>>
  companyId: string
  onBack: () => void
}) {
  const { snapshot, model } = useCompanyDetail(crm, companyId)

  return (
    <CompanyDetailContent snapshot={snapshot} model={model} onBack={onBack} />
  )
}
